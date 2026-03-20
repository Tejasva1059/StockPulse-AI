"""
What-If Simulator - Simulates investment outcomes based on past signals
"""
import random
from datetime import datetime, timedelta
from typing import Optional
from ..models.schemas import SimulationInput, SimulationResult
from ..data.mock_data import INDIAN_STOCKS


class WhatIfSimulator:
    """Service for simulating hypothetical investment outcomes"""

    def simulate_investment(
        self,
        stock_symbol: str,
        investment_amount: float,
        entry_date: Optional[str] = None
    ) -> SimulationResult:
        """Simulate what would have happened if you invested"""

        # Normalize symbol
        if not stock_symbol.endswith('.NS') and not stock_symbol.endswith('.BO'):
            symbol = f"{stock_symbol}.NS"
        else:
            symbol = stock_symbol

        # Get stock data
        stock_info = INDIAN_STOCKS.get(symbol, {
            "name": stock_symbol,
            "base_price": 1000.0,
        })

        # Determine entry date window
        if entry_date:
            try:
                entry_dt = datetime.strptime(entry_date, "%Y-%m-%d")
            except:
                entry_dt = datetime.now() - timedelta(days=random.randint(30, 90))
        else:
            entry_dt = datetime.now() - timedelta(days=random.randint(30, 90))

        # Calculate holding period
        holding_days = (datetime.now() - entry_dt).days
        holding_days = max(1, min(holding_days, 365))  # Cap at 1 year

        # Build deterministic pseudo-random generator per input for repeatable demo behavior.
        seed = f"{symbol}:{investment_amount:.2f}:{entry_dt.strftime('%Y-%m-%d')}"
        rng = random.Random(seed)

        # Simulated entry price (based on base price with bounded variance)
        base_price = stock_info.get("base_price", 1000.0)
        entry_price = base_price * rng.uniform(0.9, 1.0)

        # Geometric random walk with positive long-term drift and bounded volatility.
        annual_drift = rng.uniform(0.08, 0.22)
        daily_drift = annual_drift / 252
        daily_volatility = rng.uniform(0.01, 0.02)

        current_price = entry_price
        for _ in range(holding_days):
            shock = rng.gauss(0, daily_volatility)
            current_price *= (1 + daily_drift + shock)

        current_price = max(1.0, current_price)

        # Calculate investment metrics
        shares_bought = investment_amount / entry_price
        current_value = shares_bought * current_price
        profit_loss = current_value - investment_amount
        profit_loss_percent = ((current_value - investment_amount) / investment_amount) * 100

        # Annualized return
        if holding_days > 0:
            annualized = ((current_value / investment_amount) ** (365 / holding_days) - 1) * 100
        else:
            annualized = 0

        # Simulate Nifty comparison
        nifty_daily_return = rng.uniform(-0.0005, 0.0015)
        nifty_return = ((1 + nifty_daily_return) ** holding_days - 1) * 100

        # Generate verdict
        if profit_loss_percent > 20:
            verdict = "Excellent! Your signal-based investment significantly outperformed the market."
        elif profit_loss_percent > 10:
            verdict = "Great! The signal proved accurate with solid returns."
        elif profit_loss_percent > 0:
            verdict = "Good! You made a profit, though returns were modest."
        elif profit_loss_percent > -5:
            verdict = "Neutral. Minor loss, but within normal market volatility."
        else:
            verdict = "This signal didn't work out. Always use stop losses to limit downside."

        return SimulationResult(
            stock_symbol=symbol,
            stock_name=stock_info.get("name", stock_symbol),
            investment_amount=investment_amount,
            entry_price=round(entry_price, 2),
            entry_date=entry_dt.strftime("%Y-%m-%d"),
            current_price=round(current_price, 2),
            current_value=round(current_value, 2),
            profit_loss=round(profit_loss, 2),
            profit_loss_percent=round(profit_loss_percent, 2),
            holding_period_days=holding_days,
            annualized_return=round(annualized, 2),
            comparison_nifty=round(nifty_return, 2),
            verdict=verdict,
        )

    def simulate_portfolio(
        self,
        stocks: list,
        investment_per_stock: float
    ) -> dict:
        """Simulate investment across multiple stocks"""

        results = []
        total_investment = 0
        total_current_value = 0

        for stock in stocks:
            result = self.simulate_investment(stock, investment_per_stock)
            results.append(result)
            total_investment += investment_per_stock
            total_current_value += result.current_value

        total_profit_loss = total_current_value - total_investment
        total_return_pct = (total_profit_loss / total_investment) * 100 if total_investment > 0 else 0

        return {
            "individual_results": results,
            "total_investment": round(total_investment, 2),
            "total_current_value": round(total_current_value, 2),
            "total_profit_loss": round(total_profit_loss, 2),
            "total_return_percent": round(total_return_pct, 2),
            "best_performer": max(results, key=lambda x: x.profit_loss_percent).stock_name,
            "worst_performer": min(results, key=lambda x: x.profit_loss_percent).stock_name,
        }


# Singleton instance
simulator = WhatIfSimulator()
