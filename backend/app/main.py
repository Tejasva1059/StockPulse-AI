"""
StockPulse AI - Main FastAPI Application
Opportunity Radar for Indian Investors
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging
import os
import asyncio

from .routes import signals, stocks, portfolio, auth
from .services.opportunity_radar import opportunity_radar
from .services.market_feeds import market_feed_connector
from .services.persistence import persistence_store

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
radar_task: asyncio.Task | None = None


def get_allowed_origins() -> list[str]:
    """Read allowed CORS origins from environment with safe local defaults."""
    origins_raw = os.getenv("ALLOWED_ORIGINS", "")
    if origins_raw.strip():
        return [origin.strip() for origin in origins_raw.split(",") if origin.strip()]

    return [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

# Create FastAPI app
app = FastAPI(
    title="StockPulse AI",
    description="AI-powered Opportunity Radar for Indian Investors",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(signals.router, prefix="/api")
app.include_router(stocks.router, prefix="/api")
app.include_router(portfolio.router, prefix="/api")
app.include_router(auth.router, prefix="/api")


@app.get("/")
async def root():
    """Root endpoint - API health check"""
    return {
        "name": "StockPulse AI",
        "version": "1.0.0",
        "status": "running",
        "description": "AI-powered Opportunity Radar for Indian Investors",
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.on_event("startup")
async def startup_event():
    """Application startup event"""
    global radar_task
    logger.info("🚀 StockPulse AI API starting up...")
    logger.info("📊 Ready to generate signals for Indian stocks")

    persistence_store.init_db()
    logger.info("💾 Persistence ready at %s", persistence_store.db_path)

    # Prime an initial scan so the radar API has immediate data.
    market_feed_connector.refresh()
    opportunity_radar.run_scan(limit=25)

    interval_seconds = int(os.getenv("RADAR_SCAN_INTERVAL_SEC", "900"))

    async def radar_loop() -> None:
        while True:
            await asyncio.sleep(max(60, interval_seconds))
            market_feed_connector.refresh()
            opportunity_radar.run_scan(limit=25)

    radar_task = asyncio.create_task(radar_loop())
    logger.info("🛰️ Opportunity Radar scheduler started (interval=%ss)", max(60, interval_seconds))


@app.on_event("shutdown")
async def shutdown_event():
    """Application shutdown event"""
    global radar_task

    if radar_task:
        radar_task.cancel()
        try:
            await radar_task
        except asyncio.CancelledError:
            pass
        radar_task = None

    logger.info("👋 StockPulse AI API shutting down...")
