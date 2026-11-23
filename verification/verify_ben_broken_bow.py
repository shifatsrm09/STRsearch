import json
import math

with open('data/deals.json') as f: deals = json.load(f)
with open('data/clients.json') as f: clients = json.load(f)
with open('data/markets.json') as f: markets = json.load(f)

ben = next(c for c in clients if c['id'] == 'C-12')
print("Ben (C-12):", ben)

# Find Broken Bow deals
bb_market = next(m for m in markets if m['name'] == 'Broken Bow')
print("Broken Bow Market:", bb_market)

bb_deals = [d for d in deals if d['city'].lower() in [t.lower() for t in bb_market['towns']]]
print(f"Broken Bow deals ({len(bb_deals)}):")

def calc_debt_service(loan, rate):
    r = rate / 12
    n = 360
    pmt = loan * (r * (1 + r)**n) / ((1 + r)**n - 1)
    return pmt * 12

for d in bb_deals:
    price = d['purchase_price']
    down_pct = ben['down_payment_pct']
    closing_pct = d['closing_cost_pct']
    setup_sum = sum(i['cost'] for i in d['setup_items'])
    setup_buffer = setup_sum * 1.10
    cash_needed = price * down_pct + price * closing_pct + setup_buffer
    
    loan = price * (1.0 - down_pct)
    ds = calc_debt_service(loan, d['interest_rate'])
    
    rev_low = d['revenue']['low']
    rev_mid = d['revenue']['mid']
    rev_high = d['revenue']['high']
    cohost = ben['cohost_fee_pct']
    opex = d['annual_opex']
    
    cf_low = rev_low - opex - rev_low * cohost - ds
    coc_low = cf_low / cash_needed
    
    max_budget = ben['budget'] * (1.10 if ben['budget_flexibility'] == 'flexible' else 1.0)
    
    print(f"\nDeal {d['id']}: {d['address']}, {d['city']} | Beds: {d['bedrooms']}")
    print(f"  Price: ${price:,}, Setup: ${setup_sum:,}")
    print(f"  Cash needed: ${cash_needed:,.2f} vs Max Budget: ${max_budget:,.2f} -> Eligible Budget? {cash_needed <= max_budget}")
    print(f"  Beds: {d['bedrooms']} vs Min Beds: {ben['min_bedrooms']} -> Eligible Beds? {d['bedrooms'] >= ben['min_bedrooms']}")
    print(f"  Low CoC: {coc_low*100:.2f}% -> Eligible CoC? {coc_low >= 0.03}")
