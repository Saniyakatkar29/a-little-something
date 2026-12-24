import { useState } from 'react'

export default function SealConfirmModal({ onClose, onConfirm }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  const confirm = async () => {
    setBusy(true)
    try {
      await onConfirm(password)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-brown/50 flex items-center justify-center px-4 z-50" role="dialog" aria-modal="true" aria-label="Confirm sealing your Time Capsule">
      <div className="bg-papercard rounded-xl shadow-deeper p-6 max-w-md w-full space-y-4">
        <h3 className="font-serif text-xl text-rose">Seal your Time Capsule?</h3>
        <div className="text-sm text-brown/80 space-y-2">
          <p>Once sealed, your letter becomes permanently locked. You will not be able to edit or delete it.</p>
          <p>It will open on 1 January 2028 at 12:00 AM IST — and only with the password you use below.</p>
          <p className="font-semibold text-brown">Please remember this password. If it is ever reset, your capsule can never be opened.</p>
        </div>
        <label className="block">
          <span className="text-sm text-brown">Confirm your password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2"
          />
        </label>
        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="rounded-full px-4 py-2 text-sm border border-beige text-brown hover:bg-beige/40">
            Let me read it once more
          </button>
          <button
            onClick={confirm}
            disabled={busy || !password}
            className="rounded-full px-4 py-2 text-sm bg-rose text-cream hover:bg-brown disabled:opacity-60"
          >
            {busy ? 'sealing…' : 'Yes, seal it forever'}
          </button>
        </div>
      </div>
    </div>
  )
}
