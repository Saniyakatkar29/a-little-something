import { useState } from 'react'

export default function ReactionBar({ current, onSelect, disabled = false }) {
  const [open, setOpen] = useState(false)
  const [reaction, setReaction] = useState(current || '')

  const submit = async (event) => {
    event.preventDefault()
    const value = reaction.trim()
    if (!value) return
    await onSelect(value)
    setOpen(false)
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <span className="font-sans text-xs text-brown/60">how did it make you feel?</span>
        {current && <span className="text-2xl" aria-label={`Current reaction ${current}`}>{current}</span>}
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setReaction(current || '')
            setOpen(value => !value)
          }}
          className="rounded-full border border-beige bg-white px-3 py-1.5 text-sm text-brown hover:bg-beige/30 disabled:opacity-50"
          aria-expanded={open}
        >
          {current ? 'Change reaction' : 'Choose emoji'}
        </button>
      </div>
      {open && (
        <form onSubmit={submit} className="mt-3 rounded-xl border border-beige bg-white p-3 shadow-soft">
          <label className="block text-xs text-brown/70" htmlFor="letter-emoji-reaction">
            Choose any emoji from your keyboard
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="letter-emoji-reaction"
              type="text"
              value={reaction}
              onChange={event => setReaction(event.target.value)}
              placeholder="Tap to open your emoji keyboard"
              autoFocus
              autoComplete="off"
              className="min-w-0 flex-1 rounded-lg border border-beige px-3 py-2 text-xl"
              disabled={disabled}
            />
            <button
              type="submit"
              disabled={disabled || !reaction.trim()}
              className="rounded-full bg-rose px-4 py-2 text-sm text-cream disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
