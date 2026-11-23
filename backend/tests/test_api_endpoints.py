from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_api_clients_list():
    res = client.get("/clients")
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 15
    assert data[0]["id"] == "C-01"

def test_api_client_detail():
    res = client.get("/clients/C-01")
    assert res.status_code == 200
    data = res.json()
    assert data["name"] == "Priya S."
    assert len(data["feedback_history"]) > 0
    assert len(data["call_summaries"]) > 0

def test_api_recommendations():
    res = client.get("/clients/C-01/recommendations")
    assert res.status_code == 200
    data = res.json()
    assert data["client_id"] == "C-01"
    assert len(data["recommendations"]) > 0
    assert len(data["excluded"]) > 0
    # Top deal for Priya should be D-126
    top_deal = data["recommendations"][0]
    assert top_deal["deal_id"] == "D-126"
    assert top_deal["financials"]["cash_needed"] == 235295.0

def test_api_post_feedback():
    payload = {
        "client_id": "C-01",
        "deal_id": "D-126",
        "reaction": "up",
        "comment": "Confirmed top pick with client on call."
    }
    res = client.post("/feedback", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert "Feedback saved" in data["impact_summary"]

def test_api_market_guidance_ben():
    res = client.get("/clients/C-12/market-guidance")
    assert res.status_code == 200
    data = res.json()
    assert data["client_id"] == "C-12"
    # Verify Broken Bow has 0 eligible deals
    bb_guidance = next(g for g in data["guidance"] if g["market_name"] == "Broken Bow")
    assert bb_guidance["eligible_deal_count"] == 0
    assert "Inventory Gap" in bb_guidance["fit_assessment"]
    # Verify Poconos has 8 eligible deals
    poconos_guidance = next(g for g in data["guidance"] if g["market_name"] == "Poconos")
    assert poconos_guidance["eligible_deal_count"] == 8
