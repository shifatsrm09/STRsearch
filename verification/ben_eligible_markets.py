import json
import math

with open('data/deals.json') as f: deals = json.load(f)
with open('data/clients.json') as f: clients = json.load(f)
with open('data/markets.json') as f: markets = json.load(f)

ben = next(c for c in clients if c['id'] == 'C-12')

# Map town to market
town_to_market = {}
for m in markets:
    for t in m['towns']:
        town_to_market[t.lower()] = m
aliases = {'lake harmony': 'M-01', 'st. augustine': 'M-11', 'mc gaheysville': 'M-04'}

def get_deal_market(deal):
    c = deal['city'].strip().lower()
    if c in aliases:
        return next(m for m in markets if m['id'] == aliases[c])
    if c in town_to_market:
        return town_to_market[c]
    for m in markets:
        if m['name'].lower() == c:
            return m
    return None

def calc_debt_service(loan, rate):
    r = rate / 12
    n = 360
    pmt = loan * (r * (1 + r)**n) / ((1 + r)**n - 1)
    return pmt * 12

eligible_by_market = {}
all_market_counts = {}

max_budget = ben['budget'] * (1.10 if ben['budget_flexibility'] == 'flexible' else 1.0)

for d in deals:
    m = get_deal_market(d)
    m_name = m['name'] if m else 'Unknown'
    all_market_counts[m_name] = all_market_counts.get(m_name, 0) + 1
    
    price = d['purchase_price']
    down_pct = ben['down_payment_pct']
    closing_pct = d['closing_cost_pct']
    setup_sum = sum(i['cost'] for i in d['setup_items'])
    setup_buffer = setup_sum * 1.10
    cash_needed = price * down_pct + price * closing_pct + setup_buffer
    
    loan = price * (1.0 - down_pct)
    ds = calc_debt_service(loan, d['interest_rate'])
    
    cohost = ben['cohost_fee_pct']
    opex = d['annual_opex']
    cf_low = d['revenue']['low'] - opex - d['revenue']['low'] * cohost - ds
    coc_low = cf_low / cash_needed
    
    # Check eligibility
    beds = d['bedrooms']
    if beds is None:
        continue
    if cash_needed > max_budget:
        continue
    if beds < ben['min_bedrooms']:
        continue
    if coc_low < 0.03:
        continue
        
    eligible_by_market.setdefault(m_name, []).append((d['id'], coc_low, cash_needed))

print("=== ELIGIBLE DEALS FOR BEN BY MARKET ===")
for m_name, deals_list in eligible_by_market.items():
    print(f"Market: {m_name} ({len(deals_list)} eligible deals)")
    for did, coc, cash in deals_list:
        print(f"  Deal {did}: Low CoC = {coc*100:.2f}%, Cash Needed = ${cash:,.0f}")

print("\n=== MARKETS WITH ZERO ELIGIBLE DEALS FOR BEN ===")
for m in markets:
    if m['name'] not in eligible_by_market:
        print(f"  {m['name']}: Total deals in DB = {all_market_counts.get(m['name'], 0)}")
