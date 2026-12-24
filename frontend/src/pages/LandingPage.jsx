import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import CountdownTimer from '../components/CountdownTimer.jsx'
import SaniyaCharacter from '../components/ui/SaniyaCharacter.jsx'

const SANIYA_IMG = 'https://res.cloudinary.com/iapvifxk/image/upload/v1798133560/landing/saniya_character.png'

export const LETTER_RELEASE_TARGET = '2026-12-30T18:30:00Z'

// ── Saniya illustrated character ─────────────────────────────────────────────
function SaniyaIllustration() {
  return (
    <img
      src={SANIYA_IMG}
      alt="Illustration of Saniya"
      style={{
        height: '420px',
        width: 'auto',
        objectFit: 'contain',
        filter: 'drop-shadow(0 12px 32px rgba(141,85,91,0.25))',
      }}
    />
  )
}

// ── Wavy divider ─────────────────────────────────────────────────────────────
function WavyDivider({ flip = false, color = '#fce4ec' }) {
  return (
    <div style={{ transform: flip ? 'scaleY(-1)' : 'none', lineHeight: 0 }}>
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" style={{ width: '100%', height: '50px', display: 'block' }}>
        <path
          d="M0,30 C240,60 480,0 720,30 C960,60 1200,0 1440,30 L1440,60 L0,60 Z"
          fill={color}
        />
      </svg>
    </div>
  )
}

// ── Scallop divider ───────────────────────────────────────────────────────────
function ScallopDivider({ color = '#f8bbd0' }) {
  return (
    <div style={{ lineHeight: 0 }}>
      <svg viewBox="0 0 1440 40" preserveAspectRatio="none" style={{ width: '100%', height: '35px', display: 'block' }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <circle key={i} cx={30 + i * 60} cy="40" r="30" fill={color} />
        ))}
      </svg>
    </div>
  )
}

// ── Polaroid card ─────────────────────────────────────────────────────────────
function Polaroid({ emoji, caption, tilt = 0, color = '#fff' }) {
  return (
    <div
      className="inline-block"
      style={{
        transform: `rotate(${tilt}deg)`,
        background: color,
        padding: '10px 10px 28px 10px',
        boxShadow: '4px 6px 20px rgba(0,0,0,0.12)',
        borderRadius: '4px',
        width: '120px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: '48px', lineHeight: 1.2, background: '#f5f0ea', borderRadius: '2px', padding: '8px 0' }}>
        {emoji}
      </div>
      <p style={{ fontFamily: 'Caveat, cursive', fontSize: '13px', color: '#583D3C', marginTop: '6px' }}>{caption}</p>
    </div>
  )
}

// ── Sticker ───────────────────────────────────────────────────────────────────
function Sticker({ children, style }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        fontSize: '28px',
        userSelect: 'none',
        pointerEvents: 'none',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div style={{ fontFamily: 'DM Sans, sans-serif', overflowX: 'hidden' }}>

      {/* ── HERO ── */}
      <section style={{
        background: 'linear-gradient(135deg, #fce4ec 0%, #f8bbd0 40%, #e8f5e9 100%)',
        minHeight: '100vh',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px 0',
        backgroundImage: `
          radial-gradient(circle, #f48fb1 1px, transparent 1px),
          radial-gradient(circle, #a5d6a7 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px, 80px 80px',
        backgroundPosition: '0 0, 20px 20px',
      }}>

        {/* Floating stickers */}
        <Sticker style={{ top: '8%', left: '5%', transform: 'rotate(-15deg)' }}>🎀</Sticker>
        <Sticker style={{ top: '12%', right: '8%', transform: 'rotate(10deg)' }}>⭐</Sticker>
        <Sticker style={{ top: '25%', left: '3%', transform: 'rotate(5deg)' }}>💌</Sticker>
        <Sticker style={{ top: '20%', right: '5%', transform: 'rotate(-8deg)' }}>🌸</Sticker>
        <Sticker style={{ bottom: '30%', left: '7%', transform: 'rotate(12deg)' }}>✨</Sticker>
        <Sticker style={{ bottom: '28%', right: '6%', transform: 'rotate(-10deg)' }}>🌷</Sticker>
        <Sticker style={{ top: '5%', left: '45%', transform: 'rotate(5deg)', fontSize: '18px' }}>♡</Sticker>
        <Sticker style={{ top: '40%', left: '8%', fontSize: '18px' }}>★</Sticker>
        <Sticker style={{ top: '45%', right: '7%', fontSize: '18px' }}>★</Sticker>

        {/* Nav */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          padding: '16px 32px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#8D555B', fontWeight: 700 }}>
            A Little Something ♡
          </span>
          <Link to="/login" style={{
            background: '#8D555B', color: 'white',
            padding: '10px 24px', borderRadius: '50px',
            textDecoration: 'none', fontSize: '14px', fontWeight: 600,
            boxShadow: '0 4px 15px rgba(141,85,91,0.3)',
          }}>
            Log in ♡
          </Link>
        </div>

        {/* Hero content */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '40px', flexWrap: 'wrap', justifyContent: 'center', zIndex: 1 }}>
          <div style={{ textAlign: 'center', maxWidth: '480px' }}>
            {/* Title sticker card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              style={{
                background: 'white',
                borderRadius: '20px',
                padding: '30px 36px',
                boxShadow: '0 8px 32px rgba(141,85,91,0.15)',
                border: '2px dashed #f4a0b0',
                position: 'relative',
                marginBottom: '24px',
              }}
            >
              {/* Washi tape top */}
              <div style={{
                position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)',
                background: 'rgba(248,187,208,0.7)', width: '80px', height: '20px',
                borderRadius: '3px',
              }}/>
              <h1 style={{
                fontFamily: 'Caveat, cursive',
                fontSize: 'clamp(36px, 7vw, 60px)',
                color: '#8D555B',
                lineHeight: 1.1,
                margin: '0 0 8px',
              }}>
                A Little Something
              </h1>
              <p style={{
                fontFamily: 'Caveat, cursive',
                fontSize: '22px',
                color: '#465747',
                margin: '0 0 16px',
              }}>
                for the people who made my year special ♡
              </p>
              <p style={{
                fontSize: '15px',
                color: '#583D3C',
                lineHeight: 1.7,
                fontFamily: 'DM Sans, sans-serif',
              }}>
                Some people make an ordinary year extraordinary.<br/>
                This little corner of the internet is for them.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.7 }}
            >
              <Link to="/login" style={{
                display: 'inline-block',
                background: 'linear-gradient(135deg, #8D555B, #c47878)',
                color: 'white',
                padding: '14px 36px',
                borderRadius: '50px',
                textDecoration: 'none',
                fontSize: '16px',
                fontWeight: 700,
                fontFamily: 'Caveat, cursive',
                fontSize: '20px',
                boxShadow: '0 6px 20px rgba(141,85,91,0.35)',
                letterSpacing: '0.5px',
              }}>
                open your letter ♡
              </Link>
            </motion.div>
          </div>

          {/* Character */}
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <SaniyaIllustration />
          </motion.div>
        </div>

        {/* Scattered polaroids */}
        <div style={{
          display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center',
          marginTop: '30px', paddingBottom: '40px',
        }}>
          <Polaroid emoji="💌" caption="year-end letters" tilt={-6} />
          <Polaroid emoji="📸" caption="memories & photos" tilt={3} color="#fff9f0" />
          <Polaroid emoji="🕰️" caption="time capsule 2028" tilt={-3} color="#f0fff0" />
          <Polaroid emoji="💬" caption="private chats" tilt={5} color="#fff0f5" />
        </div>
      </section>

      {/* ── WAVY DIVIDER ── */}
      <WavyDivider color="#fff9c4" />

      {/* ── COUNTDOWN SECTION ── */}
      <section style={{
        background: 'linear-gradient(180deg, #fff9c4 0%, #fff3e0 100%)',
        padding: '60px 20px',
        textAlign: 'center',
        position: 'relative',
      }}>
        <Sticker style={{ top: '10%', left: '5%' }}>⏰</Sticker>
        <Sticker style={{ top: '10%', right: '5%' }}>📅</Sticker>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          style={{
            background: 'white',
            borderRadius: '24px',
            padding: '40px',
            maxWidth: '600px',
            margin: '0 auto',
            boxShadow: '0 8px 32px rgba(141,85,91,0.1)',
            border: '2px solid #f8bbd0',
            position: 'relative',
          }}
        >
          {/* Corner stickers */}
          <div style={{ position: 'absolute', top: '-15px', left: '20px', fontSize: '28px' }}>🌸</div>
          <div style={{ position: 'absolute', top: '-15px', right: '20px', fontSize: '28px' }}>🌸</div>

          <h2 style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '32px',
            color: '#8D555B',
            marginBottom: '8px',
          }}>
            your letters unlock in...
          </h2>
          <p style={{ color: '#888', fontSize: '14px', marginBottom: '28px', fontFamily: 'DM Sans, sans-serif' }}>
            31 December 2026 at 12:00 AM IST
          </p>

          {/* Countdown with cute styling */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <CountdownTimer targetIso={LETTER_RELEASE_TARGET} />
          </div>

          <p style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '18px',
            color: '#465747',
            marginTop: '24px',
          }}>
            something special is waiting for you ♡
          </p>
        </motion.div>
      </section>

      {/* ── SCALLOP DIVIDER ── */}
      <ScallopDivider color="#fce4ec" />

      {/* ── FEATURES SECTION ── */}
      <section style={{
        background: '#fce4ec',
        padding: '60px 20px',
        textAlign: 'center',
      }}>
        <h2 style={{
          fontFamily: 'Caveat, cursive',
          fontSize: '40px',
          color: '#8D555B',
          marginBottom: '40px',
        }}>
          what's inside? ✨
        </h2>

        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: '20px',
          justifyContent: 'center', maxWidth: '900px', margin: '0 auto',
        }}>
          {[
            { emoji: '💌', title: 'Personal Letters', desc: 'A handwritten letter just for you, from Saniya\'s heart to yours', color: '#fff0f5', border: '#f4a0b0' },
            { emoji: '📸', title: 'Scrapbook Photos', desc: 'Memories attached as polaroid photographs in your letter', color: '#f0fff4', border: '#a0d4a0' },
            { emoji: '💬', title: 'Private Chats', desc: 'Your own little conversation corner with Saniya', color: '#f0f4ff', border: '#a0b4f4' },
            { emoji: '🕰️', title: 'Time Capsule', desc: 'Write a letter to your future self — sealed until 2028', color: '#fffde7', border: '#f4d03f' },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              style={{
                background: item.color,
                border: `2px dashed ${item.border}`,
                borderRadius: '20px',
                padding: '28px 24px',
                width: '200px',
                boxShadow: '4px 6px 20px rgba(0,0,0,0.07)',
                position: 'relative',
              }}
            >
              <div style={{ fontSize: '44px', marginBottom: '12px' }}>{item.emoji}</div>
              <h3 style={{
                fontFamily: 'Caveat, cursive',
                fontSize: '20px',
                color: '#583D3C',
                marginBottom: '8px',
              }}>{item.title}</h3>
              <p style={{ fontSize: '13px', color: '#888', lineHeight: 1.6, fontFamily: 'DM Sans, sans-serif' }}>
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── WAVY DIVIDER ── */}
      <WavyDivider flip color="#fce4ec" />

      {/* ── NOTE SECTION ── */}
      <section style={{
        background: 'linear-gradient(135deg, #e8f5e9 0%, #f3e9dd 100%)',
        padding: '70px 20px',
        textAlign: 'center',
        position: 'relative',
      }}>
        <Sticker style={{ top: '15%', left: '8%', transform: 'rotate(-10deg)' }}>🌿</Sticker>
        <Sticker style={{ bottom: '20%', right: '8%', transform: 'rotate(8deg)' }}>🍃</Sticker>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          style={{
            background: 'white',
            borderRadius: '24px',
            padding: '50px 40px',
            maxWidth: '550px',
            margin: '0 auto',
            boxShadow: '0 8px 40px rgba(70,87,71,0.12)',
            border: '2px dashed #a5d6a7',
            position: 'relative',
          }}
        >
          {/* Washi tape */}
          <div style={{
            position: 'absolute', top: '-12px', left: '50%',
            transform: 'translateX(-50%) rotate(-2deg)',
            background: 'rgba(165,214,167,0.7)', width: '100px', height: '22px',
            borderRadius: '3px',
          }}/>

          <p style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '28px',
            color: '#465747',
            lineHeight: 1.5,
            margin: '0 0 20px',
          }}>
            "Some people make an ordinary year extraordinary. This little corner of the internet is for them."
          </p>
          <p style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '22px',
            color: '#8D555B',
          }}>
            — Saniya ♡
          </p>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <section style={{
        background: '#8D555B',
        padding: '40px 20px',
        textAlign: 'center',
      }}>
        <p style={{
          fontFamily: 'Caveat, cursive',
          fontSize: '24px',
          color: 'white',
          marginBottom: '16px',
        }}>
          A Little Something ♡
        </p>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', marginBottom: '20px' }}>
          a private scrapbook — by invitation only
        </p>
        <Link to="/login" style={{
          background: 'white',
          color: '#8D555B',
          padding: '12px 32px',
          borderRadius: '50px',
          textDecoration: 'none',
          fontFamily: 'Caveat, cursive',
          fontSize: '20px',
          fontWeight: 700,
        }}>
          Log in ♡
        </Link>
      </section>
    </div>
  )
}
