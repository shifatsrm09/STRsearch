from typing import Optional
from pydantic import BaseModel

class CallSummary(BaseModel):
    id: Optional[int] = None
    client_id: str
    call_date: str
    summary: str
