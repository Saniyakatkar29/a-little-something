import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LockKeyhole, MailOpen, X } from 'lucide-react'
import capsuleService from '../../services/capsuleService.js'
import adminService from '../../services/adminService.js'
import { errorMessage } from '../../services/api.js'

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, { dateStyle: 'long' })
    : ''
}

function TypewriterLetter({ sender, title, createdAt, content, onClose }) {
  return (
    <motion.div
      className="admin-letter-scene"
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.24 }}
      aria-label={`Letter from ${sender}`}
    >
      <div className="admin-letter-machine" aria-hidden="true">
        <div className="admin-letter-machine-roller" />
        <div className="admin-letter-machine-keys" />
      </div>
      <article className="admin-letter-paper">
        <header className="admin-letter-paper-header">
          <span>a little something · {formatDate(createdAt)}</span>
          <span>from {sender}</span>
        </header>
        <div className="admin-letter-paper-rule" />
        <div className="admin-letter-paper-copy">
          <p className="admin-letter-paper-title">{title}</p>
          <p className="admin-letter-paper-content">{content}</p>
        </div>
        <footer className="admin-letter-paper-footer">
          <span>a note for Saniya ♡</span>
          <button type="button" onClick={onClose} aria-label="Close letter">
            <X size={17} />
          </button>
        </footer>
      </article>
    </motion.div>
  )
}

function IncomingEnvelope({ sender, title, createdAt, locked, unlockAt, content, onOpen }) {
  const [opened, setOpened] = useState(false)
  const hasContent = typeof content === 'string'

  const openLetter = async () => {
    if (locked) return
    if (!hasContent) {
      const loaded = await onOpen()
      if (loaded === false) return
    }
    setOpened(true)
  }

  return (
    <motion.article
      className="admin-incoming-letter"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <AnimatePresence mode="wait">
        {opened && hasContent ? (
          <TypewriterLetter
            key="opened"
            sender={sender}
            title={title}
            createdAt={createdAt}
            content={content}
            onClose={() => setOpened(false)}
          />
        ) : (
          <motion.div
            key="envelope"
            className="admin-envelope"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <div className="admin-envelope-back" aria-hidden="true" />
            <div className="admin-envelope-flap" aria-hidden="true" />
            <div className="admin-envelope-fold admin-envelope-fold-left" aria-hidden="true" />
            <div className="admin-envelope-fold admin-envelope-fold-right" aria-hidden="true" />
            <div className="admin-envelope-fold admin-envelope-fold-bottom" aria-hidden="true" />
            <div className="admin-envelope-tag">
              <span className="admin-envelope-tag-label">a little something for</span>
              <strong>{sender}</strong>
            </div>
            <div className="admin-envelope-caption">
              <p>{title}</p>
              <span>{formatDate(createdAt)}</span>
            </div>
            <div className="admin-envelope-seal" aria-hidden="true">♡</div>
            <button
              type="button"
              onClick={openLetter}
              disabled={locked}
              className="admin-envelope-open"
              aria-label={locked ? `Letter from ${sender} is sealed` : `Open letter from ${sender}`}
            >
              {locked ? <LockKeyhole size={15} /> : <MailOpen size={15} />}
              {locked ? `Sealed until ${formatDate(unlockAt)}` : 'Open letter'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  )
}

export default function SaniyaLetters() {
  const [capsules, setCapsules] = useState([])
  const [directLetters, setDirectLetters] = useState([])
  const [loading, setLoading] = useState(true)
  const [openedContent, setOpenedContent] = useState({})
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      capsuleService.listSaniyaLetters(),
      adminService.listLettersToSaniya(),
    ])
      .then(([capsuleLetters, direct]) => {
        setCapsules(capsuleLetters)
        setDirectLetters(direct)
      })
      .catch(() => setError('Could not load letters.'))
      .finally(() => setLoading(false))
  }, [])

  const openCapsule = async (id) => {
    try {
      const data = await capsuleService.adminOpenCapsule(id)
      setOpenedContent(prev => ({ ...prev, [id]: data }))
      setCapsules(prev => prev.map(c => c.capsule_id === id ? { ...c, status: 'opened' } : c))
    } catch (err) {
      alert(errorMessage(err))
      return false
    }
    return true
  }

  const isUnlocked = (unlockAt) => new Date() >= new Date(unlockAt)

  return (
    <div>
      <div className="mb-7">
        <h1 className="font-hand text-4xl text-rose">Letters to Saniya ♡</h1>
        <p className="mt-2 text-sm text-brown/65">
          Each note is tucked into an envelope, waiting to be opened.
        </p>
      </div>

      {error && <p role="alert" className="mb-4 rounded-md bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}
      {loading && <p className="font-hand text-2xl text-brown/60">gathering your letters… 💌</p>}
      {!loading && !capsules.length && !directLetters.length && (
        <p className="font-hand text-xl text-brown/60">no letters yet — your friends haven't written to you yet ♡</p>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        {directLetters.map(letter => (
          <IncomingEnvelope
            key={letter.message_id}
            sender={letter.recipient_name || 'A friend'}
            title={letter.title}
            createdAt={letter.created_at}
            content={letter.content}
          />
        ))}
        {capsules.map(capsule => {
          const unlocked = isUnlocked(capsule.unlock_at)
          const content = openedContent[capsule.capsule_id]?.content
          return (
            <IncomingEnvelope
              key={capsule.capsule_id}
              sender={capsule.recipient_name || 'A friend'}
              title={capsule.title}
              createdAt={capsule.created_at}
              unlockAt={capsule.unlock_at}
              locked={!unlocked}
              content={content}
              onOpen={() => openCapsule(capsule.capsule_id)}
            />
          )
        })}
      </div>
    </div>
  )
}
