"""
Signal routes for StockPulse AI API - Enhanced Version
"""
from fastapi import APIRouter, Query, Depends
from typing import List, Optional
from datetime import datetime
import time

from ..services.signal_generator import signal_generator
from ..services.data_fetcher import data_fetcher
from ..services.ai_engine import ai_engine
from ..services.smart_search import smart_search
from ..services.simulator import simulator
from ..services.opportunity_radar import opportunity_radar
from ..services.pattern_intelligence import pattern_intelligence
from ..services.market_chat import market_chat
from ..services.market_video_engine import market_video_engine
from ..services.market_feeds import market_feed_connector
from ..services.persistence import persistence_store
from ..services.auth import get_optional_current_user, CurrentUser
from ..models.schemas import (
    Signal, MarketSummary, SearchQuery, SearchResult,
    SimulationInput, SimulationResult, MarketMood, MissedOpportunity,
    RadarAlert, RadarStatus, PatternIntelligenceResponse,
    MarketChatRequest, MarketChatResponse,
    VideoGenerationRequest, VideoGenerationResponse,
    MarketFeedEvent, MarketFeedStatus,
    SignalHistoryEntry, RadarRunHistoryEntry
)

router = APIRouter(prefix="/signals", tags=["signals"])

_market_mood_cache = {"timestamp": 0.0, "payload": None}
_signals_cache = {}


@router.get("", response_model=List[Signal])
async def get_signals(
    limit: int = Query(default=10, ge=1, le=50, description="Number of signals to return"),
    live_mode: bool = Query(default=False, description="Mark new signals for live mode"),
    demo_mode: bool = Query(default=False, description="Use curated demo-friendly signals")
):
    """
    Get list of current trading signals.
    Returns signals sorted by confidence score.
    """
    cache_key = f"{limit}:{live_mode}:{demo_mode}"
    now = time.time()
    if not live_mode:
        cached = _signals_cache.get(cache_key)
        if cached and now - cached["timestamp"] < 8:
            return cached["payload"]

    signals = signal_generator.generate_signals(limit=limit, mark_new=live_mode, demo_mode=demo_mode)
    if not live_mode:
        _signals_cache[cache_key] = {"timestamp": now, "payload": signals}
    return signals


@router.get("/portfolio", response_model=List[Signal])
async def get_portfolio_alerts(user: CurrentUser = Depends(get_optional_current_user)):
    """
    Get signals related to user's portfolio stocks.
    """
    portfolio = persistence_store.get_user_portfolio(user.user_id)
    alerts = signal_generator.get_portfolio_alerts(portfolio)
    return alerts


@router.get("/market-summary")
async def get_market_summary():
    """
    Get current market indices summary (NIFTY, BANKNIFTY, SENSEX).
    """
    summary = data_fetcher.get_market_summary()
    summary["last_updated"] = datetime.now().isoformat()
    return MarketSummary(**summary)


@router.get("/why-matters/{signal_id}")
async def get_why_matters(
    signal_id: str,
    stock_name: str,
    signal_types: str,
    confidence: int,
    historical_success: str = "4 out of 5"
):
    """
    Get AI-generated 'Why This Matters' explanation for a signal.
    """
    signal_list = signal_types.split(",")
    explanation = ai_engine.generate_why_this_matters(
        stock_name=stock_name,
        signal_types=signal_list,
        confidence=confidence,
        historical_success_rate=historical_success,
    )
    return {"explanation": explanation}


@router.post("/search", response_model=SearchResult)
async def search_signals(query: SearchQuery):
    """
    Smart AI-powered search for signals.
    Natural language queries like "Show bullish stocks today"
    """
    # Get all signals first
    all_signals = signal_generator.generate_signals(limit=20)

    # Search through them
    result = smart_search.search(query.query, all_signals)
    return result


@router.get("/search/suggestions")
async def get_search_suggestions(
    q: str = Query(default="", description="Partial query for suggestions")
):
    """
    Get search suggestions based on partial input.
    """
    suggestions = smart_search.get_suggestions(q)
    return {"suggestions": suggestions}


@router.post("/simulate", response_model=SimulationResult)
async def simulate_investment(input_data: SimulationInput):
    """
    Simulate what would have happened if you invested based on a signal.
    """
    result = simulator.simulate_investment(
        stock_symbol=input_data.stock_symbol,
        investment_amount=input_data.investment_amount,
        entry_date=input_data.entry_date,
    )
    return result


@router.post("/simulate/portfolio")
async def simulate_portfolio_investment(
    stocks: List[str] = Query(description="List of stock symbols"),
    amount_per_stock: float = Query(default=10000, description="Investment per stock")
):
    """
    Simulate investment across multiple stocks.
    """
    result = simulator.simulate_portfolio(stocks, amount_per_stock)
    return result


@router.get("/live")
async def get_live_signals(
    limit: int = Query(default=10, ge=1, le=20),
    demo_mode: bool = Query(default=False, description="Use curated demo-friendly signals")
):
    """
    Get signals optimized for live mode with new signal markers.
    Designed to be called every 15 seconds for auto-refresh.
    """
    signals = signal_generator.generate_signals(limit=limit, mark_new=True, demo_mode=demo_mode)
    return {
        "signals": signals,
        "timestamp": datetime.now().isoformat(),
        "new_count": sum(1 for s in signals if s.is_new),
    }


@router.get("/missed-opportunities", response_model=List[MissedOpportunity])
async def get_missed_opportunities():
    """Get recent opportunities that performed well after a valid signal."""
    opportunities = opportunity_radar.get_missed_opportunities(limit=5)
    if opportunities:
        return opportunities
    return signal_generator.get_missed_opportunities()


@router.get("/opportunity-radar", response_model=List[RadarAlert])
async def get_opportunity_radar(
    limit: int = Query(default=10, ge=1, le=25, description="Number of radar alerts to return"),
):
    """Get ranked Opportunity Radar alerts from the latest scan cycle."""
    alerts = opportunity_radar.get_alerts(limit=limit)
    if alerts:
        return alerts

    # Warm start when service has not scanned yet.
    opportunity_radar.run_scan(limit=max(limit, 20))
    return opportunity_radar.get_alerts(limit=limit)


@router.get("/opportunity-radar/status", response_model=RadarStatus)
async def get_opportunity_radar_status():
    """Get Opportunity Radar background scan status."""
    return opportunity_radar.get_status()


@router.post("/opportunity-radar/run", response_model=RadarStatus)
async def run_opportunity_radar_scan(
    limit: int = Query(default=25, ge=5, le=50, description="Stocks to scan in this manual cycle"),
):
    """Trigger an immediate Opportunity Radar scan."""
    return opportunity_radar.run_scan(limit=limit)


@router.get("/market-events", response_model=List[MarketFeedEvent])
async def get_market_events(
    limit: int = Query(default=30, ge=1, le=200, description="Number of events to return"),
    category: Optional[str] = Query(default=None, description="Optional category filter"),
):
    """Get normalized real-world market events from NSE/BSE/SEBI connectors."""
    events = market_feed_connector.get_events(limit=limit, category=category)
    if events:
        return events
    market_feed_connector.refresh()
    return market_feed_connector.get_events(limit=limit, category=category)


@router.get("/market-events/history", response_model=List[MarketFeedEvent])
async def get_market_events_history(
    limit: int = Query(default=50, ge=1, le=500, description="Number of historical events to return"),
    category: Optional[str] = Query(default=None, description="Optional category filter"),
    source: Optional[str] = Query(default=None, description="Optional source filter (NSE/BSE/SEBI)"),
):
    """Get persisted market event history from SQLite storage."""
    records = persistence_store.get_market_event_history(limit=limit, category=category, source=source)
    return [MarketFeedEvent(**record) for record in records]


@router.get("/market-events/status", response_model=MarketFeedStatus)
async def get_market_events_status():
    """Get market feed connector status and source availability."""
    return market_feed_connector.get_status()


@router.post("/market-events/refresh", response_model=MarketFeedStatus)
async def refresh_market_events():
    """Force-refresh market feed connectors for latest events."""
    return market_feed_connector.refresh()


@router.get("/history", response_model=List[SignalHistoryEntry])
async def get_signal_history(
    limit: int = Query(default=100, ge=1, le=500, description="Number of persisted signals to return"),
    stock_symbol: Optional[str] = Query(default=None, description="Optional stock symbol filter"),
):
    """Get persisted radar signal snapshots."""
    records = persistence_store.get_signal_history(limit=limit, stock_symbol=stock_symbol)
    return [SignalHistoryEntry(**record) for record in records]


@router.get("/opportunity-radar/history", response_model=List[RadarRunHistoryEntry])
async def get_opportunity_radar_history(
    limit: int = Query(default=50, ge=1, le=300, description="Number of historical radar runs to return"),
):
    """Get persisted opportunity radar scan run history."""
    records = persistence_store.get_radar_run_history(limit=limit)
    return [RadarRunHistoryEntry(**record) for record in records]


@router.get("/pattern-intelligence/{symbol}", response_model=PatternIntelligenceResponse)
async def get_pattern_intelligence(symbol: str):
    """Get stock-specific chart pattern intelligence with backtested outcomes."""
    return pattern_intelligence.get_stock_pattern_intelligence(symbol)


@router.post("/chat", response_model=MarketChatResponse)
async def market_chat_query(payload: MarketChatRequest):
    """Portfolio-aware market chat with source-cited responses."""
    return market_chat.chat(payload.query, include_portfolio=payload.include_portfolio)


@router.post("/video-engine/generate", response_model=VideoGenerationResponse)
async def generate_market_video(payload: VideoGenerationRequest):
    """Generate an AI storyboard/script package for a 30-90 second market video."""
    return market_video_engine.generate(
        duration_seconds=payload.duration_seconds,
        theme=payload.theme,
    )


@router.get("/market-mood", response_model=MarketMood)
async def get_market_mood():
    """Get aggregate market sentiment from signal breadth + index direction."""

    now = time.time()
    if _market_mood_cache["payload"] and now - _market_mood_cache["timestamp"] < 15:
        return _market_mood_cache["payload"]

    signals = signal_generator.generate_signals(limit=20)
    summary = data_fetcher.get_market_summary()

    if not signals:
        payload = MarketMood(
            mood="Neutral",
            positive_signal_percent=50.0,
            index_movement_percent=0.0,
            explanation="Signal coverage is limited, so market mood is currently neutral.",
            timestamp=datetime.now().isoformat(),
        )
    else:
        positive_signals = sum(1 for s in signals if s.sentiment.value == "Positive")
        positive_percent = (positive_signals / len(signals)) * 100
        index_move = float(summary.get("nifty_change_percent", 0))

        mood_score = (positive_percent - 50) + (index_move * 8)
        if mood_score >= 8:
            mood = "Bullish"
        elif mood_score <= -8:
            mood = "Bearish"
        else:
            mood = "Neutral"

        payload = MarketMood(
            mood=mood,
            positive_signal_percent=round(positive_percent, 1),
            index_movement_percent=round(index_move, 2),
            explanation=(
                f"{positive_signals}/{len(signals)} tracked opportunities are positive "
                f"with NIFTY move at {index_move:+.2f}% today."
            ),
            timestamp=datetime.now().isoformat(),
        )

    _market_mood_cache["timestamp"] = now
    _market_mood_cache["payload"] = payload
    return payload
