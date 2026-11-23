import json

with open('data/markets.json') as f: markets = json.load(f)
with open('data/deals.json') as f: deals = json.load(f)
with open('data/clients.json') as f: clients = json.load(f)
with open('data/feedback.json') as f: feedback = json.load(f)
with open('data/call_summaries.json') as f: calls = json.load(f)

print("=== CLIENT SUMMARY ===")
for c in clients:
    cid = c['id']
    c_calls = [cl for cl in calls if cl['client_id'] == cid]
    c_feed = [fb for fb in feedback if fb['client_id'] == cid]
    ups = [fb for fb in c_feed if fb['reaction'] == 'up']
    downs = [fb for fb in c_feed if fb['reaction'] == 'down']
    print(f"\n[{cid}] {c['name']} (Focus: {c['main_focus']}, Budget: ${c['budget']:,} {c['budget_flexibility']}, Min Beds: {c['min_bedrooms']})")
    print(f"  Preferences: {c['market_preferences']} | Avoid: {c['avoid_markets']} | Settings: {c['setting_rank']}")
    print(f"  Calls ({len(c_calls)}):")
    for call in c_calls:
        print(f"    - {call['call_date']}: {call['summary']}")
    print(f"  Feedback: {len(ups)} Up, {len(downs)} Down")
    for fb in c_feed:
        print(f"    - {fb['deal_id']} ({fb['reaction']}): {fb.get('comment', '<no comment>')}")
