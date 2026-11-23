from typing import List, Optional
from pydantic import BaseModel, Field

class Market(BaseModel):
    id: str
    name: str
    state: str
    towns: List[str] = Field(default_factory=list)
    setting: str  # lake_mountain, beach_coastal, urban_hybrid
    typical_traveler: Optional[str] = None
    annual_appreciation: float = 0.04
    land_value_pct: float = 0.20
