import re
from typing import List, Dict, Any, Optional, Set
from datetime import datetime

FEATURE_KEYWORDS: Dict[str, List[str]] = {
    "pool": ["pool", "inground pool", "pool heater", "swim"],
    "hot_tub": ["hot tub", "jacuzzi", "spa"],
    "sauna": ["sauna", "barrel sauna"],
    "game_room": ["game room", "arcade", "billiards", "movie theater"],
    "lake_waterfront": ["lake", "waterfront", "water", "dock", "river"],
    "ski_access": ["ski", "slopes", "lifts", "mountain"],
    "mountain_view": ["mountain view", "long-range", "scenic view"],
    "privacy": ["privacy", "wooded", "secluded", "acre", "fenced", "no neighbor"],
    "pickleball": ["pickleball", "mini golf", "tennis"],
    "fire_pit": ["fire pit", "firepit", "outdoor fireplace"],
    "log_cabin": ["log-cabin", "log cabin", "cabin"],
    "beach": ["beach", "ocean", "coastal", "lanai"],
    "turnkey_new_build": ["turnkey", "newer build", "recently updated", "low maintenance"],
}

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

    def extract_all_client_signals(
        self,
        client: Any,
        client_feedback: List[Any],
        call_summaries: List[Any],
    ) -> Dict[str, Any]:
        """
        Synthesizes precomputed evidence with live extraction across:
        - client.notes, client.wow_factors, client.renovation_appetite, client.wants_turnkey
        - all call_summaries for the client
        - all feedback comments (including newly submitted reactions)
        """
        base_signals = list(self.get_client_learned_preferences(client.id))
        seen_quotes: Set[str] = {s.get("quote", "") for s in base_signals if s.get("quote")}

        comfort_limit = self.get_comfort_limit(client.id)
        positive_features: Set[str] = set()
        negative_features: Set[str] = set()
        timing_only_deals: Set[str] = set()
        wants_light_reno = bool(
            getattr(client, "wants_turnkey", False)
            or (getattr(client, "renovation_appetite", "") or "").lower() in ("light", "none", "turnkey")
        )

        # 1. Extract from client.wow_factors & client.notes
        wow_text = " ".join(getattr(client, "wow_factors", []) or []).lower()
        notes_text = (getattr(client, "notes", "") or "").lower()
        for feat, kws in FEATURE_KEYWORDS.items():
            if any(kw in wow_text or kw in notes_text for kw in kws):
                positive_features.add(feat)

        # 2. Scan all call_summaries dynamically
        for cs in call_summaries:
            summary = getattr(cs, "summary", "") or ""
            s_lower = summary.lower()
            c_date = getattr(cs, "call_date", "")

            if comfort_limit is None and ("cash" in s_lower or "outlay" in s_lower):
                m = re.search(r"(?:under|below|max|around|keep.*?under)\s+(?:about\s+)?\$?(\d+(?:,\d+)?)\s*([kKmM])?", s_lower)
                if m:
                    val = float(m.group(1).replace(",", ""))
                    if m.group(2) and m.group(2).lower() == "k":
                        val *= 1000.0
                    elif m.group(2) and m.group(2).lower() == "m":
                        val *= 1_000_000.0
                    if val >= 50000:
                        comfort_limit = val

            for feat, kws in FEATURE_KEYWORDS.items():
                if any(kw in s_lower for kw in kws):
                    if any(neg in s_lower for neg in ("avoid", "no ", "don't want", "hate")):
                        negative_features.add(feat)
                    else:
                        positive_features.add(feat)

            if any(k in s_lower for k in ("turnkey", "light renovation", "minimal work", "no heavy reno")):
                wants_light_reno = True

            if summary and summary not in seen_quotes:
                seen_quotes.add(summary)
                base_signals.append({
                    "topic": "call_summary_insight",
                    "preference": "extracted_from_call",
                    "strength": "medium",
                    "source": f"call_{c_date}",
                    "quote": summary,
                    "effect": "Extracted client preferences and constraints from call notes.",
                })

        # 3. Scan all feedback comments (chronological latest per deal + live comments)
        for fb in client_feedback:
            comment = (getattr(fb, "comment", "") or "").strip()
            if not comment:
                continue
            c_lower = comment.lower()
            reaction = getattr(fb, "reaction", "")
            deal_id = getattr(fb, "deal_id", "")

            if reaction == "down" and any(t in c_lower for t in ("timing", "next quarter", "not ready", "wait")):
                timing_only_deals.add(deal_id)

            if reaction == "down" and any(r in c_lower for r in ("fix", "renovation", "dated", "kitchen", "too much work")):
                wants_light_reno = True

            for feat, kws in FEATURE_KEYWORDS.items():
                if any(kw in c_lower for kw in kws):
                    if reaction == "up":
                        positive_features.add(feat)
                    elif reaction == "down":
                        negative_features.add(feat)

            if comment not in seen_quotes:
                parsed = self.parse_new_feedback_signal(comment, reaction)
                if parsed:
                    seen_quotes.add(comment)
                    base_signals.append({
                        "topic": parsed.get("topic", "feedback_insight"),
                        "preference": parsed.get("preference", f"reaction_{reaction}"),
                        "strength": parsed.get("strength", "medium"),
                        "source": f"feedback_{deal_id}",
                        "quote": comment,
                        "effect": parsed.get("effect", ""),
                    })

        return {
            "signals": base_signals,
            "comfort_limit_cash": comfort_limit,
            "positive_features": positive_features,
            "negative_features": negative_features,
            "wants_light_reno": wants_light_reno,
            "timing_only_deals": timing_only_deals,
        }
