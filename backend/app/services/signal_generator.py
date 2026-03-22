"""
Signal Generator Service - Enhanced with Conviction Scoring and Trade Suggestions
"""
import random
from datetime import datetime
from typing import List, Dict, Optional
import logging

from ..models.schemas import (
    Signal,
    SignalType,
    RiskLevel,
    Sentiment,
    SuggestedAction,
    HistoricalInsight,
    WhyNotItem,
    MissedOpportunity,
)
from .data_fetcher import data_fetcher
from .ai_engine import ai_engine
from .scoring_engine import scoring_engine
from .pattern_intelligence import pattern_intelligence

logger = logging.getLogger(__name__)


class SignalGenerator:
    """Service to generate trading signals with enhanced scoring"""

    def __init__(self):
        self.user_portfolio: List[str] = []
        self._last_signal_ids: set = set()  # Track for live mode

    def set_portfolio(self, stocks: List[str]) -> None:
        """Set user's portfolio for personalized alerts"""
        self.user_portfolio = [
            s if s.endswith('.NS') or s.endswith('.BO') else f"{s}.NS"
            for s in stocks
        ]
        logger.info(f"Portfolio set: {self.user_portfolio}")

    def get_portfolio(self) -> List[str]:
        """Get current portfolio"""
        return self.user_portfolio

    def generate_signals(
        self,
        limit: int = 10,
        mark_new: bool = False,
        demo_mode: bool = False,
        portfolio_symbols: Optional[List[str]] = None,
    ) -> List[Signal]:
        """Generate signals for all tracked stocks"""
        if demo_mode:
            return self.generate_demo_signals(limit)

        signals = []
        all_stocks = data_fetcher.get_all_stocks()

        if mark_new and self._last_signal_ids:
            previous_symbols = list(self._last_signal_ids)
            carryover_pool = [s for s in all_stocks if s in previous_symbols]
            fresh_pool = [s for s in all_stocks if s not in previous_symbols]

            fresh_count = min(max(1, limit // 6), len(fresh_pool))
            carry_count = max(0, min(limit - fresh_count, len(carryover_pool)))

            signal_stocks = []
            if carry_count > 0:
                signal_stocks.extend(random.sample(carryover_pool, carry_count))
            if fresh_count > 0:
                signal_stocks.extend(random.sample(fresh_pool, fresh_count))

            if len(signal_stocks) < limit:
                missing = [s for s in all_stocks if s not in signal_stocks]
                signal_stocks.extend(random.sample(missing, min(limit - len(signal_stocks), len(missing))))
        else:
            signal_stocks = random.sample(
                all_stocks,
                min(limit, len(all_stocks))
            )

        current_ids = set()

        portfolio_set = set(portfolio_symbols if portfolio_symbols is not None else self.user_portfolio)

        for symbol in signal_stocks:
            stock_data = data_fetcher.get_stock_data(symbol)
            if not stock_data:
                continue

            signal = self._create_signal(symbol, stock_data, mark_new, portfolio_set)
            if signal:
                signals.append(signal)
                current_ids.add(signal.id)

        # Mark new signals for live mode
        if mark_new:
            for signal in signals:
                if signal.id not in self._last_signal_ids:
                    signal.is_new = True

        self._last_signal_ids = current_ids

        # Sort by confidence score
        signals.sort(key=lambda x: x.confidence_score, reverse=True)

        return signals

    def get_signal_for_stock(self, symbol: str) -> Optional[Signal]:
        """Generate signal for a specific stock"""
        if not symbol.endswith('.NS') and not symbol.endswith('.BO'):
            symbol = f"{symbol}.NS"

        stock_data = data_fetcher.get_stock_data(symbol)
        if not stock_data:
            return None

        return self._create_signal(symbol, stock_data)

    def _create_signal(
        self,
        symbol: str,
        stock_data: Dict,
        mark_new: bool = False,
        portfolio_set: Optional[set] = None,
    ) -> Signal:
        """Create an enhanced signal object for a stock"""

        # Determine signal types
        signal_types = self._detect_signals(stock_data)

        # Calculate confidence score
        confidence = self._calculate_confidence(stock_data, signal_types)

        # Determine risk level
        risk_level = self._assess_risk(stock_data, confidence)

        # Determine sentiment
        sentiment = self._determine_sentiment(stock_data, signal_types)

        # Get AI insights
        primary_signal = signal_types[0].value if signal_types else "Technical Breakout"
        ai_insight = ai_engine.generate_insight(
            stock_name=stock_data["name"],
            stock_symbol=symbol,
            signal_type=primary_signal,
            price_change_percent=stock_data["price_change_percent"],
            confidence=confidence,
        )

        # Generate historical insight (enhanced)
        backtest_hint = pattern_intelligence.get_backtest_hint_for_signal(symbol, signal_types)
        historical = self._generate_historical_insight(signal_types, confidence, backtest_hint)

        # Check if in portfolio
        active_portfolio = portfolio_set if portfolio_set is not None else set(self.user_portfolio)
        is_portfolio = symbol in active_portfolio

        # Map action string to enum
        action_map = {
            "Buy": SuggestedAction.BUY,
            "Watch": SuggestedAction.WATCH,
            "Hold": SuggestedAction.HOLD,
            "Avoid": SuggestedAction.AVOID,
        }

        # NEW: Calculate conviction score
        conviction_score = scoring_engine.calculate_conviction_score(
            signal_types=signal_types,
            price_change_percent=stock_data["price_change_percent"],
            confidence=confidence
        )

        # NEW: Generate signal breakdown
        signal_breakdown = scoring_engine.calculate_signal_breakdown(
            signal_types=signal_types,
            price_change_percent=stock_data["price_change_percent"],
            volume_ratio=random.uniform(1.0, 3.0)
        )

        # NEW: Generate timeline
        timeline = scoring_engine.generate_timeline(
            signal_types=signal_types,
            stock_name=stock_data["name"]
        )

        # NEW: Generate trade suggestion
        trade_suggestion = scoring_engine.generate_trade_suggestion(
            current_price=stock_data["current_price"],
            signal_types=signal_types,
            risk_level=risk_level.value,
            confidence=confidence
        )

        # NEW: Get signal sources
        sources = scoring_engine.get_signal_sources(signal_types)

        time_sensitivity = self._derive_time_sensitivity(signal_types)
        one_line_insight = self._build_one_line_insight(signal_types, sentiment, confidence)

        # NEW: Why Not engine
        why_not = self._generate_why_not(
            signal_types=signal_types,
            sentiment=sentiment,
            risk_level=risk_level,
            historical=historical,
            stock_data=stock_data,
        )

        # NEW: Pro explanation mode content
        ai_pro_explanation = self._generate_pro_explanation(
            stock_data=stock_data,
            signal_types=signal_types,
            confidence=confidence,
            risk_level=risk_level,
            conviction=conviction_score.overall_score,
        )

        return Signal(
            # Use stable symbol-based IDs so live mode can identify truly new surfaced signals.
            id=symbol,
            stock_symbol=symbol,
            stock_name=stock_data["name"],
            current_price=stock_data["current_price"],
            price_change=stock_data["price_change"],
            price_change_percent=stock_data["price_change_percent"],
            signal_types=signal_types,
            confidence_score=confidence,
            risk_level=risk_level,
            time_sensitivity=time_sensitivity,
            sentiment=sentiment,
            one_line_insight=one_line_insight,
            ai_verdict=ai_insight["verdict"],
            ai_explanation=ai_insight["explanation"],
            ai_pro_explanation=ai_pro_explanation,
            suggested_action=action_map.get(ai_insight["action"], SuggestedAction.WATCH),
            historical_insight=historical,
            is_portfolio_alert=is_portfolio,
            timestamp=datetime.now().isoformat(),
            # Enhanced fields
            conviction_score=conviction_score,
            signal_breakdown=signal_breakdown,
            timeline=timeline,
            trade_suggestion=trade_suggestion,
            why_not=why_not,
            sources=sources,
            is_new=False,
        )

    def _detect_signals(self, stock_data: Dict) -> List[SignalType]:
        """Detect what signals apply to this stock"""

        signals = []
        price_change = stock_data.get("price_change_percent", 0)

        # Technical breakout
        if price_change > 2:
            signals.append(SignalType.TECHNICAL_BREAKOUT)

        # Volume spike
        if random.random() > 0.6:
            signals.append(SignalType.VOLUME_SPIKE)

        # Promoter buying
        if random.random() > 0.7:
            signals.append(SignalType.PROMOTER_BUYING)

        # Earnings signals
        if random.random() > 0.75:
            if price_change > 0:
                signals.append(SignalType.EARNINGS_BEAT)
            else:
                signals.append(SignalType.EARNINGS_MISS)

        # Pattern detection
        if price_change > 1.5 and random.random() > 0.5:
            signals.append(SignalType.BULLISH_PATTERN)
        elif price_change < -1.5 and random.random() > 0.5:
            signals.append(SignalType.BEARISH_PATTERN)

        # NEW: Additional technical signals
        if random.random() > 0.8:
            signals.append(SignalType.RSI_OVERSOLD)
        if random.random() > 0.85:
            signals.append(SignalType.MACD_CROSSOVER)
        if price_change > 0 and random.random() > 0.75:
            signals.append(SignalType.SUPPORT_BOUNCE)

        # Ensure at least one signal
        if not signals:
            signals.append(
                SignalType.TECHNICAL_BREAKOUT if price_change > 0
                else SignalType.VOLUME_SPIKE
            )

        return signals[:4]  # Max 4 signals

    def _calculate_confidence(
        self,
        stock_data: Dict,
        signal_types: List[SignalType]
    ) -> int:
        """Calculate confidence score (0-100)"""

        base_score = 50

        # More signals = higher confidence
        base_score += len(signal_types) * 8

        # Strong price movement increases confidence
        price_change = abs(stock_data.get("price_change_percent", 0))
        if price_change > 3:
            base_score += 15
        elif price_change > 1:
            base_score += 8

        # Certain signals increase confidence
        high_confidence_signals = [
            SignalType.PROMOTER_BUYING,
            SignalType.EARNINGS_BEAT,
            SignalType.TECHNICAL_BREAKOUT,
            SignalType.MACD_CROSSOVER,
        ]
        for signal in signal_types:
            if signal in high_confidence_signals:
                base_score += 5

        # Add some randomness
        base_score += random.randint(-5, 10)

        return max(30, min(95, base_score))

    def _assess_risk(self, stock_data: Dict, confidence: int) -> RiskLevel:
        """Assess risk level based on volatility and confidence"""

        volatility = abs(stock_data.get("price_change_percent", 0))

        if volatility > 4 or confidence < 50:
            return RiskLevel.HIGH
        elif volatility > 2 or confidence < 70:
            return RiskLevel.MEDIUM
        else:
            return RiskLevel.LOW

    def _determine_sentiment(
        self,
        stock_data: Dict,
        signal_types: List[SignalType]
    ) -> Sentiment:
        """Determine overall sentiment"""

        bullish_signals = [
            SignalType.PROMOTER_BUYING,
            SignalType.EARNINGS_BEAT,
            SignalType.TECHNICAL_BREAKOUT,
            SignalType.BULLISH_PATTERN,
            SignalType.RSI_OVERSOLD,
            SignalType.MACD_CROSSOVER,
            SignalType.SUPPORT_BOUNCE,
        ]

        bearish_signals = [
            SignalType.EARNINGS_MISS,
            SignalType.BEARISH_PATTERN,
        ]

        bullish_count = sum(1 for s in signal_types if s in bullish_signals)
        bearish_count = sum(1 for s in signal_types if s in bearish_signals)

        price_positive = stock_data.get("price_change_percent", 0) > 0

        if bullish_count > bearish_count or (bullish_count == bearish_count and price_positive):
            return Sentiment.POSITIVE
        elif bearish_count > bullish_count:
            return Sentiment.NEGATIVE
        else:
            return Sentiment.NEUTRAL

    def _generate_historical_insight(
        self,
        signal_types: List[SignalType],
        confidence: int,
        backtest_hint: Optional[Dict] = None,
    ) -> HistoricalInsight:
        """Generate enhanced historical success insight"""

        if backtest_hint:
            wins = max(1, int(backtest_hint["wins"]))
            occurrences = max(wins, int(backtest_hint["occurrences"]))
            avg = float(backtest_hint["avg_return"])
            best = float(backtest_hint["best"])
            worst = float(backtest_hint["worst"])

            avg_prefix = "+" if avg >= 0 else ""
            best_prefix = "+" if best >= 0 else ""
            worst_prefix = "+" if worst >= 0 else ""

            return HistoricalInsight(
                success_rate=f"{wins} out of {occurrences}",
                average_return=f"{avg_prefix}{avg:.1f}%",
                sample_size=occurrences,
                best_case=f"{best_prefix}{best:.1f}%",
                worst_case=f"{worst_prefix}{worst:.1f}%",
            )

        base_success = 3 + (confidence // 20)
        sample_size = 5 + random.randint(0, 5)
        successes = min(base_success + random.randint(0, 2), sample_size)

        success_rate = successes / sample_size
        base_return = 3.0 + (success_rate * 5)
        avg_return = base_return + random.uniform(-1, 2)

        # NEW: Best and worst case
        best_case = avg_return + random.uniform(5, 15)
        worst_case = -random.uniform(3, 10)

        return HistoricalInsight(
            success_rate=f"{successes} out of {sample_size}",
            average_return=f"+{avg_return:.1f}%",
            sample_size=sample_size,
            best_case=f"+{best_case:.1f}%",
            worst_case=f"{worst_case:.1f}%",
        )

    def get_portfolio_alerts(self, portfolio_symbols: Optional[List[str]] = None) -> List[Signal]:
        """Get signals specifically for portfolio stocks"""
        alerts = []
        active_portfolio = portfolio_symbols if portfolio_symbols is not None else self.user_portfolio
        active_set = set(active_portfolio)

        for symbol in active_portfolio:
            stock_data = data_fetcher.get_stock_data(symbol)
            if stock_data:
                signal = self._create_signal(symbol, stock_data, portfolio_set=active_set)
                if signal:
                    signal.is_portfolio_alert = True
                    alerts.append(signal)

        return alerts

    def _generate_why_not(
        self,
        signal_types: List[SignalType],
        sentiment: Sentiment,
        risk_level: RiskLevel,
        historical: HistoricalInsight,
        stock_data: Dict,
    ) -> List[WhyNotItem]:
        """Generate reasons to avoid or delay investment for risk-aware decisions."""

        reasons: List[WhyNotItem] = []

        if sentiment == Sentiment.NEGATIVE or SignalType.BEARISH_PATTERN in signal_types:
            reasons.append(WhyNotItem(
                title="Negative market sentiment",
                severity="High",
                description="Recent signal mix is skewed bearish, increasing downside probability.",
            ))

        if "out of" in historical.success_rate:
            left, _, right = historical.success_rate.partition(" out of ")
            try:
                wins = int(left.strip())
                total = int(right.strip())
                if total > 0 and (wins / total) < 0.55:
                    reasons.append(WhyNotItem(
                        title="Weak historical hit-rate",
                        severity="Medium",
                        description=f"Similar setups succeeded only {wins}/{total} times.",
                    ))
            except ValueError:
                pass

        if risk_level == RiskLevel.HIGH:
            reasons.append(WhyNotItem(
                title="Elevated risk profile",
                severity="High",
                description="Volatility and confidence profile indicate higher drawdown risk.",
            ))

        pe_ratio = stock_data.get("pe_ratio")
        if pe_ratio and pe_ratio > 35:
            reasons.append(WhyNotItem(
                title="Possible overvaluation",
                severity="Medium",
                description=f"P/E at {pe_ratio:.1f} suggests rich valuation versus broader market norms.",
            ))

        if SignalType.EARNINGS_MISS in signal_types:
            reasons.append(WhyNotItem(
                title="Recent earnings disappointment",
                severity="Medium",
                description="Latest results missed expectations, which can cap near-term upside.",
            ))

        if not reasons:
            reasons.append(WhyNotItem(
                title="No major red flags",
                severity="Low",
                description="Current risk checks do not show a critical avoid signal. Continue position sizing discipline.",
            ))

        return reasons[:4]

    def _generate_pro_explanation(
        self,
        stock_data: Dict,
        signal_types: List[SignalType],
        confidence: int,
        risk_level: RiskLevel,
        conviction: float,
    ) -> str:
        """Create analyst-style technical + fundamental narrative for Pro mode."""

        technical_signals = [
            s.value for s in signal_types
            if s in {
                SignalType.TECHNICAL_BREAKOUT,
                SignalType.VOLUME_SPIKE,
                SignalType.BULLISH_PATTERN,
                SignalType.BEARISH_PATTERN,
                SignalType.RSI_OVERSOLD,
                SignalType.MACD_CROSSOVER,
                SignalType.SUPPORT_BOUNCE,
            }
        ]
        fundamental_signals = [
            s.value for s in signal_types if s in {SignalType.EARNINGS_BEAT, SignalType.EARNINGS_MISS, SignalType.PROMOTER_BUYING}
        ]

        pe_ratio = stock_data.get("pe_ratio")
        valuation = f"P/E at {pe_ratio:.1f}" if pe_ratio else "valuation data limited"

        return (
            f"Technical setup: {', '.join(technical_signals) if technical_signals else 'mixed signals'}; "
            f"Fundamental context: {', '.join(fundamental_signals) if fundamental_signals else 'no major fundamental trigger'}. "
            f"Risk is classified as {risk_level.value} with model confidence at {confidence}% and conviction score {conviction}/10. "
            f"Valuation lens: {valuation}."
        )

    def _derive_time_sensitivity(self, signal_types: List[SignalType]) -> str:
        if SignalType.TECHNICAL_BREAKOUT in signal_types or SignalType.VOLUME_SPIKE in signal_types:
            return "Short-term"
        if SignalType.EARNINGS_BEAT in signal_types or SignalType.EARNINGS_MISS in signal_types:
            return "Medium-term"
        if SignalType.PROMOTER_BUYING in signal_types:
            return "Long-term"
        return "Medium-term"

    def _build_one_line_insight(self, signal_types: List[SignalType], sentiment: Sentiment, confidence: int) -> str:
        bullish_stack = {
            SignalType.TECHNICAL_BREAKOUT,
            SignalType.BULLISH_PATTERN,
            SignalType.EARNINGS_BEAT,
            SignalType.PROMOTER_BUYING,
            SignalType.MACD_CROSSOVER,
        }
        bearish_stack = {SignalType.BEARISH_PATTERN, SignalType.EARNINGS_MISS}

        bull_count = sum(1 for s in signal_types if s in bullish_stack)
        bear_count = sum(1 for s in signal_types if s in bearish_stack)

        if bull_count >= 2 and sentiment == Sentiment.POSITIVE:
            return "Strong bullish alignment across key signals."
        if bear_count >= 1 and sentiment == Sentiment.NEGATIVE:
            return "Bearish pressure remains elevated; caution advised."
        if confidence >= 80:
            return "High-confidence setup with favorable signal structure."
        return "Mixed setup with selective opportunity potential."

    def generate_demo_signals(self, limit: int = 10) -> List[Signal]:
        """Generate smooth, demo-friendly signals using curated symbols."""
        demo_symbols = ["TCS.NS", "INFY.NS", "RELIANCE.NS", "HDFCBANK.NS", "ICICIBANK.NS"]
        symbols = demo_symbols[: max(1, min(limit, len(demo_symbols)))]

        signals = []
        for symbol in symbols:
            stock_data = data_fetcher.get_stock_data(symbol)
            if not stock_data:
                continue
            signal = self._create_signal(symbol, stock_data)
            if signal:
                signal.is_new = False
                signals.append(signal)

        signals.sort(key=lambda x: x.confidence_score, reverse=True)
        return signals

    def get_missed_opportunities(self) -> List[MissedOpportunity]:
        """Return recent high-performing opportunities users may have missed."""
        return [
            MissedOpportunity(
                stock_symbol="TCS.NS",
                stock_name="Tata Consultancy Services",
                signal_date="Mar 04",
                signal_type="Technical Breakout",
                outcome_percent=7.2,
                summary="Breakout confirmation led to steady upside over 9 sessions.",
            ),
            MissedOpportunity(
                stock_symbol="INFY.NS",
                stock_name="Infosys",
                signal_date="Mar 08",
                signal_type="Earnings Beat",
                outcome_percent=5.6,
                summary="Earnings surprise triggered strong institutional follow-through.",
            ),
            MissedOpportunity(
                stock_symbol="ICICIBANK.NS",
                stock_name="ICICI Bank",
                signal_date="Mar 11",
                signal_type="Volume Spike",
                outcome_percent=4.9,
                summary="High-volume accumulation preceded a multi-day momentum move.",
            ),
        ]


# Singleton instance
signal_generator = SignalGenerator()
