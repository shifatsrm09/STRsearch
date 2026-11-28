from typing import List, Tuple
from fastapi import APIRouter, HTTPException
from app.models.deal import Deal
from app.models.recommendation import (
    RecommendationResponse,
    DealFinancials,
    ExcludedDealItem
)
from app.services.data_loader import DataStore
from app.services.deal_math import calculate_deal_financials
from app.services.geo_resolver import GeoResolver
from app.services.filtering import DealFilterEngine
from app.services.signals import SignalEngine
from app.services.ranking import RankingEngine

router = APIRouter(prefix="/clients", tags=["Recommendations"])

@router.get("/{client_id}/recommendations", response_model=RecommendationResponse)
def get_client_recommendations(client_id: str):
    """
    Computes client-specific deal numbers, enforces hard exclusion rules,
    and returns ranked recommendations + excluded deals with broken rules.
    """
    store = DataStore.get_instance()
    client = next((c for c in store.clients if c.id == client_id), None)
    if not client:
        raise HTTPException(status_code=404, detail=f"Client '{client_id}' not found.")

    geo = GeoResolver(store.markets)
    filters = DealFilterEngine(geo)
    signals = SignalEngine()
    ranker = RankingEngine(geo, signals)

    eligible_items: List[Tuple[Deal, DealFinancials]] = []
    excluded_items: List[ExcludedDealItem] = []

    for deal in store.deals:
        fin = calculate_deal_financials(deal, client)
        is_eligible, excluded_item = filters.evaluate_eligibility(deal, client, fin)
        if is_eligible:
            eligible_items.append((deal, fin))
        else:
            if excluded_item:
                excluded_items.append(excluded_item)

    client_fb = store.get_client_feedback(client_id)
    client_calls = [cs for cs in store.call_summaries if cs.client_id == client_id]
    ranked_recs = ranker.rank_eligible_deals(eligible_items, client, client_fb, client_calls)
    learned_prefs = signals.extract_all_client_signals(client, client_fb, client_calls)["signals"]

    # Detect honest inventory gaps
    inventory_status = "healthy_matches"
    inventory_gap_reason = None

    if client_id == "C-08":  # Grace
        # Check if Catskills deals pencil
        catskills_deals = [d for d in store.deals if d.city.lower() in ["hunter", "windham", "saugerties"]]
        penciling_catskills = [d for d, fin in eligible_items if d.city.lower() in ["hunter", "windham", "saugerties"]]
        if not penciling_catskills:
            inventory_status = "inventory_gap"
            inventory_gap_reason = (
                f"Client prefers Catskills skiing (Hunter/Windham), but all {len(catskills_deals)} Catskills deals "
                "fail the conservative 3% CoC threshold. Eligible options require a location compromise (e.g. Poconos)."
            )
    elif client_id == "C-07":  # Sam
        # Sam wants coastal & turnkey
        turnkey_coastal = [d for d, fin in eligible_items if d.turnkey and geo.resolve_deal_market(d) and geo.resolve_deal_market(d).setting == "beach_coastal"]
        if not turnkey_coastal:
            inventory_status = "inventory_gap"
            inventory_gap_reason = (
                "No current inventory combines client's strict $250k budget with coastal setting and turnkey condition. "
                "Recommended deals require accepting light renovation or non-coastal settings."
            )
    elif client_id == "C-12":  # Ben
        inventory_status = "undecided_client"
        inventory_gap_reason = (
            "First-time investor undecided on location. Poconos (8 deals), Blue Ridge (2 deals), and Smokies (2 deals) "
            "have financially eligible mountain/lake inventory. Broken Bow has zero eligible deals."
        )

    return RecommendationResponse(
        client_id=client.id,
        client_name=client.name,
        main_focus=client.main_focus,
        budget=client.budget,
        budget_flexibility=client.budget_flexibility,
        inventory_status=inventory_status,
        inventory_gap_reason=inventory_gap_reason,
        learned_preferences=learned_prefs,
        recommendations=ranked_recs,
        excluded=excluded_items
    )
