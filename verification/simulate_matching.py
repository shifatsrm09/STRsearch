import json
import math

with open('data/markets.json') as f: markets = json.load(f)
with open('data/deals.json') as f: deals = json.load(f)
with open('data/clients.json') as f: clients = json.load(f)
with open('data/feedback.json') as f: feedback = json.load(f)
with open('data/call_summaries.json') as f: calls = json.load(f)

# Build comprehensive city/town -> market mapping
town_to_market = {}
for m in markets:
    for t in m['towns']:
        town_to_market[t.strip().lower()] = m

# Known data quirks
# 'Lake Harmony', 'PA' -> Poconos (M-01)
# 'St. Augustine', 'FL' -> Saint Augustine (M-11)
# 'Mc Gaheysville', 'VA' -> Shenandoah Valley (M-04)
aliases = {
    'lake harmony': 'M-01',
    'st. augustine': 'M-11',
    'mc gaheysville': 'M-04',
}

def get_deal_market(deal):
    city_lower = deal['city'].strip().lower()
    if city_lower in aliases:
        market_id = aliases[city_lower]
        return next(m for m in markets if m['id'] == market_id)
    if city_lower in town_to_market:
        return town_to_market[city_lower]
    # Check if city matches market name
    for m in markets:
        if m['name'].lower() == city_lower:
            return m
    return None

def calc_debt_service(loan_amount, interest_rate, years=30):
    if loan_amount <= 0 or interest_rate <= 0:
        return 0
    monthly_rate = interest_rate / 12
    n_payments = years * 12
    monthly_payment = loan_amount * (monthly_rate * (1 + monthly_rate) ** n_payments) / ((1 + monthly_rate) ** n_payments - 1)
    return monthly_payment * 12

def compute_deal_for_client(deal, client):
    price = deal['purchase_price']
    down_pct = client['down_payment_pct']
    closing_pct = deal['closing_cost_pct']
    setup_total = sum(item['cost'] for item in deal.get('setup_items', []))
    cash_needed = price * down_pct + price * closing_pct + setup_total * 1.10
    
    loan_amount = price * (1.0 - down_pct)
    debt_service = calc_debt_service(loan_amount, deal['interest_rate'])
    
    cohost_pct = client['cohost_fee_pct']
    annual_opex = deal['annual_opex']
    
    cf_low = deal['revenue']['low'] - annual_opex - deal['revenue']['low'] * cohost_pct - debt_service
    cf_mid = deal['revenue']['mid'] - annual_opex - deal['revenue']['mid'] * cohost_pct - debt_service
    cf_high = deal['revenue']['high'] - annual_opex - deal['revenue']['high'] * cohost_pct - debt_service
    
    coc_low = cf_low / cash_needed if cash_needed > 0 else 0
    coc_mid = cf_mid / cash_needed if cash_needed > 0 else 0
    coc_high = cf_high / cash_needed if cash_needed > 0 else 0
    
    return {
        'cash_needed': cash_needed,
        'debt_service': debt_service,
        'cf_low': cf_low,
        'cf_mid': cf_mid,
        'cf_high': cf_high,
        'coc_low': coc_low,
        'coc_mid': coc_mid,
        'coc_high': coc_high
    }

# Test with Client C-01
c1 = clients[0]
print(f"Testing for Client {c1['id']}: {c1['name']}")
passed = 0
filtered = 0
for d in deals:
    m = get_deal_market(d)
    m_name = m['name'] if m else 'Unknown'
    res = compute_deal_for_client(d, c1)
    
    # Check hard rules:
    max_budget = c1['budget'] * (1.10 if c1['budget_flexibility'] == 'flexible' else 1.0)
    reasons = []
    if res['cash_needed'] > max_budget:
        reasons.append(f"Cash needed (${res['cash_needed']:,.0f}) exceeds budget (${max_budget:,.0f})")
    
    # Avoid markets
    # Note: client avoids 'Charlotte'. Deal market vs avoid_markets.
    # What if client avoids 'Florida'? Let's check state matching too!
    for avoid in c1.get('avoid_markets', []):
        if m and (avoid.lower() in m['name'].lower() or (avoid.lower() == 'florida' and m['state'] == 'FL')):
            reasons.append(f"Market {m['name']} is in avoid list ({avoid})")
            
    if d['bedrooms'] < c1['min_bedrooms']:
        reasons.append(f"Bedrooms ({d['bedrooms']}) < min ({c1['min_bedrooms']})")
        
    if c1['main_focus'] == 'lifestyle':
        if res['cf_low'] < 0:
            reasons.append(f"Low cash flow (${res['cf_low']:,.0f}) < $0")
    else:
        if res['coc_low'] < 0.03:
            reasons.append(f"Low CoC ({res['coc_low']*100:.1f}%) < 3%")
            
    if reasons:
        filtered += 1
    else:
        passed += 1

print(f"Client C-01: {passed} passed hard rules, {filtered} filtered out out of {len(deals)} total deals.")
