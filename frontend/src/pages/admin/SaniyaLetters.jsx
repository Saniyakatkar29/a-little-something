import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import capsuleService from '../../services/capsuleService.js'
import adminService from '../../services/adminService.js'
import { errorMessage } from '../../services/api.js'
import WashiTape from '../../components/ui/WashiTape.jsx'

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
    }
  }

  const isUnlocked = (unlockAt) => new Date() >= new Date(unlockAt)

  return (
    <div>
      <h1 style={{ fontFamily: 'Caveat, cursive', fontSize: '36px', color: '#8D555B', marginBottom: '8px' }}>
        Letters to Saniya ♡
      </h1>
      <p style={{ fontSize: '14px', color: '#888', marginBottom: '28px' }}>
        Your friends wrote these for you — they unlock 1 year after they were sealed.
      </p>

      {error && <p style={{ color: 'red', marginBottom: '16px' }}>{error}</p>}
      {loading && <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#888' }}>gathering your letters… 💌</p>}
      {!loading && !capsules.length && !directLetters.length && (
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#888' }}>
          no letters yet — your friends haven't written to you yet ♡
        </p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '640px' }}>
        {directLetters.map((letter) => (
          <div key={letter.message_id} style={{
            background: 'white', borderRadius: '20px', padding: '24px',
            boxShadow: '0 4px 20px rgba(141,85,91,0.1)',
            border: '2px dashed #f4a0b0',
          }}>
            <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#8D555B' }}>
              from {letter.recipient_name}
            </p>
            <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '18px', color: '#583D3C', marginTop: '4px' }}>
              {letter.title}
            </p>
            <p style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
              sent {new Date(letter.created_at).toLocaleString()}
            </p>
            <div style={{
              marginTop: '16px', borderTop: '2px dashed #D9BFAE', paddingTop: '16px',
              fontFamily: 'Caveat, cursive', fontSize: '1.3rem',
              lineHeight: 2, color: '#2C1810', whiteSpace: 'pre-wrap',
            }}>
              {letter.content}
            </div>
          </div>
        ))}
        {capsules.map((c) => {
          const unlocked = isUnlocked(c.unlock_at)
          const content = openedContent[c.capsule_id]
          return (
            <div key={c.capsule_id} style={{
              background: 'white', borderRadius: '20px', padding: '24px',
              boxShadow: '0 4px 20px rgba(141,85,91,0.1)',
              border: `2px dashed ${unlocked ? '#a5d6a7' : '#f4a0b0'}`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#8D555B' }}>
                    from {c.recipient_name}
                  </p>
                  <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '18px', color: '#583D3C' }}>
                    {c.title}
                  </p>
                  <p style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                    sealed {new Date(c.created_at).toLocaleDateString()} ·
                    {unlocked
                      ? ` unlocked ${new Date(c.unlock_at).toLocaleDateString()}`
                      : ` unlocks ${new Date(c.unlock_at).toLocaleDateString()}`
                    }
                  </p>
                </div>
                <span style={{
                  background: unlocked ? '#e8f5e9' : '#fce4ec',
                  color: unlocked ? '#465747' : '#8D555B',
                  padding: '4px 12px', borderRadius: '50px', fontSize: '12px', fontWeight: 600,
                }}>
                  {unlocked ? (c.status === 'opened' ? 'opened ♡' : 'ready to open') : 'sealed 🔒'}
                </span>
              </div>

              {/* Open button */}
              {unlocked && c.status !== 'opened' && !content && (
                <button
                  onClick={() => openCapsule(c.capsule_id)}
                  style={{
                    marginTop: '16px', background: '#8D555B', color: 'white',
                    border: 'none', borderRadius: '50px', padding: '10px 24px',
                    fontFamily: 'Caveat, cursive', fontSize: '18px', cursor: 'pointer',
                  }}
                >
                  Open this letter ♡
                </button>
              )}

              {/* Content */}
              <AnimatePresence>
                {content && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    style={{ marginTop: '20px', borderTop: '2px dashed #D9BFAE', paddingTop: '20px' }}
                  >
                    <WashiTape />
                    <div style={{
                      fontFamily: 'Caveat, cursive', fontSize: '1.3rem',
                      lineHeight: 2, color: '#2C1810', marginTop: '12px',
                      whiteSpace: 'pre-wrap',
                    }}>
                      {content.content}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}
