import { motion } from 'framer-motion'

/**
 * Decorative wax-sealed envelope. When `open` is true, the flap lifts.
 */
export default function EnvelopeIllustration({ open = false, size = 220 }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 320 200" role="img" aria-label="Illustration of a sealed envelope">
      <rect x="10" y="40" width="300" height="150" rx="10" fill="#FFFDF9" stroke="#8D555B" strokeWidth="3" />
      <rect x="10" y="40" width="300" height="150" rx="10" fill="url(#paperShade)" opacity="0.35" />
      {/* Envelope flap */}
      <motion.g
        animate={open ? { rotateX: 180, y: -14 } : { rotateX: 0, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        style={{ originX: '160px', originY: '40px' }}
      >
        <path d="M10 40 L160 130 L310 40 Z" fill="#D9BFAE" stroke="#8D555B" strokeWidth="3" strokeLinejoin="round" />
      </motion.g>
      {/* Wax seal */}
      {!open && (
        <motion.g
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 2.4, repeat: Infinity }}
          style={{ originX: '160px', originY: '135px' }}
        >
          <circle cx="160" cy="135" r="20" fill="#8D555B" />
          <text x="160" y="142" textAnchor="middle" fontSize="16" fill="#F3E9DD">♡</text>
        </motion.g>
      )}
      {/* Heart doodle */}
      <text x="40" y="30" fontSize="20" fill="#465747" opacity="0.6">♡</text>
      <text x="270" y="26" fontSize="14" fill="#8D555B" opacity="0.5">✿</text>
      <defs>
        <linearGradient id="paperShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D9BFAE" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#F3E9DD" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  )
}
