from typing import Optional
from pydantic import BaseModel

class FeedbackCreate(BaseModel):
    client_id: str
    deal_id: str
    reaction: str  # "up" or "down"
    comment: Optional[str] = ""

class Feedback(FeedbackCreate):
    id: Optional[int] = None
    created_at: Optional[str] = None

class FeedbackResponse(BaseModel):
    status: str
    message: str
    feedback: Feedback
    impact_summary: Optional[str] = None
