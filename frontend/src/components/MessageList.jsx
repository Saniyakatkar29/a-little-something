import { useEffect, useRef } from 'react'

function formatTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

export default function MessageList({ messages }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
  }, [messages])

  if (!messages.length) {
    return (
      <p className="text-center font-hand text-xl text-brown/50 py-10">
        no messages yet — say hello ♡
      </p>
    )
  }

  return (
    <ul className="space-y-3 py-4" aria-label="Conversation messages">
      {messages.map((m) => {
        const isLetter = m.message_type === 'letter' || (m.content && m.content.startsWith('💌 **'))
        if (isLetter) {
          const titleMatch = m.content && m.content.match(/💌 \*\*(.+?)\*\*/)
          const title = titleMatch ? titleMatch[1] : 'A Letter'
          const body = m.content ? m.content.replace(/💌 \*\*.+?\*\*\n\n/, '') : ''
          return (
            <li key={m.message_id} className={`flex ${m.is_own ? 'justify-end' : 'justify-start'}`}>
              <div style={{
                maxWidth: '85%',
                background: m.is_own
                  ? 'linear-gradient(135deg, #fce4ec, #f8bbd0)'
                  : 'linear-gradient(135deg, #e8f5e9, #f1f8e9)',
                borderRadius: '16px',
                padding: '16px 18px',
                border: '2px dashed #D9BFAE',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
              }}>
                <p style={{ fontSize: '11px', color: '#888', marginBottom: '8px' }}>
                  💌 Letter · {m.sender_name} · {formatTime(m.created_at)}
                </p>
                <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '16px', color: '#8D555B', marginBottom: '8px' }}>
                  {title}
                </p>
                <p style={{ fontFamily: 'Caveat, cursive', fontSize: '1.1rem', color: '#2C1810', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
                  {body}
                </p>
              </div>
            </li>
          )
        }

        return (
          <li key={m.message_id} className={`flex ${m.is_own ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 shadow-soft ${m.is_own ? 'bg-rose text-cream rounded-br-sm' : 'bg-papercard text-brown rounded-bl-sm'}`}>
              <p className={`text-[11px] mb-1 ${m.is_own ? 'text-cream/70' : 'text-brown/60'}`}>
                {m.sender_name} · {formatTime(m.created_at)} {m.read_at ? '· read' : ''}
              </p>
              <p className="text-sm whitespace-pre-wrap break-words">{m.content}</p>
            </div>
          </li>
        )
      })}
      <div ref={bottomRef} />
    </ul>
  )
}
