import json
import os
from pathlib import Path
from typing import List, Dict, Optional, Any
from datetime import date
from app.models.market import Market
from app.models.deal import Deal
from app.models.client import ClientBase, ClientDetail, ClientSummary
from app.models.feedback import Feedback, FeedbackCreate
from app.models.call_summary import CallSummary

DATA_DIR = Path(__file__).resolve().parent.parent.parent.parent / "data"

class DataStore:
    _instance = None

    def __init__(self):
        self.markets: List[Market] = []
        self.deals: List[Deal] = []
        self.clients: List[ClientBase] = []
        self.feedback: List[Feedback] = []
        self.call_summaries: List[CallSummary] = []
        self.load_seed_data()

    @classmethod
    def get_instance(cls) -> "DataStore":
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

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

    def get_client_by_id(self, client_id: str) -> Optional[ClientDetail]:
        client = next((c for c in self.clients if c.id == client_id), None)
        if not client:
            return None
            
        c_feedback = [fb.model_dump() for fb in self.feedback if fb.client_id == client_id]
        c_calls = [cs.model_dump() for cs in self.call_summaries if cs.client_id == client_id]
        
        return ClientDetail(
            **client.model_dump(),
            feedback_history=c_feedback,
            call_summaries=c_calls
        )

    def get_client_feedback(self, client_id: str) -> List[Feedback]:
        return [fb for fb in self.feedback if fb.client_id == client_id]

    def add_feedback(self, fb_create: FeedbackCreate) -> Feedback:
        """
        Adds new feedback or updates an existing reaction for (client_id, deal_id).
        Chronologically preserves history while updating effective status.
        """
        now_str = date.today().isoformat()
        new_fb = Feedback(
            id=len(self.feedback) + 1,
            client_id=fb_create.client_id,
            deal_id=fb_create.deal_id,
            reaction=fb_create.reaction,
            comment=fb_create.comment or "",
            created_at=now_str
        )
        self.feedback.append(new_fb)
        return new_fb
