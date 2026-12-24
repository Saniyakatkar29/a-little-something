import { useState } from 'react'
import authService from '../../services/authService.js'
import { errorMessage } from '../../services/api.js'

export default function AdminSettings() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    if (newPassword !== confirm) {
      setError('The two new passwords do not match.')
      return
    }
    setBusy(true)
    try {
      await authService.changePassword(currentPassword, newPassword)
      setMessage('Password updated.')
      setCurrentPassword(''); setNewPassword(''); setConfirm('')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-md">
      <h1 className="font-serif text-2xl text-brown mb-6">Settings</h1>
      <form onSubmit={submit} className="bg-papercard rounded-xl shadow-soft p-6 space-y-4">
        <h2 className="font-serif text-lg text-rose">Change your password</h2>
        {message && <p className="text-sm text-sage">{message}</p>}
        {error && <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2">{error}</p>}
        <label className="block">
          <span className="text-sm text-brown">Current password</span>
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
          className="w-full bg-rose text-cream rounded-full py-2.5 hover:bg-brown disabled:opacity-60">
          {busy ? 'saving…' : 'Update password'}
        </button>
      </form>
    </div>
  )
}
