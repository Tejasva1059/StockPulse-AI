"""
Conviction Score Engine - Calculates multi-factor composite scores
"""
import random
from typing import Dict, List, Tuple
from ..models.schemas import (
    ConvictionScore,
    SignalBreakdownItem,
    SignalType,
    TradeSuggestion,
    TimelineEvent,
    SignalSource,
)
from datetime import datetime, timedelta


class ScoringEngine:
    """Engine for calculating conviction scores and signal breakdowns"""

    # Weight configuration for different signal types
    SIGNAL_WEIGHTS = {
        SignalType.PROMOTER_BUYING: {"weight": 30, "category": "insider"},
        SignalType.EARNINGS_BEAT: {"weight": 25, "category": "fundamental"},
        SignalType.EARNINGS_MISS: {"weight": -20, "category": "fundamental"},
        SignalType.TECHNICAL_BREAKOUT: {"weight": 20, "category": "technical"},
        SignalType.VOLUME_SPIKE: {"weight": 15, "category": "technical"},
        SignalType.BULLISH_PATTERN: {"weight": 18, "category": "technical"},
        SignalType.BEARISH_PATTERN: {"weight": -15, "category": "technical"},
        SignalType.RSI_OVERSOLD: {"weight": 12, "category": "technical"},
        SignalType.MACD_CROSSOVER: {"weight": 14, "category": "technical"},
        SignalType.SUPPORT_BOUNCE: {"weight": 16, "category": "technical"},
    }

    def calculate_conviction_score(
        self,
        signal_types: List[SignalType],
        price_change_percent: float,
        confidence: int
    ) -> ConvictionScore:
        """Calculate a composite conviction score out of 10"""

        # Initialize category scores
        technical_score = 5.0
        fundamental_score = 5.0
        sentiment_score = 5.0
        insider_score = 5.0

        factors = []

        # Calculate based on signal types
        for signal in signal_types:
            if signal in self.SIGNAL_WEIGHTS:
                weight_info = self.SIGNAL_WEIGHTS[signal]
                weight = weight_info["weight"]
                category = weight_info["category"]

                # Adjust category score
                adjustment = weight / 20  # Scale to reasonable adjustment

                if category == "technical":
                    technical_score = min(10, max(0, technical_score + adjustment))
                    factors.append(f"Technical: {signal.value}")
                elif category == "fundamental":
                    fundamental_score = min(10, max(0, fundamental_score + adjustment))
                    factors.append(f"Fundamental: {signal.value}")
                elif category == "insider":
                    insider_score = min(10, max(0, insider_score + adjustment))
                    factors.append(f"Insider: {signal.value}")

        # Adjust sentiment based on price change
        if price_change_percent > 3:
            sentiment_score = min(10, sentiment_score + 2)
            factors.append("Strong positive momentum")
        elif price_change_percent > 1:
            sentiment_score = min(10, sentiment_score + 1)
        elif price_change_percent < -3:
            sentiment_score = max(0, sentiment_score - 2)
        elif price_change_percent < -1:
            sentiment_score = max(0, sentiment_score - 1)

        # Add some variance for realism
        technical_score = min(10, max(0, technical_score + random.uniform(-0.5, 0.5)))
        fundamental_score = min(10, max(0, fundamental_score + random.uniform(-0.5, 0.5)))
        sentiment_score = min(10, max(0, sentiment_score + random.uniform(-0.5, 0.5)))
        insider_score = min(10, max(0, insider_score + random.uniform(-0.5, 0.5)))

        # Calculate overall score (weighted average)
        overall_score = (
            technical_score * 0.30 +
            fundamental_score * 0.25 +
            sentiment_score * 0.20 +
            insider_score * 0.25
        )

        # Boost based on confidence
        confidence_boost = (confidence - 50) / 100  # -0.5 to +0.45
        overall_score = min(10, max(0, overall_score + confidence_boost))

        return ConvictionScore(
            overall_score=round(overall_score, 1),
            technical_score=round(technical_score, 1),
            fundamental_score=round(fundamental_score, 1),
            sentiment_score=round(sentiment_score, 1),
            insider_score=round(insider_score, 1),
            factors=factors[:5],  # Top 5 factors
        )

    def calculate_signal_breakdown(
        self,
        signal_types: List[SignalType],
        price_change_percent: float,
        volume_ratio: float = 1.5
    ) -> List[SignalBreakdownItem]:
        """Generate breakdown of how confidence is calculated"""

        breakdown = []
        total_contribution = 0

        for signal in signal_types:
            if signal in self.SIGNAL_WEIGHTS:
                weight_info = self.SIGNAL_WEIGHTS[signal]
                contribution = abs(weight_info["weight"])
                is_positive = weight_info["weight"] > 0

                description = self._get_signal_description(signal)

                breakdown.append(SignalBreakdownItem(
                    factor=signal.value,
                    contribution=contribution,
                    description=description,
                    is_positive=is_positive,
                ))
                total_contribution += contribution

        # Add price momentum factor
        momentum_contrib = min(15, abs(price_change_percent) * 3)
        breakdown.append(SignalBreakdownItem(
            factor="Price Momentum",
            contribution=int(momentum_contrib),
            description=f"Stock moved {price_change_percent:+.1f}% recently",
            is_positive=price_change_percent > 0,
        ))

        # Add volume factor
        if volume_ratio > 1.2:
            volume_contrib = min(10, (volume_ratio - 1) * 10)
            breakdown.append(SignalBreakdownItem(
                factor="Volume Surge",
                contribution=int(volume_contrib),
                description=f"Trading {volume_ratio:.1f}x average volume",
                is_positive=True,
            ))

        # Sort by contribution (highest first)
        breakdown.sort(key=lambda x: x.contribution, reverse=True)

        return breakdown[:6]  # Return top 6 factors

    def _get_signal_description(self, signal: SignalType) -> str:
        """Get human-readable description for signal type"""
        descriptions = {
            SignalType.PROMOTER_BUYING: "Company insiders are accumulating shares",
            SignalType.EARNINGS_BEAT: "Quarterly results exceeded expectations",
            SignalType.EARNINGS_MISS: "Quarterly results fell short of expectations",
            SignalType.TECHNICAL_BREAKOUT: "Price broke above key resistance level",
            SignalType.VOLUME_SPIKE: "Unusual trading activity detected",
            SignalType.BULLISH_PATTERN: "Chart shows bullish formation",
            SignalType.BEARISH_PATTERN: "Chart shows bearish formation",
            SignalType.RSI_OVERSOLD: "RSI indicates oversold conditions",
            SignalType.MACD_CROSSOVER: "MACD shows bullish crossover",
            SignalType.SUPPORT_BOUNCE: "Price bounced off support level",
        }
        return descriptions.get(signal, "Signal detected")

    def generate_timeline(
        self,
        signal_types: List[SignalType],
        stock_name: str
    ) -> List[TimelineEvent]:
        """Generate timeline of events leading to signal"""

        events = []
        base_date = datetime.now()

        # Generate relevant events based on signals
        event_templates = {
            SignalType.PROMOTER_BUYING: {
                "title": "Promoter Stake Increase",
                "description": f"Promoter increased stake in {stock_name} by 0.5%",
                "source": SignalSource.INSIDER_DISCLOSURE,
                "impact": "Positive",
                "days_ago": random.randint(5, 15),
            },
            SignalType.EARNINGS_BEAT: {
                "title": "Q3 Results Announced",
                "description": f"{stock_name} reports 15% YoY profit growth",
                "source": SignalSource.EARNINGS_REPORT,
                "impact": "Positive",
                "days_ago": random.randint(1, 10),
            },
            SignalType.EARNINGS_MISS: {
                "title": "Quarterly Results",
                "description": f"{stock_name} misses street estimates by 8%",
                "source": SignalSource.EARNINGS_REPORT,
                "impact": "Negative",
                "days_ago": random.randint(1, 10),
            },
            SignalType.TECHNICAL_BREAKOUT: {
                "title": "Technical Breakout",
                "description": "Stock broke above 200-day moving average",
                "source": SignalSource.TECHNICAL_ANALYSIS,
                "impact": "Positive",
                "days_ago": random.randint(1, 5),
            },
            SignalType.VOLUME_SPIKE: {
                "title": "Unusual Volume",
                "description": "3x average volume detected",
                "source": SignalSource.TECHNICAL_ANALYSIS,
                "impact": "Positive",
                "days_ago": random.randint(1, 3),
            },
        }

        def append_event(days_ago: int, event_type: str, title: str, description: str, impact: str, source: SignalSource):
            event_date = base_date - timedelta(days=days_ago)
            events.append({
                "date_obj": event_date,
                "timeline": TimelineEvent(
                    date=event_date.strftime("%b %d"),
                    event_type=event_type,
                    title=title,
                    description=description,
                    impact=impact,
                    source=source,
                )
            })

        # Add base corporate event
        append_event(
            days_ago=random.randint(20, 30),
            event_type="Filing",
            title="Board Meeting Scheduled",
            description=f"{stock_name} announced upcoming board meeting",
            impact="Neutral",
            source=SignalSource.NSE_FILING,
        )

        # Add events based on signals
        for signal in signal_types:
            if signal in event_templates:
                template = event_templates[signal]
                append_event(
                    days_ago=template["days_ago"],
                    event_type=signal.value.split()[0],
                    title=template["title"],
                    description=template["description"],
                    impact=template["impact"],
                    source=template["source"],
                )

        # Add news event
        append_event(
            days_ago=random.randint(1, 5),
            event_type="News",
            title="Analyst Coverage",
            description="Major brokerage initiates coverage with Buy rating",
            impact="Positive",
            source=SignalSource.ANALYST_REPORT,
        )

        # Sort oldest to newest for a true chronological timeline view.
        events.sort(key=lambda x: x["date_obj"])

        return [entry["timeline"] for entry in events[-5:]]

    def generate_trade_suggestion(
        self,
        current_price: float,
        signal_types: List[SignalType],
        risk_level: str,
        confidence: int
    ) -> TradeSuggestion:
        """Generate trade suggestion with entry, stop loss, targets"""

        # Calculate stop loss based on risk level
        stop_loss_pct = {
            "Low": 0.03,    # 3%
            "Medium": 0.05,  # 5%
            "High": 0.07,   # 7%
        }.get(risk_level, 0.05)

        # Calculate targets based on confidence
        target_multiplier = 1 + (confidence / 100)  # 1.5 to 1.95

        entry_price = current_price
        stop_loss = round(current_price * (1 - stop_loss_pct), 2)
        target_1 = round(current_price * (1 + stop_loss_pct * target_multiplier), 2)
        target_2 = round(current_price * (1 + stop_loss_pct * target_multiplier * 1.5), 2)

        # Calculate risk-reward ratio
        risk = entry_price - stop_loss
        reward = target_1 - entry_price
        rr_ratio = round(reward / risk, 1) if risk > 0 else 0

        # Determine time horizon
        if SignalType.TECHNICAL_BREAKOUT in signal_types:
            time_horizon = "1-2 weeks"
        elif SignalType.EARNINGS_BEAT in signal_types:
            time_horizon = "2-4 weeks"
        elif SignalType.PROMOTER_BUYING in signal_types:
            time_horizon = "1-3 months"
        else:
            time_horizon = "2-4 weeks"

        # Position size hint
        if risk_level == "Low":
            position_hint = "Up to 10% of portfolio"
        elif risk_level == "Medium":
            position_hint = "5-7% of portfolio"
        else:
            position_hint = "3-5% of portfolio"

        return TradeSuggestion(
            entry_price=entry_price,
            stop_loss=stop_loss,
            target_1=target_1,
            target_2=target_2,
            risk_reward_ratio=f"1:{rr_ratio}",
            position_size_hint=position_hint,
            time_horizon=time_horizon,
        )

    def get_signal_sources(
        self,
        signal_types: List[SignalType]
    ) -> List[SignalSource]:
        """Get sources for the signals"""

        source_map = {
            SignalType.PROMOTER_BUYING: SignalSource.INSIDER_DISCLOSURE,
            SignalType.EARNINGS_BEAT: SignalSource.EARNINGS_REPORT,
            SignalType.EARNINGS_MISS: SignalSource.EARNINGS_REPORT,
            SignalType.TECHNICAL_BREAKOUT: SignalSource.TECHNICAL_ANALYSIS,
            SignalType.VOLUME_SPIKE: SignalSource.TECHNICAL_ANALYSIS,
            SignalType.BULLISH_PATTERN: SignalSource.TECHNICAL_ANALYSIS,
            SignalType.BEARISH_PATTERN: SignalSource.TECHNICAL_ANALYSIS,
        }

        sources = set()
        for signal in signal_types:
            if signal in source_map:
                sources.add(source_map[signal])

        # Always add at least one source
        if not sources:
            sources.add(SignalSource.TECHNICAL_ANALYSIS)

        # Maybe add news
        if random.random() > 0.5:
            sources.add(SignalSource.NEWS)

        return list(sources)


# Singleton instance
scoring_engine = ScoringEngine()
