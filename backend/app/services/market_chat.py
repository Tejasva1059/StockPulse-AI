"""
Market Chat service with portfolio-aware ranking and source-cited responses.
"""
from __future__ import annotations

from typing import List

from ..models.schemas import (
    MarketChatResponse,
    MarketChatStep,
    MarketChatCitation,
    Signal,
)
from .signal_generator import signal_generator
from .smart_search import smart_search


class MarketChatService:
    def chat(self, query: str, include_portfolio: bool = True) -> MarketChatResponse:
        all_signals = signal_generator.generate_signals(limit=25, mark_new=False, demo_mode=False)
        search_result = smart_search.search(query, all_signals)

        portfolio_symbols = set(signal_generator.get_portfolio()) if include_portfolio else set()
        ranked_signals = self._rank_signals(search_result.signals, portfolio_symbols)

        steps = [
            MarketChatStep(
                step="Intent extraction",
                outcome=search_result.query_interpretation,
            ),
            MarketChatStep(
                step="Signal retrieval",
                outcome=f"Matched {len(search_result.signals)} signals from current market scan.",
            ),
            MarketChatStep(
                step="Portfolio-aware ranking",
                outcome=(
                    f"Boosted {sum(1 for s in ranked_signals if s.stock_symbol in portfolio_symbols)} portfolio symbols."
                    if include_portfolio and portfolio_symbols
                    else "No portfolio boost applied."
                ),
            ),
        ]

        citations = self._build_citations(ranked_signals)
        final_answer = self._compose_answer(query, ranked_signals, portfolio_symbols, citations)

        return MarketChatResponse(
            query=query,
            query_interpretation=search_result.query_interpretation,
            final_answer=final_answer,
            total_matches=len(ranked_signals),
            analysis_steps=steps,
            citations=citations,
            signals=ranked_signals,
        )

    def _rank_signals(self, signals: List[Signal], portfolio_symbols: set[str]) -> List[Signal]:
        return sorted(
            signals,
            key=lambda signal: (
                signal.stock_symbol in portfolio_symbols,
                signal.confidence_score,
            ),
            reverse=True,
        )

    def _build_citations(self, signals: List[Signal]) -> List[MarketChatCitation]:
        citations: List[MarketChatCitation] = []
        seen = set()
        for signal in signals[:5]:
            for source in signal.sources or []:
                key = f"{signal.stock_symbol}:{source.value}"
                if key in seen:
                    continue
                seen.add(key)
                citations.append(
                    MarketChatCitation(
                        source=source.value,
                        detail=f"{signal.stock_name} ({signal.stock_symbol}) referenced via {source.value}.",
                    )
                )
                if len(citations) >= 8:
                    return citations
        return citations

    def _compose_answer(
        self,
        query: str,
        ranked_signals: List[Signal],
        portfolio_symbols: set[str],
        citations: List[MarketChatCitation],
    ) -> str:
        if not ranked_signals:
            return (
                "No direct opportunities matched your query right now. "
                "Try broadening the query to sectors, confidence thresholds, or signal types."
            )

        top = ranked_signals[0]
        portfolio_hits = [s for s in ranked_signals if s.stock_symbol in portfolio_symbols]

        answer = (
            f"Top opportunity for '{query}' is {top.stock_name} ({top.stock_symbol}) at "
            f"{top.confidence_score}% confidence with a {top.suggested_action.value} bias. "
            f"{top.one_line_insight}"
        )

        if portfolio_hits:
            answer += (
                f" {len(portfolio_hits)} matched signals are in your portfolio, so they were prioritized for risk-aware review."
            )

        if citations:
            answer += " Sources are listed below for transparency."

        return answer


market_chat = MarketChatService()
