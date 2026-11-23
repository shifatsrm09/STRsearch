import math
from typing import Dict, Any, List
from app.models.client import ClientBase
from app.models.deal import Deal
from app.models.recommendation import DealFinancials

def calc_annual_debt_service(loan_amount: float, annual_interest_rate: float, years: int = 30) -> float:
    """
    Computes exact annual debt service for a fixed rate amortizing loan
    with 12 monthly payments per year.
    """
    if loan_amount <= 0 or annual_interest_rate <= 0:
        return 0.0
    r = annual_interest_rate / 12.0
    n = years * 12
    monthly_payment = loan_amount * (r * (1.0 + r) ** n) / ((1.0 + r) ** n - 1.0)
    return monthly_payment * 12.0

def calculate_deal_financials(deal: Deal, client: ClientBase) -> DealFinancials:
    """
    Computes client-specific deal financials based on the brief:
    - Cash needed = price * down_payment + price * closing_cost_pct + all setup items * 1.10
    - Debt service = yearly payment on a 30-year fixed loan of price * (1 - down_payment) at deal's rate
    - Cash flow (low, mid, high) = revenue - opex - revenue * cohost_fee - debt_service
    - CoC = cash_flow / cash_needed
    """
    price = deal.purchase_price
    down_pct = client.down_payment_pct
    closing_pct = deal.closing_cost_pct
    
    setup_sum = sum(item.cost for item in deal.setup_items)
    setup_buffer = setup_sum * 1.10
    
    cash_needed = (price * down_pct) + (price * closing_pct) + setup_buffer
    
    loan_amount = price * (1.0 - down_pct)
    debt_service = calc_annual_debt_service(loan_amount, deal.interest_rate)
    
    cohost_pct = client.cohost_fee_pct
    annual_opex = deal.annual_opex
    
    cf: Dict[str, float] = {}
    coc: Dict[str, float] = {}
    
    for case in ["low", "mid", "high"]:
        rev = getattr(deal.revenue, case)
        cflow = rev - annual_opex - (rev * cohost_pct) - debt_service
        cf[case] = round(cflow, 2)
        coc[case] = round(cflow / cash_needed, 4) if cash_needed > 0 else 0.0
        
    tax_savings = deal.est_year1_tax_savings or 0.0
    tax_roi = round(tax_savings / cash_needed, 4) if cash_needed > 0 else 0.0
    
    return DealFinancials(
        cash_needed=round(cash_needed, 2),
        loan_amount=round(loan_amount, 2),
        debt_service=round(debt_service, 2),
        setup_total=round(setup_sum, 2),
        setup_with_buffer=round(setup_buffer, 2),
        cash_flow=cf,
        coc=coc,
        est_year1_tax_savings=round(tax_savings, 2),
        tax_roi=tax_roi
    )
