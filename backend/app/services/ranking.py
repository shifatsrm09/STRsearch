from typing import List, Dict, Any, Optional, Tuple
from app.models.client import ClientBase
from app.models.deal import Deal
from app.models.market import Market
from app.models.feedback import Feedback
from app.models.recommendation import (
    DealFinancials,
    RecommendationItem,
    PlanMetadata
)
from app.services.geo_resolver import GeoResolver
from app.services.signals import SignalEngine, FEATURE_KEYWORDS

class RankingEngine:
    def __init__(self, geo_resolver: GeoResolver, signal_engine: SignalEngine):
        self.geo = geo_resolver
        self.signals = signal_engine

    def rank_eligible_deals(
        self,
        eligible_items: List[Tuple[Deal, DealFinancials]],
        client: ClientBase,
        client_feedback: List[Feedback],
        call_summaries: Optional[List[Any]] = None,
    ) -> List[RecommendationItem]:
        """
        Ranks eligible deals based on client's main focus, market/setting preferences,
        feedback history, and plan trade-offs.
        """
        if not eligible_items:
            return []

        # Find latest feedback per deal
        latest_feedback: Dict[str, Feedback] = {}
        # Feedback is chronological; latest overrides earlier
        for fb in client_feedback:
            latest_feedback[fb.deal_id] = fb

        # Check for dual-plan properties (e.g. 3094 Willow Trl: D-116 and D-126)
        address_to_deals: Dict[str, List[Tuple[Deal, DealFinancials]]] = {}
        for deal, fin in eligible_items:
            if deal.address:
                address_to_deals.setdefault(deal.address, []).append((deal, fin))

        extracted = self.signals.extract_all_client_signals(
            client, client_feedback, call_summaries or []
        )
        comfort_limit = extracted["comfort_limit_cash"]
        learned_prefs = extracted["signals"]
        positive_features = extracted["positive_features"]
        negative_features = extracted["negative_features"]
        wants_light_reno = extracted["wants_light_reno"]
        timing_only_deals = extracted["timing_only_deals"]
        
        scored_deals = []
        for deal, fin in eligible_items:
            market = self.geo.resolve_deal_market(deal)
            market_name = market.name if market else deal.city
            setting = market.setting if market else "unknown"

            # 1. Base Score from Main Focus (0 to 50 pts)
            focus = client.main_focus.strip().lower()
            base_score = 0.0
            
            if focus == "cash_flow":
                # Risk-adjusted CoC: 60% mid CoC + 40% low CoC
                score_coc = (fin.coc["mid"] * 0.6 + fin.coc["low"] * 0.4) * 200.0
                base_score = min(max(score_coc, 10.0), 50.0)
            elif focus == "tax_savings":
                # Tax ROI: Year 1 Tax Savings / Cash Needed
                tax_roi_score = fin.tax_roi * 100.0
                base_score = min(max(tax_roi_score, 10.0), 50.0)
            elif focus == "appreciation":
                # Market annual appreciation + equity upside
                appr_rate = market.annual_appreciation if market else 0.04
                base_score = min(max(appr_rate * 800.0, 10.0), 50.0)
            elif focus == "lifestyle":
                # Setting match and turnkey preference
                setting_pref = client.setting_rank.get(setting, 3)
                setting_score = 30.0 if setting_pref == 1 else (18.0 if setting_pref == 2 else 5.0)
                turnkey_bonus = 15.0 if deal.turnkey else 0.0
                base_score = setting_score + turnkey_bonus
            else:
                base_score = 30.0

            # 2. Preference Match (0 to 30 pts)
            pref_score = 0.0
            # Market preference match
            if self.geo.is_market_in_preference_list(market, deal.state, client.market_preferences):
                pref_score += 15.0

            # Setting ranking (1st = +15, 2nd = +8, 3rd = 0)
            setting_rank = client.setting_rank.get(setting, 3)
            if setting_rank == 1:
                pref_score += 15.0
            elif setting_rank == 2:
                pref_score += 8.0

            # 3. Dynamic Feedback & Signal Adjustments (-20 to +20 pts)
            signal_score = 0.0
            evidence_tags = []

            # Check past explicit reactions for this deal
            past_fb = latest_feedback.get(deal.id)
            if past_fb:
                if past_fb.reaction == "up":
                    signal_score += 20.0
                    evidence_tags.append(f"Previously upvoted by client ({past_fb.created_at})")
                elif past_fb.reaction == "down":
                    if deal.id in timing_only_deals:
                        signal_score -= 5.0
                        evidence_tags.append(f"Passed previously for timing only ({past_fb.created_at})")
                    else:
                        signal_score -= 20.0
                        evidence_tags.append(f"Previously downvoted by client ({past_fb.created_at})")

            # Check learned preferences & wow-factors against highlights + setup_items + analyst_notes
            deal_searchable = " ".join([
                " ".join(deal.highlights or []),
                " ".join(item.item for item in (deal.setup_items or [])),
                deal.analyst_notes or "",
            ]).lower()

            matched_feats = []
            for feat in positive_features:
                kws = FEATURE_KEYWORDS.get(feat, [])
                if any(kw in deal_searchable for kw in kws):
                    matched_feats.append(feat.replace("_", " "))
            if matched_feats:
                feat_boost = min(len(matched_feats) * 5.0, 15.0)
                signal_score += feat_boost
                evidence_tags.append(f"Matches client priorities: {', '.join(matched_feats[:3])}")

            for neg_feat in negative_features:
                kws = FEATURE_KEYWORDS.get(neg_feat, [])
                if any(kw in deal_searchable for kw in kws):
                    signal_score -= 6.0

            if wants_light_reno:
                if deal.turnkey:
                    signal_score += 8.0
                    evidence_tags.append("Turnkey property aligns with low-renovation preference")
                elif fin.setup_total > 80000 or "interior dated" in (deal.analyst_notes or "").lower():
                    signal_score -= 6.0

            # Comps validation signal
            comp_note = None
            if deal.comps:
                avg_comp_rev = sum(c.revenue for c in deal.comps) / len(deal.comps)
                if avg_comp_rev > 0:
                    diff_pct = (deal.revenue.mid - avg_comp_rev) / avg_comp_rev
                    if diff_pct <= -0.05:
                        signal_score += 4.0
                        evidence_tags.append(
                            f"Conservative underwriting: mid rev is {abs(diff_pct)*100:.0f}% below avg comp (${avg_comp_rev:,.0f})"
                        )
                    elif diff_pct >= 0.12:
                        comp_note = f"Mid revenue projection sits {diff_pct*100:.0f}% above avg comp (${avg_comp_rev:,.0f})"

            # Analyst notes actionable signals
            notes_lower = (deal.analyst_notes or "").lower()
            if "price dropped" in notes_lower or "open to offers" in notes_lower:
                signal_score += 3.0
                evidence_tags.append(deal.analyst_notes.strip())
            elif "existing str" in notes_lower:
                signal_score += 3.0
                evidence_tags.append("Proven existing STR with trailing 12-month history")

            # 4. Plan Differentiation (e.g. D-116 vs D-126)
            plan_meta: Optional[PlanMetadata] = None
            if deal.address and len(address_to_deals.get(deal.address, [])) > 1:
                sibling_deals = address_to_deals[deal.address]
                other_deal, other_fin = next((d, f) for d, f in sibling_deals if d.id != deal.id)
                
                is_lighter = fin.setup_total < other_fin.setup_total
                plan_type = "Light Plan" if is_lighter else "Full Plan"
                cash_diff = abs(fin.cash_needed - other_fin.cash_needed)
                rev_diff = abs(deal.revenue.mid - other_deal.revenue.mid)

                # If client preferred light renovation or rejected heavier sibling
                if is_lighter:
                    plan_note = f"Light setup plan saves ${cash_diff:,.0f} upfront cash vs Full Plan ({other_deal.id})."
                    # If sibling was downvoted (like Priya rejected D-116)
                    if latest_feedback.get(other_deal.id) and latest_feedback[other_deal.id].reaction == "down":
                        signal_score += 15.0
                        plan_note += f" Preferred over {other_deal.id} which client rejected for heavy cash outlay."
                else:
                    plan_note = f"Full upgrade adds ${rev_diff:,.0f} in mid-revenue but requires ${cash_diff:,.0f} more cash."
                    if latest_feedback.get(deal.id) and latest_feedback[deal.id].reaction == "down":
                        signal_score -= 15.0

                plan_meta = PlanMetadata(
                    has_alternate_plan=True,
                    alternate_deal_id=other_deal.id,
                    plan_type=plan_type,
                    plan_comparison_note=plan_note,
                    cash_difference=cash_diff,
                    revenue_difference=rev_diff
                )

            # Final Fit Score
            total_score = round(max(min(base_score + pref_score + signal_score, 99.0), 10.0), 1)

            # 5. Generate Transparent "Why", "Compromise", and "Next Step"
            why_text = f"Top {focus.replace('_', ' ')} candidate in {market_name}. Delivers {fin.coc['mid']*100:.1f}% mid CoC (${fin.cash_flow['mid']:,.0f}/yr) on ${fin.cash_needed:,.0f} cash needed."
            
            compromise_parts = []
            if comfort_limit and fin.cash_needed > comfort_limit:
                compromise_parts.append(f"Exceeds stated call comfort target (${comfort_limit:,.0f}) by ${fin.cash_needed - comfort_limit:,.0f}")
            if not deal.turnkey and fin.setup_total > 50000:
                compromise_parts.append(f"Requires ${fin.setup_total:,.0f} setup renovation work")
            if fin.coc["low"] < 0.05:
                compromise_parts.append(f"Conservative low CoC is modest at {fin.coc['low']*100:.1f}%")
            if comp_note:
                compromise_parts.append(comp_note)
            if "pool" in positive_features and "septic" in notes_lower and "pool" in notes_lower:
                compromise_parts.append("Septic location may limit pool placement despite pool interest")
            if not self.geo.is_market_in_preference_list(market, deal.state, client.market_preferences):
                compromise_parts.append(f"Located in {market_name}, outside client's initial preference list")

            compromise_text = "; ".join(compromise_parts) if compromise_parts else "No significant compromises identified."

            next_step = "Present to client on portal"
            if plan_meta and plan_meta.has_alternate_plan:
                next_step = f"Compare {plan_meta.plan_type} against {plan_meta.alternate_deal_id}"
            elif comfort_limit and fin.cash_needed > comfort_limit:
                next_step = "Confirm client comfort with cash outlay over $320k"

            scored_deals.append({
                "deal": deal,
                "financials": fin,
                "market_name": market_name,
                "setting": setting,
                "fit_score": total_score,
                "why_this_deal": why_text,
                "compromise": compromise_text,
                "next_step": next_step,
                "plan_metadata": plan_meta,
                "evidence_tags": evidence_tags
            })

        # Sort descending by fit_score
        scored_deals.sort(key=lambda x: x["fit_score"], reverse=True)

        recommendations: List[RecommendationItem] = []
        for idx, item in enumerate(scored_deals, start=1):
            deal = item["deal"]
            fin = item["financials"]
            recommendations.append(RecommendationItem(
                deal_id=deal.id,
                rank=idx,
                address=deal.address,
                city=deal.city,
                state=deal.state,
                market_name=item["market_name"],
                setting=item["setting"],
                purchase_price=deal.purchase_price,
                bedrooms=deal.bedrooms,
                baths=deal.baths,
                lot_acres=deal.lot_acres,
                turnkey=deal.turnkey,
                financials=fin,
                fit_score=item["fit_score"],
                why_this_deal=item["why_this_deal"],
                compromise=item["compromise"],
                next_step=item["next_step"],
                plan_metadata=item["plan_metadata"],
                evidence_tags=item["evidence_tags"],
                highlights=deal.highlights,
                analyst_notes=deal.analyst_notes
            ))

        return recommendations
