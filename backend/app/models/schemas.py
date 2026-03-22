"""
Pydantic schemas for StockPulse AI API - Enhanced Version
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from enum import Enum
from datetime import datetime


class RiskLevel(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"


class Sentiment(str, Enum):
    POSITIVE = "Positive"
    NEGATIVE = "Negative"
    NEUTRAL = "Neutral"


class SignalType(str, Enum):
    PROMOTER_BUYING = "Promoter/Insider Buying"
    EARNINGS_BEAT = "Earnings Beat"
    EARNINGS_MISS = "Earnings Miss"
    TECHNICAL_BREAKOUT = "Technical Breakout"
    VOLUME_SPIKE = "Volume Spike"
    BULLISH_PATTERN = "Bullish Pattern"
    BEARISH_PATTERN = "Bearish Pattern"
    RSI_OVERSOLD = "RSI Oversold"
    MACD_CROSSOVER = "MACD Crossover"
    SUPPORT_BOUNCE = "Support Bounce"


class SuggestedAction(str, Enum):
    BUY = "Buy"
    WATCH = "Watch"
    AVOID = "Avoid"
    HOLD = "Hold"


class SignalSource(str, Enum):
    NSE_FILING = "NSE Filing"
    BSE_ANNOUNCEMENT = "BSE Announcement"
    EARNINGS_REPORT = "Earnings Report"
    NEWS = "News"
    TECHNICAL_ANALYSIS = "Technical Analysis"
    INSIDER_DISCLOSURE = "Insider Disclosure"
    ANALYST_REPORT = "Analyst Report"


# Signal Breakdown - Shows how confidence is calculated
class SignalBreakdownItem(BaseModel):
    factor: str
    contribution: int  # Percentage contribution to confidence
    description: str
    is_positive: bool = True


# Conviction Score - Multi-factor composite score
class ConvictionScore(BaseModel):
    overall_score: float  # 0-10 scale
    technical_score: float  # 0-10
    fundamental_score: float  # 0-10
    sentiment_score: float  # 0-10
    insider_score: float  # 0-10
    factors: List[str]  # Key factors contributing to score


# Timeline Event - Chronological events
class TimelineEvent(BaseModel):
    date: str
    event_type: str
    title: str
    description: str
    impact: str  # "Positive", "Negative", "Neutral"
    source: SignalSource


# Trade Suggestion - Entry, Stop Loss, Target
class TradeSuggestion(BaseModel):
    entry_price: float
    stop_loss: float
    target_1: float
    target_2: float
    risk_reward_ratio: str
    position_size_hint: str  # e.g., "5% of portfolio"
    time_horizon: str  # e.g., "2-4 weeks"


class HistoricalInsight(BaseModel):
    success_rate: str
    average_return: str
    sample_size: int
    best_case: str  # Best historical return
    worst_case: str  # Worst historical return


class WhyNotItem(BaseModel):
    title: str
    severity: str  # High, Medium, Low
    description: str


class MissedOpportunity(BaseModel):
    stock_symbol: str
    stock_name: str
    signal_date: str
    signal_type: str
    outcome_percent: float
    summary: str


# Enhanced Signal with all new features
class Signal(BaseModel):
    id: str
    stock_symbol: str
    stock_name: str
    current_price: float
    price_change: float
    price_change_percent: float
    signal_types: List[SignalType]
    confidence_score: int  # 0-100
    risk_level: RiskLevel
    time_sensitivity: str  # Short-term / Medium-term / Long-term
    sentiment: Sentiment
    one_line_insight: str
    ai_verdict: str
    ai_explanation: str
    ai_pro_explanation: Optional[str] = None
    confidence_disclaimer: str = "Based on historical patterns, not guaranteed."
    suggested_action: SuggestedAction
    historical_insight: HistoricalInsight
    is_portfolio_alert: bool = False
    timestamp: str
    # New enhanced fields
    conviction_score: Optional[ConvictionScore] = None
    signal_breakdown: Optional[List[SignalBreakdownItem]] = None
    timeline: Optional[List[TimelineEvent]] = None
    trade_suggestion: Optional[TradeSuggestion] = None
    why_not: Optional[List[WhyNotItem]] = None
    sources: Optional[List[SignalSource]] = None
    is_new: bool = False  # For live mode highlighting


class StockDetail(BaseModel):
    symbol: str
    name: str
    current_price: float
    price_change: float
    price_change_percent: float
    open_price: float
    high_price: float
    low_price: float
    volume: int
    market_cap: str
    pe_ratio: Optional[float]
    week_52_high: float
    week_52_low: float
    price_history: List[dict]
    signals: List[Signal]
    sector: str
    industry: str


class PortfolioInput(BaseModel):
    stocks: List[str]


class PortfolioResponse(BaseModel):
    message: str
    stocks: List[str]
    alerts: List[Signal]


class AuthRegisterInput(BaseModel):
    username: str
    password: str


class AuthLoginInput(BaseModel):
    username: str
    password: str


class AuthUser(BaseModel):
    user_id: str
    username: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: AuthUser


class MarketSummary(BaseModel):
    nifty_50: float
    nifty_change: float
    nifty_change_percent: float
    bank_nifty: float
    bank_nifty_change: float
    bank_nifty_change_percent: float
    sensex: float
    sensex_change: float
    sensex_change_percent: float
    market_status: str
    last_updated: Optional[str] = None


class MarketMood(BaseModel):
    mood: str  # Bullish / Bearish / Neutral
    positive_signal_percent: float
    index_movement_percent: float
    explanation: str
    timestamp: str


class RadarAlert(BaseModel):
    id: str
    stock_symbol: str
    stock_name: str
    trigger: str
    trigger_group: str
    summary: str
    confidence_score: int
    sentiment: Sentiment
    risk_level: RiskLevel
    detected_at: str
    sources: List[SignalSource] = Field(default_factory=list)
    actionable: bool = True


class RadarStatus(BaseModel):
    last_scan_at: Optional[str] = None
    scan_count: int
    alert_count: int
    missed_opportunity_count: int
    last_error: Optional[str] = None


class MarketFeedEvent(BaseModel):
    source: str
    category: str
    symbol: Optional[str] = None
    headline: str
    url: Optional[str] = None
    published_at: str
    ingested_at: Optional[str] = None


class MarketFeedStatus(BaseModel):
    last_refresh_at: Optional[str] = None
    total_events: int
    available_sources: List[str]
    last_error: Optional[str] = None


class SignalHistoryEntry(BaseModel):
    run_id: int
    signal_id: Optional[str] = None
    stock_symbol: str
    stock_name: str
    confidence_score: int
    sentiment: str
    risk_level: str
    suggested_action: str
    trigger: Optional[str] = None
    one_line_insight: Optional[str] = None
    detected_at: str
    sources: List[str] = Field(default_factory=list)


class RadarRunHistoryEntry(BaseModel):
    run_id: int
    scanned_at: str
    total_signals: int
    total_alerts: int
    market_event_count: int
    notes: Optional[str] = None


# What-If Simulator models
class SimulationInput(BaseModel):
    stock_symbol: str
    investment_amount: float
    entry_date: Optional[str] = None  # If not provided, use signal date


class SimulationResult(BaseModel):
    stock_symbol: str
    stock_name: str
    investment_amount: float
    entry_price: float
    entry_date: str
    current_price: float
    current_value: float
    profit_loss: float
    profit_loss_percent: float
    holding_period_days: int
    annualized_return: float
    comparison_nifty: float  # How Nifty performed in same period
    verdict: str


# Smart Search models
class SearchQuery(BaseModel):
    query: str


class SearchResult(BaseModel):
    signals: List[Signal]
    explanation: str
    query_interpretation: str
    total_matches: int


class PatternBacktestStat(BaseModel):
    pattern_name: str
    occurrences: int
    win_rate_percent: float
    average_return_percent: float
    median_return_percent: float
    best_return_percent: float
    worst_return_percent: float
    horizon_days: int
    plain_english_explanation: str


class PatternIntelligenceResponse(BaseModel):
    stock_symbol: str
    stock_name: str
    evaluated_period_days: int
    generated_at: str
    summary: str
    patterns: List[PatternBacktestStat]


class MarketChatRequest(BaseModel):
    query: str
    include_portfolio: bool = True


class MarketChatStep(BaseModel):
    step: str
    outcome: str


class MarketChatCitation(BaseModel):
    source: str
    detail: str


class MarketChatResponse(BaseModel):
    query: str
    query_interpretation: str
    final_answer: str
    total_matches: int
    analysis_steps: List[MarketChatStep]
    citations: List[MarketChatCitation]
    signals: List[Signal]


class VideoScene(BaseModel):
    start_second: int
    end_second: int
    title: str
    narration: str
    visual: str
    metric_label: str
    metric_value: str


class VideoGenerationRequest(BaseModel):
    duration_seconds: int = 60
    theme: str = "daily-market-wrap"


class VideoGenerationResponse(BaseModel):
    video_id: str
    duration_seconds: int
    generated_at: str
    headline: str
    script: str
    scenes: List[VideoScene]
    fii_dii_flow: str
    sector_rotation: List[str]
    ipo_tracker: List[str]
