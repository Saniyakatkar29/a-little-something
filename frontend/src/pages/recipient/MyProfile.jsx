import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import authService from '../../services/authService.js'
import api, { errorMessage } from '../../services/api.js'

export default function MyProfile() {
  const { user, refreshUser } = useAuth()
  const [username, setUsername] = useState(user?.username || '')
  const [email, setEmail] = useState(user?.email || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [profileMsg, setProfileMsg] = useState('')
  const [pwdMsg, setPwdMsg] = useState('')
  const [profileError, setProfileError] = useState('')
  const [pwdError, setPwdError] = useState('')
  const [busy, setBusy] = useState(false)

  const saveProfile = async (e) => {
    e.preventDefault()
    setBusy(true)
    setProfileMsg(''); setProfileError('')
    try {
      await api.patch('/api/admin/users/me/profile', { username, email })
      await refreshUser()
      setProfileMsg('Profile updated ♡')
    } catch (err) {
      setProfileError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const changePassword = async (e) => {
    e.preventDefault()
    if (newPassword !== confirm) { setPwdError('Passwords do not match'); return }
    setBusy(true)
    setPwdMsg(''); setPwdError('')
    try {
      await authService.changePassword(currentPassword, newPassword)
      setPwdMsg('Password changed successfully ♡')
      setCurrentPassword(''); setNewPassword(''); setConfirm('')
    } catch (err) {
      setPwdError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const cardStyle = {
    background: 'white',
    borderRadius: '20px',
    padding: '28px',
    boxShadow: '0 4px 20px rgba(141,85,91,0.1)',
    border: '2px dashed #f4a0b0',
    marginBottom: '24px',
  }

  const inputStyle = {
    width: '100%', borderRadius: '12px',
    border: '2px solid #D9BFAE', background: '#fff9f5',
    padding: '10px 14px', fontFamily: 'DM Sans, sans-serif',
    fontSize: '14px', color: '#583D3C', boxSizing: 'border-box',
    marginTop: '6px',
  }

  const btnStyle = {
    background: '#8D555B', color: 'white',
    border: 'none', borderRadius: '50px',
    padding: '12px 28px', fontFamily: 'Caveat, cursive',
    fontSize: '20px', cursor: 'pointer', marginTop: '8px',
  }

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', padding: '20px' }}>
      <h1 style={{ fontFamily: 'Caveat, cursive', fontSize: '36px', color: '#8D555B', marginBottom: '24px', textAlign: 'center' }}>
        My Profile ♡
      </h1>

      {/* Profile info */}
      <div style={cardStyle}>
        <h2 style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#465747', marginBottom: '16px' }}>
          Update your info
        </h2>
        {profileMsg && <p style={{ color: '#465747', fontFamily: 'Caveat, cursive', fontSize: '18px', marginBottom: '12px' }}>{profileMsg}</p>}
        {profileError && <p style={{ color: 'red', fontSize: '14px', marginBottom: '12px' }}>{profileError}</p>}
        <form onSubmit={saveProfile}>
          <label style={{ display: 'block', marginBottom: '14px' }}>
            <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Username</span>
            <input style={inputStyle} value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" />
          </label>
          <label style={{ display: 'block', marginBottom: '14px' }}>
            <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Email (optional)</span>
            <input style={inputStyle} type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <button type="submit" disabled={busy} style={btnStyle}>Save changes ♡</button>
        </form>
      </div>

      {/* Password change */}
      <div style={cardStyle}>
        <h2 style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#465747', marginBottom: '8px' }}>
          Change your password
        </h2>
        <p style={{ fontSize: '12px', color: '#888', marginBottom: '16px' }}>
          If you have sealed a Time Capsule (letter to your future self), changing your password will make it
          <strong style={{ color: '#8D555B' }}> permanently unreadable</strong> — because your password
          is the only key to unlock it. If you want to keep your capsule, do not change your password.
        </p>
        {pwdMsg && <p style={{ color: '#465747', fontFamily: 'Caveat, cursive', fontSize: '18px', marginBottom: '12px' }}>{pwdMsg}</p>}
        {pwdError && <p style={{ color: 'red', fontSize: '14px', marginBottom: '12px' }}>{pwdError}</p>}
        <form onSubmit={changePassword}>
          <label style={{ display: 'block', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Current password</span>
            <input style={inputStyle} type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required />
          </label>
          <label style={{ display: 'block', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>New password</span>
            <input style={inputStyle} type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={8} required />
          </label>
          <label style={{ display: 'block', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Confirm new password</span>
            <input style={inputStyle} type="password" value={confirm} onChange={e => setConfirm(e.target.value)} minLength={8} required />
          </label>
          <button type="submit" disabled={busy} style={btnStyle}>Update password ♡</button>
        </form>
      </div>
    </div>
  )
}
