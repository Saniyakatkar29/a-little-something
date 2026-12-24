import { useState } from 'react'
import { useParams } from 'react-router-dom'
import messageService from '../../services/messageService.js'
import { errorMessage } from '../../services/api.js'
import usePolling from '../../hooks/usePolling.js'
import MessageList from '../../components/MessageList.jsx'
import MessageInput from '../../components/MessageInput.jsx'

export default function ConversationThread() {
  const { recipientId } = useParams()
  const [conversation, setConversation] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    try {
      const data = await messageService.getAdminConversation(recipientId)
      setConversation(data)
      setError('')
      // mark incoming messages as read while the thread is open
      for (const m of data.messages) {
        if (!m.is_own && !m.read_at) {
          await messageService.markRead(m.message_id).catch(() => {})
        }
      }
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  usePolling(load, 15000)

  const send = async (content) => {
    setBusy(true)
    try {
      await messageService.sendAdmin(content, recipientId)
      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="bg-papercard rounded-xl shadow-soft p-4 sm:p-6">
      <h1 className="font-serif text-xl text-rose border-b border-beige/70 pb-3">
        Conversation with {conversation?.recipient_name || 'your friend'}
      </h1>
      {error && <p role="alert" className="text-sm text-red-700 mt-2">{error}</p>}
      <div className="max-h-[60vh] overflow-y-auto">
        <MessageList messages={conversation?.messages || []} />
      </div>
      <MessageInput onSend={send} busy={busy} />
    </section>
  )
}
