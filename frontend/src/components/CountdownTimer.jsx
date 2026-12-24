import { useEffect, useState } from 'react'

function diffParts(targetMs) {
  const ms = Math.max(0, targetMs - Date.now())
  return {
    days: Math.floor(ms / 86400000),
    hours: Math.floor((ms / 3600000) % 24),
    minutes: Math.floor((ms / 60000) % 60),
    seconds: Math.floor((ms / 1000) % 60),
    done: ms <= 0,
  }
}

export default function CountdownTimer({ targetIso, onComplete }) {
  const [parts, setParts] = useState(() => diffParts(new Date(targetIso).getTime()))

  useEffect(() => {
    const target = new Date(targetIso).getTime()
    const id = setInterval(() => {
      const next = diffParts(target)
      setParts(next)
      if (next.done) {
        clearInterval(id)
        onComplete && onComplete()
      }
    }, 1000)
    return () => clearInterval(id)
  }, [targetIso])

  const items = [
    ['days', parts.days],
    ['hours', parts.hours],
    ['minutes', parts.minutes],
    ['seconds', parts.seconds],
  ]

  return (
    <div className="flex gap-4 sm:gap-8 justify-center" role="timer" aria-label="Countdown to unlock">
      {items.map(([label, value]) => (
        <div key={label} className="text-center">
          <div className="font-serif text-3xl sm:text-5xl text-rose tabular-nums">
            {String(value).padStart(2, '0')}
          </div>
          <div className="font-sans text-xs uppercase tracking-widest text-brown/70 mt-1">{label}</div>
        </div>
      ))}
    </div>
  )
}
