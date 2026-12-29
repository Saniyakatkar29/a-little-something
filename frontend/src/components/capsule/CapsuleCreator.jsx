import { useEffect, useState } from 'react'
import { uploadImage } from '../../services/uploadService.js'

export const PROMPTS = [
  'Where am I in life right now?',
  'What am I most grateful for?',
  'What do I want to achieve by 2028?',
  'Who are the people I hope are still beside me?',
  'What am I afraid of?',
  'What promise do I want to make to myself?',
  'What would I tell my future self?',
]

export default function CapsuleCreator({
  initialTitle = 'A Letter to My Future Self',
  initialContent = '',
  initialAttachments = [],
  onSave,
  onSeal,
  busy,
}) {
  const [title, setTitle] = useState(initialTitle)
  const [content, setContent] = useState(initialContent)
  const [attachments, setAttachments] = useState(initialAttachments)
  const [uploadBusy, setUploadBusy] = useState(false)
  const [uploadError, setUploadError] = useState('')

  useEffect(() => {
    setTitle(initialTitle)
    setContent(initialContent)
  }, [initialTitle, initialContent])

  const onFileChosen = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (attachments.length >= 5) {
      setUploadError('Your capsule can hold at most five photographs.')
      return
    }
    setUploadBusy(true)
    setUploadError('')
    try {
      const url = await uploadImage(file, '/api/capsule/upload')
      setAttachments((a) => [...a, url])
    } catch (err) {
      setUploadError(err?.message || 'The photograph could not be uploaded.')
    } finally {
      setUploadBusy(false)
    }
  }

  const payload = () => ({
    title,
    content,
    attachment_urls: attachments.map((attachment) =>
      typeof attachment === 'string' ? attachment : attachment.url
    ),
  })

  return (
    <div className="space-y-5">
      <label className="block">
        <span className="text-sm text-brown">Title</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2 text-brown"
        />
      </label>

      <details className="bg-beige/30 rounded-lg px-4 py-3">
        <summary className="text-sm text-sage cursor-pointer">Need a little nudge? Tap for writing prompts</summary>
        <ul className="list-decimal ml-5 mt-2 space-y-1 text-sm text-brown/80">
          {PROMPTS.map((p) => (
            <li key={p}>
              <button
                type="button"
                className="underline decoration-dotted hover:text-rose"
                onClick={() => setContent((c) => `${c}${c ? '\n\n' : ''}${p}\n`)}
              >
                {p}
              </button>
            </li>
          ))}
        </ul>
      </details>

      <label className="block">
        <span className="text-sm text-brown">Your letter to your future self</span>
        <textarea
          rows={14}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="dear future me…"
          className="mt-1 w-full rounded-lg border border-beige bg-cream/60 px-3 py-2 font-letter-body text-brown resize-y"
        />
      </label>

      <div>
        <span className="text-sm text-brown block">Photographs for your future self (optional, up to 5)</span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          onChange={onFileChosen}
          disabled={uploadBusy}
          aria-label="Upload a photograph for your capsule"
          className="text-xs text-brown file:mr-3 file:rounded-full file:border-0 file:bg-beige/60 file:px-3 file:py-1.5 file:text-xs file:text-brown mt-1"
        />
        {uploadBusy && <p className="text-xs text-brown/60 mt-1">tucking the photograph in…</p>}
        {uploadError && <p role="alert" className="text-xs text-red-700 mt-1">{uploadError}</p>}
        {attachments.length > 0 && (
          <ul className="text-xs text-brown/60 mt-2 space-y-1">
            {attachments.map((a, i) => (
              <li key={i} className="flex items-center justify-between gap-2">
                <span className="truncate">photograph {i + 1}</span>
                <button onClick={() => setAttachments((list) => list.filter((_, j) => j !== i))} className="text-red-700">remove</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => onSave(payload())}
          className="rounded-full px-5 py-2 text-sm bg-papercard border border-beige text-brown hover:bg-beige/40 disabled:opacity-60"
        >
          Save draft
        </button>
        <button
          type="button"
          disabled={busy || !content.trim()}
          onClick={() => onSeal(payload())}
          className="rounded-full px-5 py-2 text-sm bg-rose text-cream hover:bg-brown transition-colors disabled:opacity-60"
        >
          Seal my letter
        </button>
      </div>
    </div>
  )
}
