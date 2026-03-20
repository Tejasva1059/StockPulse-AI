"""
Smart Search Service - AI-powered natural language search for signals
"""
import re
from typing import List, Tuple
from ..models.schemas import Signal, SearchResult, SignalType, RiskLevel, Sentiment


class SmartSearch:
    """AI-powered search engine for stock signals"""

    # Keywords for query interpretation
    BULLISH_KEYWORDS = ["bullish", "buy", "strong", "positive", "up", "gain", "growth", "rising", "breakout"]
    BEARISH_KEYWORDS = ["bearish", "sell", "weak", "negative", "down", "loss", "falling", "avoid"]
    HIGH_CONFIDENCE_KEYWORDS = ["confident", "sure", "certain", "high confidence", "strong signal", "best"]
    LOW_RISK_KEYWORDS = ["safe", "low risk", "conservative", "stable", "less risky"]
    INSIDER_KEYWORDS = ["insider", "promoter", "promoter buying", "stake increase"]
    EARNINGS_KEYWORDS = ["earnings", "results", "quarterly", "q1", "q2", "q3", "q4", "beat", "miss"]
    NEWS_KEYWORDS = ["news", "headline", "media", "report"]
    SECTOR_KEYWORDS = {
        "tech": ["tech", "it", "software", "technology", "infosys", "tcs", "wipro"],
        "banking": ["bank", "banking", "finance", "financial", "hdfc", "icici", "sbi"],
        "pharma": ["pharma", "health", "healthcare", "medicine", "sun pharma"],
        "auto": ["auto", "automobile", "car", "vehicle", "maruti", "tata motors"],
        "energy": ["energy", "oil", "gas", "reliance", "power"],
        "fmcg": ["fmcg", "consumer", "hindustan unilever", "asian paints"],
    }

    def search(self, query: str, all_signals: List[Signal]) -> SearchResult:
        """Search signals based on natural language query"""

        query_lower = query.lower().strip()

        # Interpret the query
        interpretation, filters = self._interpret_query(query_lower)

        # Apply filters
        filtered_signals = self._apply_filters(all_signals, filters)

        # Generate explanation
        explanation = self._generate_explanation(query, filtered_signals, interpretation)

        return SearchResult(
            signals=filtered_signals,
            explanation=explanation,
            query_interpretation=interpretation,
            total_matches=len(filtered_signals),
        )

    def _interpret_query(self, query: str) -> Tuple[str, dict]:
        """Interpret the natural language query"""

        filters = {
            "sentiment": None,
            "min_confidence": 0,
            "min_conviction": 0.0,
            "max_risk": None,
            "sector": None,
            "action": None,
            "source": None,
        }

        interpretations = []

        # Check for bullish/bearish
        if any(kw in query for kw in self.BULLISH_KEYWORDS):
            filters["sentiment"] = Sentiment.POSITIVE
            interpretations.append("bullish stocks")

        if any(kw in query for kw in self.BEARISH_KEYWORDS):
            filters["sentiment"] = Sentiment.NEGATIVE
            interpretations.append("bearish signals")

        # Check for confidence level
        if any(kw in query for kw in self.HIGH_CONFIDENCE_KEYWORDS):
            filters["min_confidence"] = 70
            interpretations.append("high confidence (≥70%)")

        if "conviction" in query or "high conviction" in query:
            filters["min_conviction"] = 7.0
            interpretations.append("high conviction (≥7/10)")

        if "top" in query or "best" in query:
            filters["min_confidence"] = 75
            interpretations.append("top signals")

        # Check for risk level
        if any(kw in query for kw in self.LOW_RISK_KEYWORDS):
            filters["max_risk"] = RiskLevel.LOW
            interpretations.append("low risk only")

        # Check for sectors
        for sector, keywords in self.SECTOR_KEYWORDS.items():
            if any(kw in query for kw in keywords):
                filters["sector"] = sector
                interpretations.append(f"{sector} sector")
                break

        # Check for time-related
        if "today" in query:
            interpretations.append("from today")

        # Check for specific actions
        if "buy" in query:
            filters["action"] = "Buy"
            if "bullish" not in interpretations:
                interpretations.append("buy recommendations")

        if "watch" in query:
            filters["action"] = "Watch"
            interpretations.append("watchlist candidates")

        # Source-level intent
        if any(kw in query for kw in self.INSIDER_KEYWORDS):
            filters["source"] = "Insider Disclosure"
            interpretations.append("insider activity")
        elif any(kw in query for kw in self.EARNINGS_KEYWORDS):
            filters["source"] = "Earnings Report"
            interpretations.append("earnings-based signals")
        elif any(kw in query for kw in self.NEWS_KEYWORDS):
            filters["source"] = "News"
            interpretations.append("news-driven signals")

        # Build interpretation string
        if interpretations:
            interpretation = f"Searching for: {', '.join(interpretations)}"
        else:
            interpretation = "Showing all matching signals"

        return interpretation, filters

    def _apply_filters(self, signals: List[Signal], filters: dict) -> List[Signal]:
        """Apply filters to signal list"""

        filtered = signals.copy()

        # Filter by sentiment
        if filters["sentiment"]:
            filtered = [s for s in filtered if s.sentiment == filters["sentiment"]]

        # Filter by confidence
        if filters["min_confidence"] > 0:
            filtered = [s for s in filtered if s.confidence_score >= filters["min_confidence"]]

        # Filter by conviction score when available
        if filters["min_conviction"] > 0:
            filtered = [
                s for s in filtered
                if s.conviction_score and s.conviction_score.overall_score >= filters["min_conviction"]
            ]

        # Filter by risk
        if filters["max_risk"]:
            risk_order = [RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH]
            max_idx = risk_order.index(filters["max_risk"])
            filtered = [s for s in filtered if risk_order.index(s.risk_level) <= max_idx]

        # Filter by sector (using stock name matching for now)
        if filters["sector"]:
            sector_keywords = self.SECTOR_KEYWORDS.get(filters["sector"], [])
            filtered = [
                s for s in filtered
                if any(kw in s.stock_name.lower() or kw in s.stock_symbol.lower()
                      for kw in sector_keywords)
            ]

        # Filter by action
        if filters["action"]:
            target_action = filters["action"].lower()
            filtered = [s for s in filtered if s.suggested_action.value.lower() == target_action]

        # Filter by source attribution
        if filters["source"]:
            source_target = filters["source"].lower()
            filtered = [
                s for s in filtered
                if s.sources and any(source.value.lower() == source_target for source in s.sources)
            ]

        # Sort by confidence score
        filtered.sort(key=lambda x: x.confidence_score, reverse=True)

        return filtered

    def _generate_explanation(
        self,
        query: str,
        results: List[Signal],
        interpretation: str
    ) -> str:
        """Generate natural language explanation for search results"""

        if not results:
            return f"No signals found matching your query: '{query}'. Try different keywords like 'bullish', 'high confidence', or specific sectors like 'banking' or 'tech'."

        count = len(results)

        if count == 1:
            signal = results[0]
            return f"Found 1 matching signal: {signal.stock_name} with {signal.confidence_score}% confidence. {signal.ai_verdict[:100]}..."

        # Summarize results
        avg_confidence = sum(s.confidence_score for s in results) / count
        bullish_count = sum(1 for s in results if s.sentiment == Sentiment.POSITIVE)
        buy_signals = sum(1 for s in results if s.suggested_action.value == "Buy")

        explanation = f"Found {count} signals matching your query. "
        explanation += f"Average confidence: {avg_confidence:.0f}%. "

        if bullish_count > count / 2:
            explanation += f"{bullish_count} are bullish. "
        if buy_signals > 0:
            explanation += f"{buy_signals} have Buy recommendations. "

        # Top pick
        top_signal = results[0]
        explanation += f"Top pick: {top_signal.stock_name} ({top_signal.confidence_score}% confidence)."

        return explanation

    def get_suggestions(self, partial_query: str) -> List[str]:
        """Get search suggestions based on partial input"""

        suggestions = [
            "Show bullish stocks today",
            "High confidence signals",
            "Low risk opportunities",
            "Banking sector signals",
            "Tech stocks with breakout",
            "Best buy recommendations",
            "Stocks with insider buying",
            "High conviction stocks above 7",
            "Earnings beat opportunities",
            "Top 5 confident signals",
        ]

        if partial_query:
            partial_lower = partial_query.lower()
            suggestions = [s for s in suggestions if partial_lower in s.lower()]

        return suggestions[:5]


# Singleton instance
smart_search = SmartSearch()
