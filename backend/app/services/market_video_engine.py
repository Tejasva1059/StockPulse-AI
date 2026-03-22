"""
AI Market Video Engine - auto-generates short market video storyboards.
"""
from __future__ import annotations

from collections import Counter
from datetime import datetime
from typing import List

from ..models.schemas import VideoGenerationResponse, VideoScene
from .data_fetcher import data_fetcher
from .signal_generator import signal_generator


class MarketVideoEngine:
    def generate(self, duration_seconds: int = 60, theme: str = "daily-market-wrap") -> VideoGenerationResponse:
        duration_seconds = max(30, min(duration_seconds, 90))
        market = data_fetcher.get_market_summary()
        signals = signal_generator.generate_signals(limit=15, mark_new=False, demo_mode=False)

        positive = sum(1 for signal in signals if signal.sentiment.value == "Positive")
        negative = sum(1 for signal in signals if signal.sentiment.value == "Negative")

        fii_flow, sector_rotation, ipo_tracker = self._build_market_flows(signals, market)
        scenes = self._build_scenes(duration_seconds, market, signals, positive, negative, sector_rotation, fii_flow, ipo_tracker)

        headline = (
            f"NIFTY {market.get('nifty_change_percent', 0):+.2f}% | "
            f"{positive} positive setups vs {negative} negative setups"
        )
        script = " ".join(scene.narration for scene in scenes)

        return VideoGenerationResponse(
            video_id=f"mv-{datetime.now().strftime('%Y%m%d%H%M%S')}",
            duration_seconds=duration_seconds,
            generated_at=datetime.now().isoformat(),
            headline=headline,
            script=script,
            scenes=scenes,
            fii_dii_flow=fii_flow,
            sector_rotation=sector_rotation,
            ipo_tracker=ipo_tracker,
        )

    def _build_scenes(
        self,
        duration_seconds: int,
        market: dict,
        signals: list,
        positive: int,
        negative: int,
        sector_rotation: List[str],
        fii_flow: str,
        ipo_tracker: List[str],
    ) -> List[VideoScene]:
        chunk = max(6, duration_seconds // 6)
        top_signal = signals[0] if signals else None

        scenes = [
            VideoScene(
                start_second=0,
                end_second=chunk,
                title="Market Open Snapshot",
                narration=(
                    f"NIFTY is at {market.get('nifty_50', 0):.0f}, moving {market.get('nifty_change_percent', 0):+.2f}% today."
                ),
                visual="Index dashboard intro animation",
                metric_label="NIFTY 50",
                metric_value=f"{market.get('nifty_50', 0):.0f}",
            ),
            VideoScene(
                start_second=chunk,
                end_second=chunk * 2,
                title="Race Chart: Top Opportunities",
                narration=(
                    f"Race chart shows {positive} bullish opportunities competing on confidence score."
                ),
                visual="Horizontal race chart by confidence",
                metric_label="Positive Setups",
                metric_value=str(positive),
            ),
            VideoScene(
                start_second=chunk * 2,
                end_second=chunk * 3,
                title="Sector Rotation",
                narration=(
                    f"Sector rotation currently favors {sector_rotation[0] if sector_rotation else 'mixed sectors'} while risk remains selective."
                ),
                visual="Sector heatmap and flow arrows",
                metric_label="Top Sector",
                metric_value=sector_rotation[0] if sector_rotation else "Mixed",
            ),
            VideoScene(
                start_second=chunk * 3,
                end_second=chunk * 4,
                title="FII / DII Flow",
                narration=fii_flow,
                visual="FII vs DII flow bars",
                metric_label="Institutional Flow",
                metric_value="Net mixed",
            ),
            VideoScene(
                start_second=chunk * 4,
                end_second=chunk * 5,
                title="IPO Tracker",
                narration=(
                    f"IPO watch includes {ipo_tracker[0] if ipo_tracker else 'upcoming deals'} and other high-interest listings."
                ),
                visual="IPO timeline ticker",
                metric_label="IPO Watch",
                metric_value=str(len(ipo_tracker)),
            ),
            VideoScene(
                start_second=chunk * 5,
                end_second=duration_seconds,
                title="Actionable Wrap",
                narration=(
                    f"Top actionable signal is {top_signal.stock_name} at {top_signal.confidence_score}% confidence."
                    if top_signal
                    else "Signal screen is neutral right now; stay selective and risk-managed."
                ),
                visual="Closing card with CTA",
                metric_label="Top Confidence",
                metric_value=f"{top_signal.confidence_score}%" if top_signal else "N/A",
            ),
        ]
        return scenes

    def _build_market_flows(self, signals: list, market: dict) -> tuple[str, List[str], List[str]]:
        sectors = []
        for signal in signals:
            stock = data_fetcher.get_stock_data(signal.stock_symbol)
            if stock and stock.get("sector"):
                sectors.append(stock["sector"])

        sector_counter = Counter(sectors)
        top_sectors = [name for name, _ in sector_counter.most_common(3)]
        if not top_sectors:
            top_sectors = ["Information Technology", "Financial Services", "Energy"]

        nifty_move = float(market.get("nifty_change_percent", 0))
        if nifty_move >= 0:
            fii_flow = "FII flows are moderately positive while DII participation remains steady in index heavyweights."
        else:
            fii_flow = "FII desks are light on risk while DIIs are cushioning downside in quality large caps."

        ipo_tracker = [
            "NeoEnergy Infra IPO: Book building open this week",
            "FinAxis Tech IPO: Anchor demand above expected band",
            "UrbanLogistics REIT Follow-on: Subscription momentum building",
        ]

        return fii_flow, top_sectors, ipo_tracker


market_video_engine = MarketVideoEngine()
