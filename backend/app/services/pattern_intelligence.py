"""
Chart Pattern Intelligence Service - stock-specific pattern detection and backtesting.
"""
from __future__ import annotations

from datetime import datetime
import time
from typing import Callable, Dict, List

from ..models.schemas import PatternBacktestStat, PatternIntelligenceResponse, SignalType
from .data_fetcher import data_fetcher


class PatternIntelligenceService:
    def __init__(self) -> None:
        self._cache: Dict[str, Dict] = {}
        self._cache_ttl_seconds = 20 * 60

    def get_stock_pattern_intelligence(self, symbol: str) -> PatternIntelligenceResponse:
        normalized = self._normalize_symbol(symbol)
        cached = self._cache.get(normalized)
        now = time.time()

        if cached and now - cached["ts"] < self._cache_ttl_seconds:
            return cached["payload"]

        stock_data = data_fetcher.get_stock_data(normalized) or {}
        stock_name = stock_data.get("name", normalized)

        history = data_fetcher.get_price_history(normalized, period="1y")
        if not history:
            payload = PatternIntelligenceResponse(
                stock_symbol=normalized,
                stock_name=stock_name,
                evaluated_period_days=0,
                generated_at=datetime.now().isoformat(),
                summary="Not enough historical data to evaluate chart patterns.",
                patterns=[],
            )
            self._cache[normalized] = {"ts": now, "payload": payload}
            return payload

        points = sorted(history, key=lambda item: item["date"])

        pattern_specs: List[tuple[str, Callable[[int, List[Dict]], bool], str]] = [
            (
                "Breakout",
                lambda i, rows: self._is_breakout(i, rows),
                "Price closed above the recent 20-session range with momentum confirmation.",
            ),
            (
                "Reversal",
                lambda i, rows: self._is_reversal(i, rows),
                "After a short pullback, price flipped positive and signaled mean reversion potential.",
            ),
            (
                "Support Bounce",
                lambda i, rows: self._is_support_bounce(i, rows),
                "Price respected a nearby support zone and bounced, indicating buyers defended the level.",
            ),
            (
                "Momentum Divergence",
                lambda i, rows: self._is_momentum_divergence(i, rows),
                "Short-term momentum improved while medium trend stayed weak, a divergence setup.",
            ),
        ]

        stats: List[PatternBacktestStat] = []
        for pattern_name, detector, explanation in pattern_specs:
            stat = self._evaluate_pattern(points, pattern_name, detector, explanation)
            if stat:
                stats.append(stat)

        stats.sort(key=lambda item: (item.win_rate_percent, item.average_return_percent), reverse=True)

        summary = self._build_summary(stock_name, stats)
        payload = PatternIntelligenceResponse(
            stock_symbol=normalized,
            stock_name=stock_name,
            evaluated_period_days=max(0, len(points) - 5),
            generated_at=datetime.now().isoformat(),
            summary=summary,
            patterns=stats,
        )

        self._cache[normalized] = {"ts": now, "payload": payload}
        return payload

    def get_backtest_hint_for_signal(self, symbol: str, signal_types: List[SignalType]) -> Dict | None:
        response = self.get_stock_pattern_intelligence(symbol)
        if not response.patterns:
            return None

        mapping = {
            SignalType.TECHNICAL_BREAKOUT: "Breakout",
            SignalType.BULLISH_PATTERN: "Reversal",
            SignalType.BEARISH_PATTERN: "Reversal",
            SignalType.SUPPORT_BOUNCE: "Support Bounce",
            SignalType.MACD_CROSSOVER: "Momentum Divergence",
            SignalType.VOLUME_SPIKE: "Breakout",
        }

        target_names = [mapping[s] for s in signal_types if s in mapping]
        for target in target_names:
            for pattern in response.patterns:
                if pattern.pattern_name == target:
                    return {
                        "wins": int(round((pattern.win_rate_percent / 100) * pattern.occurrences)),
                        "occurrences": pattern.occurrences,
                        "avg_return": pattern.average_return_percent,
                        "best": pattern.best_return_percent,
                        "worst": pattern.worst_return_percent,
                    }

        top = response.patterns[0]
        return {
            "wins": int(round((top.win_rate_percent / 100) * top.occurrences)),
            "occurrences": top.occurrences,
            "avg_return": top.average_return_percent,
            "best": top.best_return_percent,
            "worst": top.worst_return_percent,
        }

    def _evaluate_pattern(
        self,
        points: List[Dict],
        pattern_name: str,
        detector: Callable[[int, List[Dict]], bool],
        explanation: str,
    ) -> PatternBacktestStat | None:
        returns: List[float] = []
        for i in range(len(points) - 5):
            if not detector(i, points):
                continue
            start_price = float(points[i]["price"])
            end_price = float(points[i + 5]["price"])
            if start_price <= 0:
                continue
            returns.append(((end_price / start_price) - 1.0) * 100)

        if not returns:
            return None

        wins = sum(1 for item in returns if item > 0)
        occurrences = len(returns)
        sorted_returns = sorted(returns)
        mid = occurrences // 2
        if occurrences % 2 == 0:
            median = (sorted_returns[mid - 1] + sorted_returns[mid]) / 2
        else:
            median = sorted_returns[mid]

        return PatternBacktestStat(
            pattern_name=pattern_name,
            occurrences=occurrences,
            win_rate_percent=round((wins / occurrences) * 100, 1),
            average_return_percent=round(sum(returns) / occurrences, 2),
            median_return_percent=round(median, 2),
            best_return_percent=round(max(returns), 2),
            worst_return_percent=round(min(returns), 2),
            horizon_days=5,
            plain_english_explanation=explanation,
        )

    def _build_summary(self, stock_name: str, stats: List[PatternBacktestStat]) -> str:
        if not stats:
            return f"No statistically meaningful chart patterns were detected for {stock_name} in the current lookback window."

        leader = stats[0]
        return (
            f"For {stock_name}, the strongest recent setup is {leader.pattern_name} with "
            f"{leader.win_rate_percent}% win rate over {leader.occurrences} historical occurrences "
            f"(5-session horizon)."
        )

    def _normalize_symbol(self, symbol: str) -> str:
        return symbol if symbol.endswith('.NS') or symbol.endswith('.BO') else f"{symbol}.NS"

    def _pct_change(self, current: float, previous: float) -> float:
        if previous == 0:
            return 0.0
        return (current / previous) - 1.0

    def _is_breakout(self, i: int, rows: List[Dict]) -> bool:
        if i < 20:
            return False
        current = float(rows[i]["price"])
        prev = float(rows[i - 1]["price"])
        recent_max = max(float(item["price"]) for item in rows[i - 20:i])
        ret_1 = self._pct_change(current, prev)
        return current > recent_max and ret_1 > 0.01

    def _is_reversal(self, i: int, rows: List[Dict]) -> bool:
        if i < 5:
            return False
        current = float(rows[i]["price"])
        prev_1 = float(rows[i - 1]["price"])
        prev_5 = float(rows[i - 5]["price"])
        ret_1 = self._pct_change(current, prev_1)
        ret_5 = self._pct_change(current, prev_5)
        return ret_5 < -0.04 and ret_1 > 0.015

    def _is_support_bounce(self, i: int, rows: List[Dict]) -> bool:
        if i < 20:
            return False
        current = float(rows[i]["price"])
        prev = float(rows[i - 1]["price"])
        recent_min = min(float(item["price"]) for item in rows[i - 20:i])
        ret_1 = self._pct_change(current, prev)
        return current <= recent_min * 1.01 and ret_1 > 0

    def _is_momentum_divergence(self, i: int, rows: List[Dict]) -> bool:
        if i < 14:
            return False
        current = float(rows[i]["price"])
        prev_5 = float(rows[i - 5]["price"])
        prev_14 = float(rows[i - 14]["price"])
        ret_5 = self._pct_change(current, prev_5)
        ret_14 = self._pct_change(current, prev_14)
        return ret_5 > 0.03 and ret_14 < 0


pattern_intelligence = PatternIntelligenceService()
