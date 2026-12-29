import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import memoryService from '../../services/memoryService.js'
import { errorMessage } from '../../services/api.js'
import PhotoBoothStrip from '../../components/ui/PhotoBoothStrip.jsx'

function chunkPhotoStrips(items, size = 3) {
  const strips = []
  for (let i = 0; i < items.length; i += size) {
    strips.push(items.slice(i, i + size))
  }
  return strips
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
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Crect width='150' height='150' fill='%23f7f2e8'/%3E%3Cpath d='M75 28l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z' fill='%23b79a83' opacity='.9'/%3E%3C/svg%3E")
      `,
      backgroundRepeat: 'repeat',
      backgroundSize: '150px 150px',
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
            fontFamily: 'Playfair Display, Georgia, serif',
            fontSize: 'clamp(36px, 8vw, 60px)',
            color: '#583D3C',
            margin: 0,
            lineHeight: 1.1,
            fontStyle: 'italic',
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
            {chunkPhotoStrips(lane.items).map((items, i) => (
              <PhotoBoothStrip
                key={items.map(item => item.memory_id).join('-')}
                items={items}
                index={i}
              />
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
