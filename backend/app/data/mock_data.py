"""
Mock data for StockPulse AI - Used when live APIs are unavailable
"""
from datetime import datetime, timedelta
import random

# Indian stock data
INDIAN_STOCKS = {
    "TCS.NS": {
        "name": "Tata Consultancy Services",
        "sector": "Information Technology",
        "industry": "IT Services",
        "base_price": 3850.00,
    },
    "RELIANCE.NS": {
        "name": "Reliance Industries",
        "sector": "Energy",
        "industry": "Oil & Gas",
        "base_price": 2450.00,
    },
    "HDFCBANK.NS": {
        "name": "HDFC Bank",
        "sector": "Financial Services",
        "industry": "Banking",
        "base_price": 1650.00,
    },
    "INFY.NS": {
        "name": "Infosys",
        "sector": "Information Technology",
        "industry": "IT Services",
        "base_price": 1520.00,
    },
    "ICICIBANK.NS": {
        "name": "ICICI Bank",
        "sector": "Financial Services",
        "industry": "Banking",
        "base_price": 1050.00,
    },
    "HINDUNILVR.NS": {
        "name": "Hindustan Unilever",
        "sector": "Consumer Goods",
        "industry": "FMCG",
        "base_price": 2580.00,
    },
    "BHARTIARTL.NS": {
        "name": "Bharti Airtel",
        "sector": "Telecom",
        "industry": "Telecommunications",
        "base_price": 1180.00,
    },
    "SBIN.NS": {
        "name": "State Bank of India",
        "sector": "Financial Services",
        "industry": "Banking",
        "base_price": 620.00,
    },
    "BAJFINANCE.NS": {
        "name": "Bajaj Finance",
        "sector": "Financial Services",
        "industry": "NBFC",
        "base_price": 6850.00,
    },
    "WIPRO.NS": {
        "name": "Wipro",
        "sector": "Information Technology",
        "industry": "IT Services",
        "base_price": 480.00,
    },
    "LT.NS": {
        "name": "Larsen & Toubro",
        "sector": "Infrastructure",
        "industry": "Construction",
        "base_price": 3250.00,
    },
    "ASIANPAINT.NS": {
        "name": "Asian Paints",
        "sector": "Consumer Goods",
        "industry": "Paints",
        "base_price": 2850.00,
    },
    "MARUTI.NS": {
        "name": "Maruti Suzuki",
        "sector": "Automobile",
        "industry": "Auto",
        "base_price": 10500.00,
    },
    "TATAMOTORS.NS": {
        "name": "Tata Motors",
        "sector": "Automobile",
        "industry": "Auto",
        "base_price": 720.00,
    },
    "SUNPHARMA.NS": {
        "name": "Sun Pharma",
        "sector": "Healthcare",
        "industry": "Pharmaceuticals",
        "base_price": 1150.00,
    },
}

# Mock market indices
MARKET_INDICES = {
    "nifty_50": 22150.00,
    "bank_nifty": 47250.00,
    "sensex": 72850.00,
}

# AI verdicts templates
AI_VERDICTS = {
    "Promoter/Insider Buying": [
        "Strong insider confidence detected. Promoters are increasing their stake, historically a bullish indicator.",
        "Significant promoter buying activity observed. This often precedes positive corporate developments.",
        "Insider accumulation pattern detected. Management's confidence in future prospects is evident.",
    ],
    "Earnings Beat": [
        "Company exceeded earnings expectations by a significant margin. Strong fundamentals confirmed.",
        "Quarterly results beat street estimates. Revenue and profit growth momentum continues.",
        "Positive earnings surprise indicates operational efficiency and market demand resilience.",
    ],
    "Earnings Miss": [
        "Earnings fell short of expectations. However, management guidance remains optimistic.",
        "Short-term headwinds reflected in results. Long-term fundamentals still intact.",
        "Miss attributed to one-time factors. Core business metrics remain healthy.",
    ],
    "Technical Breakout": [
        "Stock has broken above key resistance levels with strong volume confirmation.",
        "Bullish breakout pattern confirmed. Moving averages aligned positively.",
        "Technical momentum is strong. Price action suggests continuation of uptrend.",
    ],
    "Volume Spike": [
        "Unusual volume activity detected. Smart money appears to be accumulating.",
        "Volume surge indicates institutional interest. Watch for follow-through.",
        "Significant volume breakout from average. Momentum building.",
    ],
}

# AI explanations in simple English
AI_EXPLANATIONS = {
    "Promoter/Insider Buying": [
        "When company insiders buy their own stock, it usually means they believe the company will do well. They know the business better than anyone else.",
        "Think of it like a restaurant owner eating at their own place - it shows confidence. Promoters are putting their money where their mouth is.",
        "Insider buying is like getting a recommendation from someone who knows all the company's secrets. They're betting on success.",
    ],
    "Earnings Beat": [
        "The company made more money than experts predicted. This is like scoring higher than expected on a test - it shows the company is doing well.",
        "Beating earnings means the business is healthier than people thought. Customers are buying, costs are controlled, and profits are growing.",
        "When a company beats expectations, it often leads to more interest from investors who want to own a piece of a successful business.",
    ],
    "Earnings Miss": [
        "The company earned less than expected this quarter. But one bad quarter doesn't always mean trouble - look at the bigger picture.",
        "Short-term setbacks happen. What matters is whether the company can bounce back and fix what went wrong.",
        "Missing earnings can actually create buying opportunities if the problems are temporary and the company's future remains bright.",
    ],
    "Technical Breakout": [
        "The stock price has pushed through a ceiling that was holding it back. Like breaking through a barrier, this often leads to more gains.",
        "Technical patterns are like roadmaps traders follow. A breakout means the road ahead looks clearer for upward movement.",
        "When a stock breaks out with high trading volume, it suggests many investors agree that the price should be higher.",
    ],
    "Volume Spike": [
        "Way more shares than usual are being traded. This often means big investors are making moves, which can signal something important.",
        "Volume is like the heartbeat of a stock. A spike means something has caught the attention of serious money.",
        "High volume confirms that price movements are meaningful, not just random fluctuations.",
    ],
}


def generate_price_history(base_price: float, days: int = 30) -> list:
    """Generate realistic mock price history"""
    history = []
    current_price = base_price * (1 + random.uniform(-0.1, 0.1))

    for i in range(days):
        date = datetime.now() - timedelta(days=days - i)
        daily_change = random.uniform(-0.03, 0.03)
        current_price *= (1 + daily_change)
        history.append({
            "date": date.strftime("%Y-%m-%d"),
            "price": round(current_price, 2),
            "open": round(current_price * (1 + random.uniform(-0.01, 0.01)), 2),
            "high": round(current_price * (1 + random.uniform(0, 0.02)), 2),
            "low": round(current_price * (1 - random.uniform(0, 0.02)), 2),
            "volume": random.randint(1000000, 10000000),
        })

    return history


def get_mock_stock_data(symbol: str) -> dict:
    """Get mock data for a specific stock"""
    if symbol not in INDIAN_STOCKS:
        return None

    stock = INDIAN_STOCKS[symbol]
    base_price = stock["base_price"]
    change_percent = random.uniform(-3, 5)
    current_price = base_price * (1 + change_percent / 100)
    price_change = current_price - base_price

    return {
        "symbol": symbol,
        "name": stock["name"],
        "sector": stock["sector"],
        "industry": stock["industry"],
        "current_price": round(current_price, 2),
        "price_change": round(price_change, 2),
        "price_change_percent": round(change_percent, 2),
        "open_price": round(base_price * (1 + random.uniform(-0.01, 0.01)), 2),
        "high_price": round(current_price * 1.02, 2),
        "low_price": round(current_price * 0.98, 2),
        "volume": random.randint(1000000, 20000000),
        "market_cap": f"₹{random.randint(100, 1500)}K Cr",
        "pe_ratio": round(random.uniform(15, 45), 2),
        "week_52_high": round(current_price * 1.25, 2),
        "week_52_low": round(current_price * 0.75, 2),
        "price_history": generate_price_history(base_price),
    }


def get_mock_market_summary() -> dict:
    """Get mock market indices data"""
    nifty_change = random.uniform(-200, 300)
    bank_nifty_change = random.uniform(-400, 500)
    sensex_change = random.uniform(-500, 800)

    return {
        "nifty_50": round(MARKET_INDICES["nifty_50"] + nifty_change, 2),
        "nifty_change": round(nifty_change, 2),
        "nifty_change_percent": round((nifty_change / MARKET_INDICES["nifty_50"]) * 100, 2),
        "bank_nifty": round(MARKET_INDICES["bank_nifty"] + bank_nifty_change, 2),
        "bank_nifty_change": round(bank_nifty_change, 2),
        "bank_nifty_change_percent": round((bank_nifty_change / MARKET_INDICES["bank_nifty"]) * 100, 2),
        "sensex": round(MARKET_INDICES["sensex"] + sensex_change, 2),
        "sensex_change": round(sensex_change, 2),
        "sensex_change_percent": round((sensex_change / MARKET_INDICES["sensex"]) * 100, 2),
        "market_status": "Open" if datetime.now().hour >= 9 and datetime.now().hour < 16 else "Closed",
    }


def get_random_ai_content(signal_type: str) -> tuple:
    """Get random AI verdict and explanation for a signal type"""
    verdict = random.choice(AI_VERDICTS.get(signal_type, AI_VERDICTS["Technical Breakout"]))
    explanation = random.choice(AI_EXPLANATIONS.get(signal_type, AI_EXPLANATIONS["Technical Breakout"]))
    return verdict, explanation
