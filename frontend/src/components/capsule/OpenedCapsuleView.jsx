import { useState } from 'react'
import { Lock } from 'lucide-react'

export default function OpenedCapsuleView({ onOpen }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onOpen(password)
    } catch (err) {
      setError(
        err?.response?.status === 401
          ? 'That capsule password is incorrect. Try the password you set when you sealed it.'
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="text-center py-8">
      <h2 className="font-serif text-2xl text-brown">Your Time Capsule is ready ✨</h2>
      <p className="font-hand text-xl text-rose mt-2 mb-8">it is time to meet your past self ♡</p>
      <form onSubmit={submit} className="max-w-sm mx-auto space-y-4">
        <p className="text-sm text-brown/80 flex items-center justify-center gap-2">
          <Lock size={16} className="text-sage" />
          enter the <strong>capsule password</strong> you chose when you sealed it
        </p>
        {error && (
          <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2">
            {error}
          </p>
        )}
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="your capsule password"
          className="w-full rounded-lg border border-beige bg-cream/60 px-3 py-2"
        />
        <button
          type="submit"
          disabled={busy || !password}
          className="w-full bg-rose text-cream rounded-full py-2.5 hover:bg-brown transition-colors disabled:opacity-60"
        >
          {busy ? 'unlocking…' : 'Open my capsule ♡'}
        </button>
      </form>
    </div>
  )
}
