import { useEffect, useState } from 'react'
import adminService from '../../services/adminService.js'
import ScrapbookCard from '../../components/ui/ScrapbookCard.jsx'

const CARDS = [
  { key: 'total_friends', label: 'Friends registered', tint: '-rotate-1' },
  { key: 'drafts', label: 'Letters in drafts', tint: 'rotate-1' },
  { key: 'scheduled', label: 'Letters scheduled', tint: '-rotate-1' },
  { key: 'released', label: 'Letters released', tint: 'rotate-1' },
  { key: 'opened', label: 'Letters opened', tint: '-rotate-1' },
  { key: 'unread_messages', label: 'Unread messages', tint: 'rotate-1' },
]

export default function AdminOverview() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    adminService
      .overview()
      .then(setData)
      .catch(() => setError('Could not load the overview right now.'))
  }, [])

  if (error) return <p className="text-brown/70">{error}</p>
  if (!data) return <p className="font-hand text-2xl text-brown/60 animate-pulse">gathering your ribbons…</p>

  return (
    <div>
      <h1 className="font-serif text-2xl text-brown mb-6">Overview</h1>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
        {CARDS.map(({ key, label, tilt }) => (
          <ScrapbookCard key={key} className={tilt}>
            <p className="font-serif text-4xl text-rose tabular-nums">{data[key]}</p>
            <p className="font-sans text-xs uppercase tracking-wider text-brown/70 mt-2">{label}</p>
          </ScrapbookCard>
        ))}
      </div>
      <p className="font-hand text-lg text-brown/60 mt-10">
        every envelope you write becomes a little piece of someone&apos;s year ♡
      </p>
    </div>
  )
}
