import { useEffect, useState } from 'react'
import { UserPlus, Users, Download, KeyRound, Power, PenLine, RefreshCw, Trash2 } from 'lucide-react'
import adminService from '../../services/adminService.js'
import { errorMessage } from '../../services/api.js'
import ScrapbookCard from '../../components/ui/ScrapbookCard.jsx'

function BulkImportModal({ onClose, onCreated }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState(null)
  const [error, setError] = useState('')

  const submit = async () => {
    const names = text.split('\n').map((n) => n.trim()).filter(Boolean)
    if (!names.length) {
      setError('Add at least one name — one per line.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const rows = await adminService.bulkImport(names)
      setCreated(rows)
      onCreated()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const downloadCsv = () => {
    const header = 'display_name,username,temp_password\n'
    const rows = (created || [])
      .map((c) => `${JSON.stringify(c.display_name)},${c.username},${c.temp_password}`)
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'new_friends_credentials.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 bg-brown/50 flex items-center justify-center px-4 z-50" role="dialog" aria-modal="true">
      <div className="bg-papercard rounded-xl shadow-deeper p-6 max-w-lg w-full space-y-4 max-h-[85vh] overflow-y-auto">
        {!created ? (
          <>
            <h3 className="font-serif text-xl text-rose">Add many friends at once</h3>
            <p className="text-xs text-brown/70">One display name per line. Duplicates and blank lines are skipped.</p>
            {error && <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2">{error}</p>}
            <textarea
              rows={8}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={'Meera\nAarav\nZoya'}
              className="w-full rounded-lg border border-beige bg-cream/60 px-3 py-2 text-sm text-brown"
            />
            <div className="flex gap-3 justify-end">
              <button onClick={onClose} className="rounded-full px-4 py-2 text-sm border border-beige text-brown hover:bg-beige/40">Cancel</button>
              <button onClick={submit} disabled={busy}
                className="rounded-full px-4 py-2 text-sm bg-rose text-cream hover:bg-brown disabled:opacity-60">
                {busy ? 'creating…' : 'Create accounts'}
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="font-serif text-xl text-rose">{created.length} new corners of the scrapbook ♡</h3>
            <p className="text-sm text-brown/70">Share each password once — after you close this, download is the only record.</p>
            <div className="bg-cream rounded-lg p-4 font-mono text-xs text-brown space-y-1 max-h-56 overflow-y-auto">
              {created.map((c) => (
                <p key={c.user_id}>{c.display_name} — {c.username} / {c.temp_password}</p>
              ))}
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={downloadCsv} className="rounded-full px-4 py-2 text-sm border border-beige text-brown hover:bg-beige/40">Download CSV</button>
              <button onClick={onClose} className="rounded-full px-4 py-2 text-sm bg-rose text-cream hover:bg-brown">Done</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function EditFriendModal({ user, onClose, onSaved }) {
  const [displayName, setDisplayName] = useState(user.display_name)
  const [username, setUsername] = useState(user.username)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async () => {
    setBusy(true)
    setError('')
    try {
      await adminService.updateUser(user.user_id, { display_name: displayName, username })
      onSaved()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-brown/50 flex items-center justify-center px-4 z-50" role="dialog" aria-modal="true">
      <div className="bg-papercard rounded-xl shadow-deeper p-6 max-w-md w-full space-y-4">
        <h3 className="font-serif text-xl text-rose">Edit {user.display_name}</h3>
        {error && <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2">{error}</p>}
        <label className="block">
          <span className="text-sm text-brown">Display name</span>
          <input value={displayName} onChange={e => setDisplayName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2" />
        </label>
        <label className="block">
          <span className="text-sm text-brown">Username</span>
          <input value={username} onChange={e => setUsername(e.target.value)}
            className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2 font-mono" />
          <p className="text-xs text-brown/50 mt-1">
            Letters and history stay linked. The password stays the same; they should sign in with this username.
          </p>
        </label>
        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="rounded-full px-4 py-2 text-sm border border-beige text-brown hover:bg-beige/40">Cancel</button>
          <button onClick={save} disabled={busy}
            className="rounded-full px-4 py-2 text-sm bg-rose text-cream hover:bg-brown disabled:opacity-60">
            {busy ? 'saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  )
}

function CreateFriendModal({ onClose, onCreated }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(null)

  const create = async () => {
    setBusy(true)
    setError('')
    try {
      const data = await adminService.createUser(name)
      if (email) {
        await adminService.updateUser(data.user_id, { email })
      }
      setCreated(data)
      onCreated()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-brown/50 flex items-center justify-center px-4 z-50" role="dialog" aria-modal="true">
      <div className="bg-papercard rounded-xl shadow-deeper p-6 max-w-md w-full space-y-4">
        {!created ? (
          <>
            <h3 className="font-serif text-xl text-rose">Add a friend</h3>
            {error && <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2">{error}</p>}
            <label className="block">
              <span className="text-sm text-brown">Their display name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Meera"
                className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="text-sm text-brown">Their email (optional)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="meera@email.com"
                className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2"
              />
            </label>
            <div className="flex gap-3 justify-end">
              <button onClick={onClose} className="rounded-full px-4 py-2 text-sm border border-beige text-brown hover:bg-beige/40">Cancel</button>
              <button onClick={create} disabled={busy || !name.trim()}
                className="rounded-full px-4 py-2 text-sm bg-rose text-cream hover:bg-brown disabled:opacity-60">
                {busy ? 'creating…' : 'Create account'}
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="font-serif text-xl text-rose">{created.display_name} has a corner of the scrapbook ♡</h3>
            <p className="text-sm text-brown/70">Share these credentials once — they will not be shown again after you close this.</p>
            <div className="bg-cream rounded-lg p-4 font-mono text-sm text-brown space-y-1">
              <p>username: <strong>{created.username}</strong></p>
              <p>password: <strong>{created.temp_password}</strong></p>
            </div>
            <div className="flex justify-end">
              <button onClick={onClose} className="rounded-full px-4 py-2 text-sm bg-rose text-cream hover:bg-brown">Done</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function ManageFriends() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [importing, setImporting] = useState(false)
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const load = () =>
    adminService
      .listUsers()
      .then((u) => setUsers(u))
      .catch(() => setError('Could not load friends.'))
      .finally(() => setLoading(false))

  useEffect(() => { load() }, [])
  const downloadCsv = async () => {
    const res = await adminService.downloadCsv()
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'friends_credentials.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const resetPassword = async (user) => {
    if (!confirm(`Reset ${user.display_name}'s password?`)) return
    try {
      const res = await adminService.resetPassword(user.user_id)
      setNotice(`New temporary password for ${user.display_name}: ${res.temp_password} — share it once, then it is gone.`)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const toggleActive = async (user) => {
    await adminService.setActive(user.user_id, !user.is_active)
    await load()
  }

  const deleteUser = async (user) => {
    if (!window.confirm(
      `Permanently delete ${user.display_name} (@${user.username}) and all their letters, messages, memories, and Time Capsules? This cannot be undone.`
    )) return
    try {
      await adminService.deleteUser(user.user_id)
      setNotice(`${user.display_name}'s account and associated content were deleted.`)
      setError('')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="font-serif text-2xl text-brown">Manage Friends</h1>
        <div className="flex gap-3">
          <button onClick={load}
            className="inline-flex items-center gap-2 border border-beige rounded-full px-4 py-2 text-sm text-brown hover:bg-beige/40">
            <RefreshCw size={16} /> Refresh
          </button>
          <button onClick={() => setImporting(true)}
            className="inline-flex items-center gap-2 border border-beige rounded-full px-4 py-2 text-sm text-brown hover:bg-beige/40">
            <Users size={16} /> Add many
          </button>
          <button onClick={() => setCreating(true)}
            className="inline-flex items-center gap-2 bg-rose text-cream rounded-full px-4 py-2 text-sm hover:bg-brown">
            <UserPlus size={16} /> Add a friend
          </button>
          <button onClick={downloadCsv}
            className="inline-flex items-center gap-2 border border-beige rounded-full px-4 py-2 text-sm text-brown hover:bg-beige/40">
            <Download size={16} /> CSV
          </button>
        </div>
      </div>

      {notice && <p className="bg-beige/40 border border-beige rounded-lg px-4 py-3 text-sm text-brown mb-4">{notice}</p>}
      {error && <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2 mb-4">{error}</p>}
      {loading && <p className="font-hand text-2xl text-brown/60 animate-pulse">opening the address book…</p>}
      {!loading && !users.length && (
        <p className="font-hand text-xl text-brown/60">no friends yet — add the first one ♡</p>
      )}

      <div className="grid sm:grid-cols-2 gap-6">
        {users.map((u, i) => (
          <ScrapbookCard key={u.user_id} tilt={i % 2 ? 1 : -1}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-serif text-lg text-brown">{u.display_name}</p>
                <p className="text-xs text-brown/60 font-mono">@{u.username}</p>
                {u.email && <p className="text-xs text-brown/50 mt-0.5">{u.email}</p>}
              </div>
              <span className={`text-[11px] px-2 py-0.5 rounded-full ${u.is_active ? 'bg-sage/15 text-sage' : 'bg-brown/10 text-brown/70'}`}>
                {u.is_active ? 'active' : 'deactivated'}
              </span>
            </div>
            <p className="text-xs text-brown/60 mt-3">
              letter status: <strong>{u.letter_status || 'none yet'}</strong>
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              <button onClick={() => setEditing(u)}
                className="inline-flex items-center gap-1.5 text-xs border border-beige rounded-full px-3 py-1.5 text-brown hover:bg-beige/40">
                <PenLine size={13} /> Edit
              </button>
              <button onClick={() => resetPassword(u)}
                className="inline-flex items-center gap-1.5 text-xs border border-beige rounded-full px-3 py-1.5 text-brown hover:bg-beige/40">
                <KeyRound size={13} /> Reset password
              </button>
              <button onClick={() => toggleActive(u)}
                className="inline-flex items-center gap-1.5 text-xs border border-beige rounded-full px-3 py-1.5 text-brown hover:bg-beige/40">
                <Power size={13} /> {u.is_active ? 'Deactivate' : 'Reactivate'}
              </button>
              <button onClick={() => deleteUser(u)}
                className="inline-flex items-center gap-1.5 text-xs border border-red-200 rounded-full px-3 py-1.5 text-red-700 hover:bg-red-50">
                <Trash2 size={13} /> Delete account
              </button>
            </div>
          </ScrapbookCard>
        ))}
      </div>

      {editing && (
        <EditFriendModal
          user={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load() }}
        />
      )}

      {creating && (
        <CreateFriendModal
          onClose={() => setCreating(false)}
          onCreated={() => { load() }}
        />
      )}

      {importing && (
        <BulkImportModal
          onClose={() => setImporting(false)}
          onCreated={() => { load() }}
        />
      )}
    </div>
  )
}
