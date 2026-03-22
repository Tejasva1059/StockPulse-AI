"""
Data Fetcher Service - Fetches stock data from Yahoo Finance or uses mock data
"""
import yfinance as yf
from datetime import datetime, timedelta
from typing import Optional, Dict, List
import logging

from ..data.mock_data import (
    get_mock_stock_data,
    get_mock_market_summary,
    generate_price_history,
    INDIAN_STOCKS,
)

logger = logging.getLogger(__name__)


class DataFetcher:
    """Service to fetch stock market data"""

    def __init__(self, use_mock: bool = False):
        self.use_mock = use_mock

    def get_stock_data(self, symbol: str) -> Optional[Dict]:
        """Fetch stock data from Yahoo Finance or mock"""
        if self.use_mock:
            return get_mock_stock_data(symbol)

        try:
            # Ensure symbol has .NS suffix for NSE stocks
            if not symbol.endswith('.NS') and not symbol.endswith('.BO'):
                symbol = f"{symbol}.NS"

            ticker = yf.Ticker(symbol)
            info = ticker.info

            # Get price history
            hist = ticker.history(period="1mo")

            if hist.empty:
                logger.warning(f"No data found for {symbol}, using mock data")
                return get_mock_stock_data(symbol)

            # Calculate price changes
            current_price = hist['Close'].iloc[-1] if len(hist) > 0 else 0
            prev_close = hist['Close'].iloc[-2] if len(hist) > 1 else current_price
            price_change = current_price - prev_close
            price_change_percent = (price_change / prev_close * 100) if prev_close > 0 else 0

            # Build price history
            price_history = []
            for date, row in hist.iterrows():
                price_history.append({
                    "date": date.strftime("%Y-%m-%d"),
                    "price": round(row['Close'], 2),
                    "open": round(row['Open'], 2),
                    "high": round(row['High'], 2),
                    "low": round(row['Low'], 2),
                    "volume": int(row['Volume']),
                })

            return {
                "symbol": symbol,
                "name": info.get('longName', info.get('shortName', symbol)),
                "sector": info.get('sector', 'Unknown'),
                "industry": info.get('industry', 'Unknown'),
                "current_price": round(current_price, 2),
                "price_change": round(price_change, 2),
                "price_change_percent": round(price_change_percent, 2),
                "open_price": round(hist['Open'].iloc[-1], 2),
                "high_price": round(hist['High'].iloc[-1], 2),
                "low_price": round(hist['Low'].iloc[-1], 2),
                "volume": int(hist['Volume'].iloc[-1]),
                "market_cap": self._format_market_cap(info.get('marketCap', 0)),
                "pe_ratio": info.get('trailingPE'),
                "week_52_high": info.get('fiftyTwoWeekHigh', current_price * 1.25),
                "week_52_low": info.get('fiftyTwoWeekLow', current_price * 0.75),
                "price_history": price_history,
            }

        except Exception as e:
            logger.error(f"Error fetching data for {symbol}: {e}")
            return get_mock_stock_data(symbol)

    def get_market_summary(self) -> Dict:
        """Fetch market indices data"""
        if self.use_mock:
            return get_mock_market_summary()

        try:
            # Fetch NIFTY 50
            nifty = yf.Ticker("^NSEI")
            nifty_hist = nifty.history(period="2d")

            # Fetch Bank NIFTY
            bank_nifty = yf.Ticker("^NSEBANK")
            bank_nifty_hist = bank_nifty.history(period="2d")

            # Fetch SENSEX
            sensex = yf.Ticker("^BSESN")
            sensex_hist = sensex.history(period="2d")

            def calculate_change(hist):
                if len(hist) >= 2:
                    current = hist['Close'].iloc[-1]
                    prev = hist['Close'].iloc[-2]
                    change = current - prev
                    change_percent = (change / prev * 100) if prev > 0 else 0
                    return current, change, change_percent
                elif len(hist) == 1:
                    return hist['Close'].iloc[-1], 0, 0
                return 0, 0, 0

            nifty_val, nifty_change, nifty_pct = calculate_change(nifty_hist)
            bank_val, bank_change, bank_pct = calculate_change(bank_nifty_hist)
            sensex_val, sensex_change, sensex_pct = calculate_change(sensex_hist)

            # Determine market status
            now = datetime.now()
            market_open = now.hour >= 9 and now.hour < 16 and now.weekday() < 5

            return {
                "nifty_50": round(nifty_val, 2),
                "nifty_change": round(nifty_change, 2),
                "nifty_change_percent": round(nifty_pct, 2),
                "bank_nifty": round(bank_val, 2),
                "bank_nifty_change": round(bank_change, 2),
                "bank_nifty_change_percent": round(bank_pct, 2),
                "sensex": round(sensex_val, 2),
                "sensex_change": round(sensex_change, 2),
                "sensex_change_percent": round(sensex_pct, 2),
                "market_status": "Open" if market_open else "Closed",
            }

        except Exception as e:
            logger.error(f"Error fetching market summary: {e}")
            return get_mock_market_summary()

    def get_price_history(self, symbol: str, period: str = "1y") -> List[Dict]:
        """Fetch historical OHLCV series for pattern analysis."""
        if self.use_mock:
            if symbol not in INDIAN_STOCKS and not symbol.endswith('.NS') and not symbol.endswith('.BO'):
                symbol = f"{symbol}.NS"
            stock = INDIAN_STOCKS.get(symbol)
            if not stock:
                return []
            return generate_price_history(stock["base_price"], days=260)

        try:
            if not symbol.endswith('.NS') and not symbol.endswith('.BO'):
                symbol = f"{symbol}.NS"

            ticker = yf.Ticker(symbol)
            hist = ticker.history(period=period)
            if hist.empty:
                logger.warning(f"No historical series found for {symbol}, using mock history")
                stock = INDIAN_STOCKS.get(symbol)
                return generate_price_history(stock["base_price"], days=260) if stock else []

            output: List[Dict] = []
            for date, row in hist.iterrows():
                output.append({
                    "date": date.strftime("%Y-%m-%d"),
                    "price": round(float(row["Close"]), 2),
                    "open": round(float(row["Open"]), 2),
                    "high": round(float(row["High"]), 2),
                    "low": round(float(row["Low"]), 2),
                    "volume": int(row["Volume"]),
                })
            return output
        except Exception as e:
            logger.error(f"Error fetching historical series for {symbol}: {e}")
            stock = INDIAN_STOCKS.get(symbol)
            return generate_price_history(stock["base_price"], days=260) if stock else []

    def get_all_stocks(self) -> List[str]:
        """Get list of all tracked stock symbols"""
        return list(INDIAN_STOCKS.keys())

    def _format_market_cap(self, market_cap: int) -> str:
        """Format market cap in Indian notation (Crores)"""
        if market_cap == 0:
            return "N/A"

        crores = market_cap / 10000000  # 1 Crore = 10 Million

        if crores >= 100000:
            return f"₹{crores/100000:.1f}L Cr"
        elif crores >= 1000:
            return f"₹{crores/1000:.1f}K Cr"
        else:
            return f"₹{crores:.0f} Cr"


# Singleton instance
data_fetcher = DataFetcher(use_mock=True)  # Set to False to use live data
