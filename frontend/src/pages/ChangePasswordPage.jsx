import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import authService from '../services/authService.js'
import { errorMessage } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function ChangePasswordPage() {
  const { refreshUser } = useAuth()
  const navigate = useNavigate()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (newPassword !== confirm) {
      setError('The two new passwords do not match.')
      return
    }
    setBusy(true)
    try {
      await authService.changePassword(currentPassword, newPassword)
      await refreshUser()
      navigate('/', { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen paper-texture flex items-center justify-center px-6">
      <form onSubmit={submit} className="bg-papercard shadow-soft rounded-xl p-6 w-full max-w-sm space-y-4">
        <h1 className="font-serif text-2xl text-brown">Choose a new password</h1>
        <p className="text-xs text-brown/70">
          Please set your own password before continuing. Keep it somewhere safe — if you
          seal a Time Capsule, it can only ever be opened with the password you choose.
        </p>
        {error && <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2">{error}</p>}
        <label className="block">
          <span className="text-sm text-brown">Temporary password</span>
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
            required className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2" />
        </label>
        <label className="block">
          <span className="text-sm text-brown">New password</span>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
            minLength={8} required className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2" />
        </label>
        <label className="block">
          <span className="text-sm text-brown">Confirm new password</span>
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
            minLength={8} required className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2" />
        </label>
        <button type="submit" disabled={busy}
          className="w-full bg-rose text-cream rounded-full py-2.5 hover:bg-brown transition-colors disabled:opacity-60">
          {busy ? 'saving…' : 'Save password'}
        </button>
      </form>
    </div>
  )
}
