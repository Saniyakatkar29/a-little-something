const REACTIONS = [
  { emoji: '\u2764\uFE0F', label: 'love' },
  { emoji: '\uD83E\uDD7A', label: 'touched' },
  { emoji: '\uD83D\uDE02', label: 'laughing' },
]

export default function ReactionBar({ current, onSelect, disabled = false }) {
  return (
    <div className="flex items-center gap-3" role="group" aria-label="React to this letter">
      <span className="font-sans text-xs text-brown/60">how did it make you feel?</span>
      {REACTIONS.map(({ emoji, label }) => (
        <button
          key={label}
          type="button"
          aria-label={`React with ${label}`}
          aria-pressed={current === emoji}
          disabled={disabled}
          onClick={() => onSelect(emoji)}
          className={`text-2xl rounded-full px-2 py-1 transition-transform hover:scale-110 ${
            current === emoji ? 'bg-rose/20 ring-2 ring-rose' : ''
          } disabled:opacity-50`}
        >
          {emoji}
        </button>
      ))}
    </div>
  )
}
