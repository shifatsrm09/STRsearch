from typing import List, Dict, Any, Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from app.models.market import Market
from app.models.recommendation import RecommendationItem
from app.services.data_loader import DataStore
from app.services.deal_math import calculate_deal_financials
from app.services.geo_resolver import GeoResolver
from app.services.filtering import DealFilterEngine
from app.services.ranking import RankingEngine
from app.services.signals import SignalEngine

router = APIRouter(tags=["Markets"])


@router.get("/markets/deals", response_model=List[RecommendationItem])
def get_all_market_deals(client_id: Optional[str] = Query(default=None)):
    """Return all 45 properties in inventory without shortlist/exclusion filtering."""
    store = DataStore.get_instance()
    client = next((c for c in store.clients if c.id == client_id), None) or (
        store.clients[0] if store.clients else None
    )
    if not client:
        return []

    geo = GeoResolver(store.markets)
    signals = SignalEngine()
    ranker = RankingEngine(geo, signals)
    eligible_items = [(deal, calculate_deal_financials(deal, client)) for deal in store.deals]
    client_fb = store.get_client_feedback(client.id)
    client_calls = [cs for cs in store.call_summaries if cs.client_id == client.id]
    return ranker.rank_eligible_deals(eligible_items, client, client_fb, client_calls)

class MarketGuidanceItem(BaseModel):
    market_id: str
    market_name: str
    state: str
    setting: str
    annual_appreciation: float
    typical_traveler: Optional[str] = None
    eligible_deal_count: int
    top_deal_id: Optional[str] = None
    top_deal_address: Optional[str] = None
    top_deal_mid_coc: Optional[float] = None
    fit_assessment: str
    recommended_question: Optional[str] = None

class MarketGuidanceResponse(BaseModel):
    client_id: str
    client_name: str
    target_setting: str
    guidance: List[MarketGuidanceItem]

@router.get("/markets", response_model=List[Market])
def get_markets():
    """List all markets in STR Search inventory."""
    store = DataStore.get_instance()
    return store.markets

@router.get("/clients/{client_id}/market-guidance", response_model=MarketGuidanceResponse)
def get_client_market_guidance(client_id: str):
    """
    Market exploration for clients who are undecided on where to buy (e.g. Ben A.)
    or clients experiencing inventory gaps (e.g. Grace, Sam).
    """
    store = DataStore.get_instance()
    client = next((c for c in store.clients if c.id == client_id), None)
    if not client:
        raise HTTPException(status_code=404, detail=f"Client '{client_id}' not found.")

    geo = GeoResolver(store.markets)
    filters = DealFilterEngine(geo)

    # Calculate eligible deals per market
    market_deals: Dict[str, List[Any]] = {}
    for d in store.deals:
        m = geo.resolve_deal_market(d)
        if not m:
            continue
        fin = calculate_deal_financials(d, client)
        is_eligible, _ = filters.evaluate_eligibility(d, client, fin)
        if is_eligible:
            market_deals.setdefault(m.id, []).append((d, fin))

    guidance_items: List[MarketGuidanceItem] = []
    
    # Sort preferred settings
    setting_ranks = sorted(client.setting_rank.items(), key=lambda x: x[1])
    top_setting = setting_ranks[0][0] if setting_ranks else "lake_mountain"

    for m in store.markets:
        eligible_for_m = market_deals.get(m.id, [])
        deal_count = len(eligible_for_m)
        
        top_deal_id = None
        top_addr = None
        top_coc = None
        
        if eligible_for_m:
            # Sort by mid CoC
            eligible_for_m.sort(key=lambda x: x[1].coc["mid"], reverse=True)
            best_d, best_f = eligible_for_m[0]
            top_deal_id = best_d.id
            top_addr = f"{best_d.address}, {best_d.city}"
            top_coc = best_f.coc["mid"]

        # Assess fit
        is_avoided = geo.is_market_in_avoid_list(m, m.state, client.avoid_markets)
        if is_avoided:
            assessment = "Avoided: Matches client's explicit exclusion list."
            q = None
        elif deal_count > 0 and m.setting == top_setting:
            assessment = f"Prime Fit: {deal_count} active properties matching client's #{client.setting_rank.get(m.setting, 1)} setting choice ({m.setting.replace('_', ' ')})."
            if m.name == "Poconos":
                q = "Would you consider drive-to vacation homes within 2 hours of major metros like NYC and Philadelphia?"
            elif m.name == "Blue Ridge":
                q = "Are you open to North Georgia mountain retreats with year-round rental demand?"
            elif m.name == "Smoky Mountains":
                q = "Would you prefer high-density cabin destinations like Gatlinburg/Pigeon Forge?"
            else:
                q = f"How would a vacation home in {m.name} fit your travel and investment schedule?"
        elif deal_count > 0:
            assessment = f"Alternative Setting: {deal_count} eligible deals in {m.setting.replace('_', ' ')} setting."
            q = f"Are you open to exploring {m.setting.replace('_', ' ')} destinations if returns are strong?"
        else:
            if m.name == "Broken Bow":
                assessment = "Inventory Gap: 2 total properties in database, but both fail conservative 3% CoC return threshold."
            elif m.name == "Catskills":
                assessment = "Inventory Gap: 3 total properties in database, but all fail conservative return threshold."
            else:
                assessment = "No financially eligible properties currently available under client's budget and return constraints."
            q = "Would you be willing to expand budget or look at neighboring markets to unlock this area?"

        guidance_items.append(MarketGuidanceItem(
            market_id=m.id,
            market_name=m.name,
            state=m.state,
            setting=m.setting,
            annual_appreciation=m.annual_appreciation,
            typical_traveler=m.typical_traveler,
            eligible_deal_count=deal_count,
            top_deal_id=top_deal_id,
            top_deal_address=top_addr,
            top_deal_mid_coc=top_coc,
            fit_assessment=assessment,
            recommended_question=q
        ))

    # Sort guidance: eligible deals with top setting first
    guidance_items.sort(key=lambda x: (x.eligible_deal_count > 0, x.setting == top_setting, x.eligible_deal_count), reverse=True)

    return MarketGuidanceResponse(
        client_id=client.id,
        client_name=client.name,
        target_setting=top_setting,
        guidance=guidance_items
    )
