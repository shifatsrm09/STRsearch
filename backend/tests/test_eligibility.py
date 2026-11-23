import pytest
from app.services.data_loader import DataStore
from app.services.deal_math import calculate_deal_financials
from app.services.geo_resolver import GeoResolver
from app.services.filtering import DealFilterEngine

def test_budget_flexibility_boundary():
    store = DataStore.get_instance()
    geo = GeoResolver(store.markets)
    filters = DealFilterEngine(geo)

    # Dev K. (C-04) has $200,000 STRICT budget
    c4 = next(c for c in store.clients if c.id == "C-04")
    # Priya S. (C-01) has $300,000 FLEXIBLE budget ($330,000 max)
    c1 = next(c for c in store.clients if c.id == "C-01")

    # D-101 has cash needed $304,595
    d101 = next(d for d in store.deals if d.id == "D-101")
    fin101_c1 = calculate_deal_financials(d101, c1)
    is_c1_eligible, _ = filters.evaluate_eligibility(d101, c1, fin101_c1)
    # $304,595 <= $330,000 -> Budget rule passes for Priya!
    assert fin101_c1.cash_needed <= c1.budget * 1.10

    # For Dev K. ($200k strict), D-101 requires $220,945 (10% down)
    fin101_c4 = calculate_deal_financials(d101, c4)
    is_c4_eligible, exc = filters.evaluate_eligibility(d101, c4, fin101_c4)
    # Exceeded $200k strict budget
    assert is_c4_eligible is False
    assert exc.rule_broken == "budget_exceeded"

def test_lifestyle_break_even_rule():
    store = DataStore.get_instance()
    geo = GeoResolver(store.markets)
    filters = DealFilterEngine(geo)

    # Sam O. (C-07) has lifestyle focus
    c7 = next(c for c in store.clients if c.id == "C-07")
    assert c7.main_focus == "lifestyle"

    for deal in store.deals:
        fin = calculate_deal_financials(deal, c7)
        is_eligible, exc = filters.evaluate_eligibility(deal, c7, fin)
        if not is_eligible and exc.rule_broken == "low_cash_flow":
            # For lifestyle, low cash flow must be < 0 to fail
            assert fin.cash_flow["low"] < 0
