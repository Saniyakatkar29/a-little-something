import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessagesSquare } from 'lucide-react'
import adminService from '../../services/adminService.js'
import ScrapbookCard from '../../components/ui/ScrapbookCard.jsx'

export default function AdminConversations() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminService
      .listConversations()
      .then(setConversations)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <h1 className="font-serif text-2xl text-brown mb-6">Conversations</h1>
      {loading && <p className="font-hand text-2xl text-brown/60 animate-pulse">collecting your threads…</p>}
      {!loading && !conversations.length && (
        <p className="font-hand text-xl text-brown/60">no friends to talk to yet — add some first ♡</p>
      )}
      <div className="grid sm:grid-cols-2 gap-6">
        {conversations.map((c, i) => (
          <ScrapbookCard key={c.conversation_id} tilt={i % 2 ? 1 : -1}>
            <div className="flex items-start justify-between">
              <p className="font-serif text-lg text-brown">{c.recipient_name}</p>
              {c.unread_count > 0 && (
                <span className="bg-rose text-cream text-[11px] rounded-full px-2 py-0.5">
                  {c.unread_count} unread
                </span>
              )}
            </div>
            {c.last_message && (
              <p className="text-xs text-brown/60 mt-3 truncate">“{c.last_message}”</p>
            )}
            {c.last_message_at && (
              <p className="text-[11px] text-brown/40 mt-1">{new Date(c.last_message_at).toLocaleString()}</p>
            )}
            <Link to={`/admin/conversations/${c.recipient_id}`}
              className="inline-flex items-center gap-1.5 mt-4 text-xs border border-beige rounded-full px-3 py-1.5 text-brown hover:bg-beige/40">
              <MessagesSquare size={13} /> Open thread
            </Link>
          </ScrapbookCard>
        ))}
      </div>
    </div>
  )
}
