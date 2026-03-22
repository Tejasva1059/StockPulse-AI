"""
SQLite-backed persistence for market events, radar runs, and signal snapshots.
"""
from __future__ import annotations

from datetime import datetime
from threading import Lock
import json
import os
import sqlite3
from typing import Any, Dict, List, Optional


class PersistenceStore:
    def __init__(self) -> None:
        default_path = os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "data", "stockpulse.db")
        )
        self._db_path = os.getenv("APP_DB_PATH", default_path)
        self._lock = Lock()

    @property
    def db_path(self) -> str:
        return self._db_path

    def init_db(self) -> None:
        os.makedirs(os.path.dirname(self._db_path), exist_ok=True)
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS radar_runs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    scanned_at TEXT NOT NULL,
                    total_signals INTEGER NOT NULL,
                    total_alerts INTEGER NOT NULL,
                    market_event_count INTEGER NOT NULL,
                    notes TEXT
                );

                CREATE TABLE IF NOT EXISTS signal_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    run_id INTEGER NOT NULL,
                    signal_id TEXT,
                    stock_symbol TEXT NOT NULL,
                    stock_name TEXT NOT NULL,
                    confidence_score INTEGER NOT NULL,
                    sentiment TEXT NOT NULL,
                    risk_level TEXT NOT NULL,
                    suggested_action TEXT NOT NULL,
                    trigger TEXT,
                    one_line_insight TEXT,
                    detected_at TEXT NOT NULL,
                    sources_json TEXT,
                    FOREIGN KEY(run_id) REFERENCES radar_runs(id)
                );

                CREATE TABLE IF NOT EXISTS radar_alert_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    run_id INTEGER NOT NULL,
                    alert_id TEXT,
                    stock_symbol TEXT NOT NULL,
                    stock_name TEXT NOT NULL,
                    trigger TEXT NOT NULL,
                    trigger_group TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    confidence_score INTEGER NOT NULL,
                    sentiment TEXT NOT NULL,
                    risk_level TEXT NOT NULL,
                    detected_at TEXT NOT NULL,
                    actionable INTEGER NOT NULL,
                    sources_json TEXT,
                    FOREIGN KEY(run_id) REFERENCES radar_runs(id)
                );

                CREATE TABLE IF NOT EXISTS market_events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    signature TEXT NOT NULL UNIQUE,
                    source TEXT NOT NULL,
                    category TEXT NOT NULL,
                    symbol TEXT,
                    headline TEXT NOT NULL,
                    url TEXT,
                    published_at TEXT NOT NULL,
                    ingested_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS users (
                    user_id TEXT PRIMARY KEY,
                    username TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS user_portfolios (
                    user_id TEXT NOT NULL,
                    symbol TEXT NOT NULL,
                    added_at TEXT NOT NULL,
                    PRIMARY KEY (user_id, symbol),
                    FOREIGN KEY(user_id) REFERENCES users(user_id)
                );

                CREATE INDEX IF NOT EXISTS idx_signal_history_symbol ON signal_history(stock_symbol);
                CREATE INDEX IF NOT EXISTS idx_signal_history_detected_at ON signal_history(detected_at);
                CREATE INDEX IF NOT EXISTS idx_market_events_published_at ON market_events(published_at);
                CREATE INDEX IF NOT EXISTS idx_market_events_source_category ON market_events(source, category);
                CREATE INDEX IF NOT EXISTS idx_radar_runs_scanned_at ON radar_runs(scanned_at);
                CREATE INDEX IF NOT EXISTS idx_user_portfolios_user_id ON user_portfolios(user_id);
                """
            )

            # Ensure demo user exists for backward-compatible unauthenticated usage.
            conn.execute(
                """
                INSERT OR IGNORE INTO users(user_id, username, password_hash, created_at)
                VALUES (?, ?, ?, ?)
                """,
                ("demo-user", "demo", "", datetime.now().isoformat()),
            )

    def save_market_events(self, events: List[Any]) -> int:
        if not events:
            return 0

        inserted = 0
        now = datetime.now().isoformat()
        with self._lock:
            with self._connect() as conn:
                for event in events:
                    signature = self._market_event_signature(event)
                    cursor = conn.execute(
                        """
                        INSERT OR IGNORE INTO market_events(
                            signature, source, category, symbol, headline, url, published_at, ingested_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            signature,
                            str(getattr(event, "source", "")),
                            str(getattr(event, "category", "")),
                            getattr(event, "symbol", None),
                            str(getattr(event, "headline", "")),
                            getattr(event, "url", None),
                            str(getattr(event, "published_at", now)),
                            now,
                        ),
                    )
                    inserted += cursor.rowcount
        return inserted

    def save_radar_scan(self, signals: List[Any], alerts: List[Any], market_event_count: int) -> int:
        run_time = datetime.now().isoformat()

        with self._lock:
            with self._connect() as conn:
                run_cursor = conn.execute(
                    """
                    INSERT INTO radar_runs(scanned_at, total_signals, total_alerts, market_event_count, notes)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (
                        run_time,
                        len(signals),
                        len(alerts),
                        market_event_count,
                        "Opportunity radar scan snapshot",
                    ),
                )
                run_id = int(run_cursor.lastrowid)

                for signal in signals:
                    trigger = None
                    signal_types = getattr(signal, "signal_types", []) or []
                    if signal_types:
                        trigger = self._enum_value(signal_types[0])

                    conn.execute(
                        """
                        INSERT INTO signal_history(
                            run_id, signal_id, stock_symbol, stock_name, confidence_score,
                            sentiment, risk_level, suggested_action, trigger, one_line_insight,
                            detected_at, sources_json
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            run_id,
                            getattr(signal, "id", None),
                            str(getattr(signal, "stock_symbol", "")),
                            str(getattr(signal, "stock_name", "")),
                            int(getattr(signal, "confidence_score", 0)),
                            self._enum_value(getattr(signal, "sentiment", "Neutral")),
                            self._enum_value(getattr(signal, "risk_level", "Medium")),
                            self._enum_value(getattr(signal, "suggested_action", "Watch")),
                            trigger,
                            getattr(signal, "one_line_insight", ""),
                            str(getattr(signal, "timestamp", run_time)),
                            json.dumps([self._enum_value(item) for item in (getattr(signal, "sources", []) or [])]),
                        ),
                    )

                for alert in alerts:
                    conn.execute(
                        """
                        INSERT INTO radar_alert_history(
                            run_id, alert_id, stock_symbol, stock_name, trigger, trigger_group,
                            summary, confidence_score, sentiment, risk_level, detected_at,
                            actionable, sources_json
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            run_id,
                            getattr(alert, "id", None),
                            str(getattr(alert, "stock_symbol", "")),
                            str(getattr(alert, "stock_name", "")),
                            str(getattr(alert, "trigger", "")),
                            str(getattr(alert, "trigger_group", "")),
                            str(getattr(alert, "summary", "")),
                            int(getattr(alert, "confidence_score", 0)),
                            self._enum_value(getattr(alert, "sentiment", "Neutral")),
                            self._enum_value(getattr(alert, "risk_level", "Medium")),
                            str(getattr(alert, "detected_at", run_time)),
                            1 if bool(getattr(alert, "actionable", False)) else 0,
                            json.dumps([self._enum_value(item) for item in (getattr(alert, "sources", []) or [])]),
                        ),
                    )

        return run_id

    def get_signal_history(self, limit: int = 100, stock_symbol: Optional[str] = None) -> List[Dict[str, Any]]:
        query = (
            """
            SELECT run_id, signal_id, stock_symbol, stock_name, confidence_score,
                   sentiment, risk_level, suggested_action, trigger,
                   one_line_insight, detected_at, sources_json
            FROM signal_history
            """
        )
        params: List[Any] = []

        if stock_symbol:
            query += " WHERE UPPER(stock_symbol) = UPPER(?)"
            params.append(stock_symbol)

        query += " ORDER BY detected_at DESC LIMIT ?"
        params.append(limit)

        with self._connect() as conn:
            rows = conn.execute(query, params).fetchall()

        return [
            {
                "run_id": int(row["run_id"]),
                "signal_id": row["signal_id"],
                "stock_symbol": row["stock_symbol"],
                "stock_name": row["stock_name"],
                "confidence_score": int(row["confidence_score"]),
                "sentiment": row["sentiment"],
                "risk_level": row["risk_level"],
                "suggested_action": row["suggested_action"],
                "trigger": row["trigger"],
                "one_line_insight": row["one_line_insight"],
                "detected_at": row["detected_at"],
                "sources": self._load_json_list(row["sources_json"]),
            }
            for row in rows
        ]

    def get_radar_run_history(self, limit: int = 50) -> List[Dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                """
                SELECT id, scanned_at, total_signals, total_alerts, market_event_count, notes
                FROM radar_runs
                ORDER BY scanned_at DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()

        return [
            {
                "run_id": int(row["id"]),
                "scanned_at": row["scanned_at"],
                "total_signals": int(row["total_signals"]),
                "total_alerts": int(row["total_alerts"]),
                "market_event_count": int(row["market_event_count"]),
                "notes": row["notes"],
            }
            for row in rows
        ]

    def get_market_event_history(
        self,
        limit: int = 100,
        category: Optional[str] = None,
        source: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        query = (
            """
            SELECT source, category, symbol, headline, url, published_at, ingested_at
            FROM market_events
            """
        )
        conditions: List[str] = []
        params: List[Any] = []

        if category:
            conditions.append("category = ?")
            params.append(category)
        if source:
            conditions.append("source = ?")
            params.append(source)

        if conditions:
            query += " WHERE " + " AND ".join(conditions)

        query += " ORDER BY published_at DESC LIMIT ?"
        params.append(limit)

        with self._connect() as conn:
            rows = conn.execute(query, params).fetchall()

        return [
            {
                "source": row["source"],
                "category": row["category"],
                "symbol": row["symbol"],
                "headline": row["headline"],
                "url": row["url"],
                "published_at": row["published_at"],
                "ingested_at": row["ingested_at"],
            }
            for row in rows
        ]

    def create_user(self, user_id: str, username: str, password_hash: str) -> bool:
        try:
            with self._lock:
                with self._connect() as conn:
                    conn.execute(
                        """
                        INSERT INTO users(user_id, username, password_hash, created_at)
                        VALUES (?, ?, ?, ?)
                        """,
                        (user_id, username, password_hash, datetime.now().isoformat()),
                    )
            return True
        except sqlite3.IntegrityError:
            return False

    def get_user_by_username(self, username: str) -> Optional[Dict[str, str]]:
        with self._connect() as conn:
            row = conn.execute(
                """
                SELECT user_id, username, password_hash
                FROM users
                WHERE LOWER(username) = LOWER(?)
                """,
                (username,),
            ).fetchone()

        if not row:
            return None
        return {
            "user_id": row["user_id"],
            "username": row["username"],
            "password_hash": row["password_hash"],
        }

    def set_user_portfolio(self, user_id: str, symbols: List[str]) -> List[str]:
        normalized = sorted({symbol.strip().upper() for symbol in symbols if symbol and symbol.strip()})
        now = datetime.now().isoformat()

        with self._lock:
            with self._connect() as conn:
                conn.execute("DELETE FROM user_portfolios WHERE user_id = ?", (user_id,))
                for symbol in normalized:
                    conn.execute(
                        """
                        INSERT INTO user_portfolios(user_id, symbol, added_at)
                        VALUES (?, ?, ?)
                        """,
                        (user_id, symbol, now),
                    )
        return normalized

    def get_user_portfolio(self, user_id: str) -> List[str]:
        with self._connect() as conn:
            rows = conn.execute(
                """
                SELECT symbol
                FROM user_portfolios
                WHERE user_id = ?
                ORDER BY symbol ASC
                """,
                (user_id,),
            ).fetchall()
        return [str(row["symbol"]) for row in rows]

    def clear_user_portfolio(self, user_id: str) -> None:
        with self._lock:
            with self._connect() as conn:
                conn.execute("DELETE FROM user_portfolios WHERE user_id = ?", (user_id,))

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self._db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _market_event_signature(self, event: Any) -> str:
        source = str(getattr(event, "source", "")).strip()
        category = str(getattr(event, "category", "")).strip()
        symbol = str(getattr(event, "symbol", "") or "").strip()
        headline = str(getattr(event, "headline", "")).strip().lower()
        published_at = str(getattr(event, "published_at", "")).strip()
        return "|".join([source, category, symbol, headline, published_at])

    def _load_json_list(self, raw: Optional[str]) -> List[str]:
        if not raw:
            return []
        try:
            decoded = json.loads(raw)
            if isinstance(decoded, list):
                return [str(item) for item in decoded]
        except Exception:
            return []
        return []

    def _enum_value(self, value: Any) -> str:
        if hasattr(value, "value"):
            return str(value.value)
        return str(value)


persistence_store = PersistenceStore()
