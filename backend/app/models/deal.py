from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field

class SetupItem(BaseModel):
    item: str
    cost: float

class CompItem(BaseModel):
    listing_id: Optional[str] = None
    revenue: float
    bedrooms: int
    sleeps: Optional[int] = None

class RevenueCase(BaseModel):
    low: float
    mid: float
    high: float

class Deal(BaseModel):
    id: str
    address: Optional[str] = None
    city: str
    state: str
    purchase_price: float
    bedrooms: Optional[int] = None  # None for D-135 (projected 5 in highlights)
    baths: Optional[float] = None
    lot_acres: Optional[float] = None  # None for D-109
    turnkey: bool = False
    interest_rate: float
    closing_cost_pct: float
    setup_items: List[SetupItem] = Field(default_factory=list)
    annual_opex: float
    revenue: RevenueCase
    est_year1_tax_savings: float = 0.0
    comps: List[CompItem] = Field(default_factory=list)
    highlights: List[str] = Field(default_factory=list)
    analyst_notes: Optional[str] = None
    approved_at: Optional[str] = None
