from typing import Tuple, Optional, Dict, Any
from app.models.client import ClientBase
from app.models.deal import Deal
from app.models.market import Market
from app.models.recommendation import DealFinancials, ExcludedDealItem
from app.services.geo_resolver import GeoResolver

class DealFilterEngine:
    def __init__(self, geo_resolver: GeoResolver):
        self.geo = geo_resolver

    def evaluate_eligibility(
        self,
        deal: Deal,
        client: ClientBase,
        financials: DealFinancials
    ) -> Tuple[bool, Optional[ExcludedDealItem]]:
        """
        Applies STR Search's 4 hard exclusion rules strictly:
        1. Budget (+10% for flexible)
        2. Avoided markets
        3. Minimum bedrooms
        4. Viability / Pencils (CoC low >= 3%, or cash flow low >= 0 for lifestyle)
        
        Returns:
            (is_eligible, excluded_item)
        """
        market = self.geo.resolve_deal_market(deal)
        market_name = market.name if market else deal.city
        
        # 1. Budget Rule
        is_flex = client.budget_flexibility.strip().lower() == "flexible"
        max_budget = client.budget * 1.10 if is_flex else client.budget
        if financials.cash_needed > max_budget:
            flex_text = " (10% flexibility applied)" if is_flex else " (strict budget)"
            return False, ExcludedDealItem(
                deal_id=deal.id,
                address=deal.address,
                city=deal.city,
                state=deal.state,
                market_name=market_name,
                purchase_price=deal.purchase_price,
                bedrooms=deal.bedrooms,
                rule_broken="budget_exceeded",
                rule_explanation=f"Cash needed (${financials.cash_needed:,.0f}) exceeds max budget of ${max_budget:,.0f}{flex_text}.",
                calculated_cash_needed=financials.cash_needed,
                calculated_low_coc=financials.coc["low"],
                calculated_low_cf=financials.cash_flow["low"],
                status="excluded"
            )
            
        # 2. Avoid Market Rule
        if self.geo.is_market_in_avoid_list(market, deal.state, client.avoid_markets):
            avoided_term = ", ".join(client.avoid_markets)
            return False, ExcludedDealItem(
                deal_id=deal.id,
                address=deal.address,
                city=deal.city,
                state=deal.state,
                market_name=market_name,
                purchase_price=deal.purchase_price,
                bedrooms=deal.bedrooms,
                rule_broken="avoid_market",
                rule_explanation=f"Located in {market_name} ({deal.state}), which conflicts with avoided markets: [{avoided_term}].",
                calculated_cash_needed=financials.cash_needed,
                calculated_low_coc=financials.coc["low"],
                calculated_low_cf=financials.cash_flow["low"],
                status="excluded"
            )
            
        # 3. Bedroom Count Rule
        if deal.bedrooms is None:
            # Catch D-135 anomaly: highlight says 5-bed conversion
            proj_highlight = next((h for h in deal.highlights if "bedroom" in h.lower() or "5 / 3" in h.lower()), None)
            return False, ExcludedDealItem(
                deal_id=deal.id,
                address=deal.address,
                city=deal.city,
                state=deal.state,
                market_name=market_name,
                purchase_price=deal.purchase_price,
                bedrooms=None,
                rule_broken="unverified_bedrooms",
                rule_explanation="Structured bedroom count is unverified (null). Requires analyst/contractor confirmation before shortlisting.",
                calculated_cash_needed=financials.cash_needed,
                calculated_low_coc=financials.coc["low"],
                calculated_low_cf=financials.cash_flow["low"],
                status="needs_verification",
                projected_specs=proj_highlight or "Projected 5-bed office conversion in analyst notes"
            )
            
        if deal.bedrooms < client.min_bedrooms:
            return False, ExcludedDealItem(
                deal_id=deal.id,
                address=deal.address,
                city=deal.city,
                state=deal.state,
                market_name=market_name,
                purchase_price=deal.purchase_price,
                bedrooms=deal.bedrooms,
                rule_broken="min_bedrooms",
                rule_explanation=f"Has {deal.bedrooms} bedrooms, fewer than client minimum ({client.min_bedrooms} bedrooms).",
                calculated_cash_needed=financials.cash_needed,
                calculated_low_coc=financials.coc["low"],
                calculated_low_cf=financials.cash_flow["low"],
                status="excluded"
            )
            
        # 4. Financial Viability ("Does it Pencil?")
        if client.main_focus.strip().lower() == "lifestyle":
            if financials.cash_flow["low"] < 0:
                return False, ExcludedDealItem(
                    deal_id=deal.id,
                    address=deal.address,
                    city=deal.city,
                    state=deal.state,
                    market_name=market_name,
                    purchase_price=deal.purchase_price,
                    bedrooms=deal.bedrooms,
                    rule_broken="low_cash_flow",
                    rule_explanation=f"Does not pencil: Low-revenue cash flow is -${abs(financials.cash_flow['low']):,.0f} (lifestyle clients require >= $0 break-even).",
                    calculated_cash_needed=financials.cash_needed,
                    calculated_low_coc=financials.coc["low"],
                    calculated_low_cf=financials.cash_flow["low"],
                    status="excluded"
                )
        else:
            if financials.coc["low"] < 0.03:
                return False, ExcludedDealItem(
                    deal_id=deal.id,
                    address=deal.address,
                    city=deal.city,
                    state=deal.state,
                    market_name=market_name,
                    purchase_price=deal.purchase_price,
                    bedrooms=deal.bedrooms,
                    rule_broken="low_coc",
                    rule_explanation=f"Does not pencil: Low-revenue CoC return is {financials.coc['low']*100:.2f}% (minimum requirement is 3.00%).",
                    calculated_cash_needed=financials.cash_needed,
                    calculated_low_coc=financials.coc["low"],
                    calculated_low_cf=financials.cash_flow["low"],
                    status="excluded"
                )
                
        return True, None
