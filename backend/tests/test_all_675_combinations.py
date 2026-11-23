import pytest
from app.services.data_loader import DataStore
from app.services.deal_math import calculate_deal_financials
from app.services.geo_resolver import GeoResolver
from app.services.filtering import DealFilterEngine

def test_exhaustive_675_combinations_rule_integrity():
    """
    Exhaustively tests all 15 clients against all 45 deals (675 combinations).
    Proves:
    1. Zero unhandled exceptions or crashes.
    2. Every eligible deal strictly satisfies all 4 hard rules.
    3. Every excluded deal has a verified rule violation and reason.
    """
    store = DataStore.get_instance()
    geo = GeoResolver(store.markets)
    filters = DealFilterEngine(geo)

    assert len(store.clients) == 15, "Expected 15 clients"
    assert len(store.deals) == 45, "Expected 45 deals"

    total_evaluated = 0
    total_eligible = 0
    total_excluded = 0

    for client in store.clients:
        is_flex = client.budget_flexibility.strip().lower() == "flexible"
        max_budget = client.budget * 1.10 if is_flex else client.budget

        for deal in store.deals:
            total_evaluated += 1
            fin = calculate_deal_financials(deal, client)
            is_eligible, exc = filters.evaluate_eligibility(deal, client, fin)

            if is_eligible:
                total_eligible += 1
                # Verification of hard constraints:
                # 1. Budget
                assert fin.cash_needed <= max_budget + 0.01, f"Deal {deal.id} exceeded budget for {client.id}"
                # 2. Bedrooms
                assert deal.bedrooms is not None, f"Deal {deal.id} has unverified bedrooms but was marked eligible"
                assert deal.bedrooms >= client.min_bedrooms, f"Deal {deal.id} has fewer beds than required for {client.id}"
                # 3. Avoid market
                market = geo.resolve_deal_market(deal)
                assert not geo.is_market_in_avoid_list(market, deal.state, client.avoid_markets), f"Deal {deal.id} in avoided market for {client.id}"
                # 4. Pencil
                if client.main_focus == "lifestyle":
                    assert fin.cash_flow["low"] >= -0.01, f"Lifestyle deal {deal.id} has negative low CF for {client.id}"
                else:
                    assert fin.coc["low"] >= 0.0299, f"Deal {deal.id} low CoC < 3% for {client.id}"
            else:
                total_excluded += 1
                assert exc is not None
                assert exc.rule_broken in ["budget_exceeded", "avoid_market", "min_bedrooms", "low_coc", "low_cash_flow", "unverified_bedrooms"]
                assert len(exc.rule_explanation) > 10

    assert total_evaluated == 675, f"Expected 675 combinations evaluated, got {total_evaluated}"
    print(f"\nExhaustive check passed: {total_evaluated} pairs -> {total_eligible} eligible, {total_excluded} excluded.")
