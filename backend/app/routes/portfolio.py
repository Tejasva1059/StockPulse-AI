"""
Portfolio routes for StockPulse AI API
"""
from fastapi import APIRouter, Depends
from typing import List

from ..services.signal_generator import signal_generator
from ..models.schemas import PortfolioInput, PortfolioResponse, Signal
from ..services.auth import get_optional_current_user, CurrentUser
from ..services.persistence import persistence_store

router = APIRouter(prefix="/portfolio", tags=["portfolio"])


@router.post("", response_model=PortfolioResponse)
async def set_portfolio(
    portfolio: PortfolioInput,
    user: CurrentUser = Depends(get_optional_current_user),
):
    """
    Store user's portfolio for personalized alerts.
    """
    normalized = [
        s if s.endswith('.NS') or s.endswith('.BO') else f"{s}.NS"
        for s in portfolio.stocks
    ]
    persistence_store.set_user_portfolio(user.user_id, normalized)

    # Get alerts for the new portfolio
    alerts = signal_generator.get_portfolio_alerts(normalized)

    return PortfolioResponse(
        message=f"Portfolio updated with {len(portfolio.stocks)} stocks",
        stocks=persistence_store.get_user_portfolio(user.user_id),
        alerts=alerts,
    )


@router.get("", response_model=List[str])
async def get_portfolio(user: CurrentUser = Depends(get_optional_current_user)):
    """
    Get current user portfolio.
    """
    return persistence_store.get_user_portfolio(user.user_id)


@router.get("/alerts", response_model=List[Signal])
async def get_portfolio_alerts(user: CurrentUser = Depends(get_optional_current_user)):
    """
    Get trading signals for portfolio stocks.
    """
    portfolio = persistence_store.get_user_portfolio(user.user_id)
    return signal_generator.get_portfolio_alerts(portfolio)


@router.delete("")
async def clear_portfolio(user: CurrentUser = Depends(get_optional_current_user)):
    """
    Clear user portfolio.
    """
    persistence_store.clear_user_portfolio(user.user_id)
    return {"message": "Portfolio cleared"}
