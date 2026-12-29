import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import capsuleService from '../../services/capsuleService.js'
import { errorMessage } from '../../services/api.js'
import EnvelopeIllustration from '../../components/ui/EnvelopeIllustration.jsx'
import WashiTape from '../../components/ui/WashiTape.jsx'
import CapsuleCreator from '../../components/capsule/CapsuleCreator.jsx'
import SealConfirmModal from '../../components/capsule/SealConfirmModal.jsx'
import OpenedCapsuleView from '../../components/capsule/OpenedCapsuleView.jsx'
import CountdownTimer from '../../components/CountdownTimer.jsx'

const card = (extra = {}) => ({
  background: 'white',
  borderRadius: '20px',
  padding: '28px',
  boxShadow: '0 4px 20px rgba(141,85,91,0.1)',
  marginBottom: '24px',
  border: '2px dashed #D9BFAE',
  ...extra,
})

// ── Letter to Future Self ────────────────────────────────────────────────────
function SelfCapsule({ status, onSave, onSeal, onOpen, onSealed, busy }) {
  const [sealing, setSealing] = useState(false)
  const [content, setContent] = useState(null)

  const seal = async (password, email) => {
    await onSeal(password, email, 'self')
  }

  const open = async (password) => {
    const data = await onOpen(password, 'self')
    setContent(data)
  }

  // Opened — show the letter
  if (content) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={card({ background: 'linear-gradient(135deg, #fff9f0, #fce4ec)', border: '2px dashed #f4a0b0' })}>
        <WashiTape />
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '22px', color: '#8D555B', margin: '12px 0 4px' }}>
          {content.title}
        </h2>
        <p style={{ fontSize: '12px', color: '#888', marginBottom: '20px' }}>
          sealed on {new Date(content.created_at).toLocaleDateString()} · opened {new Date(content.opened_at).toLocaleDateString()}
        </p>
        <div style={{ fontFamily: 'Caveat, cursive', fontSize: '1.3rem', lineHeight: 2, color: '#2C1810', whiteSpace: 'pre-wrap' }}>
          {content.content}
        </div>
      </motion.div>
    )
  }

  // Sealed + unlocked → password prompt
  if ((status?.status === 'sealed' || status?.status === 'opened') && status?.is_unlocked) {
    return (
      <div style={card()}>
        <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '26px', color: '#8D555B', marginBottom: '4px' }}>
          🔮 A Letter to My Future Self
        </h3>
        <OpenedCapsuleView onOpen={open} />
      </div>
    )
  }

  // Sealed + still counting down
  if (status?.status === 'sealed' || status?.status === 'opened') {
    return (
      <div style={card({ background: 'linear-gradient(135deg, #f1f8e9, #e8f5e9)' })}>
        <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '26px', color: '#465747', marginBottom: '4px' }}>
          🔮 A Letter to My Future Self
        </h3>
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#8D555B', marginBottom: '16px' }}>
          safely sealed ♡ it will find you on…
        </p>
        {status.unlock_at && (
          <>
            <p style={{ fontSize: '13px', color: '#888', marginBottom: '12px' }}>
              {new Date(status.unlock_at).toLocaleDateString(undefined, { dateStyle: 'full' })}
            </p>
            <CountdownTimer targetIso={status.unlock_at} />
          </>
        )}
      </div>
    )
  }

  // Draft / not created → writing interface
  return (
    <div style={card()}>
      <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#8D555B', marginBottom: '4px' }}>
        🔮 A Letter to My Future Self
      </h3>
      <p style={{ fontSize: '14px', color: '#888', marginBottom: '20px', lineHeight: 1.6 }}>
        Write a letter only <strong>you</strong> can open — sealed with your own capsule password.
        Even Saniya cannot read this. It unlocks 1 year from when you seal it.
      </p>
      <CapsuleCreator
        busy={busy}
        onSave={(data) => onSave({ ...data, capsule_type: 'self' })}
        onSeal={async (data) => {
          const saved = await onSave({ ...data, capsule_type: 'self' })
          if (saved) setSealing(true)
        }}
      />
      {sealing && (
      <SealConfirmModal
        email={status?.email}
        username={status?.username}
        onClose={(didSeal = false) => {
          setSealing(false)
          if (didSeal) onSealed()
        }}
        onConfirm={seal}
      />
      )}
    </div>
  )
}

// ── Letter to Saniya — just a link to the dedicated page ─────────────────────
function SaniyaCapsuleCard() {
  const navigate = useNavigate()
  return (
    <div style={card({ border: '2px dashed #f4a0b0', background: 'linear-gradient(135deg, #fff9f0, #fce4ec)' })}>
      <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#8D555B', marginBottom: '8px' }}>
        💌 Write a Letter to Saniya
      </h3>
      <p style={{ fontSize: '14px', color: '#888', marginBottom: '20px', lineHeight: 1.6 }}>
        Write something for Saniya to find in the future — sealed for 1 year.
        Tell her anything: what this year meant, what you hope for, what you want her to know.
      </p>
      <button
        onClick={() => navigate('/dashboard/letter-to-saniya')}
        style={{
          background: '#8D555B', color: 'white', border: 'none',
          borderRadius: '50px', padding: '12px 28px',
          fontFamily: 'Caveat, cursive', fontSize: '20px',
          cursor: 'pointer', boxShadow: '0 4px 16px rgba(141,85,91,0.25)',
        }}
      >
        Write a letter to Saniya ♡
      </button>
    </div>
  )
}

export function googleCalendarUrl(unlockAt, email) {
  const start = new Date(unlockAt)
  if (!email || Number.isNaN(start.getTime())) return null
  const end = new Date(start.getTime() + 60 * 60 * 1000)
  const compact = (date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Your Time Capsule is ready to open',
    dates: `${compact(start)}/${compact(end)}`,
    details: 'Your Time Capsule has reached its unlock date. Open it in A Little Something.',
    add: email,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function MyTimeCapsule() {
  const { user, refreshUser } = useAuth()
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = async () => {
    try {
      const s = await capsuleService.getStatus()
      setStatus(s)
      setError('')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [])

  const saveDraft = async (data) => {
    setBusy(true)
    try {
      await capsuleService.save(data)
      await refresh()
      return true
    } catch (err) {
      setError(errorMessage(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  const seal = async (password, email, capsuleType = 'self') => {
    setBusy(true)
    try {
      if (email && email !== user?.email) {
        await api.patch('/api/admin/users/me/profile', { email })
        await refreshUser()
      }
      return await capsuleService.seal(password, capsuleType)
    } catch (err) {
      const message = errorMessage(err)
      setError(message)
      throw new Error(message)
    } finally {
      setBusy(false)
    }
  }

  const open = async (password, capsuleType) => {
    return await capsuleService.open(password, capsuleType)
  }

  if (loading) return (
    <p style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#888', textAlign: 'center', padding: '40px' }}>
      checking your capsules… 🕰️
    </p>
  )

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <EnvelopeIllustration size={140} />
        <h1 style={{ fontFamily: 'Caveat, cursive', fontSize: '36px', color: '#8D555B', margin: '12px 0 4px' }}>
          My Time Capsules ♡
        </h1>
        <p style={{ fontSize: '14px', color: '#888' }}>
          two letters locked in time — one for future you, one for Saniya
        </p>
      </div>

      <SelfCapsule status={{ ...status, email: user?.email, username: user?.username }} onSave={saveDraft} onSeal={seal} onSealed={refresh} onOpen={open} busy={busy} />
      {status?.status === 'sealed' && status.unlock_at && (
        user?.email ? (
          <a
            href={googleCalendarUrl(status.unlock_at, user.email)}
            target="_blank"
            rel="noreferrer"
            className="mb-6 inline-flex rounded-full bg-rose px-5 py-3 text-sm text-cream hover:bg-brown"
          >
            Add unlock date to Google Calendar
          </a>
        ) : (
          <p className="mb-6 text-sm text-brown/70">
            Add an email in <a className="text-rose underline" href="/dashboard/profile">My Profile</a> to create a Google Calendar reminder.
          </p>
        )
      )}
      <SaniyaCapsuleCard />

      {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '16px' }}>{error}</p>}
    </div>
  )
}
