import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { errorMessage } from '../services/api.js'
import EnvelopeIllustration from '../components/ui/EnvelopeIllustration.jsx'

export default function LoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Already authenticated users skip the form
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
    <div className="min-h-screen paper-texture flex flex-col items-center justify-center px-6">
      <EnvelopeIllustration size={160} />
      <h1 className="font-serif text-3xl text-brown mt-4">Welcome back</h1>
      <p className="font-hand text-xl text-rose mb-8">this corner missed you ♡</p>

      <form onSubmit={submit} className="bg-papercard shadow-soft rounded-xl p-6 w-full max-w-sm space-y-4">
        {error && (
          <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2">
            {error}
          </p>
        )}
        <label className="block">
          <span className="text-sm text-brown">Username</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
            className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2 text-brown"
          />
        </label>
        <label className="block">
          <span className="text-sm text-brown">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2 text-brown"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="w-full bg-rose text-cream rounded-full py-2.5 hover:bg-brown transition-colors disabled:opacity-60"
        >
          {busy ? 'opening…' : 'Log in'}
        </button>
        <Link to="/" className="block text-center text-xs text-brown/60 hover:text-rose">
          back to the front page
        </Link>
      </form>
    </div>
  )
}
