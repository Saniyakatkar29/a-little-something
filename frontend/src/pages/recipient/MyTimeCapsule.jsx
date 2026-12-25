import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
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
function SelfCapsule({ status, onSave, onSeal, onOpen, busy }) {
  const [sealing, setSealing] = useState(false)
  const [content, setContent] = useState(null)

  const seal = async (password) => {
    await onSeal(password, 'self')
    setSealing(false)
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
        onSeal={(data) => { setSealing(true) }}
      />
      {sealing && <SealConfirmModal onClose={() => setSealing(false)} onConfirm={seal} />}
    </div>
  )
}

// ── Letter to Saniya ─────────────────────────────────────────────────────────
function SaniyaCapsule({ status, onSave, onSeal, busy }) {
  const [sealing, setSealing] = useState(false)
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('A Letter to Saniya')

  const seal = async (password) => {
    await onSeal(password, 'saniya')
    setSealing(false)
  }

  // Sealed (any stage) — Saniya reads it, friend just sees confirmation
  if (status?.saniya_capsule_status === 'sealed' || status?.saniya_capsule_status === 'opened') {
    const unlocked = status?.is_unlocked
    return (
      <div style={card({ background: unlocked ? 'linear-gradient(135deg, #fce4ec, #f8bbd0)' : 'linear-gradient(135deg, #fff9f0, #fce4ec)' })}>
        <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '26px', color: '#8D555B', marginBottom: '4px' }}>
          💌 Your Letter to Saniya
        </h3>
        {unlocked ? (
          <p style={{ fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#465747' }}>
            Saniya can now read your letter ♡ she is waiting to hear from past you
          </p>
        ) : (
          <>
            <p style={{ fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#8D555B', marginBottom: '12px' }}>
              your letter is on its way to Saniya's future ♡
            </p>
            <p style={{ fontSize: '12px', color: '#888', marginBottom: '12px' }}>
              she will be able to read it after:
            </p>
            {status?.unlock_at && (
              <>
                <p style={{ fontSize: '13px', color: '#888', marginBottom: '12px' }}>
                  {new Date(status.unlock_at).toLocaleDateString(undefined, { dateStyle: 'full' })}
                </p>
                <CountdownTimer targetIso={status.unlock_at} />
              </>
            )}
          </>
        )}
      </div>
    )
  }

  // Not created yet → writing interface
  return (
    <div style={card({ border: '2px dashed #f4a0b0' })}>
      <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#8D555B', marginBottom: '4px' }}>
        💌 Write a Letter to Saniya
      </h3>
      <p style={{ fontSize: '14px', color: '#888', marginBottom: '20px', lineHeight: 1.6 }}>
        Write something for Saniya to find in the future — she won't be able to read it
        for 1 year after you seal it. Tell her anything: what this year meant,
        what you hope for, what you want her to know. ♡
      </p>

      <label style={{ display: 'block', marginBottom: '16px' }}>
        <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Title</span>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          maxLength={200}
          style={{
            marginTop: '6px', width: '100%', borderRadius: '12px',
            border: '2px solid #D9BFAE', padding: '10px 14px',
            fontFamily: 'Caveat, cursive', fontSize: '18px',
            color: '#583D3C', boxSizing: 'border-box',
          }}
        />
      </label>

      <label style={{ display: 'block', marginBottom: '16px' }}>
        <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Your letter to Saniya</span>
        <textarea
          rows={10}
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="dear saniya, by the time you read this…"
          style={{
            marginTop: '6px', width: '100%', borderRadius: '12px',
            border: '2px solid #D9BFAE', padding: '10px 14px',
            fontFamily: 'Caveat, cursive', fontSize: '1.2rem',
            color: '#583D3C', lineHeight: 1.8, resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
      </label>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <button
          type="button"
          disabled={busy || !content.trim()}
          onClick={() => onSave({ title, content, capsule_type: 'saniya', attachment_urls: [] })}
          style={{
            borderRadius: '50px', padding: '10px 24px',
            border: '2px solid #D9BFAE', background: 'white',
            fontFamily: 'Caveat, cursive', fontSize: '18px',
            color: '#583D3C', cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy ? 0.6 : 1,
          }}
        >
          Save draft
        </button>
        <button
          type="button"
          disabled={busy || !content.trim()}
          onClick={() => setSealing(true)}
          style={{
            borderRadius: '50px', padding: '10px 24px',
            background: '#8D555B', color: 'white', border: 'none',
            fontFamily: 'Caveat, cursive', fontSize: '18px',
            cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy ? 0.6 : 1,
          }}
        >
          Seal my letter to Saniya 💌
        </button>
      </div>

      {sealing && <SealConfirmModal onClose={() => setSealing(false)} onConfirm={seal} />}
    </div>
  )
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function MyTimeCapsule() {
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
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const seal = async (password, capsuleType) => {
    setBusy(true)
    try {
      await capsuleService.seal(password, capsuleType)
      await refresh()
    } catch (err) {
      setError(errorMessage(err))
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

      <SelfCapsule status={status} onSave={saveDraft} onSeal={seal} onOpen={open} busy={busy} />
      <SaniyaCapsule status={status} onSave={saveDraft} onSeal={seal} busy={busy} />

      {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '16px' }}>{error}</p>}
    </div>
  )
}
