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

export default function MyTimeCapsule() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sealing, setSealing] = useState(false)
  const [pendingDraft, setPendingDraft] = useState(null)
  const [content, setContent] = useState(null) // opened capsule content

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

  const saveDraft = async ({ title, content, attachments }) => {
    setBusy(true)
    try {
      await capsuleService.save({ title, content, attachment_urls: attachments })
      await refresh()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const seal = async (password) => {
    setBusy(true)
    try {
      // Persist the very latest draft before it is encrypted and locked forever.
      if (pendingDraft) {
        await capsuleService.save({
          title: pendingDraft.title,
          content: pendingDraft.content,
          attachment_urls: pendingDraft.attachments,
        })
      }
      await capsuleService.seal(password)
      setSealing(false)
      setPendingDraft(null)
      await refresh()
    } catch (err) {
      alert(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const open = async (password) => {
    const data = await capsuleService.open(password)
    setContent(data)
  }

  if (loading) {
    return <p className="font-hand text-2xl text-brown/60 text-center py-16">checking your capsule…</p>
  }
  if (error && !status) {
    return <p className="text-center text-brown/70 py-16 font-hand text-xl">{error}</p>
  }

  // Unlocked + content fetched → render the revealed letter
  if (content) {
    return (
      <motion.article
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="letter-paper rounded-lg shadow-deeper p-6 sm:p-10 max-w-2xl mx-auto relative"
      >
        <WashiTape className="absolute -top-1.5 left-1/2 -translate-x-1/2" />
        <header className="text-center border-b border-beige/70 pb-4 mb-6">
          <h2 className="font-serif text-2xl sm:text-3xl text-rose">{content.title}</h2>
          <p className="font-hand text-lg text-brown/70 mt-1">
            sealed on {new Date(content.created_at).toLocaleDateString()} · opened {new Date(content.opened_at).toLocaleDateString()}
          </p>
        </header>
        <div className="font-letter-body text-brown whitespace-pre-wrap">{content.content}</div>
      </motion.article>
    )
  }

  // Unlocked but not yet opened → password prompt
  if (status.is_unlocked && status.has_capsule) {
    return <OpenedCapsuleView onOpen={open} />
  }

  // Sealed, still counting down
  if (status.has_capsule && (status.status === 'sealed' || status.status === 'opened')) {
    return <SealedCapsuleView status={status} />
  }

  // Draft or nothing yet → creation interface
  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <EnvelopeIllustration size={180} />
        <h2 className="font-serif text-2xl sm:text-3xl text-brown mt-2">A Letter to My Future Self</h2>
        <p className="font-hand text-xl text-rose mt-1">your words, safely kept until 2028 ♡</p>
        <p className="text-sm text-brown/70 mt-3 max-w-md mx-auto">
          Write freely — answer the prompts, or ignore them completely. Your letter is private:
          not even Saniya can read it. It stays sealed until 1 January 2028 at 12:00 AM IST.
        </p>
      </div>

      <section className="bg-papercard rounded-xl shadow-soft p-6">
        <CapsuleCreator busy={busy} onSave={saveDraft} onSeal={(draft) => { setPendingDraft(draft); setSealing(true) }} />
      </section>

      {sealing && <SealConfirmModal onClose={() => setSealing(false)} onConfirm={seal} />}
      {error && <p role="alert" className="text-center text-red-700 text-sm mt-4">{error}</p>}
    </div>
  )
}
