# StockPulse AI - Opportunity Radar for Indian Investors

An AI-powered stock market signal detection system that scans market data and converts it into actionable insights for retail investors. Built with a Zerodha Kite-inspired dark theme UI.

![StockPulse AI](https://via.placeholder.com/800x400/111111/00D09C?text=StockPulse+AI)

## Features

### Core Features
- **Opportunity Radar**: Real-time scanning for trading opportunities across Indian stocks
- **Multi-Signal Detection**:
  - Promoter/Insider Buying
  - Earnings Beat/Miss
  - Technical Breakout
  - Volume Spike
  - Bullish/Bearish Patterns

### AI-Powered Analysis
- **AI Verdict**: Professional analysis explaining signal significance
- **Simple Explanations**: Plain English explanations for retail investors
- **Suggested Actions**: Buy / Watch / Hold / Avoid recommendations
- **Historical Insights**: Success rates and average returns from similar patterns

### Personalization
- **Portfolio Management**: Add your stocks for personalized alerts
- **Portfolio Alerts**: Highlighted signals for your watchlist
- **Risk Assessment**: Low/Medium/High risk categorization

### UI/UX
- **Zerodha Kite-Inspired Design**: Dark theme, minimal, professional
- **Real-time Market Data**: NIFTY 50, Bank NIFTY, SENSEX live updates
- **Interactive Charts**: 7-day, 1-month, 3-month price charts
- **Responsive Detail Panel**: Click-to-expand signal details

---

## Tech Stack

### Frontend
- **React** (Vite) - Fast, modern React setup
- **Tailwind CSS** - Utility-first styling
- **Chart.js** + react-chartjs-2 - Interactive price charts
- **Lucide React** - Beautiful icons
- **React Router** - Client-side routing

### Backend
- **Python FastAPI** - High-performance API
- **Pydantic** - Data validation
- **yfinance** - Yahoo Finance data (with mock fallback)
- **OpenAI API** - AI-powered insights (with mock fallback)

---

## Project Structure

```
stockpulse-ai/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx          # Navigation sidebar
│   │   │   ├── TopBar.jsx           # Market summary bar
│   │   │   ├── SignalCard.jsx       # Signal display card
│   │   │   ├── DetailPanel.jsx      # Detailed signal view
│   │   │   ├── StockChart.jsx       # Price chart component
│   │   │   ├── PortfolioManager.jsx # Portfolio management
│   │   │   ├── MarketSummary.jsx    # Market overview widget
│   │   │   ├── Loading.jsx          # Loading spinner
│   │   │   └── EmptyState.jsx       # Empty state display
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx        # Main opportunity radar
│   │   │   ├── Alerts.jsx           # All alerts view
│   │   │   └── Portfolio.jsx        # Portfolio management page
│   │   ├── services/
│   │   │   └── api.js               # API client
│   │   ├── App.jsx                  # Main app component
│   │   ├── main.jsx                 # Entry point
│   │   └── index.css                # Global styles
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI application
│   │   ├── routes/
│   │   │   ├── signals.py           # Signal endpoints
│   │   │   ├── stocks.py            # Stock data endpoints
│   │   │   └── portfolio.py         # Portfolio endpoints
│   │   ├── services/
│   │   │   ├── signal_generator.py  # Signal detection logic
│   │   │   ├── ai_engine.py         # AI insight generation
│   │   │   └── data_fetcher.py      # Market data fetching
│   │   ├── models/
│   │   │   └── schemas.py           # Pydantic models
│   │   └── data/
│   │       └── mock_data.py         # Mock data for demo
│   ├── requirements.txt
│   └── run.py                       # Run script
│
└── README.md
```

---

## API Endpoints

### Signals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/signals` | Get all trading signals |
| GET | `/api/signals/portfolio` | Get portfolio-specific alerts |
| GET | `/api/signals/market-summary` | Get market indices data |
| GET | `/api/signals/why-matters/{id}` | Get "Why This Matters" explanation |

### Stocks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stock/{symbol}` | Get detailed stock data |
| GET | `/api/stock/{symbol}/chart` | Get chart data for stock |

### Portfolio
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/portfolio` | Set user portfolio |
| GET | `/api/portfolio` | Get current portfolio |
| GET | `/api/portfolio/alerts` | Get portfolio alerts |
| DELETE | `/api/portfolio` | Clear portfolio |

---

## Setup & Installation

### Prerequisites
- Node.js 18+
- Python 3.9+
- npm or yarn

### Backend Setup

```bash
# Navigate to backend directory
cd stockpulse-ai/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Set OpenAI API key for real AI insights
set OPENAI_API_KEY=your_api_key_here  # Windows
export OPENAI_API_KEY=your_api_key_here  # macOS/Linux

# Run the server (recommended)
python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

Backend will start at: `http://127.0.0.1:8001`
API docs available at: `http://127.0.0.1:8001/docs`

### Frontend Setup

```bash
# Navigate to frontend directory (new terminal)
cd stockpulse-ai/frontend

# Install dependencies
npm install

# Start development server
npm run dev -- --host 127.0.0.1 --port 5173
```

Frontend will start at: `http://127.0.0.1:5173`

### Quick Run (Windows PowerShell)

Use two terminals.

Terminal 1 (Backend):

```powershell
cd "C:\Users\tejas\OneDrive\Desktop\ET HACKATHON\stockpulse-ai\backend"
.\venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

Terminal 2 (Frontend):

```powershell
cd "C:\Users\tejas\OneDrive\Desktop\ET HACKATHON\stockpulse-ai\frontend"
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

If port 5173 is busy:

```powershell
npm run dev -- --host 127.0.0.1 --port 5174
```

---

## Demo Walkthrough

### 1. Dashboard (Home)
- View all active trading signals
- See market summary (NIFTY, Bank NIFTY, SENSEX)
- Filter by: All Signals, High Confidence, Portfolio Only
- Click any card to see detailed analysis on the right panel

### 2. Signal Details
- View price chart (7d / 1mo / 3mo)
- See all active signals for the stock
- Review confidence score and risk level
- Read AI Verdict and Simple Explanation
- Click "Why This Matters" for deeper insight

### 3. Alerts Page
- View all signals sorted by confidence/risk/time
- Filter by risk level (Low/Medium/High)
- Quick stats for risk distribution

### 4. Portfolio Page
- Add stocks to your watchlist (e.g., TCS, RELIANCE, HDFC Bank)
- Quick add popular stocks with one click
- View personalized alerts for your portfolio
- Portfolio alerts are highlighted with lightning bolt icon

---

## Sample Data

The system includes realistic mock data for 15 major Indian stocks:
- TCS, Reliance, HDFC Bank, Infosys, ICICI Bank
- Hindustan Unilever, Bharti Airtel, SBI, Bajaj Finance
- Wipro, L&T, Asian Paints, Maruti, Tata Motors, Sun Pharma

Each stock can generate multiple signal types with:
- Confidence scores (30-95%)
- Risk levels (Low/Medium/High)
- Historical success rates
- AI-generated verdicts and explanations

---

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | OpenAI API key for real AI insights | No (uses mock) |

---

## Design Philosophy

### Zerodha Kite-Inspired UI
- **Dark Theme**: #000 background, #111 cards
- **Primary Color**: #00D09C (Zerodha green)
- **Minimal Design**: Clean typography, no visual clutter
- **Professional Look**: No flashy gradients or animations

### Signal Card Design
- Stock name and symbol at top
- Current price with change percentage
- Signal type tags
- Confidence score and risk level
- Historical insight at bottom

---

## Future Enhancements

- [ ] Real-time WebSocket updates
- [ ] Email/Push notifications
- [ ] Multiple watchlists
- [ ] Export signals to CSV
- [ ] Mobile app
- [ ] Social sharing
- [ ] Backtesting module

---

## Contributing

This is a hackathon project. Feel free to fork and enhance!

---

## License

MIT License - Use freely for learning and demonstration.

---

## Credits

Built for ET Hackathon 2024
- UI inspired by Zerodha Kite
- Market data from Yahoo Finance
- AI insights from OpenAI GPT

---

**Note**: This is a demonstration product for educational purposes. Not intended for actual trading decisions. Always consult a financial advisor before making investment decisions.
