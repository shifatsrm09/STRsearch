from fastapi import APIRouter, HTTPException
from app.models.feedback import FeedbackCreate, FeedbackResponse
from app.services.data_loader import DataStore
from app.services.signals import SignalEngine

router = APIRouter(prefix="/feedback", tags=["Feedback"])

@router.post("", response_model=FeedbackResponse)
def record_feedback(payload: FeedbackCreate):
    """
    Record a thumbs up or down with an optional comment.
    Persists feedback, extracts preference signals, and updates recommendations.
    """
    if payload.reaction not in ["up", "down"]:
        raise HTTPException(status_code=400, detail="Reaction must be 'up' or 'down'.")

    store = DataStore.get_instance()
    client = next((c for c in store.clients if c.id == payload.client_id), None)
    if not client:
        raise HTTPException(status_code=404, detail=f"Client '{payload.client_id}' not found.")
        
    deal = next((d for d in store.deals if d.id == payload.deal_id), None)
    if not deal:
        raise HTTPException(status_code=404, detail=f"Deal '{payload.deal_id}' not found.")

    saved_fb = store.add_feedback(payload)

    # Parse signal impact
    signals = SignalEngine()
    signal = signals.parse_new_feedback_signal(payload.comment or "", payload.reaction)
    
    if signal and signal.get("effect"):
        impact = f"Feedback saved. {signal['effect']}"
    else:
        impact = f"Feedback saved. Updated recommendations for client {payload.client_id}."

    return FeedbackResponse(
        status="success",
        message="Feedback recorded successfully.",
        feedback=saved_fb,
        impact_summary=impact
    )


@router.post("/reset")
def reset_feedback_database():
    """Reset feedback table back to the original seed data."""
    store = DataStore.get_instance()
    count = store.reset_feedback()
    return {"status": "success", "message": f"Database reset to {count} seed feedback records."}


@router.get("/deal/{deal_id}")
def get_feedback_for_deal(deal_id: str):
    """Return all feedback and comments across all clients for a specific deal."""
    store = DataStore.get_instance()
    return {"deal_id": deal_id, "feedback": store.get_deal_feedback(deal_id)}
