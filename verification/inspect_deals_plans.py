import json

with open('data/deals.json') as f: deals = json.load(f)

addresses = {}
for d in deals:
    addr = d.get('address')
    if addr:
        addresses.setdefault(addr, []).append(d)

print(f"Total deals: {len(deals)}")
print(f"Unique addresses: {len(addresses)}")

duplicates = {addr: ds for addr, ds in addresses.items() if len(ds) > 1}
print(f"Addresses with multiple deals: {len(duplicates)}")
for addr, ds in duplicates.items():
    print(f"\nAddress: {addr} ({ds[0]['city']}, {ds[0]['state']})")
    for d in ds:
        setup_sum = sum(item['cost'] for item in d.get('setup_items', []))
        print(f"  Deal {d['id']}: Price ${d['purchase_price']}, Setup ${setup_sum}, Rev Mid: ${d['revenue']['mid']}, Notes: {d.get('analyst_notes')}")
