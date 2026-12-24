/**
 * Real scrapbook photo backgrounds for letters.
 * Each user gets a consistent background based on their user ID.
 */

const BACKGROUNDS = [
  'https://res.cloudinary.com/iapvifxk/image/upload/v1798136444/backgrounds/bg_green_stripe.jpg',
  'https://res.cloudinary.com/iapvifxk/image/upload/v1798136444/backgrounds/bg_pink_torn.jpg',
  'https://res.cloudinary.com/iapvifxk/image/upload/v1798136445/backgrounds/bg_green_gingham.jpg',
  // Fallback CSS patterns if more users than images
  null,
]

const FALLBACK_PATTERNS = [
  { background: '#fce4ec', backgroundImage: 'radial-gradient(circle, #f48fb1 1.5px, transparent 1.5px)', backgroundSize: '20px 20px' },
  { background: '#e8f5e9', backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 12px, rgba(165,214,167,0.4) 12px, rgba(165,214,167,0.4) 14px)' },
  { background: '#fff9c4', backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 28px, rgba(255,235,59,0.3) 28px, rgba(255,235,59,0.3) 30px), repeating-linear-gradient(90deg, transparent, transparent 28px, rgba(255,235,59,0.3) 28px, rgba(255,235,59,0.3) 30px)' },
]

export function getLetterBgIndex(userId) {
  if (!userId) return 0
  return parseInt(userId.slice(-2), 16) % BACKGROUNDS.length
}

export default function LetterBackground({ userId, children }) {
  const idx = getLetterBgIndex(userId)
  const imgUrl = BACKGROUNDS[idx]

  if (imgUrl) {
    return (
      <div style={{
        backgroundImage: `url(${imgUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderRadius: '20px',
        padding: '40px',
        position: 'relative',
        boxShadow: '0 8px 40px rgba(0,0,0,0.15)',
      }}>
        {/* Semi-transparent white card over background */}
        <div style={{
          background: 'rgba(255,255,255,0.88)',
          borderRadius: '16px',
          padding: '32px',
          backdropFilter: 'blur(4px)',
        }}>
          {children}
        </div>
      </div>
    )
  }

  // Fallback pattern
  const pattern = FALLBACK_PATTERNS[idx % FALLBACK_PATTERNS.length]
  return (
    <div style={{
      ...pattern,
      borderRadius: '20px',
      padding: '40px',
      boxShadow: '0 8px 40px rgba(0,0,0,0.1)',
    }}>
      <div style={{
        background: 'rgba(255,255,255,0.88)',
        borderRadius: '16px',
        padding: '32px',
      }}>
        {children}
      </div>
    </div>
  )
}
