/**
 * Whimsical letter backgrounds — each user gets a unique one based on their ID.
 * Patterns: checkerboard, polka dots, grid, floral, wavy lines, stars, diagonal stripes
 */

const BACKGROUNDS = [
  // 1. Pink checkerboard
  {
    background: '#fff0f5',
    backgroundImage: `
      linear-gradient(45deg, #fce4ec 25%, transparent 25%),
      linear-gradient(-45deg, #fce4ec 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #fce4ec 75%),
      linear-gradient(-45deg, transparent 75%, #fce4ec 75%)
    `,
    backgroundSize: '30px 30px',
    backgroundPosition: '0 0, 0 15px, 15px -15px, -15px 0px',
  },
  // 2. Yellow gingham
  {
    background: '#fffde7',
    backgroundImage: `
      repeating-linear-gradient(0deg, transparent, transparent 28px, rgba(255,235,59,0.3) 28px, rgba(255,235,59,0.3) 30px),
      repeating-linear-gradient(90deg, transparent, transparent 28px, rgba(255,235,59,0.3) 28px, rgba(255,235,59,0.3) 30px)
    `,
  },
  // 3. Sage green polka dots
  {
    background: '#f1f8e9',
    backgroundImage: 'radial-gradient(circle, #a5d6a7 2px, transparent 2px)',
    backgroundSize: '24px 24px',
  },
  // 4. Lavender diagonal stripes
  {
    background: '#f3e5f5',
    backgroundImage: `repeating-linear-gradient(
      45deg,
      transparent,
      transparent 12px,
      rgba(206,147,216,0.25) 12px,
      rgba(206,147,216,0.25) 14px
    )`,
  },
  // 5. Cream with tiny hearts
  {
    background: '#fff9f0',
    backgroundImage: `radial-gradient(circle, #f48fb1 1.5px, transparent 1.5px)`,
    backgroundSize: '20px 20px',
  },
  // 6. Blue grid
  {
    background: '#e3f2fd',
    backgroundImage: `
      linear-gradient(rgba(144,202,249,0.4) 1px, transparent 1px),
      linear-gradient(90deg, rgba(144,202,249,0.4) 1px, transparent 1px)
    `,
    backgroundSize: '24px 24px',
  },
  // 7. Peach wavy lines
  {
    background: '#fff3e0',
    backgroundImage: `repeating-linear-gradient(
      -45deg,
      transparent,
      transparent 8px,
      rgba(255,183,77,0.2) 8px,
      rgba(255,183,77,0.2) 10px
    )`,
  },
  // 8. Mint stars
  {
    background: '#e0f7fa',
    backgroundImage: `radial-gradient(circle, #80cbc4 1.5px, transparent 1.5px)`,
    backgroundSize: '28px 28px',
    backgroundPosition: '14px 14px',
  },
]

export function getLetterBackground(userId) {
  if (!userId) return BACKGROUNDS[0]
  // Pick a consistent background based on the last character of the user ID
  const idx = parseInt(userId.slice(-2), 16) % BACKGROUNDS.length
  return BACKGROUNDS[idx]
}

export default function LetterBackground({ userId, children, style = {} }) {
  const bg = getLetterBackground(userId)
  return (
    <div
      style={{
        ...bg,
        borderRadius: '20px',
        padding: '40px',
        position: 'relative',
        boxShadow: '0 8px 40px rgba(0,0,0,0.1)',
        ...style,
      }}
    >
      {/* White card overlay for letter content */}
      <div style={{
        background: 'rgba(255,255,255,0.88)',
        borderRadius: '16px',
        padding: '32px',
        backdropFilter: 'blur(2px)',
      }}>
        {children}
      </div>
    </div>
  )
}
