import { useState } from 'react'
import { Link } from 'react-router-dom'
import authService from '../services/authService.js'
import { errorMessage } from '../services/api.js'

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const data = await authService.forgotPassword(identifier)
      setResult(data)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fce4ec, #e8f5e9)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
    }}>
      <div style={{
        background: 'white', borderRadius: '24px',
        padding: '36px', maxWidth: '420px', width: '100%',
        boxShadow: '0 8px 40px rgba(141,85,91,0.15)',
        border: '2px dashed #f4a0b0',
      }}>
        {!result ? (
          <>
            <h1 style={{ fontFamily: 'Caveat, cursive', fontSize: '32px', color: '#8D555B', marginBottom: '8px' }}>
              Forgot your password? ♡
            </h1>
            <p style={{ fontSize: '14px', color: '#888', marginBottom: '24px', lineHeight: 1.6 }}>
              Enter your username or email address. We'll generate a temporary password for you to use right away.
            </p>

            {error && (
              <p role="alert" style={{ background: '#fee', border: '1px solid #c47878', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', color: '#8b3030', marginBottom: '16px' }}>
                {error}
              </p>
            )}

            <form onSubmit={submit}>
              <label style={{ display: 'block', marginBottom: '16px' }}>
                <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Username or email address</span>
                <input
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="saniya or saniya@email.com"
                  required
                  style={{
                    marginTop: '6px', width: '100%', borderRadius: '12px',
                    border: '2px solid #D9BFAE', padding: '10px 14px',
                    fontFamily: 'DM Sans, sans-serif', fontSize: '15px',
                    color: '#583D3C', boxSizing: 'border-box',
                  }}
                />
              </label>
              <button type="submit" disabled={busy} style={{
                width: '100%', background: '#8D555B', color: 'white',
                border: 'none', borderRadius: '50px', padding: '14px',
                fontFamily: 'Caveat, cursive', fontSize: '20px',
                cursor: busy ? 'not-allowed' : 'pointer', opacity: busy ? 0.6 : 1,
              }}>
                {busy ? 'finding your account…' : 'Get a temporary password'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#888' }}>
              <Link to="/login" style={{ color: '#8D555B' }}>← back to login</Link>
            </p>
          </>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: '20px', fontSize: '48px' }}>🔐</div>
            <h2 style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#8D555B', marginBottom: '8px', textAlign: 'center' }}>
              Found your account, {result.display_name} ♡
            </h2>
            <p style={{ fontSize: '14px', color: '#888', marginBottom: '20px', lineHeight: 1.6, textAlign: 'center' }}>
              Here is your temporary password. Use it to log in, then change it immediately from your profile.
            </p>
            <div style={{
              background: '#fff9f5', border: '2px dashed #D9BFAE',
              borderRadius: '14px', padding: '16px 20px',
              textAlign: 'center', marginBottom: '20px',
            }}>
              <p style={{ fontSize: '12px', color: '#888', marginBottom: '6px' }}>Temporary password (shown once only)</p>
              <p style={{ fontFamily: 'monospace', fontSize: '20px', fontWeight: 'bold', color: '#583D3C', letterSpacing: '2px' }}>
                {result.temp_password}
              </p>
            </div>
            <p style={{ fontSize: '12px', color: '#c47878', textAlign: 'center', marginBottom: '20px' }}>
              ⚠️ Copy this now — it will not be shown again after you leave this page.
            </p>
            <Link to="/login" style={{
              display: 'block', background: '#8D555B', color: 'white',
              border: 'none', borderRadius: '50px', padding: '14px',
              fontFamily: 'Caveat, cursive', fontSize: '20px',
              textAlign: 'center', textDecoration: 'none',
            }}>
              Go to login ♡
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
