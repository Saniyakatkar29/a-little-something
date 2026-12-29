def _login(client, username, password):
    res = client.post("/api/auth/login", json={"username": username, "password": password})
    assert res.status_code == 200


def _friend(client, admin_client, name, password):
    return admin_client.post("/api/admin/users", json={"display_name": name}).json()


def test_send_reply_and_history(client, mock_db, seed_admin, seed_recipient):
    meera_id = seed_recipient("Meera", "friend-password-1")
    seed_recipient("Riya", "friend-password-1")

    # Friend writes to Saniya.
    _login(client, "meera", "friend-password-1")
    res = client.post("/api/messages", json={"content": "hi Saniya!"})
    assert res.status_code == 200
    assert res.json()["is_own"] is True

    # Saniya replies.
    _login(client, "saniya", "admin-password-1")
    res = client.post(
        "/api/messages",
        params={"recipient_id": meera_id},
        json={"content": "hello dear ♡"},
    )
    assert res.status_code == 200

    # Both sides see the full history with sender identity.
    friend_view = None
    admin_view = client.get("/api/messages", params={"recipient_id": meera_id}).json()
    assert [m["content"] for m in admin_view["messages"]] == ["hi Saniya!", "hello dear ♡"]
    assert admin_view["messages"][0]["sender_name"] == "Meera"
    assert admin_view["messages"][1]["sender_name"] == "Saniya"

    _login(client, "meera", "friend-password-1")
    friend_view = client.get("/api/messages").json()
    assert len(friend_view["messages"]) == 2
    assert friend_view["messages"][0]["sender_name"] == "Meera"


def test_read_status_and_unread_counts(client, mock_db, seed_admin, seed_recipient):
    meera_id = seed_recipient("Meera", "friend-password-1")
    _login(client, "meera", "friend-password-1")
    client.post("/api/messages", json={"content": "unread ping"})

    _login(client, "saniya", "admin-password-1")
    summaries = client.get("/api/admin/conversations").json()
    meera_summary = next(s for s in summaries if s["recipient_name"] == "Meera")
    assert meera_summary["unread_count"] == 1

    conv = client.get("/api/messages", params={"recipient_id": meera_id}).json()
    incoming = next(m for m in conv["messages"] if not m["is_own"])
    assert client.patch(f"/api/messages/{incoming['message_id']}/read").status_code == 200

    summaries = client.get("/api/admin/conversations").json()
    meera_summary = next(s for s in summaries if s["recipient_name"] == "Meera")
    assert meera_summary["unread_count"] == 0


def test_admin_message_listing_excludes_empty_conversations_recipient_side(client, mock_db, seed_admin, seed_recipient):
    seed_recipient("Meera", "friend-password-1")
    _login(client, "meera", "friend-password-1")
    body = client.get("/api/messages").json()
    assert body["messages"] == []
    assert body["recipient_name"] == "Meera"


def test_recipient_cannot_read_another_conversation(client, mock_db, seed_admin, seed_recipient):
    seed_recipient("Meera", "friend-password-1")
    riya_id = seed_recipient("Riya", "friend-password-1")

    _login(client, "saniya", "admin-password-1")
    client.post("/api/messages", params={"recipient_id": riya_id}, json={"content": "private to Riya"})

    # Meera asks for Riya's conversation — must be refused.
    _login(client, "meera", "friend-password-1")
    res = client.get("/api/messages", params={"recipient_id": riya_id})
    assert res.status_code == 403


def test_sender_cannot_mark_own_message_read(client, mock_db, seed_admin, seed_recipient):
    seed_recipient("Meera", "friend-password-1")
    _login(client, "meera", "friend-password-1")
    sent = client.post("/api/messages", json={"content": "mine"}).json()
    assert client.patch(f"/api/messages/{sent['message_id']}/read").status_code == 400


def test_letters_to_saniya_are_not_conversation_messages(client, mock_db, seed_admin, seed_recipient):
    meera_id = seed_recipient("Meera", "friend-password-1")
    _login(client, "meera", "friend-password-1")

    sent = client.post(
        "/api/recipient/letters/to-saniya",
        json={"title": "For Saniya", "content": "Thank you for the letter."},
    )
    assert sent.status_code == 200

    friend_history = client.get("/api/recipient/letters/to-saniya")
    assert friend_history.status_code == 200
    assert friend_history.json()[0]["title"] == "For Saniya"

    conversation = client.get("/api/messages").json()
    assert conversation["messages"] == []

    _login(client, "saniya", "admin-password-1")
    admin_history = client.get("/api/admin/letters/to-saniya")
    assert admin_history.status_code == 200
    assert admin_history.json()[0]["recipient_id"] == meera_id
    assert admin_history.json()[0]["title"] == "For Saniya"

    thread = client.get("/api/messages", params={"recipient_id": meera_id}).json()
    assert thread["messages"] == []
