from app.database import get_db

db = get_db()

admins = list(db['users'].find({'role': 'admin'}))
print('Admin accounts found:', len(admins))
for a in admins:
    print(f'  id={a["_id"]}  username={a["username"]}  created={a["created_at"]}')

print()
print('Letters:', db['letters'].count_documents({}))
print('Messages:', db['messages'].count_documents({}))
print('Friends:', db['users'].count_documents({'role': 'recipient'}))
print('Conversations (messages):', db['messages'].count_documents({}))
