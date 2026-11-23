import pytest
from app.models.feedback import FeedbackCreate
from app.services.data_loader import DataStore
from app.services.signals import SignalEngine

def test_sarcasm_detection_dev():
    """Dev K.'s comment 'Oh sure, I'd love to fix a 1970s kitchen on vacation. Pass.' must register as a renovation objection."""
    signals = SignalEngine()
    sig = signals.parse_new_feedback_signal("Oh sure, I'd love to fix a 1970s kitchen on vacation. Pass.", "down")
    assert sig is not None
    assert sig["topic"] == "renovation_objection"
    assert sig["preference"] == "avoid_heavy_renovation"

def test_waterfront_signal_hannah():
    signals = SignalEngine()
    sig = signals.parse_new_feedback_signal("The dock sold us. Being on the water is a must.", "up")
    assert sig is not None
    assert sig["topic"] == "waterfront_priority"

def test_feedback_addition_updates_store():
    store = DataStore.get_instance()
    initial_count = len(store.feedback)

    fb_create = FeedbackCreate(
        client_id="C-12",
        deal_id="D-126",
        reaction="up",
        comment="Great house, perfect for our first STR."
    )
    saved = store.add_feedback(fb_create)
    assert saved.id is not None
    assert len(store.feedback) == initial_count + 1

    # Verify client C-12 has this feedback
    c12_fb = store.get_client_feedback("C-12")
    assert any(f.deal_id == "D-126" and f.reaction == "up" for f in c12_fb)
