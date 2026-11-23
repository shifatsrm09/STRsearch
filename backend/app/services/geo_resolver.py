from typing import Dict, List, Optional
from app.models.market import Market
from app.models.deal import Deal

KNOWN_ALIASES = {
    "lake harmony": "M-01",     # Poconos, Carbon County PA
    "st. augustine": "M-11",    # Saint Augustine, FL
    "mc gaheysville": "M-04",   # McGaheysville, Shenandoah Valley VA
}

REGION_STATE_MAP = {
    "florida": ["FL"],
    "upstate ny": ["NY"],
}

MARKET_SYNONYMS = {
    "smokies": "Smoky Mountains",
    "shenandoah": "Shenandoah Valley",
    "clearwater": "Clearwater Area",
}

class GeoResolver:
    def __init__(self, markets: List[Market]):
        self.markets = markets
        self.market_by_id = {m.id: m for m in markets}
        self.town_to_market: Dict[str, Market] = {}
        self.name_to_market: Dict[str, Market] = {}
        
        for m in markets:
            self.name_to_market[m.name.strip().lower()] = m
            for t in m.towns:
                self.town_to_market[t.strip().lower()] = m

    def resolve_deal_market(self, deal: Deal) -> Optional[Market]:
        """Resolves a deal to its official Market record using city, state, and aliases."""
        city_clean = deal.city.strip().lower()
        
        # Check alias dictionary first
        if city_clean in KNOWN_ALIASES:
            market_id = KNOWN_ALIASES[city_clean]
            return self.market_by_id.get(market_id)
            
        # Check town list
        if city_clean in self.town_to_market:
            return self.town_to_market[city_clean]
            
        # Check direct market name match
        if city_clean in self.name_to_market:
            return self.name_to_market[city_clean]
            
        return None

    def is_market_in_avoid_list(self, market: Optional[Market], deal_state: str, avoid_list: List[str]) -> bool:
        """
        Determines if a market/state violates the client's avoid list.
        Handles state-level avoidance (e.g. 'Florida') and market name synonyms.
        """
        if not avoid_list:
            return False
            
        for avoid_term in avoid_list:
            term = avoid_term.strip().lower()
            if not term or term == "none":
                continue
                
            # State level avoidance: e.g. "Florida" -> FL
            if term in REGION_STATE_MAP:
                if deal_state.upper() in REGION_STATE_MAP[term]:
                    return True
            if term == "florida" and deal_state.upper() == "FL":
                return True
                
            if not market:
                continue
                
            market_name_lower = market.name.lower()
            if term in market_name_lower:
                return True
                
            # Check synonyms
            if term in MARKET_SYNONYMS:
                synonym = MARKET_SYNONYMS[term].lower()
                if synonym in market_name_lower:
                    return True
                    
        return False

    def is_market_in_preference_list(self, market: Optional[Market], deal_state: str, pref_list: List[str]) -> bool:
        """
        Checks if a deal matches the client's preferred markets list.
        'All' means anywhere is acceptable.
        """
        if not pref_list or "all" in [p.strip().lower() for p in pref_list]:
            return True
            
        for pref in pref_list:
            term = pref.strip().lower()
            if term in REGION_STATE_MAP and deal_state.upper() in REGION_STATE_MAP[term]:
                return True
            if term == "florida" and deal_state.upper() == "FL":
                return True
            if not market:
                continue
            if term in market.name.lower():
                return True
            if term in MARKET_SYNONYMS and MARKET_SYNONYMS[term].lower() in market.name.lower():
                return True
                
        return False
