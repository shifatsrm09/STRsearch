import pytest
from app.services.data_loader import DataStore
from app.services.deal_math import calculate_deal_financials
from app.services.geo_resolver import GeoResolver
from app.services.filtering import DealFilterEngine

def test_deal_d135_null_bedrooms_handled_safely():
    """Deal D-135 has null bedrooms. It must not crash and be routed to needs_verification."""
    store = DataStore.get_instance()
    geo = GeoResolver(store.markets)
    filters = DealFilterEngine(geo)

    d135 = next(d for d in store.deals if d.id == "D-135")
    assert d135.bedrooms is None

    c1 = next(c for c in store.clients if c.id == "C-01")
    fin = calculate_deal_financials(d135, c1)

    is_eligible, exc = filters.evaluate_eligibility(d135, c1, fin)
    assert is_eligible is False
    assert exc.status == "needs_verification"
    assert exc.rule_broken == "unverified_bedrooms"
    assert "projected" in exc.projected_specs.lower() or "5" in exc.projected_specs

def test_deal_d109_null_lot_acres_handled_safely():
    """Deal D-109 has null lot_acres. It must not crash during financial or eligibility checks."""
    store = DataStore.get_instance()
    d109 = next(d for d in store.deals if d.id == "D-109")
    assert d109.lot_acres is None

    c1 = next(c for c in store.clients if c.id == "C-01")
    fin = calculate_deal_financials(d109, c1)
    assert fin.cash_needed > 0

def test_florida_regional_avoid_rule():
    """Client Nora V. (C-11) avoids Florida. All Florida deals must be excluded."""
    store = DataStore.get_instance()
    geo = GeoResolver(store.markets)
    filters = DealFilterEngine(geo)

    c11 = next(c for c in store.clients if c.id == "C-11")
    assert "Florida" in c11.avoid_markets

    # Check a Florida deal: e.g. D-101 in Seminole, FL
    d101 = next(d for d in store.deals if d.id == "D-101")
    fin = calculate_deal_financials(d101, c11)
    is_eligible, exc = filters.evaluate_eligibility(d101, c11, fin)
    assert is_eligible is False
    assert exc.rule_broken == "avoid_market"
    assert "Florida" in exc.rule_explanation or "FL" in exc.rule_explanation

def test_city_aliases_resolve_correctly():
    """Verify St. Augustine, Lake Harmony, and Mc Gaheysville map to their official markets."""
    store = DataStore.get_instance()
    geo = GeoResolver(store.markets)

    deal_st_augustine = next(d for d in store.deals if d.city.lower() == "st. augustine")
    m_aug = geo.resolve_deal_market(deal_st_augustine)
    assert m_aug is not None
    assert m_aug.name == "Saint Augustine"

    deal_lake_harmony = next(d for d in store.deals if d.city.lower() == "lake harmony")
    m_poconos = geo.resolve_deal_market(deal_lake_harmony)
    assert m_poconos is not None
    assert m_poconos.name == "Poconos"

    deal_mcgaheysville = next(d for d in store.deals if "mc gaheysville" in d.city.lower())
    m_shen = geo.resolve_deal_market(deal_mcgaheysville)
    assert m_shen is not None
    assert m_shen.name == "Shenandoah Valley"
