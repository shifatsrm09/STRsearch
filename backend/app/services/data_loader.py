import json
import os
from decimal import Decimal
from pathlib import Path
from typing import List, Dict, Optional, Any
from datetime import date
from dotenv import load_dotenv
import psycopg2
from psycopg2.extras import RealDictCursor
from app.models.market import Market
from app.models.deal import Deal
from app.models.client import ClientBase, ClientDetail, ClientSummary
from app.models.feedback import Feedback, FeedbackCreate
from app.models.call_summary import CallSummary

ROOT_DIR = Path(__file__).resolve().parent.parent.parent.parent
DATA_DIR = ROOT_DIR / "data"
load_dotenv(ROOT_DIR / ".env")


def _normalize_pg_row(row: Dict[str, Any]) -> Dict[str, Any]:
    out: Dict[str, Any] = {}
    for k, v in row.items():
        if isinstance(v, Decimal):
            out[k] = float(v)
        elif isinstance(v, date):
            out[k] = v.isoformat()
        else:
            out[k] = v
    return out


class DataStore:
    _instance = None

    def __init__(self):
        self.markets: List[Market] = []
        self.deals: List[Deal] = []
        self.clients: List[ClientBase] = []
        self.feedback: List[Feedback] = []
        self.call_summaries: List[CallSummary] = []
        self.database_url: Optional[str] = None if os.getenv("PYTEST_CURRENT_TEST") else os.getenv("DATABASE_URL")
        if self.database_url:
            try:
                self.load_from_postgres()
                return
            except Exception as exc:
                print(f"[DataStore] Postgres load failed ({exc}); falling back to JSON seed files.")
                self.database_url = None
        self.load_seed_data()

    @classmethod
    def get_instance(cls) -> "DataStore":
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def _pg_connect(self):
        return psycopg2.connect(self.database_url, connect_timeout=10)

    def load_from_postgres(self):
        """Loads all tables from Supabase/PostgreSQL."""
        with self._pg_connect() as conn:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute("SELECT * FROM markets ORDER BY id;")
                self.markets = [Market(**_normalize_pg_row(r)) for r in cur.fetchall()]

                cur.execute("SELECT * FROM deals ORDER BY id;")
                self.deals = [Deal(**_normalize_pg_row(r)) for r in cur.fetchall()]

                cur.execute("SELECT * FROM clients ORDER BY id;")
                self.clients = [ClientBase(**_normalize_pg_row(r)) for r in cur.fetchall()]

                cur.execute("SELECT * FROM feedback ORDER BY id;")
                self.feedback = [Feedback(**_normalize_pg_row(r)) for r in cur.fetchall()]

                cur.execute("SELECT * FROM call_summaries ORDER BY id;")
                self.call_summaries = [CallSummary(**_normalize_pg_row(r)) for r in cur.fetchall()]

    def load_seed_data(self):
        """Loads data from the JSON seed files."""
        # 1. Markets
        markets_path = DATA_DIR / "markets.json"
        if markets_path.exists():
            with open(markets_path, "r", encoding="utf-8") as f:
                raw_markets = json.load(f)
                self.markets = [Market(**m) for m in raw_markets]
                
        # 2. Deals
        deals_path = DATA_DIR / "deals.json"
        if deals_path.exists():
            with open(deals_path, "r", encoding="utf-8") as f:
                raw_deals = json.load(f)
                self.deals = [Deal(**d) for d in raw_deals]
                
        # 3. Clients
        clients_path = DATA_DIR / "clients.json"
        if clients_path.exists():
            with open(clients_path, "r", encoding="utf-8") as f:
                raw_clients = json.load(f)
                self.clients = [ClientBase(**c) for c in raw_clients]
                
        # 4. Feedback
        feedback_path = DATA_DIR / "feedback.json"
        if feedback_path.exists():
            with open(feedback_path, "r", encoding="utf-8") as f:
                raw_fb = json.load(f)
                self.feedback = [Feedback(**fb) for fb in raw_fb]
                
        # 5. Call Summaries
        calls_path = DATA_DIR / "call_summaries.json"
        if calls_path.exists():
            with open(calls_path, "r", encoding="utf-8") as f:
                raw_calls = json.load(f)
                self.call_summaries = [CallSummary(**cs) for cs in raw_calls]

    def get_clients_summary(self) -> List[ClientSummary]:
        return [
            ClientSummary(
                id=c.id,
                name=c.name,
                budget=c.budget,
                budget_flexibility=c.budget_flexibility,
                main_focus=c.main_focus,
                market_preferences=c.market_preferences,
                avoid_markets=c.avoid_markets,
                min_bedrooms=c.min_bedrooms,
                notes=c.notes
            )
            for c in self.clients
        ]

    def _fetch_client_feedback_from_pg(self, client_id: str) -> List[Feedback]:
        with self._pg_connect() as conn:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute(
                    "SELECT * FROM feedback WHERE client_id = %s ORDER BY id;",
                    (client_id,),
                )
                return [Feedback(**_normalize_pg_row(r)) for r in cur.fetchall()]

    def get_client_by_id(self, client_id: str) -> Optional[ClientDetail]:
        client = next((c for c in self.clients if c.id == client_id), None)
        if not client:
            return None

        feedback_list = self.get_client_feedback(client_id)
        c_feedback = [fb.model_dump() for fb in feedback_list]
        c_calls = [cs.model_dump() for cs in self.call_summaries if cs.client_id == client_id]
        
        return ClientDetail(
            **client.model_dump(),
            feedback_history=c_feedback,
            call_summaries=c_calls
        )

    def get_client_feedback(self, client_id: str) -> List[Feedback]:
        if self.database_url:
            return self._fetch_client_feedback_from_pg(client_id)
        return [fb for fb in self.feedback if fb.client_id == client_id]

    def get_deal_feedback(self, deal_id: str) -> List[Dict[str, Any]]:
        client_names = {c.id: c.name for c in self.clients}
        if self.database_url:
            with self._pg_connect() as conn:
                with conn.cursor(cursor_factory=RealDictCursor) as cur:
                    cur.execute(
                        "SELECT * FROM feedback WHERE deal_id = %s ORDER BY id DESC;",
                        (deal_id,),
                    )
                    rows = [Feedback(**_normalize_pg_row(r)) for r in cur.fetchall()]
        else:
            rows = [fb for fb in reversed(self.feedback) if fb.deal_id == deal_id]

        return [
            {
                "id": fb.id,
                "client_id": fb.client_id,
                "client_name": client_names.get(fb.client_id, fb.client_id),
                "deal_id": fb.deal_id,
                "reaction": fb.reaction,
                "comment": fb.comment,
                "created_at": fb.created_at,
            }
            for fb in rows
        ]

    def add_feedback(self, fb_create: FeedbackCreate) -> Feedback:
        """
        Adds new feedback for (client_id, deal_id).
        Persists to Supabase/PostgreSQL when DATABASE_URL is configured, and updates in-memory state.
        """
        now_str = date.today().isoformat()
        comment = fb_create.comment or ""

        if self.database_url:
            with self._pg_connect() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO feedback (client_id, deal_id, reaction, comment, created_at)
                        VALUES (%s, %s, %s, %s, %s)
                        RETURNING id, created_at;
                        """,
                        (fb_create.client_id, fb_create.deal_id, fb_create.reaction, comment, now_str),
                    )
                    row_id, created_at = cur.fetchone()
                conn.commit()
            new_fb = Feedback(
                id=row_id,
                client_id=fb_create.client_id,
                deal_id=fb_create.deal_id,
                reaction=fb_create.reaction,
                comment=comment,
                created_at=created_at.isoformat() if isinstance(created_at, date) else str(created_at),
            )
        else:
            new_fb = Feedback(
                id=len(self.feedback) + 1,
                client_id=fb_create.client_id,
                deal_id=fb_create.deal_id,
                reaction=fb_create.reaction,
                comment=comment,
                created_at=now_str,
            )

        self.feedback.append(new_fb)
        return new_fb

    def reset_feedback(self) -> int:
        """
        Resets feedback back to the original data/feedback.json seed rows,
        updating both Supabase/PostgreSQL (if configured) and in-memory state.
        """
        feedback_path = DATA_DIR / "feedback.json"
        seed_rows: List[Feedback] = []
        if feedback_path.exists():
            with open(feedback_path, "r", encoding="utf-8") as f:
                raw_fb = json.load(f)
                seed_rows = [Feedback(**fb) for fb in raw_fb]

        if self.database_url:
            with self._pg_connect() as conn:
                with conn.cursor() as cur:
                    cur.execute("TRUNCATE TABLE feedback RESTART IDENTITY;")
                    for fb in seed_rows:
                        cur.execute(
                            """
                            INSERT INTO feedback (client_id, deal_id, reaction, comment, created_at)
                            VALUES (%s, %s, %s, %s, %s);
                            """,
                            (fb.client_id, fb.deal_id, fb.reaction, fb.comment, fb.created_at),
                        )
                    cur.execute(
                        "SELECT setval(pg_get_serial_sequence('feedback', 'id'), COALESCE((SELECT MAX(id) FROM feedback), 1), true);"
                    )
                conn.commit()

        self.feedback = seed_rows
        return len(self.feedback)
