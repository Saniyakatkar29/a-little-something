import { useState } from 'react'
import { motion } from 'framer-motion'

export default function PhotoBoothStrip({ items, index = 0, compact = false, onDelete }) {
  const [hovered, setHovered] = useState(false)
  const width = compact ? 170 : 230
  const slotHeight = compact ? 138 : 180

  return (
    <motion.div
      whileHover={{ scale: compact ? 1.025 : 1.05, zIndex: 50 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        position: 'relative',
        width: `${width}px`,
        margin: compact ? '18px 14px 28px' : '20px 18px 32px',
        zIndex: hovered ? 50 : (index % 3) + 1,
        filter: hovered
          ? 'drop-shadow(0 20px 24px rgba(88,61,60,.28))'
          : 'drop-shadow(0 10px 12px rgba(88,61,60,.18))',
      }}
    >
      <div aria-hidden style={{
        position: 'relative',
        zIndex: 2,
        height: compact ? '24px' : '30px',
        margin: '0 4px',
        border: '1px solid #c5c5c8',
        borderRadius: '9px',
        background: 'linear-gradient(180deg, #fbfbfb 0%, #d2d2d5 47%, #f5f5f5 100%)',
        boxShadow: '0 4px 7px rgba(45,37,35,.23)',
      }}>
        <div style={{
          position: 'absolute',
          left: '-3%',
          right: '-3%',
          top: '35%',
          height: '32%',
          border: '1px solid #aaa',
          borderRadius: '5px',
          background: 'linear-gradient(180deg, #999 0%, #f5f5f5 45%, #aaa 100%)',
        }} />
      </div>

      <div style={{
        overflow: 'hidden',
        position: 'relative',
        marginTop: compact ? '-3px' : '-4px',
        paddingTop: compact ? '9px' : '12px',
      }}>
        <motion.div
          initial={{ y: -56, scaleY: 0.82, opacity: 0.65 }}
          whileInView={{ y: 0, scaleY: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: index * 0.08, duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'relative',
            transformOrigin: 'top center',
            width: '100%',
            boxSizing: 'border-box',
            padding: compact ? '9px 9px 14px' : '12px 12px 18px',
            background: '#fff',
            border: '1px solid #dadada',
            borderRadius: '10px',
            boxShadow: 'inset 0 0 0 5px #f8f8f8',
          }}
        >
          <div style={{
            height: compact ? '24px' : '28px',
            margin: compact ? '0 6px 7px' : '0 8px 9px',
            borderTop: '5px solid #bfc0c4',
            borderBottom: '5px solid #bfc0c4',
            background:
              'repeating-linear-gradient(90deg, #171717 0 2px, #fff 2px 4px, #777 4px 5px, #fff 5px 7px)',
            boxSizing: 'border-box',
          }} />
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: compact ? '7px' : '9px',
          }}>
            {items.map((item, slotIndex) => (
            <div key={item.memory_id} style={{ position: 'relative' }}>
              <div style={{
                position: 'relative',
                height: `${slotHeight}px`,
                overflow: 'hidden',
                background: 'linear-gradient(135deg, #f3e9dd, #fff)',
                border: '1px solid #dedede',
                borderRadius: '4px',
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
                    alt={item.caption || `memory ${index * 3 + slotIndex + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                )}
              </div>

              {item.caption && (
                <p style={{
                  margin: '5px 4px 0',
                  textAlign: 'center',
                  fontFamily: 'Caveat, cursive',
                  fontSize: compact ? '12px' : '14px',
                  lineHeight: 1.1,
                  color: '#583D3C',
                  minHeight: '13px',
                }}>
                  {item.caption}
                </p>
              )}

              {onDelete && (
                <button
                  onClick={() => onDelete(item)}
                  aria-label="Remove memory"
                  title="Remove memory"
                  style={{
                    position: 'absolute',
                    top: '-8px',
                    right: '-8px',
                    zIndex: 4,
                    width: '28px',
                    height: '28px',
                    border: '2px solid #fff',
                    borderRadius: '50%',
                    background: '#8D555B',
                    color: 'white',
                    cursor: 'pointer',
                    lineHeight: '22px',
                    boxShadow: '0 3px 10px rgba(88,61,60,.25)',
                  }}
                >
                  ×
                </button>
              )}
            </div>
            ))}
          </div>

          <div style={{
            height: compact ? '34px' : '42px',
            marginTop: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(90deg, #bcd7b2, #d9edcf)',
            border: '2px solid #9bbb91',
            borderRadius: '7px',
            boxSizing: 'border-box',
          }}>
            <span style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: compact ? '18px' : '25px',
              fontStyle: 'italic',
              color: '#b51f5a',
              letterSpacing: '2px',
            }}>
              CHERISH
            </span>
          </div>
        </motion.div>
      </div>

      <div aria-hidden style={{
        position: 'absolute',
        left: '5%',
        right: '5%',
        bottom: '-11px',
        height: '19px',
        background:
          'radial-gradient(circle at 9px 0, transparent 8px, #fff 9px) 0 0 / 18px 19px repeat-x',
        filter: 'drop-shadow(0 2px 1px rgba(88,61,60,.12))',
      }} />
    </motion.div>
  )
}
