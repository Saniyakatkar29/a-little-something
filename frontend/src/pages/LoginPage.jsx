import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { errorMessage } from '../services/api.js'

export default function LoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user && !user.must_change_password) {
    navigate(user.role === 'admin' ? '/admin/dashboard' : '/dashboard/letter', { replace: true })
    return null
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const u = await login(username, password)
      navigate(u.must_change_password ? '/change-password' : u.role === 'admin' ? '/admin/dashboard' : '/dashboard/letter')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-end',
      position: 'relative',
      overflow: 'hidden',
      background: '#2a1f1a',
    }}>

      {/* ── BACKGROUND SCENE ── */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, #1a0f0a 0%, #3d2518 35%, #5c3520 60%, #7a4a2a 100%)',
      }}/>

      {/* Cave ceiling texture */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '45%',
        background: 'radial-gradient(ellipse at 50% -10%, #2d1a0e 0%, #1a0f0a 70%)',
        borderRadius: '0 0 60% 60%',
      }}/>

      {/* Window (top left) */}
      <div style={{
        position: 'absolute', top: '8%', left: '6%',
        width: '90px', height: '110px',
        background: 'linear-gradient(135deg, #87ceeb, #b0e0ff)',
        borderRadius: '50% 50% 10px 10px',
        border: '8px solid #5c3520',
        boxShadow: 'inset 0 0 20px rgba(135,206,235,0.3), 0 0 30px rgba(135,206,235,0.2)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        paddingBottom: '8px',
        zIndex: 1,
      }}>
        {/* Plant */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '28px' }}>🌱</div>
        </div>
      </div>

      {/* Poster on wall */}
      <div style={{
        position: 'absolute', top: '6%', left: '50%', transform: 'translateX(-50%)',
        background: '#d4a96a',
        border: '4px solid #8b6540',
        borderRadius: '4px',
        padding: '4px 12px',
        fontFamily: 'Caveat, cursive',
        fontSize: '14px',
        color: '#3d2518',
        fontWeight: 'bold',
        zIndex: 1,
        letterSpacing: '2px',
      }}>
        A LITTLE SOMETHING
      </div>

      {/* Table scene with bears SVG */}
      <div style={{
        position: 'absolute', top: '12%', left: '50%',
        transform: 'translateX(-50%)',
        width: '100%', maxWidth: '500px',
        zIndex: 2,
      }}>
        <BearScene />
      </div>

      {/* ── LOGIN CARD ── */}
      <div style={{
        position: 'relative', zIndex: 10,
        width: '100%', maxWidth: '420px',
        margin: '0 16px',
        marginBottom: '0',
      }}>
        {/* Torn paper top edge */}
        <svg viewBox="0 0 420 30" style={{ display: 'block', width: '100%' }}>
          <path
            d="M0,30 Q20,5 40,20 Q60,35 80,15 Q100,0 120,18 Q140,35 160,12 Q180,0 200,20 Q220,38 240,15 Q260,2 280,22 Q300,38 320,14 Q340,0 360,20 Q380,38 400,16 L420,16 L420,30 L0,30 Z"
            fill="#e8d5b0"
          />
        </svg>

        <div style={{
          background: '#e8d5b0',
          padding: '8px 32px 36px',
          position: 'relative',
        }}>
          {/* Title */}
          <h1 style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '38px',
            fontWeight: '700',
            color: '#3d2518',
            textAlign: 'center',
            margin: '0 0 4px',
            letterSpacing: '1px',
          }}>
            ➳ Log In ➳
          </h1>
          <p style={{
            textAlign: 'center',
            fontSize: '14px',
            color: '#7a5535',
            marginBottom: '24px',
            fontFamily: 'DM Sans, sans-serif',
          }}>
            welcome back! this little corner missed you ♡
          </p>

          {error && (
            <p role="alert" style={{
              background: '#f5e0d8', border: '1px solid #c47878',
              borderRadius: '12px', padding: '10px 14px',
              fontSize: '13px', color: '#8b3030',
              marginBottom: '16px', textAlign: 'center',
              fontFamily: 'DM Sans, sans-serif',
            }}>
              {error}
            </p>
          )}

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Username field */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              background: '#f5edd8', borderRadius: '50px',
              border: '2px solid #c4a06a', padding: '12px 18px',
            }}>
              <span style={{ fontSize: '22px' }}>🐻</span>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Username"
                autoComplete="username"
                required
                style={{
                  flex: 1, background: 'none', border: 'none', outline: 'none',
                  fontFamily: 'DM Sans, sans-serif', fontSize: '15px',
                  color: '#3d2518',
                }}
              />
            </div>

            {/* Password field */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              background: '#f5edd8', borderRadius: '50px',
              border: '2px solid #c4a06a', padding: '12px 18px',
            }}>
              <span style={{ fontSize: '22px' }}>🐼</span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete="current-password"
                required
                style={{
                  flex: 1, background: 'none', border: 'none', outline: 'none',
                  fontFamily: 'DM Sans, sans-serif', fontSize: '15px',
                  color: '#3d2518',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(p => !p)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', padding: 0 }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            {/* Login button */}
            <button
              type="submit"
              disabled={busy}
              style={{
                background: busy ? '#8a9a5a' : 'linear-gradient(135deg, #6b8a3a, #4a6a2a)',
                color: 'white',
                border: '3px solid #3a5a1a',
                borderRadius: '50px',
                padding: '14px 24px',
                fontSize: '20px',
                fontFamily: 'Caveat, cursive',
                fontWeight: '700',
                cursor: busy ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                letterSpacing: '1px',
                boxShadow: '0 4px 0 #2a4a0a',
                transform: busy ? 'translateY(2px)' : 'translateY(0)',
                transition: 'all 0.15s',
                marginTop: '4px',
              }}
            >
              {busy ? 'opening the door…' : 'Log In'}
              <span style={{ fontSize: '22px' }}>🐾</span>
            </button>
          </form>

          {/* Back link */}
          <p style={{
            textAlign: 'center', marginTop: '16px',
            fontFamily: 'DM Sans, sans-serif', fontSize: '13px', color: '#7a5535',
          }}>
            <Link to="/" style={{ color: '#5a7a2a', textDecoration: 'underline' }}>
              ← back to the front page
            </Link>
          </p>
        </div>

        {/* Bottom card edge */}
        <svg viewBox="0 0 420 20" style={{ display: 'block', width: '100%' }}>
          <rect width="420" height="20" fill="#d4c090"/>
        </svg>
      </div>
    </div>
  )
}

// ── Bears at the table scene ──────────────────────────────────────────────────
function BearScene() {
  return (
    <svg viewBox="0 0 500 320" style={{ width: '100%' }} aria-label="Three bears sitting at a wooden table with donuts">

      {/* Floor */}
      <ellipse cx="250" cy="300" rx="220" ry="30" fill="#4a2a15" opacity="0.5"/>

      {/* Wooden round table */}
      <ellipse cx="250" cy="230" rx="150" ry="40" fill="#8b5a2a"/>
      <ellipse cx="250" cy="225" rx="150" ry="38" fill="#a0692f"/>
      {/* Table rings */}
      <ellipse cx="250" cy="225" rx="120" ry="30" fill="none" stroke="#8b5a2a" strokeWidth="2" opacity="0.4"/>
      <ellipse cx="250" cy="225" rx="90" ry="22" fill="none" stroke="#8b5a2a" strokeWidth="1.5" opacity="0.3"/>
      {/* Table leg */}
      <rect x="235" y="260" width="30" height="50" rx="8" fill="#7a4a1a"/>

      {/* Donuts on table */}
      {[
        { cx: 230, cy: 218 }, { cx: 258, cy: 212 }, { cx: 245, cy: 205 },
        { cx: 272, cy: 220 }, { cx: 218, cy: 208 },
      ].map((d, i) => (
        <g key={i}>
          <ellipse cx={d.cx} cy={d.cy} rx="14" ry="9" fill="#d4854a"/>
          <ellipse cx={d.cx} cy={d.cy} rx="6" ry="4" fill="#8b5a2a"/>
          <ellipse cx={d.cx} cy={d.cy - 1} rx="11" ry="6" fill="none" stroke="#e8a060" strokeWidth="2" opacity="0.5"/>
        </g>
      ))}

      {/* Juice glasses */}
      <g>
        <rect x="195" y="208" width="14" height="20" rx="3" fill="#f4c842" opacity="0.8"/>
        <rect x="196" y="206" width="12" height="4" rx="2" fill="#f4d862"/>
        <line x1="202" y1="204" x2="202" y2="195" stroke="#888" strokeWidth="1.5"/>
      </g>
      <g>
        <rect x="290" y="205" width="14" height="20" rx="3" fill="#f4c842" opacity="0.8"/>
        <rect x="291" y="203" width="12" height="4" rx="2" fill="#f4d862"/>
        <line x1="297" y1="201" x2="299" y2="192" stroke="#888" strokeWidth="1.5"/>
      </g>

      {/* Paper/napkin on table */}
      <rect x="225" y="210" width="50" height="30" rx="3" fill="#f5f0e8" transform="rotate(-5 250 225)"/>

      {/* ── GRIZZLY BEAR (center, arms up) ── */}
      <g transform="translate(250, 80)">
        {/* Body */}
        <ellipse cx="0" cy="80" rx="38" ry="50" fill="#c4833a"/>
        {/* Belly */}
        <ellipse cx="0" cy="90" rx="22" ry="30" fill="#d4a060"/>
        {/* Left arm raised */}
        <path d="M-38 60 Q-65 20 -55 -5 Q-50 -15 -42 -8 Q-38 5 -32 50" fill="#c4833a"/>
        {/* Right arm raised */}
        <path d="M38 60 Q65 20 55 -5 Q50 -15 42 -8 Q38 5 32 50" fill="#c4833a"/>
        {/* Hands holding donuts */}
        <circle cx="-52" cy="-10" r="12" fill="#c4833a"/>
        <ellipse cx="-52" cy="-10" rx="10" ry="6" fill="#d4854a"/>
        <ellipse cx="-52" cy="-10" rx="4" ry="3" fill="#8b5a2a"/>
        <circle cx="52" cy="-10" r="12" fill="#c4833a"/>
        <ellipse cx="52" cy="-10" rx="10" ry="6" fill="#d4854a"/>
        <ellipse cx="52" cy="-10" rx="4" ry="3" fill="#8b5a2a"/>
        {/* Head */}
        <circle cx="0" cy="20" r="38" fill="#c4833a"/>
        {/* Ears */}
        <circle cx="-28" cy="-12" r="14" fill="#c4833a"/>
        <circle cx="-28" cy="-12" r="8" fill="#b07030"/>
        <circle cx="28" cy="-12" r="14" fill="#c4833a"/>
        <circle cx="28" cy="-12" r="8" fill="#b07030"/>
        {/* Snout */}
        <ellipse cx="0" cy="30" rx="20" ry="14" fill="#d4a060"/>
        {/* Open mouth / happy */}
        <path d="M-14 32 Q0 46 14 32" fill="#8b3030"/>
        <path d="M-10 32 Q0 40 10 32" fill="white"/>
        {/* Eyes (happy closed) */}
        <path d="M-16 14 Q-10 8 -4 14" stroke="#2d1a0a" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <path d="M4 14 Q10 8 16 14" stroke="#2d1a0a" strokeWidth="3" fill="none" strokeLinecap="round"/>
        {/* Nose */}
        <ellipse cx="0" cy="24" rx="7" ry="5" fill="#2d1a0a"/>
      </g>

      {/* ── POLAR BEAR (left) ── */}
      <g transform="translate(90, 130)">
        {/* Body */}
        <ellipse cx="0" cy="80" rx="35" ry="45" fill="#f0ede8"/>
        {/* Belly */}
        <ellipse cx="0" cy="88" rx="20" ry="28" fill="#e8e4df"/>
        {/* Arm reaching for donut */}
        <path d="M35 65 Q70 70 80 85 Q82 95 72 92 Q60 88 40 75" fill="#f0ede8"/>
        {/* Head */}
        <circle cx="0" cy="22" r="34" fill="#f0ede8"/>
        {/* Ears */}
        <circle cx="-24" cy="-8" r="12" fill="#f0ede8"/>
        <circle cx="-24" cy="-8" r="7" fill="#e8e4df"/>
        <circle cx="24" cy="-8" r="12" fill="#f0ede8"/>
        <circle cx="24" cy="-8" r="7" fill="#e8e4df"/>
        {/* Snout */}
        <ellipse cx="0" cy="30" rx="18" ry="12" fill="#e8e4df"/>
        {/* Smile */}
        <path d="M-10 32 Q0 40 10 32" stroke="#2d1a0a" strokeWidth="2" fill="none"/>
        {/* Eyes */}
        <circle cx="-12" cy="16" r="5" fill="#2d1a0a"/>
        <circle cx="12" cy="16" r="5" fill="#2d1a0a"/>
        <circle cx="-10" cy="14" r="2" fill="white"/>
        <circle cx="14" cy="14" r="2" fill="white"/>
        {/* Nose */}
        <ellipse cx="0" cy="24" rx="6" ry="4" fill="#2d1a0a"/>
        {/* Blush */}
        <ellipse cx="-18" cy="28" rx="8" ry="5" fill="#f4a0a0" opacity="0.5"/>
        <ellipse cx="18" cy="28" rx="8" ry="5" fill="#f4a0a0" opacity="0.5"/>
      </g>

      {/* ── PANDA (right) ── */}
      <g transform="translate(390, 120)">
        {/* Body */}
        <ellipse cx="0" cy="80" rx="35" ry="48" fill="white"/>
        {/* Panda black patches on body */}
        <ellipse cx="-20" cy="65" rx="18" ry="22" fill="#2d2d2d"/>
        <ellipse cx="20" cy="65" rx="18" ry="22" fill="#2d2d2d"/>
        {/* Head */}
        <circle cx="0" cy="22" r="34" fill="white"/>
        {/* Panda ears */}
        <circle cx="-24" cy="-8" r="13" fill="#2d2d2d"/>
        <circle cx="24" cy="-8" r="13" fill="#2d2d2d"/>
        {/* Eye patches */}
        <ellipse cx="-12" cy="14" r="12" fill="#2d2d2d"/>
        <ellipse cx="12" cy="14" r="12" fill="#2d2d2d"/>
        {/* Eyes */}
        <circle cx="-12" cy="14" r="6" fill="white"/>
        <circle cx="12" cy="14" r="6" fill="white"/>
        <circle cx="-12" cy="14" r="4" fill="#2d2d2d"/>
        <circle cx="12" cy="14" r="4" fill="#2d2d2d"/>
        <circle cx="-10" cy="12" r="1.5" fill="white"/>
        <circle cx="14" cy="12" r="1.5" fill="white"/>
        {/* Snout */}
        <ellipse cx="0" cy="30" rx="16" ry="11" fill="#f0ede8"/>
        {/* Happy mouth */}
        <path d="M-10 33 Q0 42 10 33" stroke="#2d1a0a" strokeWidth="2" fill="none"/>
        {/* Nose */}
        <ellipse cx="0" cy="25" rx="5" ry="4" fill="#2d2d2d"/>
        {/* Panda arm reaching */}
        <path d="M-35 70 Q-70 75 -78 88 Q-80 98 -68 94 Q-55 88 -38 80" fill="#2d2d2d"/>
      </g>

      {/* Chairs */}
      <rect x="60" y="230" width="70" height="8" rx="4" fill="#8b5a2a"/>
      <rect x="370" y="230" width="70" height="8" rx="4" fill="#8b5a2a"/>
      <rect x="72" y="237" width="10" height="50" rx="4" fill="#7a4a1a"/>
      <rect x="118" y="237" width="10" height="50" rx="4" fill="#7a4a1a"/>
      <rect x="382" y="237" width="10" height="50" rx="4" fill="#7a4a1a"/>
      <rect x="428" y="237" width="10" height="50" rx="4" fill="#7a4a1a"/>
    </svg>
  )
}
