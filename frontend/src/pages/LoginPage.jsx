import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { errorMessage } from '../services/api.js'

const BEARS_PORTRAIT = 'https://res.cloudinary.com/iapvifxk/image/upload/v1798136446/backgrounds/bears_login.jpg'
const BEARS_LANDSCAPE = 'https://res.cloudinary.com/iapvifxk/image/upload/v1798137146/backgrounds/bears_login_landscape.jpg'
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
        backgroundImage: 'url(https://res.cloudinary.com/iapvifxk/image/upload/v1798136446/backgrounds/bears_login.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
      }}/>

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
                placeholder="Username or email"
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

          {/* Forgot password link */}
          <p style={{
            textAlign: 'center', marginTop: '12px',
            fontFamily: 'DM Sans, sans-serif', fontSize: '13px', color: '#7a5535',
          }}>
            <Link to="/forgot-password" style={{ color: '#5a7a2a', textDecoration: 'underline' }}>
              Forgot your password?
            </Link>
          </p>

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

