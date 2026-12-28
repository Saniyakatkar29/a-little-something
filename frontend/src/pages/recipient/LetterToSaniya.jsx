import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, PenLine, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import api, { errorMessage } from '../../services/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import WashiTape from '../../components/ui/WashiTape.jsx'

const PROMPTS = [
  'What did this year mean to you?',
  'What is something you want Saniya to know?',
  'A memory from this year you never want to forget…',
  'Something Saniya did that stayed with you…',
  'What do you hope for in 2027?',
  'A song, a place, a moment — describe it…',
  'What would you tell Saniya if you could say anything?',
]

const PAPER_STYLES = [
  { bg: 'linear-gradient(145deg, #fff9f0 0%, #fce4ec 100%)', border: '#f4a0b0', accent: '#8D555B' },
  { bg: 'linear-gradient(145deg, #f1f8e9 0%, #e8f5e9 100%)', border: '#a5d6a7', accent: '#465747' },
  { bg: 'linear-gradient(145deg, #e8f4fd 0%, #e3f2fd 100%)', border: '#90caf9', accent: '#3a6ea8' },
  { bg: 'linear-gradient(145deg, #fff9e6 0%, #fff3cd 100%)', border: '#ffd54f', accent: '#b8860b' },
  { bg: 'linear-gradient(145deg, #f3e5f5 0%, #ede7f6 100%)', border: '#ce93d8', accent: '#7b1fa2' },
]

function PastLetter({ letter, index }) {
  const [expanded, setExpanded] = useState(false)
  const style = PAPER_STYLES[index % PAPER_STYLES.length]
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      style={{
        background: style.bg,
        border: `2px dashed ${style.border}`,
        borderRadius: '20px',
        padding: '20px 24px',
        marginBottom: '16px',
        cursor: 'pointer',
      }}
      onClick={() => setExpanded(e => !e)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '18px', color: style.accent }}>
            {letter.title}
          </p>
          <p style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
            sent on {new Date(letter.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
          </p>
        </div>
        {expanded ? <ChevronUp size={18} color="#888" /> : <ChevronDown size={18} color="#888" />}
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{
              marginTop: '16px', paddingTop: '16px',
              borderTop: `1px dashed ${style.border}`,
              fontFamily: 'Caveat, cursive', fontSize: '1.2rem',
              lineHeight: 1.9, color: '#2C1810', whiteSpace: 'pre-wrap',
            }}>
              {letter.content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function LetterToSaniya() {
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [pastLetters, setPastLetters] = useState([])
  const [loadingPast, setLoadingPast] = useState(true)
  const [showPrompts, setShowPrompts] = useState(false)

  useEffect(() => {
    api.get('/api/recipient/letters/to-saniya')
      .then(r => setPastLetters(r.data))
      .catch(() => {})
      .finally(() => setLoadingPast(false))
  }, [sent])

  const send = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setBusy(true)
    setError('')
    try {
      await api.post('/api/recipient/letters/to-saniya', {
        title: title.trim() || 'A Letter to Saniya',
        content: content.trim(),
      })
      setSent(true)
      setTitle('')
      setContent('')
      setTimeout(() => setSent(false), 4000)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '0 0 60px' }}>

      {/* Header */}
      <div style={{
        textAlign: 'center', padding: '32px 20px 24px',
        background: 'linear-gradient(135deg, #fce4ec 0%, #fff9f0 60%, #e8f5e9 100%)',
        borderRadius: '24px', marginBottom: '32px', position: 'relative', overflow: 'hidden',
      }}>
        {/* Floating stickers */}
        {['💌', '✨', '🌸', '⭐', '🎀', '💕'].map((s, i) => (
          <div key={i} aria-hidden style={{
            position: 'absolute', fontSize: '22px', opacity: 0.5,
            top: `${8 + (i * 14) % 75}%`,
            left: i % 2 === 0 ? `${3 + i * 4}%` : `${82 - i * 3}%`,
            transform: `rotate(${i % 2 === 0 ? -15 : 12}deg)`,
          }}>{s}</div>
        ))}
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: '56px', marginBottom: '12px' }}>💌</div>
          <h1 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(26px, 6vw, 38px)',
            color: '#8D555B', margin: '0 0 8px',
          }}>
            Write a Letter to Saniya
          </h1>
          <p style={{ fontFamily: 'Caveat, cursive', fontSize: '20px', color: '#465747' }}>
            she will find it waiting for her ♡
          </p>
          <p style={{ fontSize: '14px', color: '#888', marginTop: '8px', maxWidth: '400px', margin: '8px auto 0' }}>
            Tell her anything — what this year felt like, a memory you want to keep,
            something you never got to say. She reads every word.
          </p>
        </div>
      </div>

      {/* Success banner */}
      <AnimatePresence>
        {sent && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              background: 'linear-gradient(135deg, #e8f5e9, #f1f8e9)',
              border: '2px solid #a5d6a7', borderRadius: '16px',
              padding: '16px 24px', textAlign: 'center', marginBottom: '24px',
            }}
          >
            <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#465747' }}>
              💌 your letter is on its way to Saniya ♡
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Writing area */}
      <div style={{
        background: 'white', borderRadius: '24px', padding: '28px',
        boxShadow: '0 4px 24px rgba(141,85,91,0.12)',
        border: '2px dashed #f4a0b0', marginBottom: '32px',
        position: 'relative',
      }}>
        {/* Washi tape decoration */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <WashiTape />
        </div>

        <form onSubmit={send}>
          {error && (
            <p style={{ color: 'red', fontSize: '13px', background: '#fee', padding: '10px', borderRadius: '8px', marginBottom: '16px' }}>
              {error}
            </p>
          )}

          {/* Title */}
          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Title</span>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={200}
              placeholder="A Letter to Saniya"
              style={{
                marginTop: '6px', width: '100%', borderRadius: '14px',
                border: '2px solid #D9BFAE', padding: '12px 16px',
                fontFamily: 'Playfair Display, serif', fontSize: '20px',
                color: '#583D3C', boxSizing: 'border-box',
                background: '#fff9f5',
              }}
            />
          </label>

          {/* Writing prompts */}
          <div style={{ marginBottom: '16px' }}>
            <button type="button" onClick={() => setShowPrompts(p => !p)}
              style={{
                background: 'none', border: '1.5px dashed #D9BFAE',
                borderRadius: '50px', padding: '8px 18px',
                fontFamily: 'Caveat, cursive', fontSize: '17px', color: '#888',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
              }}>
              <PenLine size={15} />
              {showPrompts ? 'hide prompts' : 'need a little nudge? ✨'}
            </button>

            <AnimatePresence>
              {showPrompts && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{
                    marginTop: '12px', background: '#fff9f5',
                    borderRadius: '14px', padding: '16px',
                    border: '1.5px solid #D9BFAE',
                  }}>
                    <p style={{ fontSize: '12px', color: '#888', marginBottom: '10px' }}>
                      click any prompt to add it to your letter
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {PROMPTS.map((p, i) => (
                        <button key={i} type="button"
                          onClick={() => setContent(c => `${c}${c && !c.endsWith('\n') ? '\n\n' : ''}${p}\n`)}
                          style={{
                            textAlign: 'left', background: 'white',
                            border: '1.5px solid #D9BFAE', borderRadius: '10px',
                            padding: '8px 14px', cursor: 'pointer',
                            fontFamily: 'Caveat, cursive', fontSize: '17px',
                            color: '#583D3C', transition: 'background 0.15s',
                          }}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Letter body */}
          <label style={{ display: 'block', marginBottom: '20px' }}>
            <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Your letter</span>
            <textarea
              rows={14}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="dear saniya…"
              style={{
                marginTop: '6px', width: '100%', borderRadius: '14px',
                border: '2px solid #D9BFAE', padding: '14px 16px',
                fontFamily: 'Caveat, cursive', fontSize: '1.3rem',
                color: '#583D3C', lineHeight: 1.9, resize: 'vertical',
                boxSizing: 'border-box', background: '#fff9f5',
              }}
            />
            <p style={{ fontSize: '12px', color: '#888', textAlign: 'right', marginTop: '4px' }}>
              {content.length} characters
            </p>
          </label>

          {/* Send button */}
          <button type="submit" disabled={busy || !content.trim()}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
              background: (busy || !content.trim()) ? '#D9BFAE' : '#8D555B',
              color: 'white', border: 'none', borderRadius: '50px',
              padding: '16px 32px', fontFamily: 'Caveat, cursive', fontSize: '22px',
              cursor: (busy || !content.trim()) ? 'not-allowed' : 'pointer',
              boxShadow: (busy || !content.trim()) ? 'none' : '0 4px 20px rgba(141,85,91,0.3)',
              transition: 'all 0.2s',
            }}>
            <Send size={20} />
            {busy ? 'sending your letter…' : 'Send my letter to Saniya ♡'}
          </button>
        </form>
      </div>

      {/* Past letters */}
      {!loadingPast && pastLetters.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Clock size={18} color="#888" />
            <h2 style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#8D555B', margin: 0 }}>
              Letters you've already sent ({pastLetters.length})
            </h2>
          </div>
          {pastLetters.map((letter, i) => (
            <PastLetter key={letter.message_id} letter={letter} index={i} />
          ))}
        </div>
      )}

      {!loadingPast && pastLetters.length === 0 && (
        <div style={{ textAlign: 'center', padding: '32px', opacity: 0.6 }}>
          <p style={{ fontFamily: 'Caveat, cursive', fontSize: '20px', color: '#888' }}>
            your letters to Saniya will appear here ♡
          </p>
        </div>
      )}
    </div>
  )
}
