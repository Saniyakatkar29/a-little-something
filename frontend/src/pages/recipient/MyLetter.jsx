import { useEffect, useRef, useState } from 'react'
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

function LetterToSaniyaComposer({ letterId }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('A Letter to Saniya')
  const [content, setContent] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const send = async () => {
    if (!content.trim()) return
    setBusy(true)
    setError('')
    try {
      await api.post('/api/recipient/letters/to-saniya', { title, content })
      setSent(true)
      setContent('')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        style={{
          marginTop: '20px', textAlign: 'center', padding: '28px',
          background: 'linear-gradient(135deg, #fce4ec, #e8f5e9)',
          borderRadius: '20px', border: '2px dashed #f4a0b0',
        }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>💌</div>
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#8D555B' }}>
          your letter is on its way to Saniya ♡
        </p>
        <p style={{ fontSize: '14px', color: '#888', marginTop: '8px' }}>
          she will find it in her conversations
        </p>
        <button onClick={() => { setSent(false); setOpen(false) }}
          style={{ marginTop: '16px', background: 'none', border: '2px solid #D9BFAE', borderRadius: '50px', padding: '8px 20px', fontFamily: 'Caveat, cursive', fontSize: '17px', color: '#8D555B', cursor: 'pointer' }}>
          Write another ♡
        </button>
      </motion.div>
    )
  }

  return (
    <div style={{ marginTop: '20px' }}>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
          background: open ? '#8D555B' : 'linear-gradient(135deg, #fce4ec, #e8f5e9)',
          color: open ? 'white' : '#8D555B',
          border: '2px dashed #f4a0b0', borderRadius: '20px',
          padding: '18px 24px', cursor: 'pointer',
          fontFamily: 'Caveat, cursive', fontSize: '22px',
          transition: 'all 0.2s',
        }}
      >
        <PenLine size={20} />
        {open ? 'Close' : 'Write a letter back to Saniya ♡'}
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {/* Composer */}
      {open && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          style={{
            marginTop: '12px', background: 'white', borderRadius: '20px',
            padding: '24px', border: '2px dashed #f4a0b0',
            boxShadow: '0 4px 20px rgba(141,85,91,0.1)',
          }}>
          <p style={{ fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#888', marginBottom: '16px' }}>
            Saniya wrote to you — now write back. She will read it in her conversations ♡
          </p>

          {error && <p style={{ color: 'red', fontSize: '13px', marginBottom: '12px' }}>{error}</p>}

          <label style={{ display: 'block', marginBottom: '14px' }}>
            <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Title</span>
            <input value={title} onChange={e => setTitle(e.target.value)} maxLength={200}
              style={{
                marginTop: '6px', width: '100%', borderRadius: '12px',
                border: '2px solid #D9BFAE', padding: '10px 14px',
                fontFamily: 'Caveat, cursive', fontSize: '20px', color: '#583D3C',
                boxSizing: 'border-box',
              }} />
          </label>

          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Your letter</span>
            <textarea
              rows={10}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="dear saniya, reading your letter made me feel…"
              style={{
                marginTop: '6px', width: '100%', borderRadius: '12px',
                border: '2px solid #D9BFAE', padding: '10px 14px',
                fontFamily: 'Caveat, cursive', fontSize: '1.2rem',
                color: '#583D3C', lineHeight: 1.8, resize: 'vertical',
                boxSizing: 'border-box',
              }}
            />
          </label>

          <button
            onClick={send}
            disabled={busy || !content.trim()}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              background: '#8D555B', color: 'white', border: 'none',
              borderRadius: '50px', padding: '14px 32px',
              fontFamily: 'Caveat, cursive', fontSize: '20px',
              cursor: (busy || !content.trim()) ? 'not-allowed' : 'pointer',
              opacity: (busy || !content.trim()) ? 0.6 : 1,
              boxShadow: '0 4px 16px rgba(141,85,91,0.3)',
            }}
          >
            <Send size={18} />
            {busy ? 'sending…' : 'Send my letter to Saniya ♡'}
          </button>
        </motion.div>
      )}
    </div>
  )
}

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

function LetterCard({ letter, userId, onUpdate }) {
  const navigate = useNavigate()
  const [opened, setOpened] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const openRecorded = useRef(false)

  useEffect(() => {
    if (letter.is_released && !openRecorded.current) {
      openRecorded.current = true
      letterService.recordOpen(letter.letter_id).then(onUpdate).catch(() => {})
    }
  }, [letter.is_released])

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
        <div style={{ textAlign: 'center', padding: '32px 20px' }}>
          <motion.button whileHover={{ scale: 1.05 }} onClick={() => setOpened(true)}
            style={{ background: 'none', border: 'none', cursor: 'pointer' }} aria-label="Open your letter">
            <EnvelopeIllustration open size={220} />
          </motion.button>
          <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#8D555B', marginTop: '12px' }}>
            tap to open — {letter.title} ♡
          </p>
        </div>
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
                          transform: `rotate(${[−4,3,−2,5,−3][i % 5]}deg)`,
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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const data = await letterService.getMyLetters()
      setLetters(Array.isArray(data) ? data : [])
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

  if (!letters.length) return (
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
    </div>
  )
}
