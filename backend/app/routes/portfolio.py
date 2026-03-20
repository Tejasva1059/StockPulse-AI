"""
Portfolio routes for StockPulse AI API
"""
from fastapi import APIRouter
from typing import List

from ..services.signal_generator import signal_generator
from ..models.schemas import PortfolioInput, PortfolioResponse, Signal

router = APIRouter(prefix="/portfolio", tags=["portfolio"])


@router.post("", response_model=PortfolioResponse)
async def set_portfolio(portfolio: PortfolioInput):
    """
    Store user's portfolio for personalized alerts.
    """
    signal_generator.set_portfolio(portfolio.stocks)

    # Get alerts for the new portfolio
    alerts = signal_generator.get_portfolio_alerts()

    return PortfolioResponse(
        message=f"Portfolio updated with {len(portfolio.stocks)} stocks",
        stocks=signal_generator.get_portfolio(),
        alerts=alerts,
    )


@router.get("", response_model=List[str])
async def get_portfolio():
    """
    Get current user portfolio.
    """
    return signal_generator.get_portfolio()


@router.get("/alerts", response_model=List[Signal])
async def get_portfolio_alerts():
    """
    Get trading signals for portfolio stocks.
    """
    return signal_generator.get_portfolio_alerts()


@router.delete("")
async def clear_portfolio():
    """
    Clear user portfolio.
    """
    signal_generator.set_portfolio([])
    return {"message": "Portfolio cleared"}
