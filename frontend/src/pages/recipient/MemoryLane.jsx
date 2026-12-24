import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import memoryService from '../../services/memoryService.js'
import { errorMessage } from '../../services/api.js'

// Sticker decorations per strip — cycles through these
const STRIP_THEMES = [
  { bg: 'linear-gradient(180deg, #fff0f5, #fce4ec)', border: '#f4a0b0', stickers: ['🌸', '💕', '⭐', '🎀'], accent: '#f4a0b0' },
  { bg: 'linear-gradient(180deg, #f1f8e9, #e8f5e9)', border: '#a5d6a7', stickers: ['🌿', '⭐', '💚', '🍃'], accent: '#6aaa6a' },
  { bg: 'linear-gradient(180deg, #e8f4fd, #e3f2fd)', border: '#90caf9', stickers: ['⭐', '🌊', '💙', '✨'], accent: '#5b9bd5' },
  { bg: 'linear-gradient(180deg, #fff9e6, #fff3cd)', border: '#ffd54f', stickers: ['⭐', '🌟', '💛', '🍋'], accent: '#e6a817' },
  { bg: 'linear-gradient(180deg, #fce4ec, #f8bbd0)', border: '#f48fb1', stickers: ['🎀', '💝', '🌸', '✨'], accent: '#e91e8c' },
  { bg: 'linear-gradient(180deg, #ede7f6, #e1bee7)', border: '#ce93d8', stickers: ['💜', '🌙', '⭐', '✨'], accent: '#9c27b0' },
]

function PhotoStrip({ strip, index }) {
  const theme = STRIP_THEMES[index % STRIP_THEMES.length]
  const tilts = [-3, 2, -2, 3]

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      style={{
        display: 'inline-block',
        transform: `rotate(${tilts[index % tilts.length]}deg)`,
        margin: '16px',
        verticalAlign: 'top',
      }}
    >
      {/* Strip container */}
      <div style={{
        background: 'white',
        borderRadius: '8px',
        padding: '12px 10px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
        width: '180px',
        position: 'relative',
        border: `3px solid ${theme.border}`,
      }}>
        {/* Sticker top */}
        <div style={{
          position: 'absolute', top: '-14px', left: '50%',
          transform: 'translateX(-50%)',
          fontSize: '24px',
        }}>
          {theme.stickers[0]}
        </div>

        {/* Background pattern behind photos */}
        <div style={{
          background: theme.bg,
          borderRadius: '6px',
          padding: '6px',
          display: 'flex',
          flexDirection: 'column',
          gap: '5px',
        }}>
          {strip.photos.map((photo, i) => (
            <div key={photo.memory_id} style={{ position: 'relative' }}>
              <img
                src={photo.image_url}
                alt={photo.caption || `memory ${i + 1}`}
                style={{
                  width: '100%',
                  height: '140px',
                  objectFit: 'cover',
                  borderRadius: '4px',
                  display: 'block',
                  border: '3px solid white',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                }}
              />
              {/* Sticker overlays */}
              {i === 0 && (
                <div style={{ position: 'absolute', top: '-8px', right: '-8px', fontSize: '18px' }}>
                  {theme.stickers[1]}
                </div>
              )}
              {i === 1 && (
                <div style={{ position: 'absolute', bottom: '-8px', left: '-8px', fontSize: '16px' }}>
                  {theme.stickers[2]}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Caption / date at bottom */}
        <div style={{
          textAlign: 'center',
          marginTop: '8px',
          fontFamily: 'Caveat, cursive',
          fontSize: '14px',
          color: '#583D3C',
        }}>
          {strip.photos[strip.photos.length - 1]?.caption || (
            <span style={{ color: '#888' }}>
              {new Date(strip.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
            </span>
          )}
        </div>

        {/* Bottom sticker */}
        <div style={{
          position: 'absolute', bottom: '-12px', right: '12px',
          fontSize: '20px',
        }}>
          {theme.stickers[3]}
        </div>
      </div>
    </motion.div>
  )
}

export default function MemoryLane() {
  const [strips, setStrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    memoryService.listMemories()
      .then(setStrips)
      .catch(err => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        padding: '40px 20px 20px',
        background: 'linear-gradient(135deg, #fce4ec, #e8f5e9)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background stars */}
        {['⭐', '🌸', '💕', '✨', '🎀', '💫'].map((s, i) => (
          <div key={i} aria-hidden style={{
            position: 'absolute',
            fontSize: '24px',
            opacity: 0.4,
            top: `${10 + (i * 15) % 80}%`,
            left: `${5 + (i * 17) % 90}%`,
          }}>{s}</div>
        ))}

        <h1 style={{
          fontFamily: 'Caveat, cursive',
          fontSize: '48px',
          color: '#8D555B',
          margin: 0,
          position: 'relative',
        }}>
          Memory Lane ♡
        </h1>
        <p style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '15px',
          color: '#465747',
          marginTop: '8px',
          position: 'relative',
        }}>
          little moments from our year together
        </p>
      </div>

      {/* Wavy divider */}
      <svg viewBox="0 0 1440 40" style={{ display: 'block', background: 'linear-gradient(135deg, #fce4ec, #e8f5e9)' }}>
        <path d="M0,20 C240,40 480,0 720,20 C960,40 1200,0 1440,20 L1440,40 L0,40 Z" fill="#fff9f5"/>
      </svg>

      {/* Photo strips */}
      <div style={{
        background: '#fff9f5',
        padding: '40px 20px 80px',
        minHeight: '60vh',
      }}>
        {loading && (
          <p style={{ textAlign: 'center', fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#888' }}>
            developing your photos… 📸
          </p>
        )}
        {error && (
          <p style={{ textAlign: 'center', color: 'red' }}>{error}</p>
        )}
        {!loading && !strips.length && (
          <div style={{ textAlign: 'center', paddingTop: '60px' }}>
            <div style={{ fontSize: '64px' }}>📷</div>
            <p style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#888', marginTop: '16px' }}>
              no memories yet — Saniya is still developing the photos ♡
            </p>
          </div>
        )}

        {/* Strips displayed like a photo wall */}
        <div style={{
          maxWidth: '900px',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'flex-start',
          gap: '20px',
          paddingTop: '20px',
        }}>
          {strips.map((strip, i) => (
            <PhotoStrip key={strip.strip_id} strip={strip} index={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
