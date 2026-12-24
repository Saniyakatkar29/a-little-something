import { useState } from 'react'
import { Send } from 'lucide-react'

export default function MessageInput({ onSend, busy }) {
  const [text, setText] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value || busy) return
    await onSend(value)
    setText('')
  }

  return (
    <form onSubmit={submit} className="flex gap-2 pt-2 border-t border-beige/60">
      <textarea
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="write a little something…"
        aria-label="Message"
        className="flex-1 rounded-xl border border-beige bg-cream/60 px-3 py-2 text-brown resize-none"
      />
      <button
        type="submit"
        disabled={busy || !text.trim()}
        aria-label="Send message"
        className="self-end bg-rose text-cream rounded-xl px-4 py-2.5 hover:bg-brown transition-colors disabled:opacity-50"
      >
        <Send size={18} />
      </button>
    </form>
  )
}
