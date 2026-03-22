"""
Real market feed connectors for NSE/BSE filings, bulk deals, and regulatory updates.
"""
from __future__ import annotations

from datetime import datetime
from threading import Lock
import os
from typing import Any, Dict, List, Optional
import xml.etree.ElementTree as ET
import json
from urllib.request import Request, urlopen

from ..models.schemas import MarketFeedEvent, MarketFeedStatus
from .persistence import persistence_store


class MarketFeedConnector:
    def __init__(self) -> None:
        self._events: List[MarketFeedEvent] = []
        self._last_refresh_at: Optional[str] = None
        self._last_error: Optional[str] = None
        self._lock = Lock()

    def refresh(self) -> MarketFeedStatus:
        try:
            events: List[MarketFeedEvent] = []
            events.extend(self._fetch_nse_corporate_announcements())
            events.extend(self._fetch_nse_bulk_block_deals())
            events.extend(self._fetch_bse_announcements())
            events.extend(self._fetch_sebi_updates())

            # Remove duplicates by source + headline signature.
            dedup: Dict[str, MarketFeedEvent] = {}
            for event in events:
                key = f"{event.source}|{event.headline}|{event.symbol or ''}"
                if key not in dedup:
                    dedup[key] = event

            ordered = sorted(
                dedup.values(),
                key=lambda item: item.published_at,
                reverse=True,
            )

            # Persist all normalized events for historical queries and restart durability.
            persistence_store.save_market_events(ordered)

            with self._lock:
                self._events = ordered[:300]
                self._last_refresh_at = datetime.now().isoformat()
                self._last_error = None
        except Exception as exc:
            with self._lock:
                self._last_error = str(exc)
                if self._last_refresh_at is None:
                    self._last_refresh_at = datetime.now().isoformat()

        return self.get_status()

    def get_events(self, limit: int = 50, category: Optional[str] = None) -> List[MarketFeedEvent]:
        with self._lock:
            data = self._events
            if category:
                data = [event for event in data if event.category == category]
            return data[:limit]

    def get_status(self) -> MarketFeedStatus:
        with self._lock:
            sources = sorted({event.source for event in self._events})
            return MarketFeedStatus(
                last_refresh_at=self._last_refresh_at,
                total_events=len(self._events),
                available_sources=sources,
                last_error=self._last_error,
            )

    def _fetch_nse_corporate_announcements(self) -> List[MarketFeedEvent]:
        url = os.getenv(
            "NSE_CORP_ANN_URL",
            "https://www.nseindia.com/api/corporate-announcements?index=equities",
        )

        payload = self._fetch_json(url)
        output: List[MarketFeedEvent] = []
        for item in payload[:120]:
            if not isinstance(item, dict):
                continue
            headline = self._pick(item, ["subject", "desc", "headline", "sm_name"]) or "Corporate filing update"
            symbol = self._pick(item, ["symbol", "sm_name", "ticker"])
            raw_url = self._pick(item, ["attchmntFile", "pdfUrl", "url"])
            link = self._normalize_nse_link(raw_url)
            published = self._pick(item, ["broadcastdate", "date", "announcedDate", "corpMeetingDate"]) or datetime.now().isoformat()

            output.append(
                MarketFeedEvent(
                    source="NSE",
                    category="corporate-filing",
                    symbol=symbol,
                    headline=str(headline),
                    url=link,
                    published_at=str(published),
                )
            )
        return output

    def _fetch_nse_bulk_block_deals(self) -> List[MarketFeedEvent]:
        # Endpoint may vary across NSE versions; override through env if needed.
        url = os.getenv(
            "NSE_BULK_DEAL_URL",
            "https://www.nseindia.com/api/block-deal?csv=true",
        )

        payload = self._fetch_json(url)
        output: List[MarketFeedEvent] = []
        for item in payload[:120]:
            if not isinstance(item, dict):
                continue
            symbol = self._pick(item, ["symbol", "symbolName", "name"])
            quantity = self._pick(item, ["quantity", "qty", "tradeQty"]) or ""
            side = self._pick(item, ["buySell", "transactionType"]) or "deal"
            price = self._pick(item, ["price", "tradePrice"]) or ""
            headline = f"{side} bulk/block deal in {symbol or 'NSE stock'} | Qty: {quantity} | Price: {price}".strip()
            published = self._pick(item, ["date", "tradeDate", "timestamp"]) or datetime.now().isoformat()

            output.append(
                MarketFeedEvent(
                    source="NSE",
                    category="bulk-block-deal",
                    symbol=symbol,
                    headline=headline,
                    url="https://www.nseindia.com/companies-listing/corporate-filings-block-deals",
                    published_at=str(published),
                )
            )
        return output

    def _fetch_bse_announcements(self) -> List[MarketFeedEvent]:
        url = os.getenv(
            "BSE_ANNOUNCEMENT_RSS_URL",
            "https://www.bseindia.com/xml-data/corpfiling/ann.xml",
        )
        return self._parse_rss(url, source="BSE", category="bse-announcement")

    def _fetch_sebi_updates(self) -> List[MarketFeedEvent]:
        url = os.getenv(
            "SEBI_RSS_URL",
            "https://www.sebi.gov.in/sebirss.xml",
        )
        return self._parse_rss(url, source="SEBI", category="regulatory-update")

    def _parse_rss(self, url: str, source: str, category: str) -> List[MarketFeedEvent]:
        try:
            text = self._fetch_text(url)
            if not text:
                return []
            root = ET.fromstring(text)
        except Exception:
            return []

        output: List[MarketFeedEvent] = []
        for item in root.findall(".//item")[:100]:
            title = (item.findtext("title") or "Update").strip()
            link = (item.findtext("link") or "").strip() or None
            pub_date = (item.findtext("pubDate") or datetime.now().isoformat()).strip()

            output.append(
                MarketFeedEvent(
                    source=source,
                    category=category,
                    symbol=None,
                    headline=title,
                    url=link,
                    published_at=pub_date,
                )
            )
        return output

    def _fetch_json(self, url: str) -> List[Any]:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept": "application/json,text/plain,*/*",
            "Accept-Language": "en-US,en;q=0.9",
            "Referer": "https://www.nseindia.com/",
        }

        try:
            # Warm-up request helps NSE anti-bot checks in some regions.
            self._fetch_text("https://www.nseindia.com", headers=headers)
            body = self._fetch_text(url, headers=headers)
            if not body:
                return []
            data = json.loads(body)
            if isinstance(data, list):
                return data
            if isinstance(data, dict):
                for key in ("data", "announcements", "rows", "results"):
                    value = data.get(key)
                    if isinstance(value, list):
                        return value
            return []
        except Exception:
            return []

    def _fetch_text(self, url: str, headers: Optional[Dict[str, str]] = None) -> Optional[str]:
        try:
            request = Request(url, headers=headers or {})
            with urlopen(request, timeout=12) as response:
                return response.read().decode("utf-8", errors="ignore")
        except Exception:
            return None

    def _pick(self, item: Dict[str, Any], keys: List[str]) -> Optional[str]:
        for key in keys:
            if key in item and item[key] not in (None, ""):
                return str(item[key])
        return None

    def _normalize_nse_link(self, raw_url: Optional[str]) -> Optional[str]:
        if not raw_url:
            return None
        raw = str(raw_url).strip()
        if raw.startswith("http"):
            return raw
        if raw.startswith("/"):
            return f"https://www.nseindia.com{raw}"
        return f"https://www.nseindia.com/{raw}"


market_feed_connector = MarketFeedConnector()
