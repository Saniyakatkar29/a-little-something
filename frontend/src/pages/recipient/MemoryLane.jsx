import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import memoryService from '../../services/memoryService.js'
import { errorMessage } from '../../services/api.js'

// Deterministic tilt based on index
const TILTS = [-8, 5, -3, 7, -6, 4, -9, 3, -5, 8, -4, 6, -7, 2, -6]
const SIZES = [
  { w: 200, h: 160 },
  { w: 240, h: 180 },
  { w: 180, h: 200 },
  { w: 220, h: 170 },
  { w: 200, h: 220 },
]

function PolaroidItem({ item, index }) {
  const tilt = TILTS[index % TILTS.length]
  const size = SIZES[index % SIZES.length]
  const [hovered, setHovered] = useState(false)

  if (item.media_type === 'video') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20, rotate: tilt }}
        animate={{ opacity: 1, y: 0, rotate: hovered ? 0 : tilt }}
        transition={{ delay: index * 0.06, duration: 0.5 }}
        whileHover={{ scale: 1.08, rotate: 0, zIndex: 50 }}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        style={{
          position: 'relative',
          display: 'inline-block',
          margin: '12px',
          cursor: 'pointer',
          zIndex: hovered ? 50 : index % 3 + 1,
          verticalAlign: 'top',
        }}
      >
        <div style={{
          background: 'white',
          padding: '8px 8px 32px',
          boxShadow: hovered
            ? '0 20px 60px rgba(0,0,0,0.3)'
            : '4px 8px 24px rgba(0,0,0,0.18)',
          borderRadius: '2px',
          transition: 'box-shadow 0.2s',
        }}>
          <video
            src={item.image_url}
            controls
            style={{ width: size.w + 'px', height: size.h + 'px', objectFit: 'cover', display: 'block' }}
          />
          {item.caption && (
            <p style={{
              fontFamily: 'Caveat, cursive', fontSize: '15px',
              color: '#583D3C', textAlign: 'center', marginTop: '6px',
              padding: '0 4px', lineHeight: 1.3,
            }}>
              {item.caption}
            </p>
          )}
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: tilt }}
      animate={{ opacity: 1, y: 0, rotate: hovered ? 0 : tilt }}
      transition={{ delay: index * 0.06, duration: 0.5 }}
      whileHover={{ scale: 1.1, rotate: 0, zIndex: 50 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        position: 'relative',
        display: 'inline-block',
        margin: '10px',
        cursor: 'pointer',
        zIndex: hovered ? 50 : index % 3 + 1,
        verticalAlign: 'top',
      }}
    >
      <div style={{
        background: 'white',
        padding: '8px 8px 36px',
        boxShadow: hovered
          ? '0 24px 64px rgba(0,0,0,0.28)'
          : '4px 8px 20px rgba(0,0,0,0.15)',
        borderRadius: '2px',
        transition: 'box-shadow 0.2s',
      }}>
        <img
          src={item.image_url}
          alt={item.caption || `memory ${index + 1}`}
          style={{
            width: size.w + 'px',
            height: size.h + 'px',
            objectFit: 'cover',
            display: 'block',
          }}
        />
        {item.caption && (
          <p style={{
            fontFamily: 'Caveat, cursive', fontSize: '15px',
            color: '#583D3C', textAlign: 'center',
            marginTop: '8px', padding: '0 6px', lineHeight: 1.4,
          }}>
            {item.caption}
          </p>
        )}
      </div>
    </motion.div>
  )
}

export default function MemoryLane() {
  const [lane, setLane] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    memoryService.getMyLane()
      .then(setLane)
      .catch(err => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{
      minHeight: '100vh',
      background: `
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Crect width='400' height='400' fill='%23f5ede0'/%3E%3Cline x1='0' y1='28' x2='400' y2='28' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='56' x2='400' y2='56' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='84' x2='400' y2='84' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='112' x2='400' y2='112' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='140' x2='400' y2='140' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='168' x2='400' y2='168' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='196' x2='400' y2='196' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='224' x2='400' y2='224' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='252' x2='400' y2='252' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='280' x2='400' y2='280' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='308' x2='400' y2='308' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='336' x2='400' y2='336' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='364' x2='400' y2='364' stroke='%23e8d5be' stroke-width='1'/%3E%3Cline x1='0' y1='392' x2='400' y2='392' stroke='%23e8d5be' stroke-width='1'/%3E%3C/svg%3E")
      `,
      backgroundRepeat: 'repeat',
    }}>

      {/* Header — like a title written on the page */}
      <div style={{ padding: '40px 32px 20px', position: 'relative' }}>
        {/* Stationery decorations */}
        <div aria-hidden style={{ position: 'absolute', top: 20, right: 40, fontSize: '32px', opacity: 0.4, transform: 'rotate(15deg)' }}>✏️</div>
        <div aria-hidden style={{ position: 'absolute', top: 60, right: 100, fontSize: '24px', opacity: 0.3, transform: 'rotate(-10deg)' }}>📐</div>
        <div aria-hidden style={{ position: 'absolute', top: 15, left: 40, fontSize: '28px', opacity: 0.35, transform: 'rotate(-20deg)' }}>🖌️</div>

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 style={{
            fontFamily: 'Caveat, cursive',
            fontSize: 'clamp(36px, 8vw, 60px)',
            color: '#583D3C',
            margin: 0,
            lineHeight: 1.1,
            textShadow: '2px 2px 4px rgba(88,61,60,0.1)',
          }}>
            Memory Lane
          </h1>
          <p style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '20px',
            color: '#8D555B',
            margin: '8px 0 0',
          }}>
            little moments, kept forever ♡
          </p>
        </motion.div>
      </div>

      {/* Content */}
      {loading && (
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#888', textAlign: 'center', padding: '60px' }}>
          developing your memories… 📸
        </p>
      )}

      {error && (
        <p style={{ textAlign: 'center', color: '#888', padding: '40px', fontFamily: 'Caveat, cursive', fontSize: '20px' }}>
          {error}
        </p>
      )}

      {!loading && lane && lane.items.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{ fontSize: '72px', marginBottom: '20px' }}>📷</div>
          <p style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#888' }}>
            your memory lane is waiting to be filled ♡
          </p>
          <p style={{ fontFamily: 'Caveat, cursive', fontSize: '18px', color: '#aaa', marginTop: '8px' }}>
            Saniya is still developing the photos
          </p>
        </div>
      )}

      {/* Scattered polaroids */}
      {!loading && lane && lane.items.length > 0 && (
        <div style={{
          padding: '20px 24px 80px',
          maxWidth: '1100px',
          margin: '0 auto',
          // Use a flex wrap that lets items overlap naturally
          position: 'relative',
        }}>
          {/* Grid of overlapping polaroids */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'flex-start',
            gap: '0',
          }}>
            {lane.items.map((item, i) => (
              <PolaroidItem key={item.memory_id} item={item} index={i} />
            ))}
          </div>

          {/* Count */}
          <p style={{
            textAlign: 'center',
            fontFamily: 'Caveat, cursive',
            fontSize: '18px',
            color: '#888',
            marginTop: '40px',
          }}>
            {lane.items.length} {lane.items.length === 1 ? 'memory' : 'memories'} ♡
          </p>
        </div>
      )}
    </div>
  )
}
