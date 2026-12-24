import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, RefreshCcw } from 'lucide-react'
import letterService from '../../services/letterService.js'
import { errorMessage } from '../../services/api.js'
import CountdownTimer from '../../components/CountdownTimer.jsx'
import EnvelopeIllustration from '../../components/ui/EnvelopeIllustration.jsx'
import WashiTape from '../../components/ui/WashiTape.jsx'
import ReactionBar from '../../components/recipient/ReactionBar.jsx'
import FavouriteButton from '../../components/recipient/FavouriteButton.jsx'

function LetterBody({ letter }) {
  return (
    <div
      className="letter-content font-letter-body text-brown"
      dangerouslySetInnerHTML={{ __html: letter.content || '' }}
    />
  )
}

export default function MyLetter() {
  const [letter, setLetter] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [opened, setOpened] = useState(false)
  const [busy, setBusy] = useState(false)
  const openRecorded = useRef(false)

  const load = async () => {
    try {
      const data = await letterService.getMyLetter()
      setLetter(data)
      setError('')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  // Record the open exactly once per page visit, only after release
  useEffect(() => {
    if (letter?.is_released && !openRecorded.current) {
      openRecorded.current = true
      letterService.recordOpen().then(load).catch(() => {})
    }
  }, [letter?.is_released])

  if (loading) {
    return <p className="font-hand text-2xl text-brown/60 text-center py-16">finding your envelope…</p>
  }

  if (error) {
    return <p className="text-center text-brown/70 py-16 font-hand text-xl">{error}</p>
  }

  if (!letter.is_released) {
    const target = letter.scheduled_at || letter.released_at
    return (
      <div className="text-center py-8">
        <EnvelopeIllustration size={240} />
        <h2 className="font-serif text-2xl text-brown mt-4">Something is waiting for you</h2>
        <p className="font-hand text-xl text-rose mt-2">but it is still sealed…</p>
        {target && (
          <>
            <p className="text-xs uppercase tracking-widest text-sage mt-6 mb-3">it opens on</p>
            <p className="font-sans text-sm text-brown/80 mb-8">
              {new Date(target).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })} (IST)
            </p>
            <CountdownTimer targetIso={target} onComplete={load} />
          </>
        )}
      </div>
    )
  }

  return (
    <div>
      {!opened ? (
        <div className="text-center py-10">
          <motion.button
            whileHover={{ scale: 1.03 }}
            onClick={() => setOpened(true)}
            className="inline-block"
            aria-label="Open your letter"
          >
            <EnvelopeIllustration open size={260} />
          </motion.button>
          <p className="font-hand text-2xl text-rose mt-6">tap the envelope to open your letter ♡</p>
        </div>
      ) : (
        <AnimatePresence>
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="letter-paper rounded-lg shadow-deeper p-6 sm:p-10 max-w-2xl mx-auto relative"
          >
            <WashiTape className="absolute -top-1.5 left-1/2 -translate-x-1/2" />
            <header className="text-center border-b border-beige/70 pb-4 mb-6">
              <h2 className="font-serif text-2xl sm:text-3xl text-rose">{letter.title}</h2>
              <p className="font-hand text-lg text-brown/70 mt-1">
                released {letter.released_at ? new Date(letter.released_at).toLocaleDateString() : ''}
              </p>
            </header>

            <LetterBody letter={letter} />

            {letter.attachments?.length > 0 && (
              <div className="flex flex-wrap gap-4 justify-center mt-8">
                {letter.attachments.map((url, i) => (
                  <figure key={i} className="bg-white p-2 pb-6 shadow-soft" style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)` }}>
                    <img src={url} alt="" className="w-48 h-36 object-cover" />
                  </figure>
                ))}
              </div>
            )}

            <p className="font-hand text-2xl text-rose text-right mt-10">
              With lots of love,<br />Saniya ♡
            </p>

            <footer className="mt-10 pt-6 border-t border-beige/70 flex flex-wrap items-center gap-4 justify-between">
              <ReactionBar
                current={letter.reaction}
                disabled={busy}
                onSelect={async (emoji) => {
                  setBusy(true)
                  try {
                    await letterService.setReaction(emoji)
                    setLetter((l) => ({ ...l, reaction: emoji }))
                  } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
                }}
              />
              <FavouriteButton
                active={letter.is_favourite}
                busy={busy}
                onToggle={async () => {
                  setBusy(true)
                  try {
                    const res = await letterService.toggleFavourite()
                    setLetter((l) => ({ ...l, is_favourite: res.is_favourite }))
                  } finally { setBusy(false) }
                }}
              />
            </footer>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={async () => { await letterService.downloadPdf() }}
                className="inline-flex items-center gap-2 text-sm text-brown border border-beige rounded-full px-4 py-2 hover:bg-beige/40 transition-colors"
              >
                <Download size={16} /> Download as PDF
              </button>
              <button
                onClick={() => { setOpened(false); openRecorded.current = false; }}
                className="inline-flex items-center gap-2 text-sm text-brown border border-beige rounded-full px-4 py-2 hover:bg-beige/40 transition-colors"
              >
                <RefreshCcw size={16} /> Read this again
              </button>
            </div>
          </motion.article>
        </AnimatePresence>
      )}
      {error && <p role="alert" className="text-center text-red-700 text-sm mt-4">{error}</p>}
    </div>
  )
}
