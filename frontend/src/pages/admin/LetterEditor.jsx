import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { X, Image, Video, Eye, EyeOff, Send } from 'lucide-react'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'
import adminService from '../../services/adminService.js'
import { uploadImage, uploadVideo } from '../../services/uploadService.js'
import { errorMessage } from '../../services/api.js'

const DEFAULT_SCHEDULE = '2026-12-30T18:30:00.000Z'

export default function LetterEditor() {
  const { letterId } = useParams()
  const isEditing = Boolean(letterId)
  const navigate = useNavigate()

  const [recipients, setRecipients] = useState([])
  const [recipientId, setRecipientId] = useState('')
  const [title, setTitle] = useState('')
  const [attachments, setAttachments] = useState([]) // [{url, caption, type}]
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [error, setError] = useState('')
  const quillRef = useRef(null)
  const editorRef = useRef(null)

  useEffect(() => {
    adminService.listUsers().then((users) => {
      setRecipients(users.filter((u) => u.is_active))
    })
  }, [])

  useEffect(() => {
    if (!editorRef.current) return
    const quill = new Quill(editorRef.current, {
      theme: 'snow',
      modules: {
        toolbar: [
          ['bold', 'italic', 'underline'],
          [{ header: [2, 3, false] }, { list: 'ordered' }, { list: 'bullet' }],
        ],
      },
      placeholder: 'write something only they would understand…',
    })
    quillRef.current = quill

    if (isEditing) {
      adminService.getLetter(letterId).then((letter) => {
        setTitle(letter.title)
        setRecipientId(letter.recipient_id)
        setAttachments(letter.attachments?.map(a =>
          typeof a === 'string' ? { url: a, caption: '', type: 'image' } : a
        ) || [])
        quill.root.innerHTML = letter.content || ''
      })
    }
    return () => { quillRef.current = null }
  }, [letterId])

  const getContent = () => quillRef.current ? quillRef.current.root.innerHTML : ''

  const payload = () => ({
    recipient_id: recipientId,
    title,
    content: getContent(),
    attachments,
  })

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || attachments.length >= 10) return
    setUploading(true)
    setUploadError('')
    try {
      const { url } = await uploadImage(file, '/api/admin/upload')
      setAttachments(prev => [...prev, { url, caption: '', type: 'image' }])
    } catch (err) {
      setUploadError(err?.message || errorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setUploadError('')
    try {
      const { url } = await uploadVideo(file, '/api/admin/upload/video')
      setAttachments(prev => [...prev, { url, caption: '', type: 'video' }])
    } catch (err) {
      setUploadError(err?.message || errorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  const updateCaption = (index, caption) => {
    setAttachments(prev => prev.map((a, i) => i === index ? { ...a, caption } : a))
  }

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const saveDraft = async () => {
    setBusy(true); setError('')
    try {
      if (isEditing) await adminService.updateLetter(letterId, payload())
      else await adminService.createLetter(payload())
      navigate('/admin/letters')
    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }

  const scheduleDraft = async () => {
    setBusy(true); setError('')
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
    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }

  const sendInstantly = async () => {
    setBusy(true); setError('')
    try {
      let id = letterId
      if (!isEditing) {
        const created = await adminService.createLetter(payload())
        id = created.letter_id
      } else {
        await adminService.updateLetter(letterId, payload())
      }
      await adminService.releaseLetter(id)
      navigate('/admin/letters')
    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }

  const html = getContent()
  const recipientName = recipients.find(r => r.user_id === recipientId)?.display_name || '—'

  const inputStyle = {
    width: '100%', borderRadius: '12px', border: '2px solid #D9BFAE',
    background: '#fff9f5', padding: '10px 14px', fontFamily: 'DM Sans, sans-serif',
    fontSize: '14px', color: '#583D3C', boxSizing: 'border-box',
  }

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'Caveat, cursive', fontSize: '32px', color: '#8D555B', marginBottom: '24px' }}>
        {isEditing ? 'Edit this letter' : 'Write a Letter'} ♡
      </h1>

      {error && <p style={{ color: 'red', fontSize: '14px', marginBottom: '16px', background: '#fee', padding: '10px', borderRadius: '8px' }}>{error}</p>}

      <div style={{ background: 'white', borderRadius: '20px', boxShadow: '0 4px 20px rgba(141,85,91,0.1)', padding: '28px' }}>

        {/* Recipient */}
        <label style={{ display: 'block', marginBottom: '16px' }}>
          <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>For</span>
          <select value={recipientId} onChange={e => setRecipientId(e.target.value)}
            disabled={isEditing} style={{ ...inputStyle, marginTop: '6px' }}>
            <option value="">choose a friend…</option>
            {recipients.map(r => <option key={r.user_id} value={r.user_id}>{r.display_name}</option>)}
          </select>
        </label>

        {/* Title */}
        <label style={{ display: 'block', marginBottom: '16px' }}>
          <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500 }}>Title</span>
          <input value={title} onChange={e => setTitle(e.target.value)} maxLength={200}
            placeholder="a title for their envelope"
            style={{ ...inputStyle, marginTop: '6px', fontFamily: 'Caveat, cursive', fontSize: '20px' }} />
        </label>

        {/* Letter body */}
        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Your letter</span>
          <div style={{ background: 'white', borderRadius: '12px', border: '2px solid #D9BFAE' }}>
            <div ref={editorRef} style={{ minHeight: '240px' }} />
          </div>
        </div>

        {/* Media uploads */}
        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '14px', color: '#583D3C', fontWeight: 500, display: 'block', marginBottom: '10px' }}>
            Photos & Videos (optional, up to 10 items)
          </span>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <label style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: uploading ? '#D9BFAE' : '#8D555B', color: 'white',
              borderRadius: '50px', padding: '10px 20px',
              fontFamily: 'Caveat, cursive', fontSize: '18px',
              cursor: uploading ? 'not-allowed' : 'pointer',
            }}>
              <Image size={16} />
              {uploading ? 'uploading…' : 'Add Photo'}
              <input type="file" accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleImageUpload} disabled={uploading} style={{ display: 'none' }} />
            </label>

            <label style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: uploading ? '#D9BFAE' : '#465747', color: 'white',
              borderRadius: '50px', padding: '10px 20px',
              fontFamily: 'Caveat, cursive', fontSize: '18px',
              cursor: uploading ? 'not-allowed' : 'pointer',
            }}>
              <Video size={16} />
              {uploading ? 'uploading…' : 'Add Video'}
              <input type="file" accept="video/mp4,video/quicktime,video/webm"
                onChange={handleVideoUpload} disabled={uploading} style={{ display: 'none' }} />
            </label>
          </div>

          {uploadError && <p style={{ color: 'red', fontSize: '13px', marginTop: '8px' }}>{uploadError}</p>}

          {/* Preview of uploaded media */}
          {attachments.length > 0 && (
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {attachments.map((att, i) => (
                <div key={i} style={{
                  background: '#fff9f5', borderRadius: '16px', padding: '14px',
                  border: '2px solid #D9BFAE', position: 'relative',
                }}>
                  <button onClick={() => removeAttachment(i)} style={{
                    position: 'absolute', top: '8px', right: '8px',
                    background: 'rgba(141,85,91,0.1)', border: 'none', borderRadius: '50%',
                    width: '28px', height: '28px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <X size={14} color="#8D555B" />
                  </button>

                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    {att.type === 'video' ? (
                      <video src={att.url} controls style={{ width: '200px', height: '130px', borderRadius: '10px', objectFit: 'cover' }} />
                    ) : (
                      <img src={att.url} alt={`attachment ${i + 1}`}
                        style={{ width: '160px', height: '120px', objectFit: 'cover', borderRadius: '10px',
                          boxShadow: '4px 6px 16px rgba(0,0,0,0.12)',
                          transform: `rotate(${i % 2 === 0 ? -2 : 2}deg)`,
                          border: '4px solid white',
                        }} />
                    )}
                    <div style={{ flex: 1, minWidth: '180px' }}>
                      <label style={{ display: 'block' }}>
                        <span style={{ fontSize: '13px', color: '#583D3C', fontWeight: 500 }}>
                          Caption / storytime ✍️ (optional)
                        </span>
                        <textarea
                          value={att.caption}
                          onChange={e => updateCaption(i, e.target.value)}
                          placeholder="the little story behind this moment…"
                          rows={3}
                          style={{
                            marginTop: '6px', width: '100%', borderRadius: '10px',
                            border: '1.5px solid #D9BFAE', padding: '8px 12px',
                            fontFamily: 'Caveat, cursive', fontSize: '16px',
                            color: '#583D3C', resize: 'vertical', boxSizing: 'border-box',
                            lineHeight: 1.6,
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', paddingTop: '16px', borderTop: '2px solid #D9BFAE' }}>
          <button onClick={() => setPreview(p => !p)} style={{
            borderRadius: '50px', padding: '10px 20px', border: '2px solid #D9BFAE',
            background: 'white', fontFamily: 'Caveat, cursive', fontSize: '18px',
            color: '#583D3C', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
          }}>
            {preview ? <EyeOff size={16} /> : <Eye size={16} />}
            {preview ? 'Back to editing' : 'Preview'}
          </button>
          <button onClick={saveDraft} disabled={busy || !recipientId || !title.trim()} style={{
            borderRadius: '50px', padding: '10px 20px', border: '2px solid #D9BFAE',
            background: 'white', fontFamily: 'Caveat, cursive', fontSize: '18px',
            color: '#583D3C', cursor: 'pointer', opacity: (busy || !recipientId || !title.trim()) ? 0.5 : 1,
          }}>
            Save as draft
          </button>
          <button onClick={scheduleDraft} disabled={busy || !recipientId || !title.trim()} style={{
            borderRadius: '50px', padding: '10px 24px', border: 'none',
            background: '#8D555B', color: 'white',
            fontFamily: 'Caveat, cursive', fontSize: '18px',
            cursor: 'pointer', opacity: (busy || !recipientId || !title.trim()) ? 0.5 : 1,
          }}>
            Schedule for 31 Dec 2026
          </button>
          <button onClick={sendInstantly} disabled={busy || !recipientId || !title.trim()} style={{
            borderRadius: '50px', padding: '10px 24px', border: 'none',
            background: '#465747', color: 'white',
            fontFamily: 'Caveat, cursive', fontSize: '18px',
            cursor: 'pointer', opacity: (busy || !recipientId || !title.trim()) ? 0.5 : 1,
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <Send size={16} />
            {busy ? 'Sending…' : 'Send instantly'}
          </button>
        </div>
      </div>

      {/* Preview pane */}
      {preview && (
        <div style={{
          marginTop: '24px', background: 'white', borderRadius: '20px',
          padding: '36px', boxShadow: '0 8px 40px rgba(0,0,0,0.1)',
          fontFamily: 'Caveat, cursive',
        }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '26px', color: '#8D555B', textAlign: 'center' }}>
            {title || 'Untitled'}
          </h2>
          <p style={{ textAlign: 'center', fontSize: '18px', color: '#888', marginBottom: '24px' }}>
            for {recipientName}
          </p>
          <div className="letter-content"
            style={{ fontSize: '1.4rem', lineHeight: 2, color: '#2C1810' }}
            dangerouslySetInnerHTML={{ __html: html }} />

          {attachments.length > 0 && (
            <div style={{ marginTop: '32px' }}>
              {attachments.map((att, i) => (
                <div key={i} style={{ marginBottom: '28px' }}>
                  {att.type === 'video' ? (
                    <video src={att.url} controls style={{ width: '100%', maxWidth: '400px', borderRadius: '12px', display: 'block', margin: '0 auto' }} />
                  ) : (
                    <div style={{
                      display: 'inline-block',
                      transform: `rotate(${i % 2 === 0 ? -3 : 3}deg)`,
                      background: 'white', padding: '10px 10px 32px',
                      boxShadow: '4px 6px 20px rgba(0,0,0,0.15)',
                    }}>
                      <img src={att.url} alt="" style={{ width: '220px', height: '160px', objectFit: 'cover', display: 'block' }} />
                    </div>
                  )}
                  {att.caption && (
                    <p style={{ marginTop: '10px', fontSize: '1.1rem', color: '#888', fontStyle: 'italic', textAlign: 'center' }}>
                      {att.caption}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          <p style={{ textAlign: 'right', fontSize: '22px', color: '#8D555B', marginTop: '32px' }}>
            With lots of love,<br />Saniya ♡
          </p>
        </div>
      )}
    </div>
  )
}
