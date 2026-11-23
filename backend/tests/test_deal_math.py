import pytest
from app.models.client import ClientBase
from app.models.deal import Deal
from app.services.deal_math import calculate_deal_financials, calc_annual_debt_service
from app.services.data_loader import DataStore

def test_debt_service_formula():
    # Test standard loan: $383,200 at 7.5% for 30 years
    # Monthly rate = 0.075 / 12 = 0.00625
    # Monthly payment = $2,679.43 -> Annual = $32,153.14 (or exact amortization)
    ds = calc_annual_debt_service(383200, 0.075, 30)
    assert round(ds, 2) == 32153.14 or abs(ds - 32153.14) < 1.0

def test_priya_d126_exact_math():
    store = DataStore.get_instance()
    c1 = next(c for c in store.clients if c.id == "C-01")
    d126 = next(d for d in store.deals if d.id == "D-126")

    fin = calculate_deal_financials(d126, c1)

    # Verified calculations:
    # Price: 479,000, Down (20%): 95,800, Closing (3%): 14,370
    # Setup: 113,750 * 1.10 = 125,125
    # Cash needed = 95,800 + 14,370 + 125,125 = 235,295
    assert fin.cash_needed == 235295.0
    assert fin.setup_total == 113750.0
    assert fin.setup_with_buffer == 125125.0

    # Low Rev (115,000): CoC = 11.30%
    assert abs(fin.coc["low"] - 0.1130) < 0.0005
    # Mid Rev (129,000): CoC = 16.91%
    assert abs(fin.coc["mid"] - 0.1691) < 0.0005
    # High Rev (143,000): CoC = 22.52%
    assert abs(fin.coc["high"] - 0.2252) < 0.0005

def test_priya_d116_exact_math():
    store = DataStore.get_instance()
    c1 = next(c for c in store.clients if c.id == "C-01")
    d116 = next(d for d in store.deals if d.id == "D-116")

    fin = calculate_deal_financials(d116, c1)
    # Price: 479,000, Setup: 154,500 * 1.10 = 169,950
    # Cash needed = 95,800 + 14,370 + 169,950 = 280,120
    assert fin.cash_needed == 280120.0
    assert abs(fin.coc["low"] - 0.1511) < 0.0005
    assert abs(fin.coc["mid"] - 0.1982) < 0.0005

def test_priya_d101_budget_pass():
    store = DataStore.get_instance()
    c1 = next(c for c in store.clients if c.id == "C-01")
    d101 = next(d for d in store.deals if d.id == "D-101")

    fin = calculate_deal_financials(d101, c1)
    # Price: 836,500, Down (20%): 167,300, Closing (3%): 25,095, Setup: 102,000 * 1.10 = 112,200
    # Cash needed = 304,595
    assert fin.cash_needed == 304595.0
    # Priya's flexible budget is $300,000 * 1.10 = $330,000
    # D-101 mathematically passes her budget constraint!
    assert fin.cash_needed <= c1.budget * 1.10
