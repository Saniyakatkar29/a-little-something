import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, RefreshCcw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import letterService from '../../services/letterService.js'
import { errorMessage } from '../../services/api.js'
import CountdownTimer from '../../components/CountdownTimer.jsx'
import EnvelopeIllustration from '../../components/ui/EnvelopeIllustration.jsx'
import WashiTape from '../../components/ui/WashiTape.jsx'
import ReactionBar from '../../components/recipient/ReactionBar.jsx'
import FavouriteButton from '../../components/recipient/FavouriteButton.jsx'
import LetterBackground from '../../components/ui/LetterBackground.jsx'

function PolaroidPhoto({ src, index }) {
  const tilts = [-4, 3, -2, 5, -3, 2, -5, 4]
  const tilt = tilts[index % tilts.length]
  return (
    <div style={{
      display: 'inline-block',
      transform: `rotate(${tilt}deg)`,
      background: 'white',
      padding: '10px 10px 30px 10px',
      boxShadow: '4px 6px 20px rgba(0,0,0,0.15)',
      borderRadius: '3px',
      margin: '8px',
    }}>
      <img
        src={src}
        alt="scrapbook memory"
        style={{ width: '160px', height: '120px', objectFit: 'cover', display: 'block' }}
      />
    </div>
  )
}

function LetterBody({ letter }) {
  return (
    <div
      className="letter-content"
      style={{ fontFamily: 'Caveat, cursive', fontSize: '1.4rem', lineHeight: 2, color: '#2C1810' }}
      dangerouslySetInnerHTML={{ __html: letter.content || '' }}
    />
  )
}

export default function MyLetter() {
  const { user } = useAuth()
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

  useEffect(() => {
    if (letter?.is_released && !openRecorded.current) {
      openRecorded.current = true
      letterService.recordOpen().then(load).catch(() => {})
    }
  }, [letter?.is_released])

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#8D555B' }}>
          finding your envelope… 💌
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#888' }}>{error}</p>
      </div>
    )
  }

  if (!letter.is_released) {
    const target = letter.scheduled_at || letter.released_at
    return (
      <div style={{
        textAlign: 'center', padding: '40px 20px',
        background: 'linear-gradient(135deg, #fce4ec, #e8f5e9)',
        borderRadius: '24px', position: 'relative', overflow: 'hidden',
      }}>
        {/* Stickers */}
        {['🎀', '⭐', '🌸', '💫'].map((s, i) => (
          <div key={i} aria-hidden style={{
            position: 'absolute', fontSize: '28px',
            top: `${10 + i * 20}%`,
            left: i % 2 === 0 ? '5%' : '90%',
            transform: `rotate(${i % 2 === 0 ? -15 : 15}deg)`,
          }}>{s}</div>
        ))}
        <EnvelopeIllustration size={200} />
        <h2 style={{ fontFamily: 'Caveat, cursive', fontSize: '32px', color: '#8D555B', marginTop: '16px' }}>
          Something is waiting for you 💌
        </h2>
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#465747' }}>
          but it is still sealed…
        </p>
        {target && (
          <div style={{
            background: 'white', borderRadius: '20px', padding: '28px',
            margin: '24px auto', maxWidth: '500px',
            boxShadow: '0 8px 24px rgba(141,85,91,0.1)',
            border: '2px dashed #f4a0b0',
          }}>
            <p style={{ fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#888', marginBottom: '16px' }}>
              it opens on {new Date(target).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })} IST
            </p>
            <CountdownTimer targetIso={target} onComplete={load} />
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      {!opened ? (
        <motion.div
          style={{ textAlign: 'center', padding: '40px 20px' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            onClick={() => setOpened(true)}
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            aria-label="Open your letter"
          >
            <EnvelopeIllustration open size={260} />
          </motion.button>
          <p style={{ fontFamily: 'Caveat, cursive', fontSize: '26px', color: '#8D555B', marginTop: '16px' }}>
            tap the envelope to open your letter ♡
          </p>
        </motion.div>
      ) : (
        <AnimatePresence>
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <LetterBackground userId={user?.user_id}>
              {/* Washi tape decoration */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                <WashiTape />
              </div>

              {/* Header */}
              <div style={{ textAlign: 'center', borderBottom: '2px dashed #D9BFAE', paddingBottom: '16px', marginBottom: '24px' }}>
                <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '28px', color: '#8D555B' }}>
                  {letter.title}
                </h2>
                <p style={{ fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#888', marginTop: '4px' }}>
                  {letter.released_at ? new Date(letter.released_at).toLocaleDateString(undefined, { dateStyle: 'long' }) : ''}
                </p>
              </div>

              {/* Letter content */}
              <LetterBody letter={letter} />

              {/* Polaroid photos */}
              {letter.attachments?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', margin: '32px 0', gap: '8px' }}>
                  {letter.attachments.map((url, i) => (
                    <PolaroidPhoto key={i} src={url} index={i} />
                  ))}
                </div>
              )}

              {/* Signature */}
              <div style={{ textAlign: 'right', marginTop: '32px', paddingTop: '16px', borderTop: '1px dashed #D9BFAE' }}>
                <p style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#8D555B' }}>
                  With lots of love,<br />Saniya ♡
                </p>
              </div>

              {/* Interactions */}
              <div style={{
                marginTop: '24px', paddingTop: '16px', borderTop: '2px dashed #D9BFAE',
                display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between',
              }}>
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
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '16px' }}>
                <button
                  onClick={() => letterService.downloadPdf()}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    background: 'white', border: '2px solid #D9BFAE',
                    borderRadius: '50px', padding: '10px 20px',
                    fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#583D3C',
                    cursor: 'pointer',
                  }}
                >
                  <Download size={16} /> Download PDF
                </button>
                <button
                  onClick={() => { setOpened(false); openRecorded.current = false }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    background: 'white', border: '2px solid #D9BFAE',
                    borderRadius: '50px', padding: '10px 20px',
                    fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#583D3C',
                    cursor: 'pointer',
                  }}
                >
                  <RefreshCcw size={16} /> Read again ♡
                </button>
              </div>
            </LetterBackground>
          </motion.article>
        </AnimatePresence>
      )}
      {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '16px' }}>{error}</p>}
    </div>
  )
}
