import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, RefreshCcw, PenLine } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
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
  return (
    <div style={{
      display: 'inline-block',
      transform: `rotate(${tilts[index % tilts.length]}deg)`,
      background: 'white', padding: '10px 10px 30px 10px',
      boxShadow: '4px 6px 20px rgba(0,0,0,0.15)', borderRadius: '3px', margin: '8px',
    }}>
      <img src={src} alt="scrapbook memory"
        style={{ width: '160px', height: '120px', objectFit: 'cover', display: 'block' }} />
    </div>
  )
}

function SealedLetterButton({ title, onOpen }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      aria-label={`Open letter: ${title}`}
      style={{
        display: 'block',
        width: 'min(100%, 340px)',
        margin: '0 auto',
        padding: '12px 12px 20px',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
      }}
    >
      <div style={{ position: 'relative', height: '260px', maxWidth: '300px', margin: '0 auto' }}>
        <motion.div
          initial={{ y: 28, opacity: 0.85 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            left: '12%',
            top: '12px',
            width: '58%',
            height: '176px',
            boxSizing: 'border-box',
            padding: '20px 12px',
            border: '2px solid #e9788e',
            borderRadius: '8px',
            background: 'linear-gradient(145deg, #fff 0%, #fff5f6 100%)',
            boxShadow: '0 8px 18px rgba(139,42,61,.18)',
            transform: 'rotate(-8deg)',
            color: '#b93250',
            textAlign: 'left',
          }}
        >
          <span style={{ fontFamily: 'Caveat, cursive', fontSize: '15px' }}>a little something for you</span>
          <p style={{
            marginTop: '12px',
            fontFamily: 'Playfair Display, serif',
            fontSize: '15px',
            overflowWrap: 'anywhere',
          }}>
            {title}
          </p>
        </motion.div>
        <motion.div
          initial={{ y: 24, opacity: 0.9 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.08, duration: 0.6, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            right: '10%',
            top: '0',
            width: '56%',
            height: '184px',
            boxSizing: 'border-box',
            padding: '20px 12px',
            border: '2px solid #ed9aaa',
            borderRadius: '8px',
            background: 'linear-gradient(145deg, #fffafb 0%, #ffe8ec 100%)',
            boxShadow: '0 8px 18px rgba(139,42,61,.2)',
            transform: 'rotate(7deg)',
            color: '#b93250',
            textAlign: 'left',
          }}
        >
          <span style={{ fontFamily: 'Caveat, cursive', fontSize: '16px' }}>To: you ♡</span>
          <p style={{ marginTop: '12px', fontFamily: 'Caveat, cursive', fontSize: '19px', lineHeight: 1.25 }}>
            open when you’re ready
          </p>
          <span aria-hidden style={{ position: 'absolute', right: '12px', bottom: '12px', fontSize: '24px' }}>♡</span>
        </motion.div>
        <svg
          aria-hidden="true"
          viewBox="0 0 320 180"
          style={{ position: 'absolute', zIndex: 2, left: 0, bottom: 0, width: '100%', height: '180px' }}
        >
          <path d="M12 14 Q12 6 22 6 H298 Q308 6 308 16 V164 Q308 174 298 174 H22 Q12 174 12 164 Z"
            fill="#ffdce2" stroke="#c63d58" strokeWidth="5" />
          <path d="M14 30 L160 124 L306 30 V164 Q306 172 298 172 H22 Q14 172 14 164 Z"
            fill="#f5a9b7" stroke="#c63d58" strokeWidth="4" strokeLinejoin="round" />
          <path d="M14 164 L126 83 M306 164 L194 83"
            fill="none" stroke="#d65b72" strokeWidth="3" strokeLinejoin="round" />
          <path d="M14 30 L160 124 L306 30"
            fill="none" stroke="#c63d58" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="160" cy="126" r="20" fill="#c63d58" />
          <text x="160" y="133" textAnchor="middle" fontSize="18" fill="#fff5f6">♡</text>
        </svg>
      </div>
      <span style={{
        display: 'block',
        marginTop: '10px',
        color: '#b93250',
        fontFamily: 'Caveat, cursive',
        fontSize: '22px',
      }}>
        tap the envelope to open ♡
      </span>
    </motion.button>
  )
}

function LetterCard({ letter, userId, onUpdate }) {
  const navigate = useNavigate()
  const [opened, setOpened] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const openRecorded = useRef(false)

  useEffect(() => {
    if (letter.is_released && opened && !openRecorded.current) {
      openRecorded.current = true
      letterService.recordOpen(letter.letter_id).then(onUpdate).catch(() => {})
    }
  }, [letter.is_released, opened])

  if (!letter.is_released) {
    const target = letter.scheduled_at || null
    return (
      <div style={{
        textAlign: 'center', padding: '32px 20px',
        background: 'linear-gradient(135deg, #fce4ec, #e8f5e9)',
        borderRadius: '20px', marginBottom: '24px', position: 'relative',
      }}>
        <EnvelopeIllustration size={160} />
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '22px', color: '#8D555B', marginTop: '12px' }}>
          {letter.title}
        </h2>
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#888' }}>still sealed…</p>
        {target && (
          <div style={{ marginTop: '16px' }}>
            <CountdownTimer targetIso={target} onComplete={onUpdate} />
          </div>
        )}
      </div>
    )
  }

  return (
    <div style={{ marginBottom: '32px' }}>
      {!opened ? (
        <SealedLetterButton title={letter.title} onOpen={() => setOpened(true)} />
      ) : (
        <AnimatePresence>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <LetterBackground userId={userId}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                <WashiTape />
              </div>

              {/* Header */}
              <div style={{ textAlign: 'center', borderBottom: '2px dashed #D9BFAE', paddingBottom: '16px', marginBottom: '24px' }}>
                <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '26px', color: '#8D555B' }}>
                  {letter.title}
                </h2>
                <p style={{ fontFamily: 'Caveat, cursive', fontSize: '16px', color: '#888', marginTop: '4px' }}>
                  {letter.released_at ? new Date(letter.released_at).toLocaleDateString(undefined, { dateStyle: 'long' }) : ''}
                </p>
              </div>

              {/* Content */}
              <div className="letter-content"
                style={{ fontFamily: 'Caveat, cursive', fontSize: '1.4rem', lineHeight: 2, color: '#2C1810' }}
                dangerouslySetInnerHTML={{ __html: letter.content || '' }}
              />

              {/* Polaroid photos + videos */}
              {letter.attachments?.length > 0 && (
                <div style={{ marginTop: '32px' }}>
                  {letter.attachments.map((att, i) => {
                    const item = typeof att === 'string' ? { url: att, caption: '', type: 'image' } : att
                    if (item.type === 'video') {
                      return (
                        <div key={i} style={{ marginBottom: '24px', textAlign: 'center' }}>
                          <video src={item.url} controls style={{
                            width: '100%', maxWidth: '480px', borderRadius: '14px',
                            boxShadow: '0 6px 24px rgba(0,0,0,0.15)',
                          }} />
                          {item.caption && (
                            <p style={{ fontFamily: 'Caveat, cursive', fontSize: '1.1rem', color: '#888', marginTop: '8px', fontStyle: 'italic' }}>
                              {item.caption}
                            </p>
                          )}
                        </div>
                      )
                    }
                    return (
                      <div key={i} style={{ display: 'inline-block', margin: '12px', verticalAlign: 'top' }}>
                        <div style={{
                          transform: `rotate(${[-4,3,-2,5,-3][i % 5]}deg)`,
                          background: 'white', padding: '10px 10px 32px',
                          boxShadow: '4px 6px 20px rgba(0,0,0,0.15)', borderRadius: '3px',
                        }}>
                          <img src={item.url} alt={item.caption || `memory ${i+1}`}
                            style={{ width: '180px', height: '130px', objectFit: 'cover', display: 'block' }} />
                          {item.caption && (
                            <p style={{ fontFamily: 'Caveat, cursive', fontSize: '14px', color: '#583D3C', marginTop: '8px', textAlign: 'center' }}>
                              {item.caption}
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Signature */}
              <div style={{ textAlign: 'right', marginTop: '32px', paddingTop: '16px', borderTop: '1px dashed #D9BFAE' }}>
                <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#8D555B' }}>
                  With lots of love,<br />Saniya ♡
                </p>
              </div>

              {/* Reactions */}
              <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '2px dashed #D9BFAE', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
                <ReactionBar current={letter.reaction} disabled={busy}
                  onSelect={async (emoji) => {
                    setBusy(true)
                    try {
                      await letterService.setReaction(emoji, letter.letter_id)
                      onUpdate()
                    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
                  }}
                />
                <FavouriteButton active={letter.is_favourite} busy={busy}
                  onToggle={async () => {
                    setBusy(true)
                    try { await letterService.toggleFavourite(letter.letter_id); onUpdate() }
                    finally { setBusy(false) }
                  }}
                />
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '16px' }}>
                <button onClick={() => letterService.downloadPdf(letter.letter_id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', border: '2px solid #D9BFAE', borderRadius: '50px', padding: '10px 18px', fontFamily: 'Caveat, cursive', fontSize: '17px', color: '#583D3C', cursor: 'pointer' }}>
                  <Download size={15} /> Download PDF
                </button>
                <button onClick={() => { setOpened(false); openRecorded.current = false }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', border: '2px solid #D9BFAE', borderRadius: '50px', padding: '10px 18px', fontFamily: 'Caveat, cursive', fontSize: '17px', color: '#583D3C', cursor: 'pointer' }}>
                  <RefreshCcw size={15} /> Read again ♡
                </button>
              </div>

              {error && <p style={{ color: 'red', fontSize: '13px', marginTop: '8px' }}>{error}</p>}
            </LetterBackground>

            {/* ── WRITE A LETTER TO SANIYA ── */}
            <div style={{
              marginTop: '20px', textAlign: 'center', padding: '24px',
              background: 'linear-gradient(135deg, #fce4ec, #e8f5e9)',
              borderRadius: '20px', border: '2px dashed #f4a0b0',
            }}>
              <p style={{ fontFamily: 'Caveat, cursive', fontSize: '20px', color: '#8D555B', marginBottom: '12px' }}>
                did this letter touch your heart? ♡
              </p>
              <button
                onClick={() => navigate('/dashboard/letter-to-saniya')}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '10px',
                  background: '#8D555B', color: 'white', border: 'none',
                  borderRadius: '50px', padding: '14px 32px',
                  fontFamily: 'Caveat, cursive', fontSize: '20px',
                  cursor: 'pointer', boxShadow: '0 4px 16px rgba(141,85,91,0.3)',
                }}
              >
                <PenLine size={20} /> Write a letter back to Saniya ♡
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}

export default function MyLetter() {
  const { user } = useAuth()
  const [letters, setLetters] = useState([])
  const [sentLetters, setSentLetters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const [received, sent] = await Promise.all([
        letterService.getMyLetters(),
        letterService.getLettersToSaniya(),
      ])
      setLetters(Array.isArray(received) ? received : [])
      setSentLetters(Array.isArray(sent) ? sent : [])
      setError('')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) return (
    <p style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#888', textAlign: 'center', padding: '60px' }}>
      finding your letters… 💌
    </p>
  )

  if (error) return (
    <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#888', textAlign: 'center', padding: '40px' }}>
      {error}
    </p>
  )

  if (!letters.length && !sentLetters.length) return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <EnvelopeIllustration size={200} />
      <h2 style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#8D555B', marginTop: '16px' }}>
        no letters yet — something is coming ♡
      </h2>
    </div>
  )

  return (
    <div>
      {letters.length > 1 && (
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#8D555B', marginBottom: '24px', textAlign: 'center' }}>
          you have {letters.length} letters waiting for you ♡
        </p>
      )}
      {letters.map((letter) => (
        <LetterCard key={letter.letter_id} letter={letter} userId={user?.user_id} onUpdate={load} />
      ))}
      {sentLetters.length > 0 && (
        <section style={{ marginTop: '40px' }}>
          <h2 style={{ fontFamily: 'Caveat, cursive', fontSize: '26px', color: '#8D555B', marginBottom: '16px', textAlign: 'center' }}>
            Letters you wrote to Saniya ({sentLetters.length})
          </h2>
          {sentLetters.map((letter) => (
            <details key={letter.message_id} style={{
              background: 'white',
              border: '2px dashed #f4a0b0',
              borderRadius: '20px',
              padding: '20px 24px',
              marginBottom: '16px',
            }}>
              <summary style={{ cursor: 'pointer', listStyle: 'none' }}>
                <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '18px', color: '#8D555B' }}>{letter.title}</p>
                <p style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                  sent on {new Date(letter.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
                </p>
              </summary>
              <div style={{
                marginTop: '16px',
                paddingTop: '16px',
                borderTop: '1px dashed #D9BFAE',
                fontFamily: 'Caveat, cursive',
                fontSize: '1.2rem',
                lineHeight: 1.9,
                color: '#2C1810',
                whiteSpace: 'pre-wrap',
              }}>
                {letter.content}
              </div>
            </details>
          ))}
        </section>
      )}
    </div>
  )
}
