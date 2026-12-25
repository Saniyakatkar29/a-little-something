import { useState } from 'react'

export default function SealConfirmModal({ onClose, onConfirm }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleConfirm = async () => {
    if (password.length < 6) {
      setError('Your capsule password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onConfirm(password)
    } catch (err) {
      setError(err?.message || 'Something went wrong.')
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-brown/50 flex items-center justify-center px-4 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Set your Time Capsule password"
    >
      <div className="bg-papercard rounded-xl shadow-deeper p-6 max-w-md w-full space-y-4">
        <h3 className="font-serif text-xl text-rose">Set your Capsule Password ♡</h3>

        <div className="text-sm text-brown/80 space-y-2">
          <p>
            Choose a <strong>separate password just for this capsule</strong> — it has nothing to do
            with your login password. You can change your login password any time without
            affecting your capsule.
          </p>
          <p>
            Your capsule will unlock on <strong>1 January 2028 at 12:00 AM IST</strong>.
            You will need this password to open it then.
          </p>
          <p className="font-semibold text-rose">
            Write this password down somewhere safe — if you forget it, your capsule cannot be opened.
          </p>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        <label className="block">
          <span className="text-sm text-brown">Create a capsule password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="something only you would know"
            className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2"
          />
        </label>

        <label className="block">
          <span className="text-sm text-brown">Confirm capsule password</span>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="type it again"
            className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2"
          />
        </label>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="rounded-full px-4 py-2 text-sm border border-beige text-brown hover:bg-beige/40"
          >
            Let me read it once more
          </button>
          <button
            onClick={handleConfirm}
            disabled={busy || !password || !confirm}
            className="rounded-full px-4 py-2 text-sm bg-rose text-cream hover:bg-brown disabled:opacity-60"
          >
            {busy ? 'sealing…' : 'Seal my capsule ♡'}
          </button>
        </div>
      </div>
    </div>
  )
}
