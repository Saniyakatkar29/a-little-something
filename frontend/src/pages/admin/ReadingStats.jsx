import { useEffect, useState } from 'react'
import adminService from '../../services/adminService.js'
import ScrapbookCard from '../../components/ui/ScrapbookCard.jsx'

export default function ReadingStats() {
  const [stats, setStats] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    adminService
      .listLetters('released')
      .then(async (letters) => {
        const all = await Promise.all(
          letters.map((l) => adminService.letterStats(l.letter_id).catch(() => null))
        )
        setStats(all.filter(Boolean))
      })
      .catch(() => setError('Could not load reading statistics.'))
      .finally(() => setLoading(false))
  }, [])

  const fmt = (iso) => (iso ? new Date(iso).toLocaleString() : '—')

  return (
    <div>
      <h1 className="font-serif text-2xl text-brown mb-6">Reactions &amp; Reading</h1>
      {error && <p className="text-brown/70">{error}</p>}
      {loading && <p className="font-hand text-2xl text-brown/60 animate-pulse">counting the little moments…</p>}
      {!loading && !stats.length && (
        <p className="font-hand text-xl text-brown/60">no released letters yet — statistics will appear here ♡</p>
      )}
      <div className="grid sm:grid-cols-2 gap-6">
        {stats.map((s, i) => (
          <ScrapbookCard key={s.letter_id} tilt={i % 2 ? 1 : -1}>
            <p className="font-serif text-lg text-brown">{s.title}</p>
            <p className="text-xs text-brown/60 mt-1">for {s.recipient_name}</p>
            <dl className="text-xs text-brown/70 mt-4 grid grid-cols-2 gap-y-2">
              <dt className="text-brown/50">released</dt><dd>{fmt(s.released_at)}</dd>
              <dt className="text-brown/50">first opened</dt><dd>{fmt(s.first_opened_at)}</dd>
              <dt className="text-brown/50">last opened</dt><dd>{fmt(s.last_opened_at)}</dd>
              <dt className="text-brown/50">times read</dt><dd className="tabular-nums">{s.read_count}</dd>
              <dt className="text-brown/50">reaction</dt><dd>{s.reaction || '—'}</dd>
              <dt className="text-brown/50">favourited</dt><dd>{s.is_favourite ? 'yes ♡' : 'not yet'}</dd>
            </dl>
          </ScrapbookCard>
        ))}
      </div>
    </div>
  )
}
