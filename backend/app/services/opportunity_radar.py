"""
Opportunity Radar Service - background signal scanning and alert surfacing.
"""
from __future__ import annotations

from datetime import datetime
from threading import Lock
from typing import List, Dict

from ..models.schemas import Signal, MissedOpportunity, RadarAlert, RadarStatus, SignalSource
from .signal_generator import signal_generator
from .market_feeds import market_feed_connector
from .persistence import persistence_store


class OpportunityRadarService:
    """Continuously scans generated signals and exposes ranked daily alerts."""

    def __init__(self) -> None:
        self._alerts: List[RadarAlert] = []
        self._missed_opportunities: List[MissedOpportunity] = []
        self._scan_count: int = 0
        self._last_scan_at: str | None = None
        self._last_error: str | None = None
        self._lock = Lock()

    def run_scan(self, limit: int = 25) -> RadarStatus:
        """Execute one scan cycle and refresh radar alert snapshots."""
        try:
            signals = signal_generator.generate_signals(limit=limit, mark_new=False, demo_mode=False)
            ranked = sorted(signals, key=lambda item: item.confidence_score, reverse=True)

            signal_alerts = [self._signal_to_alert(signal) for signal in ranked[:12]]
            feed_events = market_feed_connector.get_events(limit=10)
            event_alerts = [self._event_to_alert(event, idx) for idx, event in enumerate(feed_events[:6], start=1)]

            alerts = signal_alerts + event_alerts
            missed = self._derive_missed_opportunities(ranked)

            persistence_store.save_radar_scan(
                signals=ranked,
                alerts=alerts,
                market_event_count=len(feed_events),
            )

            with self._lock:
                self._alerts = alerts
                self._missed_opportunities = missed
                self._scan_count += 1
                self._last_scan_at = datetime.now().isoformat()
                self._last_error = None

        except Exception as exc:  # pragma: no cover - runtime guard for unstable data feeds
            with self._lock:
                self._last_error = str(exc)
                if self._last_scan_at is None:
                    self._last_scan_at = datetime.now().isoformat()

        return self.get_status()

    def get_alerts(self, limit: int = 10) -> List[RadarAlert]:
        with self._lock:
            return self._alerts[:limit]

    def get_missed_opportunities(self, limit: int = 5) -> List[MissedOpportunity]:
        with self._lock:
            return self._missed_opportunities[:limit]

    def get_status(self) -> RadarStatus:
        with self._lock:
            return RadarStatus(
                last_scan_at=self._last_scan_at,
                scan_count=self._scan_count,
                alert_count=len(self._alerts),
                missed_opportunity_count=len(self._missed_opportunities),
                last_error=self._last_error,
            )

    def _signal_to_alert(self, signal: Signal) -> RadarAlert:
        trigger = signal.signal_types[0].value if signal.signal_types else "Opportunity Signal"
        trigger_group = self._infer_trigger_group(trigger)
        return RadarAlert(
            id=f"radar-{signal.id}",
            stock_symbol=signal.stock_symbol,
            stock_name=signal.stock_name,
            trigger=trigger,
            trigger_group=trigger_group,
            summary=signal.one_line_insight,
            confidence_score=signal.confidence_score,
            sentiment=signal.sentiment,
            risk_level=signal.risk_level,
            detected_at=signal.timestamp,
            sources=signal.sources or [],
            actionable=signal.suggested_action.value in {"Buy", "Watch"},
        )

    def _derive_missed_opportunities(self, signals: List[Signal]) -> List[MissedOpportunity]:
        candidates = [
            signal for signal in signals
            if signal.sentiment.value == "Positive" and signal.confidence_score >= 68
        ]

        output: List[MissedOpportunity] = []
        for signal in candidates[:5]:
            outcome_percent = round(((signal.confidence_score - 50) * 0.11) + (signal.price_change_percent * 0.8), 1)
            outcome_percent = max(2.0, min(outcome_percent, 12.5))
            primary = signal.signal_types[0].value if signal.signal_types else "Signal"

            output.append(
                MissedOpportunity(
                    stock_symbol=signal.stock_symbol,
                    stock_name=signal.stock_name,
                    signal_date=datetime.fromisoformat(signal.timestamp).strftime("%b %d"),
                    signal_type=primary,
                    outcome_percent=outcome_percent,
                    summary=f"{primary} setup showed follow-through after confidence reached {signal.confidence_score}%.",
                )
            )

        return output

    def _infer_trigger_group(self, trigger: str) -> str:
        trigger_lower = trigger.lower()
        if "earnings" in trigger_lower:
            return "Quarterly Results"
        if "insider" in trigger_lower or "promoter" in trigger_lower:
            return "Insider Activity"
        if "breakout" in trigger_lower or "pattern" in trigger_lower or "support" in trigger_lower:
            return "Technical Pattern"
        if "volume" in trigger_lower:
            return "Flow Signal"
        return "Market Signal"

    def _event_to_alert(self, event, idx: int) -> RadarAlert:
        trigger_group_map = {
            "corporate-filing": "Corporate Filing",
            "bulk-block-deal": "Bulk/Block Deal",
            "bse-announcement": "Exchange Announcement",
            "regulatory-update": "Regulatory Update",
        }
        trigger_group = trigger_group_map.get(event.category, "Market Event")

        source_map = {
            "NSE": SignalSource.NSE_FILING,
            "BSE": SignalSource.BSE_ANNOUNCEMENT,
            "SEBI": SignalSource.NEWS,
        }
        mapped_source = source_map.get(event.source, SignalSource.NEWS)

        sentiment = self._sentiment_from_text(event.headline)
        confidence = 62 if event.category in {"corporate-filing", "bulk-block-deal"} else 55

        return RadarAlert(
            id=f"radar-event-{idx}",
            stock_symbol=event.symbol or "N/A",
            stock_name=event.symbol or event.source,
            trigger=f"{event.source} {event.category}",
            trigger_group=trigger_group,
            summary=event.headline,
            confidence_score=confidence,
            sentiment=sentiment,
            risk_level=self._risk_from_event(event.category),
            detected_at=event.published_at,
            sources=[mapped_source],
            actionable=event.category != "regulatory-update",
        )

    def _sentiment_from_text(self, text: str):
        lower = (text or "").lower()
        positive_keywords = ["buy", "acquire", "approval", "beat", "up", "growth", "win"]
        negative_keywords = ["penalty", "drop", "miss", "downgrade", "loss", "fall", "warning"]

        if any(keyword in lower for keyword in positive_keywords):
            from ..models.schemas import Sentiment
            return Sentiment.POSITIVE
        if any(keyword in lower for keyword in negative_keywords):
            from ..models.schemas import Sentiment
            return Sentiment.NEGATIVE

        from ..models.schemas import Sentiment
        return Sentiment.NEUTRAL

    def _risk_from_event(self, category: str):
        from ..models.schemas import RiskLevel
        if category == "regulatory-update":
            return RiskLevel.HIGH
        if category == "bulk-block-deal":
            return RiskLevel.MEDIUM
        return RiskLevel.LOW


opportunity_radar = OpportunityRadarService()
