import { useState } from 'react'
import { motion } from 'framer-motion'

export default function PhotoBoothStrip({ item, index = 0, compact = false, onDelete }) {
  const [hovered, setHovered] = useState(false)
  const tilt = [-5, 4, -3, 6, -6, 3, -4, 7][index % 8]
  const width = compact ? 160 : 220
  const height = compact ? 250 : 360

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: tilt }}
      animate={{ opacity: 1, y: 0, rotate: hovered ? 0 : tilt }}
      transition={{ delay: index * 0.055, duration: 0.5 }}
      whileHover={{ scale: compact ? 1.03 : 1.06, zIndex: 50 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        position: 'relative',
        width: `${width}px`,
        margin: compact ? '12px' : '14px',
        verticalAlign: 'top',
        zIndex: hovered ? 50 : (index % 3) + 1,
        filter: hovered
          ? 'drop-shadow(0 18px 22px rgba(88,61,60,.28))'
          : 'drop-shadow(0 8px 10px rgba(88,61,60,.18))',
      }}
    >
      {onDelete && (
        <button
          onClick={onDelete}
          aria-label="Remove memory"
          title="Remove memory"
          style={{
            position: 'absolute',
            top: '-10px',
            right: '-10px',
            zIndex: 4,
            width: '30px',
            height: '30px',
            border: '2px solid #fff',
            borderRadius: '50%',
            background: '#8D555B',
            color: 'white',
            cursor: 'pointer',
            boxShadow: '0 3px 10px rgba(88,61,60,.25)',
          }}
        >
          ×
        </button>
      )}

      <div style={{
        position: 'relative',
        width: '100%',
        padding: '12px 12px 18px',
        boxSizing: 'border-box',
        background: '#fff',
        border: '1px solid #D5D5D5',
        borderRadius: '12px',
        boxShadow: 'inset 0 0 0 5px #f7f7f7',
      }}>
        <div style={{
          position: 'absolute',
          left: '6%',
          right: '6%',
          top: '-42px',
          height: '42px',
          border: '1px solid #dedede',
          borderBottom: 'none',
          borderRadius: '9px 9px 0 0',
          background: 'linear-gradient(180deg, #fafafa 0%, #e9e9e9 100%)',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            left: '12%',
            right: '12%',
            top: '12px',
            height: `${compact ? 17 : 22}px`,
            background: `repeating-linear-gradient(90deg,
              #151515 0px, #151515 2px,
              #fff 2px, #fff 4px,
              #777 4px, #777 5px,
              #fff 5px, #fff 7px)`,
            borderTop: '4px solid #c1c1c1',
            borderBottom: '4px solid #c1c1c1',
          }} />
        </div>

        <div style={{
          position: 'relative',
          height: `${height}px`,
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #f3e9dd, #fff)',
          border: '1px solid #e2e2e2',
          borderRadius: '6px',
          boxShadow: 'inset 0 8px 24px rgba(88,61,60,.04)',
        }}>
          {item.media_type === 'video' ? (
            <video
              src={item.image_url}
              controls
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ) : (
            <img
              src={item.image_url}
              alt={item.caption || `memory ${index + 1}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          )}

          <div style={{
            position: 'absolute',
            left: '14%',
            right: '14%',
            bottom: '-2px',
            height: compact ? '30px' : '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background:
              'linear-gradient(90deg, rgba(183,213,175,.92), rgba(210,229,200,.92))',
            border: '2px solid rgba(156,187,145,.75)',
            borderRadius: '7px',
            boxSizing: 'border-box',
            boxShadow: '0 3px 8px rgba(88,61,60,.12)',
          }}>
            <span style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: compact ? '16px' : '24px',
              fontStyle: 'italic',
              color: '#b51f5a',
              letterSpacing: '1px',
              textShadow: '0 1px 0 #fff',
            }}>
              CHERISH
            </span>
          </div>
        </div>

        {item.caption && (
          <p style={{
            minHeight: compact ? '20px' : '25px',
            margin: '8px 4px 0',
            textAlign: 'center',
            fontFamily: 'Caveat, cursive',
            fontSize: compact ? '13px' : '16px',
            lineHeight: 1.2,
            color: '#583D3C',
          }}>
            {item.caption}
          </p>
        )}
      </div>

      <div aria-hidden style={{
        position: 'absolute',
        left: '4%',
        right: '4%',
        bottom: '-9px',
        height: '18px',
        background:
          'radial-gradient(circle at 8px 0, transparent 7px, #fff 8px) 0 0 / 16px 18px repeat-x',
        filter: 'drop-shadow(0 2px 1px rgba(88,61,60,.12))',
      }} />
    </motion.div>
  )
}
