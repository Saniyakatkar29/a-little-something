import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PenLine, CalendarClock, Send, Trash2, Eye, Undo2, Clock } from 'lucide-react'
import adminService from '../../services/adminService.js'
import { errorMessage } from '../../services/api.js'
import ScrapbookCard from '../../components/ui/ScrapbookCard.jsx'

const DEFAULT_SCHEDULE = '2026-12-30T18:30:00.000Z' // 31 Dec 2026, 00:00 IST

function Tabs({ tab, setTab }) {
  const tabs = [
    ['drafts', 'Drafts'],
    ['scheduled', 'Scheduled'],
    ['released', 'Released'],
  ]
  return (
    <div className="flex gap-2 mb-6 border-b border-beige/60 pb-3">
      {tabs.map(([key, label]) => (
        <button
          key={key}
          onClick={() => setTab(key)}
          aria-pressed={tab === key}
          className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
            tab === key ? 'bg-rose text-cream' : 'text-brown hover:bg-beige/50'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function ScheduleModal({ letter, onClose, onDone }) {
  const [value, setValue] = useState(
    letter.scheduled_at ? new Date(letter.scheduled_at).toISOString().slice(0, 16) : DEFAULT_SCHEDULE.slice(0, 16)
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      await adminService.scheduleLetter(letter.letter_id, new Date(value).toISOString())
      await onDone()
      onClose()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-brown/50 flex items-center justify-center px-4 z-50" role="dialog" aria-modal="true">
      <div className="bg-papercard rounded-xl shadow-deeper p-6 max-w-md w-full space-y-4">
        <h3 className="font-serif text-xl text-rose">Schedule “{letter.title}”</h3>
        <p className="text-xs text-brown/60">Times are interpreted in your local timezone and stored as UTC.</p>
        {error && <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2">{error}</p>}
        <input
          type="datetime-local"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full rounded-lg border border-beige bg-cream/60 px-3 py-2"
        />
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="rounded-full px-4 py-2 text-sm border border-beige text-brown hover:bg-beige/40">Cancel</button>
          <button onClick={submit} disabled={busy}
            className="rounded-full px-4 py-2 text-sm bg-rose text-cream hover:bg-brown disabled:opacity-60">
            {busy ? 'saving…' : 'Schedule'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function LetterManagement() {
  const [tab, setTab] = useState('drafts')
  const [letters, setLetters] = useState([])
  const [loading, setLoading] = useState(true)
  const [scheduling, setScheduling] = useState(null)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      setLetters(await adminService.listLetters(tab))
      setError('')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [tab])

  const action = async (fn) => {
    try { await fn(); await load() } catch (err) { setError(errorMessage(err)) }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 className="font-serif text-2xl text-brown">Letter Management</h1>
        <Link to="/admin/letters/new"
          className="inline-flex items-center gap-2 bg-rose text-cream rounded-full px-4 py-2 text-sm hover:bg-brown">
          <PenLine size={16} /> Write a Letter
        </Link>
      </div>

      <Tabs tab={tab} setTab={setTab} />
      {error && <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2 mb-4">{error}</p>}
      {loading && <p className="font-hand text-2xl text-brown/60 animate-pulse">flipping through your pages…</p>}
      {!loading && !letters.length && (
        <p className="font-hand text-xl text-brown/60">nothing here yet — time to write something lovely ♡</p>
      )}

      <div className="grid sm:grid-cols-2 gap-6">
        {letters.map((l, i) => (
          <ScrapbookCard key={l.letter_id} tilt={i % 2 ? 1 : -1}>
            <p className="font-serif text-lg text-brown">{l.title}</p>
            <p className="text-xs text-brown/60 mt-1">for {l.recipient_name || '—'}</p>
            <p className="text-xs text-brown/50 mt-2 flex items-center gap-1.5">
              <Clock size={12} /> updated {new Date(l.updated_at).toLocaleString()}
            </p>
            {tab === 'scheduled' && l.scheduled_at && (
              <p className="text-xs text-sage mt-1 font-semibold">
                releases {new Date(l.scheduled_at).toLocaleString()}
              </p>
            )}
            {tab === 'released' && (
              <p className="text-xs text-sage mt-1">released {l.released_at ? new Date(l.released_at).toLocaleString() : ''}</p>
            )}

            <div className="flex flex-wrap gap-2 mt-4">
              {tab !== 'released' && (
                <Link to={`/admin/letters/${l.letter_id}/edit`}
                  className="inline-flex items-center gap-1.5 text-xs border border-beige rounded-full px-3 py-1.5 text-brown hover:bg-beige/40">
                  <PenLine size={13} /> Edit
                </Link>
              )}
              {tab === 'drafts' && (
                <button onClick={() => setScheduling(l)}
                  className="inline-flex items-center gap-1.5 text-xs border border-beige rounded-full px-3 py-1.5 text-brown hover:bg-beige/40">
                  <CalendarClock size={13} /> Schedule
                </button>
              )}
              {tab === 'scheduled' && (
                <>
                  <button onClick={() => setScheduling(l)}
                    className="inline-flex items-center gap-1.5 text-xs border border-beige rounded-full px-3 py-1.5 text-brown hover:bg-beige/40">
                    <CalendarClock size={13} /> Reschedule
                  </button>
                  <button onClick={() => action(() => adminService.releaseLetter(l.letter_id))}
                    className="inline-flex items-center gap-1.5 text-xs border border-sage text-sage rounded-full px-3 py-1.5 hover:bg-sage/10">
                    <Send size={13} /> Release now
                  </button>
                  <button onClick={() => action(() => adminService.cancelLetter(l.letter_id))}
                    className="inline-flex items-center gap-1.5 text-xs border border-beige rounded-full px-3 py-1.5 text-brown hover:bg-beige/40">
                    <Undo2 size={13} /> Cancel
                  </button>
                </>
              )}
              {tab !== 'released' && (
                <button onClick={() => { if (confirm('Delete this draft permanently?')) action(() => adminService.deleteLetter(l.letter_id)) }}
                  className="inline-flex items-center gap-1.5 text-xs border border-beige rounded-full px-3 py-1.5 text-brown/80 hover:bg-red-50 hover:text-red-700">
                  <Trash2 size={13} /> Delete
                </button>
              )}
              {tab === 'released' && (
                <Link to={`/admin/conversations/${l.recipient_id}`}
                  className="inline-flex items-center gap-1.5 text-xs border border-beige rounded-full px-3 py-1.5 text-brown hover:bg-beige/40">
                  <Eye size={13} /> Open conversation
                </Link>
              )}
            </div>
          </ScrapbookCard>
        ))}
      </div>

      {scheduling && (
        <ScheduleModal letter={scheduling} onClose={() => setScheduling(null)} onDone={load} />
      )}
    </div>
  )
}
