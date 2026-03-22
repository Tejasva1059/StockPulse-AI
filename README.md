# StockPulse AI - Opportunity Radar for Indian Investors

An AI-powered stock market signal detection system that scans market data and converts it into actionable insights for retail investors. Built with a Zerodha Kite-inspired dark theme UI.


## Features

### Core Features
- **Opportunity Radar (Continuous)**: Background scan loop with ranked daily alerts and missed-opportunity surfacing
- **Multi-Signal Detection Engine**:
  - Promoter/Insider Buying
  - Earnings Beat/Miss
  - Technical Breakout
  - Volume Spike
  - Bullish/Bearish Patterns
- **Market Mood Indicator**: Aggregated bullish/bearish breadth + index movement context

### AI-Powered Analysis
- **AI Verdict**: Professional analysis explaining signal significance
- **Simple Explanations**: Plain English explanations for retail investors
- **Pro Analysis Mode**: Detailed analyst-style interpretation with technical + valuation context
- **Why Not Engine**: Risk-first counter-view before taking action
- **Suggested Actions**: Buy / Watch / Hold / Avoid recommendations
- **Historical Insights**: Success rates and average returns from similar patterns
- **Source Attribution**: Signal-level source tags for transparency

### Chart Pattern Intelligence
- **Stock-Specific Backtesting**: Pattern outcomes computed from each stock's own historical series
- **Pattern Coverage**:
  - Breakout
  - Reversal
  - Support Bounce
  - Momentum Divergence
- **Backtest Metrics**: Hit rate, average return, median return, best/worst case, sample count

### Market Chat (Next Gen)
- **Portfolio-Aware Responses**: Prioritizes opportunities matching your watchlist
- **Multi-Step Analysis Trace**: Query interpretation, retrieval, and ranking steps
- **Source-Cited Answers**: Citation chips shown in UI for explainability

### Personalization
- **Portfolio Management**: Add your stocks for personalized alerts
- **Portfolio Alerts**: Highlighted signals for your watchlist
- **Risk Assessment**: Low/Medium/High risk categorization

### AI Market Video Engine
- **Auto Storyboard (30-90s)**: Generates headline, narration script, and timed scenes
- **Visual Segments Included**:
  - Race-chart style opportunity snapshot
  - Sector rotation summary
  - FII/DII flow narrative
  - IPO tracker highlights
- **One-Click UI Flow**: Generate and preview video pack from Market Trends page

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
| GET | `/api/signals/pattern-intelligence/{symbol}` | Stock-specific pattern detection + backtested hit rates |
| GET | `/api/signals/market-events` | Normalized NSE/BSE/SEBI market events |
| GET | `/api/signals/market-events/history` | Persisted market events history with source/category filters |
| GET | `/api/signals/market-events/status` | Market feed connector status |
| POST | `/api/signals/market-events/refresh` | Force refresh of external market feeds |
| GET | `/api/signals/history` | Persisted signal snapshots from radar scans |
| GET | `/api/signals/opportunity-radar/history` | Persisted radar run history (counts + timestamps) |
| POST | `/api/signals/chat` | Portfolio-aware market chat with source citations |
| POST | `/api/signals/video-engine/generate` | Generate 30-90s AI market video storyboard package |

### Stocks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stock/{symbol}` | Get detailed stock data |
| GET | `/api/stock/{symbol}/chart` | Get chart data for stock |

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user account and receive bearer token |
| POST | `/api/auth/login` | Login and receive bearer token |
| GET | `/api/auth/me` | Get current authenticated user |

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
- Run Market Chat search and review source-cited response chips
- Click any card to see detailed analysis on the right panel

### 2. Signal Details
- View price chart (7d / 1mo / 3mo)
- See all active signals for the stock
- Review confidence score and risk level
- Read AI Verdict, Beginner explanation, and Pro explanation
- Review Why Not (risk intelligence) before action
- Inspect Chart Pattern Intelligence with stock-specific backtest metrics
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

### 5. Market Trends Page
- Review market trend health and top conviction leaders
- Generate AI Market Video pack (headline + script + timed scenes)
- Demo FII/DII flow, sector rotation, and IPO tracker segments

---

## 5-Minute Demo Script (Presentation Ready)

### Minute 0-1: Problem and Product
- Retail investors face data overload and late reaction cycles.
- StockPulse AI converts noisy data into actionable, risk-aware opportunities.

### Minute 1-2: Opportunity Radar
- Show the Dashboard with active signals and market mood.
- Highlight confidence score, one-line insight, and suggested action.

### Minute 2-3: Deep Explainability
- Open a signal in Detail Panel.
- Walk through Why Not risks, source tags, and pattern backtest stats.

### Minute 3-4: Market Chat
- Ask: "Show bullish high-confidence opportunities in my portfolio".
- Show multi-step interpretation and source-cited output.

### Minute 4-5: AI Video Engine
- Open Market Trends and generate a 60-second video pack.
- Present auto-script scenes: race chart, sector rotation, FII/DII, IPO tracker.
- Close with: "From signals to explainability to content generation, end-to-end intelligence layer achieved."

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
| `ALLOWED_ORIGINS` | Comma-separated frontend origins for backend CORS (for example: `https://your-app.vercel.app`) | Yes (for production) |
| `VITE_API_BASE_URL` | Frontend API base URL (for example: `https://your-backend.onrender.com/api`) | Yes (for production) |
| `RADAR_SCAN_INTERVAL_SEC` | Radar refresh interval in seconds (default 900) | No |
| `NSE_CORP_ANN_URL` | Override NSE corporate announcements endpoint | No |
| `NSE_BULK_DEAL_URL` | Override NSE bulk/block deals endpoint | No |
| `BSE_ANNOUNCEMENT_RSS_URL` | Override BSE announcement RSS endpoint | No |
| `SEBI_RSS_URL` | Override SEBI regulatory RSS endpoint | No |
| `APP_DB_PATH` | SQLite file path for persistence (default: `backend/app/data/stockpulse.db`) | No |
| `AUTH_SECRET_KEY` | HMAC secret used to sign auth bearer tokens | No |
| `AUTH_TOKEN_TTL_HOURS` | Auth token expiration in hours (default 24) | No |

### Auth Usage

- Include header for user-scoped portfolio endpoints:
  - `Authorization: Bearer <token>`
- If no token is provided, backend uses demo fallback user (`demo-user`) for compatibility.

### Production Deploy Notes (Vercel + Render/Railway)

Backend (Render or Railway):

- Set `ALLOWED_ORIGINS` to your Vercel URL.
- Start command: `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT`

Frontend (Vercel):

- Set `VITE_API_BASE_URL` to your backend public URL with `/api` suffix.
- Example: `https://your-backend.onrender.com/api`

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
