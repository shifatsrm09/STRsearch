export interface ClientSummary {
  id: string;
  name: string;
  budget: number;
  budget_flexibility: string;
  main_focus: string;
  market_preferences: string[];
  avoid_markets: string[];
  min_bedrooms: number;
  notes?: string;
}

export interface ClientDetail extends ClientSummary {
  down_payment_pct: number;
  cohost_fee_pct: number;
  setting_rank: Record<string, number>;
  renovation_appetite?: string;
  wow_factors: string[];
  wants_turnkey?: boolean;
  onboarded_at?: string;
  feedback_history: Array<{
    id?: number;
    deal_id: string;
    reaction: string;
    comment?: string;
    created_at?: string;
  }>;
  call_summaries: Array<{
    id?: number;
    call_date: string;
    summary: string;
  }>;
}

export interface DealFinancials {
  cash_needed: number;
  loan_amount: number;
  debt_service: number;
  setup_total: number;
  setup_with_buffer: number;
  cash_flow: {
    low: number;
    mid: number;
    high: number;
  };
  coc: {
    low: number;
    mid: number;
    high: number;
  };
  est_year1_tax_savings: number;
  tax_roi: number;
}

export interface PlanMetadata {
  has_alternate_plan: boolean;
  alternate_deal_id?: string;
  plan_type?: string;
  plan_comparison_note?: string;
  cash_difference?: number;
  revenue_difference?: number;
}

export interface RecommendationItem {
  deal_id: string;
  rank: number;
  address?: string;
  city: string;
  state: string;
  market_name: string;
  setting: string;
  purchase_price: number;
  bedrooms?: number | null;
  baths?: number | null;
  lot_acres?: number | null;
  turnkey: boolean;
  financials: DealFinancials;
  fit_score: number;
  why_this_deal: string;
  compromise?: string;
  next_step?: string;
  plan_metadata?: PlanMetadata;
  evidence_tags: string[];
  highlights: string[];
  analyst_notes?: string;
}

export interface ExcludedDealItem {
  deal_id: string;
  address?: string;
  city: string;
  state: string;
  market_name: string;
  purchase_price: number;
  bedrooms?: number | null;
  rule_broken: string;
  rule_explanation: string;
  calculated_cash_needed?: number;
  calculated_low_coc?: number;
  calculated_low_cf?: number;
  status: string;
  projected_specs?: string;
}

export interface RecommendationResponse {
  client_id: string;
  client_name: string;
  main_focus: string;
  budget: number;
  budget_flexibility: string;
  inventory_status: string;
  inventory_gap_reason?: string;
  learned_preferences: Array<{
    topic: string;
    preference: string;
    strength: string;
    source?: string;
    quote?: string;
    effect?: string;
  }>;
  recommendations: RecommendationItem[];
  excluded: ExcludedDealItem[];
}

export interface MarketGuidanceItem {
  market_id: string;
  market_name: string;
  state: string;
  setting: string;
  annual_appreciation: number;
  typical_traveler?: string;
  eligible_deal_count: number;
  top_deal_id?: string;
  top_deal_address?: string;
  top_deal_mid_coc?: number;
  fit_assessment: string;
  recommended_question?: string;
}

export interface MarketGuidanceResponse {
  client_id: string;
  client_name: string;
  target_setting: string;
  guidance: MarketGuidanceItem[];
}
