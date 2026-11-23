from typing import List, Dict, Optional
from pydantic import BaseModel, Field

class ClientBase(BaseModel):
    id: str
    name: str
    budget_range: Optional[str] = None
    budget: float
    budget_flexibility: str = "strict"  # "flexible" or "strict"
    down_payment_pct: float = 0.20
    cohost_fee_pct: float = 0.0
    main_focus: str  # "cash_flow", "tax_savings", "appreciation", "lifestyle"
    market_preferences: List[str] = Field(default_factory=list)
    avoid_markets: List[str] = Field(default_factory=list)
    setting_rank: Dict[str, int] = Field(default_factory=dict)
    renovation_appetite: Optional[str] = None  # "light", "medium", "heavy"
    wow_factors: List[str] = Field(default_factory=list)
    wants_turnkey: Optional[bool] = False
    min_bedrooms: int = 1
    notes: Optional[str] = None
    onboarded_at: Optional[str] = None

class ClientSummary(BaseModel):
    id: str
    name: str
    budget: float
    budget_flexibility: str
    main_focus: str
    market_preferences: List[str]
    avoid_markets: List[str]
    min_bedrooms: int
    notes: Optional[str] = None

class ClientDetail(ClientBase):
    feedback_history: List[dict] = Field(default_factory=list)
    call_summaries: List[dict] = Field(default_factory=list)
    comfort_limits: Optional[dict] = None
