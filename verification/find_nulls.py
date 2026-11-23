import json

with open('data/deals.json') as f: deals = json.load(f)
with open('data/clients.json') as f: clients = json.load(f)
with open('data/markets.json') as f: markets = json.load(f)
with open('data/feedback.json') as f: feedback = json.load(f)
with open('data/call_summaries.json') as f: calls = json.load(f)

print('--- DEALS DATA INSPECTION FOR NULLS / UNEXPECTED TYPES ---')
for i, d in enumerate(deals):
    for k, v in d.items():
        if v is None:
            print(f"Deal {d.get('id', i)} has None for key: {k}")
        if k == 'revenue' and isinstance(v, dict):
            for rk, rv in v.items():
                if rv is None:
                    print(f"Deal {d.get('id', i)} has None in revenue.{rk}")

print('\n--- CLIENTS DATA INSPECTION FOR NULLS / UNEXPECTED TYPES ---')
for i, c in enumerate(clients):
    for k, v in c.items():
        if v is None:
            print(f"Client {c.get('id', i)} has None for key: {k}")

print('\n--- MARKETS DATA INSPECTION ---')
for i, m in enumerate(markets):
    for k, v in m.items():
        if v is None:
            print(f"Market {m.get('id', i)} has None for key: {k}")

print('\n--- FEEDBACK DATA INSPECTION ---')
deal_ids = set(d['id'] for d in deals)
client_ids = set(c['id'] for c in clients)
for f in feedback:
    if f['deal_id'] not in deal_ids:
        print(f"Feedback references unknown deal_id: {f['deal_id']}")
    if f['client_id'] not in client_ids:
        print(f"Feedback references unknown client_id: {f['client_id']}")
