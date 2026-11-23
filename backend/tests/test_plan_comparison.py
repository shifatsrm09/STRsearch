import pytest
from app.services.data_loader import DataStore
from app.services.deal_math import calculate_deal_financials
from app.services.geo_resolver import GeoResolver
from app.services.filtering import DealFilterEngine
from app.services.signals import SignalEngine
from app.services.ranking import RankingEngine

def test_priya_dual_plan_differentiation():
    """
    Priya S. (C-01) has both D-126 and D-116 at 3094 Willow Trl.
    Both pass financial rules. D-126 (light plan) must rank ahead of D-116 (full plan)
    because she liked D-126 and rejected D-116 due to high upfront cash outlay.
    """
    store = DataStore.get_instance()
    c1 = next(c for c in store.clients if c.id == "C-01")
    geo = GeoResolver(store.markets)
    filters = DealFilterEngine(geo)
    signals = SignalEngine()
    ranker = RankingEngine(geo, signals)

    eligible = []
    for d in store.deals:
        fin = calculate_deal_financials(d, c1)
        is_el, _ = filters.evaluate_eligibility(d, c1, fin)
        if is_el:
            eligible.append((d, fin))

    c1_fb = store.get_client_feedback("C-01")
    recs = ranker.rank_eligible_deals(eligible, c1, c1_fb)

    rec_d126 = next((r for r in recs if r.deal_id == "D-126"), None)
    rec_d116 = next((r for r in recs if r.deal_id == "D-116"), None)

    assert rec_d126 is not None, "D-126 should be in Priya's recommendations"
    assert rec_d116 is not None, "D-116 should be in Priya's recommendations"

    # D-126 must be ranked higher (lower rank number) than D-116
    assert rec_d126.rank < rec_d116.rank
    assert rec_d126.fit_score > rec_d116.fit_score

    # Check that plan metadata is attached
    assert rec_d126.plan_metadata is not None
    assert rec_d126.plan_metadata.has_alternate_plan is True
    assert rec_d126.plan_metadata.alternate_deal_id == "D-116"
    assert rec_d126.plan_metadata.plan_type == "Light Plan"
    # Exact cash savings: $44,825
    assert abs(rec_d126.plan_metadata.cash_difference - 44825.0) < 1.0
