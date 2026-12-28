from app.database import get_db
from bson import ObjectId

db = get_db()

# Show all letters with recipient info
letters = list(db['letters'].find({}).sort('created_at', -1))
print(f'Total letters: {len(letters)}')
for l in letters:
    recipient = db['users'].find_one({'_id': l['recipient_id']}, {'display_name': 1, 'username': 1})
    print(f'  letter_id={l["_id"]}  status={l["status"]}  title={l["title"][:40]}')
    print(f'    recipient_id={l["recipient_id"]}  name={recipient["display_name"] if recipient else "NOT FOUND"}')

print()
# Show all recipients
users = list(db['users'].find({'role': 'recipient'}))
print(f'Total recipients: {len(users)}')
for u in users:
    print(f'  id={u["_id"]}  username={u["username"]}  display_name={u["display_name"]}')
