import json

with open('data/call_summaries.json') as f: calls = json.load(f)
with open('data/feedback.json') as f: feedback = json.load(f)
with open('data/deals.json') as f: deals = json.load(f)

print('--- CALL SUMMARIES SAMPLE ---')
for c in calls[:10]:
    print(f"[{c['client_id']}] ({c['call_date']}): {c['summary']}")

print('\n--- FEEDBACK SAMPLE ---')
for fb in feedback[:10]:
    print(f"[{fb['client_id']}] Deal {fb['deal_id']} -> {fb['reaction']}: \"{fb.get('comment', '')}\"")

print('\n--- FEEDBACK STATS ---')
thumbs_up = [f for f in feedback if f['reaction'] == 'up']
thumbs_down = [f for f in feedback if f['reaction'] == 'down']
print(f"Total feedback: {len(feedback)}, Up: {len(thumbs_up)}, Down: {len(thumbs_down)}")
with_comment = [f for f in feedback if f.get('comment')]
print(f"Feedback with comment: {len(with_comment)}")

print('\n--- SAMPLE COMMENTS ---')
for fb in feedback:
    if fb.get('comment'):
        print(f"[{fb['client_id']} - {fb['deal_id']}]: {fb['comment']}")
