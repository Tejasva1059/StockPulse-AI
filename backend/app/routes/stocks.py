"""
Stock routes for StockPulse AI API
"""
from fastapi import APIRouter, HTTPException
from typing import Optional

from ..services.data_fetcher import data_fetcher
from ..services.signal_generator import signal_generator
from ..models.schemas import StockDetail

router = APIRouter(prefix="/stock", tags=["stocks"])


@router.get("/{symbol}", response_model=StockDetail)
async def get_stock_detail(symbol: str):
    """
    Get detailed information for a specific stock.
    Includes price data, charts, and signals.
    """
    # Normalize symbol
    if not symbol.endswith('.NS') and not symbol.endswith('.BO'):
        symbol = f"{symbol}.NS"

    stock_data = data_fetcher.get_stock_data(symbol)

    if not stock_data:
        raise HTTPException(
            status_code=404,
            detail=f"Stock {symbol} not found"
        )

    # Get signal for this stock
    signal = signal_generator.get_signal_for_stock(symbol)
    signals = [signal] if signal else []

    return StockDetail(
        symbol=stock_data["symbol"],
        name=stock_data["name"],
        current_price=stock_data["current_price"],
        price_change=stock_data["price_change"],
        price_change_percent=stock_data["price_change_percent"],
        open_price=stock_data["open_price"],
        high_price=stock_data["high_price"],
        low_price=stock_data["low_price"],
        volume=stock_data["volume"],
        market_cap=stock_data["market_cap"],
        pe_ratio=stock_data.get("pe_ratio"),
        week_52_high=stock_data["week_52_high"],
        week_52_low=stock_data["week_52_low"],
        price_history=stock_data["price_history"],
        signals=signals,
        sector=stock_data.get("sector", "Unknown"),
        industry=stock_data.get("industry", "Unknown"),
    )


@router.get("/{symbol}/chart")
async def get_stock_chart(
    symbol: str,
    period: str = "1mo"  # 7d, 1mo, 3mo, 6mo, 1y
):
    """
    Get price chart data for a stock.
    """
    if not symbol.endswith('.NS') and not symbol.endswith('.BO'):
        symbol = f"{symbol}.NS"

    stock_data = data_fetcher.get_stock_data(symbol)

    if not stock_data:
        raise HTTPException(
            status_code=404,
            detail=f"Stock {symbol} not found"
        )

    # Filter price history based on period
    price_history = stock_data.get("price_history", [])

    period_days = {
        "7d": 7,
        "1mo": 30,
        "3mo": 90,
        "6mo": 180,
        "1y": 365,
    }

    days = period_days.get(period, 30)
    filtered_history = price_history[-days:] if len(price_history) > days else price_history

    return {
        "symbol": symbol,
        "name": stock_data["name"],
        "period": period,
        "data": filtered_history,
        "trend": "up" if stock_data["price_change"] > 0 else "down",
    }
