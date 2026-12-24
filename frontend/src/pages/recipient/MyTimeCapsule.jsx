import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import capsuleService from '../../services/capsuleService.js'
import { errorMessage } from '../../services/api.js'
import EnvelopeIllustration from '../../components/ui/EnvelopeIllustration.jsx'
import WashiTape from '../../components/ui/WashiTape.jsx'
import CapsuleCreator from '../../components/capsule/CapsuleCreator.jsx'
import SealConfirmModal from '../../components/capsule/SealConfirmModal.jsx'
import SealedCapsuleView from '../../components/capsule/SealedCapsuleView.jsx'
import OpenedCapsuleView from '../../components/capsule/OpenedCapsuleView.jsx'

const cardStyle = {
  background: 'white',
  borderRadius: '20px',
  padding: '28px',
  boxShadow: '0 4px 20px rgba(141,85,91,0.1)',
  marginBottom: '24px',
}

function CapsuleSection({ title, emoji, description, status, isUnlocked, onSave, onSeal, onOpen, busy, capsuleType, unlockAt }) {
  const [sealing, setSealing] = useState(false)
  const [pendingDraft, setPendingDraft] = useState(null)
  const [content, setContent] = useState(null)

  const seal = async (password) => {
    try {
      await onSeal(password, capsuleType)
      setSealing(false)
      setPendingDraft(null)
    } catch (err) {
      alert(errorMessage(err))
    }
  }

  const open = async (password) => {
    const data = await onOpen(password, capsuleType)
    setContent(data)
  }

  if (content) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ ...cardStyle, background: 'linear-gradient(135deg, #fff9f0, #fce4ec)', border: '2px dashed #f4a0b0' }}
      >
        <WashiTape />
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '24px', color: '#8D555B', margin: '16px 0 4px' }}>
          {content.title}
        </h2>
        <p style={{ fontSize: '12px', color: '#888', marginBottom: '24px' }}>
          sealed on {new Date(content.created_at).toLocaleDateString()} · opened {new Date(content.opened_at).toLocaleDateString()}
        </p>
        <div style={{ fontFamily: 'Caveat, cursive', fontSize: '1.3rem', lineHeight: 2, color: '#2C1810', whiteSpace: 'pre-wrap' }}>
          {content.content}
        </div>
      </motion.div>
    )
  }

  if (status === 'sealed' || status === 'opened') {
    if (isUnlocked) {
      return (
        <div style={cardStyle}>
          <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#8D555B', marginBottom: '8px' }}>
            {emoji} {title}
          </h3>
          <OpenedCapsuleView onOpen={open} />
        </div>
      )
    }
    return (
      <div style={cardStyle}>
        <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#8D555B', marginBottom: '8px' }}>
          {emoji} {title}
        </h3>
        <SealedCapsuleView status={{ unlock_at: unlockAt }} />
      </div>
    )
  }

  return (
    <div style={cardStyle}>
      <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#8D555B', marginBottom: '4px' }}>
        {emoji} {title}
      </h3>
      <p style={{ fontSize: '14px', color: '#888', marginBottom: '20px' }}>{description}</p>
      <CapsuleCreator
        busy={busy}
        onSave={(data) => onSave({ ...data, capsule_type: capsuleType })}
        onSeal={(data) => { setPendingDraft(data); setSealing(true) }}
      />
      {sealing && (
        <SealConfirmModal
          onClose={() => setSealing(false)}
          onConfirm={seal}
        />
      )}
    </div>
  )
}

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
    } finally {
      setBusy(false)
    }
  }

  const open = async (password, capsuleType) => {
    const data = await capsuleService.open(password, capsuleType)
    return data
  }

  if (loading) return <p style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#888', textAlign: 'center', padding: '40px' }}>checking your capsules… 🕰️</p>
  if (error && !status) return <p style={{ textAlign: 'center', color: '#888', padding: '40px' }}>{error}</p>

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <EnvelopeIllustration size={160} />
        <h1 style={{ fontFamily: 'Caveat, cursive', fontSize: '36px', color: '#8D555B', margin: '12px 0 4px' }}>
          My Time Capsules ♡
        </h1>
        <p style={{ fontSize: '14px', color: '#888' }}>
          Two letters locked in time — one for future you, one for Saniya
        </p>
      </div>

      {/* Letter to future self */}
      <CapsuleSection
        title="A Letter to My Future Self"
        emoji="🔮"
        description="Write a letter only YOU can open — sealed until 1 year from now. Even Saniya cannot read this."
        status={status?.status}
        isUnlocked={status?.is_unlocked}
        onSave={saveDraft}
        onSeal={seal}
        onOpen={open}
        busy={busy}
        capsuleType="self"
        unlockAt={status?.unlock_at}
      />

      {/* Letter to Saniya */}
      <CapsuleSection
        title="A Letter to Saniya"
        emoji="💌"
        description="Write a letter for Saniya to open in 1 year. She won't be able to read it until then — it's your message from the past to her future."
        status={status?.saniya_capsule_status}
        isUnlocked={status?.is_unlocked}
        onSave={saveDraft}
        onSeal={seal}
        onOpen={open}
        busy={busy}
        capsuleType="saniya"
        unlockAt={status?.unlock_at}
      />

      {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '16px' }}>{error}</p>}
    </div>
  )
}
