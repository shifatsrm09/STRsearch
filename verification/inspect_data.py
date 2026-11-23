import json

with open('data/markets.json') as f: markets = json.load(f)
with open('data/deals.json') as f: deals = json.load(f)
with open('data/clients.json') as f: clients = json.load(f)
with open('data/feedback.json') as f: feedback = json.load(f)
with open('data/call_summaries.json') as f: calls = json.load(f)

print('--- MARKETS ---')
for m in markets:
    print(f"{m['id']}: {m['name']} ({m['state']}) - Towns: {m['towns']} - Setting: {m['setting']}")

print('\n--- CHECK DEAL CITIES vs MARKETS ---')
town_to_market = {}
market_names = {m['name'].lower(): m['name'] for m in markets}
market_states = {}
for m in markets:
    market_states.setdefault(m['state'].lower(), []).append(m['name'])
    for t in m['towns']:
        town_to_market[t.lower()] = m['name']

deal_cities = set((d['city'], d['state']) for d in deals)
unmatched = []
for c, s in deal_cities:
    if c.lower() not in town_to_market:
        unmatched.append((c, s))
print('Unmatched deal cities:', unmatched)

print('\n--- CLIENT PREFERRED / AVOID MARKETS ---')
all_prefs = set()
all_avoids = set()
for cl in clients:
    all_prefs.update(cl.get('market_preferences', []))
    all_avoids.update(cl.get('avoid_markets', []))
print('Client preferences:', sorted(list(all_prefs)))
print('Client avoids:', sorted(list(all_avoids)))

print('\n--- CLIENT MAIN FOCUSES ---')
focuses = set(cl['main_focus'] for cl in clients)
print('Focuses:', focuses)

print('\n--- CLIENT BUDGETS & FLEXIBILITY ---')
for cl in clients:
    print(f"{cl['id']}: {cl['name']} | Budget: {cl['budget']} ({cl['budget_flexibility']}) | Focus: {cl['main_focus']} | Prefs: {cl['market_preferences']} | Avoid: {cl['avoid_markets']} | Min Beds: {cl['min_bedrooms']}")
