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

const MAX_CAPSULES = 5

function SealedCapsule({ capsule, email, onOpen }) {
  const [content, setContent] = useState(null)
  const open = async (password) => {
    setContent(await onOpen(password, 'self', capsule.capsule_id))
  }

  if (content) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={card({ background: 'linear-gradient(135deg, #fff9f0, #fce4ec)', border: '2px dashed #f4a0b0' })}>
        <WashiTape />
        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '22px', color: '#8D555B', margin: '12px 0 4px' }}>
          {content.title}
        </h3>
        <p style={{ fontSize: '12px', color: '#888', marginBottom: '20px' }}>
          opened {content.opened_at ? new Date(content.opened_at).toLocaleDateString() : 'just now'}
        </p>
        <div style={{ fontFamily: 'Caveat, cursive', fontSize: '1.3rem', lineHeight: 2, color: '#2C1810', whiteSpace: 'pre-wrap' }}>
          {content.content}
        </div>
      </motion.div>
    )
  }

  if (capsule.is_unlocked) {
    return (
      <div style={card()}>
        <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '26px', color: '#8D555B', marginBottom: '4px' }}>
          🔮 {capsule.title}
        </h3>
        <OpenedCapsuleView onOpen={open} />
      </div>
    )
  }

  return (
    <div style={card({ background: 'linear-gradient(135deg, #f1f8e9, #e8f5e9)' })}>
      <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '26px', color: '#465747', marginBottom: '4px' }}>
        🔮 {capsule.title}
      </h3>
      <p style={{ fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#8D555B', marginBottom: '16px' }}>
        safely sealed ♡ it will find you on…
      </p>
      {capsule.unlock_at && (
        <>
          <p style={{ fontSize: '13px', color: '#888', marginBottom: '12px' }}>
            {new Date(capsule.unlock_at).toLocaleDateString(undefined, { dateStyle: 'full' })}
          </p>
          <CountdownTimer targetIso={capsule.unlock_at} />
        </>
      )}
      {email ? (
        <a
          href={googleCalendarUrl(capsule.unlock_at, email)}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex rounded-full bg-rose px-5 py-3 text-sm text-cream hover:bg-brown"
        >
          Add unlock date to Google Calendar
        </a>
      ) : (
        <p className="mt-5 text-sm text-brown/70">
          Add an email in <a className="text-rose underline" href="/dashboard/profile">My Profile</a> for a calendar reminder.
        </p>
      )}
    </div>
  )
}

function SelfCapsule({ status, email, username, onSave, onSeal, onOpen, onSealed, busy }) {
  const [sealingId, setSealingId] = useState(null)
  const [creating, setCreating] = useState(false)
  const capsules = status?.capsules || (status?.has_capsule ? [{
    capsule_id: status.capsule_id,
    title: status.title || 'A Letter to My Future Self',
    content_draft: status.content_draft,
    attachment_urls: status.attachment_urls || [],
    status: status.status,
    unlock_at: status.unlock_at,
    is_unlocked: status.is_unlocked,
  }] : [])
  const draft = capsules.find((capsule) => capsule.status === 'draft')
  const sealed = capsules.filter((capsule) => capsule.status !== 'draft')
  const showEditor = Boolean(draft) || creating || capsules.length === 0

  const save = async (data) => onSave({
    ...data,
    capsule_type: 'self',
    ...(draft?.capsule_id ? { capsule_id: draft.capsule_id } : {}),
  })

  const beginSeal = async (data) => {
    const capsuleId = await save(data)
    if (capsuleId) setSealingId(capsuleId)
  }

  const confirmSeal = (password, enteredEmail) => onSeal(password, enteredEmail, 'self', sealingId)
  const closeSeal = (didSeal = false) => {
    setSealingId(null)
    if (didSeal) {
      setCreating(false)
      onSealed()
    }
  }

  return (
    <>
      {showEditor && (
        <div style={card()}>
          <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#8D555B', marginBottom: '4px' }}>
            🔮 {draft?.title || 'A Letter to My Future Self'}
          </h3>
          <p style={{ fontSize: '14px', color: '#888', marginBottom: '20px', lineHeight: 1.6 }}>
            Write a letter only <strong>you</strong> can open — sealed with your own capsule password.
            It unlocks one year from when you seal it. {capsules.length} of {MAX_CAPSULES} capsules used.
          </p>
          <CapsuleCreator
            key={draft?.capsule_id || (creating ? 'new-capsule' : 'first-capsule')}
            initialTitle={draft?.title || 'A Letter to My Future Self'}
            initialContent={draft?.content_draft || ''}
            initialAttachments={draft?.attachment_urls || []}
            busy={busy}
            onSave={save}
            onSeal={beginSeal}
          />
        </div>
      )}

      {sealed.map((capsule) => (
        <SealedCapsule
          key={capsule.capsule_id}
          capsule={capsule}
          email={email}
          onOpen={onOpen}
        />
      ))}

      {!showEditor && capsules.length < MAX_CAPSULES && (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="mb-6 rounded-full bg-rose px-6 py-3 font-hand text-xl text-cream hover:bg-brown"
        >
          Create another Time Capsule ♡ ({capsules.length}/{MAX_CAPSULES})
        </button>
      )}

      {!showEditor && capsules.length >= MAX_CAPSULES && (
        <p className="mb-6 text-center text-sm text-brown/70">
          You’ve reached the limit of {MAX_CAPSULES} Time Capsules.
        </p>
      )}

      {sealingId && (
        <SealConfirmModal
          email={email}
          username={username}
          onClose={closeSeal}
          onConfirm={confirmSeal}
        />
      )}
    </>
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
      const saved = await capsuleService.save(data)
      await refresh()
      return saved.capsule_id
    } catch (err) {
      setError(errorMessage(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  const seal = async (password, email, capsuleType = 'self', capsuleId) => {
    setBusy(true)
    try {
      if (email && email !== user?.email) {
        await api.patch('/api/admin/users/me/profile', { email })
        await refreshUser()
      }
      return await capsuleService.seal(password, capsuleType, capsuleId)
    } catch (err) {
      const message = errorMessage(err)
      setError(message)
      throw new Error(message)
    } finally {
      setBusy(false)
    }
  }

  const open = async (password, capsuleType, capsuleId) => {
    return await capsuleService.open(password, capsuleType, capsuleId)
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
          your letters for future you, plus a letter for Saniya
        </p>
      </div>

      <SelfCapsule
        status={status}
        email={user?.email}
        username={user?.username}
        onSave={saveDraft}
        onSeal={seal}
        onSealed={refresh}
        onOpen={open}
        busy={busy}
      />
      <SaniyaCapsuleCard />

      {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '16px' }}>{error}</p>}
    </div>
  )
}
