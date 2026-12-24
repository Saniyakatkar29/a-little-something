import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'
import adminService from '../../services/adminService.js'
import { uploadImage } from '../../services/uploadService.js'
import { errorMessage } from '../../services/api.js'

const DEFAULT_SCHEDULE = '2026-12-30T18:30:00.000Z' // 31 Dec 2026, 00:00 IST

export default function LetterEditor() {
  const { letterId } = useParams()
  const isEditing = Boolean(letterId)
  const navigate = useNavigate()

  const [recipients, setRecipients] = useState([])
  const [recipientId, setRecipientId] = useState('')
  const [title, setTitle] = useState('')
  const [attachments, setAttachments] = useState([])
  const [attachmentInput, setAttachmentInput] = useState('')
  const [uploadBusy, setUploadBusy] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const quillRef = useRef(null)
  const editorRef = useRef(null)

  useEffect(() => {
    adminService.listUsers().then((users) => {
      setRecipients(users.filter((u) => u.is_active))
    })
  }, [])

  useEffect(() => {
    const quill = new Quill(editorRef.current, {
      theme: 'snow',
      modules: { toolbar: [['bold', 'italic', 'underline'], [{ header: [2, 3, false] }, { list: 'ordered' }, { list: 'bullet' }]] },
      placeholder: 'write something only they would understand…',
    })
    quillRef.current = quill

    if (isEditing) {
      adminService.getLetter(letterId).then((letter) => {
        setTitle(letter.title)
        setRecipientId(letter.recipient_id)
        setAttachments(letter.attachments || [])
        quill.root.innerHTML = letter.content || ''
      })
    }
    return () => { quillRef.current = null }
  }, [letterId])

  const payload = () => ({
    recipient_id: recipientId,
    title,
    content: quillRef.current ? quillRef.current.root.innerHTML : '',
    attachments,
  })

  const saveDraft = async () => {
    setBusy(true)
    setError('')
    try {
      if (isEditing) await adminService.updateLetter(letterId, payload())
      else await adminService.createLetter(payload())
      navigate('/admin/letters')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const scheduleDraft = async () => {
    setBusy(true)
    setError('')
    try {
      let id = letterId
      if (!isEditing) {
        const created = await adminService.createLetter(payload())
        id = created.letter_id
      } else {
        await adminService.updateLetter(letterId, payload())
      }
      await adminService.scheduleLetter(id, DEFAULT_SCHEDULE)
      navigate('/admin/letters')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const addAttachment = () => {
    const url = attachmentInput.trim()
    if (url && attachments.length < 5) {
      setAttachments((a) => [...a, url])
      setAttachmentInput('')
    }
  }

  const onFileChosen = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (attachments.length >= 5) {
      setUploadError('A letter can carry at most five photographs.')
      return
    }
    setUploadBusy(true)
    setUploadError('')
    try {
      const url = await uploadImage(file, '/api/admin/upload')
      setAttachments((a) => [...a, url])
    } catch (err) {
      setUploadError(err?.message || errorMessage(err))
    } finally {
      setUploadBusy(false)
    }
  }

  const html = quillRef.current ? quillRef.current.root.innerHTML : ''

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="font-serif text-2xl text-brown mb-6">
        {isEditing ? 'Edit this letter' : 'Write a Letter'}
      </h1>

      {error && <p role="alert" className="text-sm text-red-700 bg-red-100 rounded-md px-3 py-2 mb-4">{error}</p>}

      <div className="bg-papercard rounded-xl shadow-soft p-6 space-y-5">
        <label className="block">
          <span className="text-sm text-brown">For</span>
          <select
            value={recipientId}
            onChange={(e) => setRecipientId(e.target.value)}
            disabled={isEditing}
            className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2 text-brown"
          >
            <option value="">choose a friend…</option>
            {recipients.map((r) => (
              <option key={r.user_id} value={r.user_id}>{r.display_name}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm text-brown">Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            placeholder="a title for their envelope"
            className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2 text-brown"
          />
        </label>

        <div>
          <span className="text-sm text-brown block mb-1">Your letter</span>
          <div className="bg-white rounded-lg">
            <div ref={editorRef} style={{ minHeight: '260px' }} />
          </div>
        </div>

        <div>
          <span className="text-sm text-brown block">Photographs (optional, up to 5)</span>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <input
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              onChange={onFileChosen}
              disabled={uploadBusy}
              aria-label="Upload a photograph"
              className="text-xs text-brown file:mr-3 file:rounded-full file:border-0 file:bg-beige/60 file:px-3 file:py-1.5 file:text-xs file:text-brown"
            />
            <input
              value={attachmentInput}
              onChange={(e) => setAttachmentInput(e.target.value)}
              placeholder="…or paste an image URL"
              className="flex-1 min-w-[12rem] rounded-lg border border-beige bg-cream/60 px-3 py-2 text-sm text-brown"
            />
            <button type="button" onClick={addAttachment}
              className="rounded-lg border border-beige px-4 text-sm text-brown hover:bg-beige/40">Add</button>
          </div>
          {uploadBusy && <p className="text-xs text-brown/60 mt-1">uploading photograph…</p>}
          {uploadError && <p role="alert" className="text-xs text-red-700 mt-1">{uploadError}</p>}
          {attachments.length > 0 && (
            <ul className="text-xs text-brown/60 mt-2 space-y-1">
              {attachments.map((a, i) => (
                <li key={i} className="flex items-center justify-between gap-2">
                  <span className="truncate">{a}</span>
                  <button onClick={() => setAttachments((list) => list.filter((_, j) => j !== i))} className="text-red-700">remove</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap gap-3 pt-2 border-t border-beige/60">
          <button type="button" onClick={() => setPreview((p) => !p)}
            className="rounded-full px-4 py-2 text-sm border border-beige text-brown hover:bg-beige/40">
            {preview ? 'Back to editing' : 'Preview'}
          </button>
          <button type="button" onClick={saveDraft} disabled={busy || !recipientId || !title.trim()}
            className="rounded-full px-4 py-2 text-sm border border-beige text-brown hover:bg-beige/40 disabled:opacity-60">
            Save as draft
          </button>
          <button type="button" onClick={scheduleDraft} disabled={busy || !recipientId || !title.trim()}
            className="rounded-full px-4 py-2 text-sm bg-rose text-cream hover:bg-brown disabled:opacity-60">
            Schedule for 31 Dec 2026
          </button>
        </div>
      </div>

      {preview && (
        <article className="letter-paper rounded-lg shadow-deeper p-6 sm:p-10 mt-6 relative">
          <h2 className="font-serif text-2xl text-rose text-center">{title || 'Untitled letter'}</h2>
          <p className="font-hand text-lg text-brown/70 text-center mt-1">
            for {recipients.find((r) => r.user_id === recipientId)?.display_name || '—'}
          </p>
          <div className="letter-content font-letter-body text-brown mt-6" dangerouslySetInnerHTML={{ __html: html }} />
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-4 justify-center mt-8">
              {attachments.map((url, i) => (
                <figure key={i} className="bg-white p-2 pb-6 shadow-soft" style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)` }}>
                  <img src={url} alt="" className="w-44 h-32 object-cover" />
                </figure>
              ))}
            </div>
          )}
          <p className="font-hand text-2xl text-rose text-right mt-8">With lots of love,<br />Saniya ♡</p>
        </article>
      )}
    </div>
  )
}
