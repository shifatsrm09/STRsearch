import json
import math

with open('data/deals.json') as f: deals = json.load(f)
with open('data/clients.json') as f: clients = json.load(f)

c1 = next(c for c in clients if c['id'] == 'C-01')
d126 = next(d for d in deals if d['id'] == 'D-126')
d116 = next(d for d in deals if d['id'] == 'D-116')
d101 = next(d for d in deals if d['id'] == 'D-101')

def calc_debt_service(loan, rate):
    r = rate / 12
    n = 360
    pmt = loan * (r * (1 + r)**n) / ((1 + r)**n - 1)
    return pmt * 12

def analyze(client, deal):
    price = deal['purchase_price']
    down_pct = client['down_payment_pct']
    closing_pct = deal['closing_cost_pct']
    setup_sum = sum(i['cost'] for i in deal['setup_items'])
    setup_buffer = setup_sum * 1.10
    cash_needed = price * down_pct + price * closing_pct + setup_buffer
    
    loan = price * (1.0 - down_pct)
    debt_service = calc_debt_service(loan, deal['interest_rate'])
    
    cohost = client['cohost_fee_pct']
    opex = deal['annual_opex']
    
    cf = {}
    coc = {}
    for case in ['low', 'mid', 'high']:
        rev = deal['revenue'][case]
        cflow = rev - opex - (rev * cohost) - debt_service
        cf[case] = cflow
        coc[case] = cflow / cash_needed
        
    return {
        'price': price,
        'setup_sum': setup_sum,
        'setup_buffer': setup_buffer,
        'cash_needed': cash_needed,
        'loan': loan,
        'debt_service': debt_service,
        'cf': cf,
        'coc': coc
    }

print("=== PRIYA (C-01) WITH D-126 ===")
res126 = analyze(c1, d126)
print(f"Cash needed: ${res126['cash_needed']:,.2f}")
print(f"Debt service: ${res126['debt_service']:,.2f}")
print(f"Cash flow: Low=${res126['cf']['low']:,.2f}, Mid=${res126['cf']['mid']:,.2f}, High=${res126['cf']['high']:,.2f}")
print(f"CoC: Low={res126['coc']['low']*100:.2f}%, Mid={res126['coc']['mid']*100:.2f}%, High={res126['coc']['high']*100:.2f}%")

print("\n=== PRIYA (C-01) WITH D-116 ===")
res116 = analyze(c1, d116)
print(f"Cash needed: ${res116['cash_needed']:,.2f}")
print(f"Debt service: ${res116['debt_service']:,.2f}")
print(f"Cash flow: Low=${res116['cf']['low']:,.2f}, Mid=${res116['cf']['mid']:,.2f}, High=${res116['cf']['high']:,.2f}")
print(f"CoC: Low={res116['coc']['low']*100:.2f}%, Mid={res116['coc']['mid']*100:.2f}%, High={res116['coc']['high']*100:.2f}%")

print("\n=== PRIYA (C-01) WITH D-101 ===")
res101 = analyze(c1, d101)
print(f"Cash needed: ${res101['cash_needed']:,.2f}")
print(f"Debt service: ${res101['debt_service']:,.2f}")
print(f"Cash flow: Low=${res101['cf']['low']:,.2f}, Mid=${res101['cf']['mid']:,.2f}, High=${res101['cf']['high']:,.2f}")
print(f"CoC: Low={res101['coc']['low']*100:.2f}%, Mid={res101['coc']['mid']*100:.2f}%, High={res101['coc']['high']*100:.2f}%")
print(f"Budget: ${c1['budget']:,} ({c1['budget_flexibility']}) -> Max allowed: ${c1['budget']*1.10:,.2f}")
print(f"Is D-101 cash needed <= $330,000? {res101['cash_needed'] <= c1['budget']*1.10}")
