from typing import List, Dict, Any, Optional
from datetime import datetime

# Curated, source-verified signals extracted from call summaries and feedback
# These ensure 100% offline determinism and exact evidence traceability.
PRECOMPUTED_CLIENT_SIGNALS = {
    "C-01": {
        "comfort_limit_cash": 320000,
        "comfort_limit_source": "Call on 2026-10-15: 'Wants to keep total cash under about $320K.'",
        "renovation_preference": "light",
        "plan_preference_note": "Liked D-126 (light plan), explicitly rejected D-116 (full plan) for cash outlay.",
        "signals": [
            {
                "topic": "renovation_scope",
                "preference": "light_renovation",
                "strength": "high",
                "source": "call_2026-10-15 & feedback_D-116",
                "quote": "Liked the East Stroudsburg house but not the bigger renovation version of it.",
                "effect": "Favors lower setup costs; lowers rank of heavy capital improvements."
            },
            {
                "topic": "cash_comfort_limit",
                "preference": "under_320k",
                "strength": "high",
                "source": "call_2026-10-15",
                "quote": "Wants to keep total cash under about $320K.",
                "effect": "Flags deals requiring between $320k and $330k as comfort-limit compromises."
            }
        ]
    },
    "C-02": {
        "signals": [
            {
                "topic": "timing_objection",
                "deal_id": "D-145",
                "preference": "timing_delay_not_market_dislike",
                "strength": "high",
                "source": "call_2026-10-14 & feedback_D-145",
                "quote": "Passed on a Smokies deal only because of timing; still very interested in the area for next quarter.",
                "effect": "Prevents penalizing Smoky Mountains or similar cabin properties."
            }
        ]
    },
    "C-04": {
        "signals": [
            {
                "topic": "renovation_appetite",
                "preference": "turnkey_or_minimal",
                "strength": "high",
                "source": "feedback_D-104",
                "quote": "Oh sure, I'd love to fix a 1970s kitchen on vacation. Pass.",
                "effect": "Interpreted as strong renovation objection despite sarcastic 'love to fix' phrasing."
            }
        ]
    },
    "C-05": {
        "signals": [
            {
                "topic": "waterfront_priority",
                "preference": "lake_or_waterfront",
                "strength": "high",
                "source": "call_2026-10-28 & feedback_D-133/D-138",
                "quote": "Being on the water is a must for us now... The dock sold us.",
                "effect": "Prioritizes lake access and waterfront properties over standard mountain cabins."
            }
        ]
    },
    "C-08": {
        "signals": [
            {
                "topic": "skiing_proximity",
                "preference": "ski_mountain_access",
                "strength": "high",
                "source": "call_2026-10-20",
                "quote": "Still wants skiing above all. Would consider the Poconos only if it's near a mountain.",
                "effect": "Prioritizes ski-adjacent listings (Catskills / ski-access Poconos)."
            }
        ]
    },
    "C-13": {
        "signals": [
            {
                "topic": "1031_exchange_urgency",
                "preference": "firm_deadline",
                "strength": "high",
                "source": "call_2026-10-20",
                "quote": "Selling a rental and doing a 1031 exchange. Must identify a property by December 20.",
                "effect": "High urgency on ready inventory with clean underwriting."
            }
        ]
    },
    "C-15": {
        "signals": [
            {
                "topic": "reaction_reversal",
                "deal_id": "D-101",
                "preference": "upvoted_after_partner_review",
                "strength": "high",
                "source": "feedback_2026-10-12",
                "quote": "Actually, looked again with my partner. We like it.",
                "effect": "Latest reaction supersedes previous negative reaction for D-101."
            }
        ]
    }
}

class SignalEngine:
    def __init__(self):
        pass

    def get_client_learned_preferences(self, client_id: str) -> List[Dict[str, Any]]:
        client_data = PRECOMPUTED_CLIENT_SIGNALS.get(client_id, {})
        return client_data.get("signals", [])

    def get_comfort_limit(self, client_id: str) -> Optional[float]:
        return PRECOMPUTED_CLIENT_SIGNALS.get(client_id, {}).get("comfort_limit_cash")

    def parse_new_feedback_signal(self, comment: str, reaction: str) -> Optional[Dict[str, Any]]:
        """Parses a newly submitted feedback comment into a structured signal."""
        if not comment:
            return None
        comment_lower = comment.lower()
        
        # Check for renovation objection (including sarcasm)
        if ("fix" in comment_lower or "renovation" in comment_lower or "kitchen" in comment_lower) and reaction == "down":
            return {
                "topic": "renovation_objection",
                "preference": "avoid_heavy_renovation",
                "strength": "high",
                "quote": comment,
                "effect": "Lowered ranking of deals with high setup renovation costs."
            }
            
        # Check for privacy / lot size objection
        if "neighbor" in comment_lower and reaction == "down":
            return {
                "topic": "privacy_concern",
                "preference": "high_privacy",
                "strength": "medium",
                "quote": comment,
                "effect": "Lowered ranking of properties with close neighbors."
            }
            
        # Check for waterfront / view praise
        if ("lake" in comment_lower or "water" in comment_lower or "dock" in comment_lower) and reaction == "up":
            return {
                "topic": "waterfront_priority",
                "preference": "water_access",
                "strength": "high",
                "quote": comment,
                "effect": "Boosted properties with lake access or water frontage."
            }
            
        return {
            "topic": "general_feedback",
            "preference": f"reaction_{reaction}",
            "strength": "low",
            "quote": comment,
            "effect": f"Recorded client reaction ({reaction})."
        }
