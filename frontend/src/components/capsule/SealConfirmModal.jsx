import { useState } from 'react'
import CountdownTimer from '../CountdownTimer.jsx'

function printCredentialReceipt(username, password) {
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    throw new Error('Allow pop-ups to print or save your capsule password.')
  }

  const document = printWindow.document
  document.title = 'Time Capsule Password'
  const style = document.createElement('style')
  style.textContent = 'body{font:16px sans-serif;max-width:640px;margin:60px auto;padding:24px;color:#583D3C}h1{color:#8D555B}p{margin:18px 0}.warning{font-size:13px;color:#8D555B}'
  document.head.append(style)
  const title = document.createElement('h1')
  title.textContent = 'Your Time Capsule credentials'
  const usernameLine = document.createElement('p')
  usernameLine.textContent = `Username: ${username || 'Not available'}`
  const passwordLine = document.createElement('p')
  passwordLine.textContent = `Capsule password: ${password}`
  const warning = document.createElement('p')
  warning.className = 'warning'
  warning.textContent = 'Keep this document private. Anyone with this password can open your capsule once it unlocks.'
  document.body.replaceChildren(title, usernameLine, passwordLine, warning)
  printWindow.addEventListener('afterprint', () => printWindow.close(), { once: true })
  printWindow.focus()
  printWindow.print()
}

export default function SealConfirmModal({ onClose, onConfirm, email: initialEmail = '', username }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [email, setEmail] = useState(initialEmail)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sealed, setSealed] = useState(false)
  const [unlockAt, setUnlockAt] = useState(null)

  const handleConfirm = async () => {
    if (sealed) return
    if (password.length < 6) {
      setError('Your capsule password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    if (!initialEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address for your calendar reminder.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await onConfirm(password, email.trim())
      setUnlockAt(result?.unlock_at || null)
      setSealed(true)
    } catch (err) {
      setError(err?.message || 'Something went wrong.')
    } finally {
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
        <h3 className="font-serif text-xl text-rose">{sealed ? 'Your capsule is sealed ♡' : 'Set your Capsule Password ♡'}</h3>

        {sealed ? (
          <div className="text-sm text-brown/80 space-y-2">
            <p>Your capsule is sealed. Save this password somewhere private; it cannot be recovered if you lose it.</p>
            {unlockAt && <CountdownTimer targetIso={unlockAt} />}
            <p>Emailing passwords is unsafe, so this receipt is only opened locally for printing or saving as a PDF.</p>
            <button
              type="button"
              onClick={() => {
                try {
                  printCredentialReceipt(username, password)
                  setError('')
                } catch (err) {
                  setError(err.message)
                }
              }}
              className="w-full rounded-full border border-rose px-4 py-2 text-sm text-rose hover:bg-rose/5"
            >
              Print / save username and capsule password as PDF
            </button>
          </div>
        ) : (
          <>
            <div className="text-sm text-brown/80 space-y-2">
              <p>
                Choose a <strong>separate password just for this capsule</strong> — it has nothing to do
                with your login password. You can change your login password any time without
                affecting your capsule.
              </p>
              <p>Your capsule will unlock one year from the moment you seal it.</p>
              <p className="font-semibold text-rose">
                Write this password down somewhere safe — if you forget it, your capsule cannot be opened.
              </p>
            </div>
            {!initialEmail && (
              <label className="block">
                <span className="text-sm text-brown">Email for your calendar reminder</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2"
                />
              </label>
            )}

            <label className="block">
              <span className="text-sm text-brown">Create a capsule password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="something only you would know"
                autoComplete="new-password"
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
                autoComplete="new-password"
                className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2"
              />
            </label>
          </>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3 justify-end">
          <button
            onClick={() => onClose(sealed)}
            className="rounded-full px-4 py-2 text-sm border border-beige text-brown hover:bg-beige/40"
          >
            {sealed ? 'Done' : 'Let me read it once more'}
          </button>
          {!sealed && (
            <button
              onClick={handleConfirm}
              disabled={busy || !password || !confirm || (!initialEmail && !email.trim())}
              className="rounded-full px-4 py-2 text-sm bg-rose text-cream hover:bg-brown disabled:opacity-60"
            >
              {busy ? 'sealing…' : 'Seal my capsule ♡'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
