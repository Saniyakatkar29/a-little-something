import { useEffect, useState } from 'react'
import { Trash2, Plus, Image } from 'lucide-react'
import memoryService from '../../services/memoryService.js'
import { uploadImage } from '../../services/uploadService.js'
import { errorMessage } from '../../services/api.js'

export default function ManageMemories() {
  const [strips, setStrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [caption, setCaption] = useState('')
  const [stripId, setStripId] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const load = () =>
    memoryService.listMemories()
      .then(setStrips)
      .catch(() => setError('Could not load memories'))
      .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const url = await uploadImage(file, '/api/memories/upload')
      await memoryService.addMemory({
        image_url: url,
        caption: caption.trim() || null,
        strip_id: stripId.trim() || null,
      })
      setSuccess('Photo added ♡')
      setCaption('')
      await load()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  const deletePhoto = async (id) => {
    if (!confirm('Remove this photo?')) return
    await memoryService.deleteMemory(id)
    await load()
  }

  return (
    <div>
      <h1 style={{ fontFamily: 'Caveat, cursive', fontSize: '36px', color: '#8D555B', marginBottom: '8px' }}>
        Memory Lane 📸
      </h1>
      <p style={{ fontSize: '14px', color: '#888', marginBottom: '24px' }}>
        Upload photos to share with your friends. Group them into strips using the same Strip ID.
      </p>

      {/* Upload form */}
      <div style={{
        background: 'white', borderRadius: '20px', padding: '24px',
        boxShadow: '0 4px 20px rgba(141,85,91,0.1)',
        border: '2px dashed #f4a0b0', marginBottom: '32px', maxWidth: '500px',
      }}>
        <h2 style={{ fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#465747', marginBottom: '16px' }}>
          Add a photo
        </h2>
        {error && <p style={{ color: 'red', fontSize: '14px', marginBottom: '12px' }}>{error}</p>}
        {success && <p style={{ color: '#465747', fontFamily: 'Caveat, cursive', fontSize: '18px', marginBottom: '12px' }}>{success}</p>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label style={{ display: 'block' }}>
            <span style={{ fontSize: '14px', color: '#583D3C' }}>Caption (optional)</span>
            <input
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder="est. 2026 ♡"
              style={{
                marginTop: '4px', width: '100%', borderRadius: '12px',
                border: '2px solid #D9BFAE', padding: '8px 12px',
                fontFamily: 'Caveat, cursive', fontSize: '16px',
                boxSizing: 'border-box',
              }}
            />
          </label>
          <label style={{ display: 'block' }}>
            <span style={{ fontSize: '14px', color: '#583D3C' }}>Strip ID (group photos into one strip)</span>
            <input
              value={stripId}
              onChange={e => setStripId(e.target.value)}
              placeholder="e.g. summer2026 (same ID = same strip)"
              style={{
                marginTop: '4px', width: '100%', borderRadius: '12px',
                border: '2px solid #D9BFAE', padding: '8px 12px',
                fontSize: '14px', boxSizing: 'border-box',
              }}
            />
          </label>
          <label style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            background: '#8D555B', color: 'white', borderRadius: '50px',
            padding: '12px 24px', cursor: uploading ? 'not-allowed' : 'pointer',
            fontFamily: 'Caveat, cursive', fontSize: '20px',
            opacity: uploading ? 0.6 : 1,
            width: 'fit-content',
          }}>
            <Image size={18} />
            {uploading ? 'uploading…' : 'Upload photo ♡'}
            <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      {/* Existing photos */}
      {loading && <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#888' }}>loading…</p>}
      {!loading && !strips.length && (
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#888' }}>
          no photos yet — add the first memory ♡
        </p>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
        {strips.map(strip => (
          <div key={strip.strip_id} style={{
            background: 'white', borderRadius: '16px', padding: '16px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)', border: '2px solid #D9BFAE',
            minWidth: '200px',
          }}>
            <p style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>
              Strip: <strong>{strip.strip_id.slice(0, 12)}</strong> · {strip.photos.length} photo{strip.photos.length !== 1 ? 's' : ''}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {strip.photos.map(photo => (
                <div key={photo.memory_id} style={{ position: 'relative' }}>
                  <img
                    src={photo.image_url}
                    alt={photo.caption || 'memory'}
                    style={{ width: '160px', height: '110px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                  <button
                    onClick={() => deletePhoto(photo.memory_id)}
                    style={{
                      position: 'absolute', top: '4px', right: '4px',
                      background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%',
                      width: '24px', height: '24px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <Trash2 size={12} color="white" />
                  </button>
                  {photo.caption && (
                    <p style={{ fontSize: '11px', color: '#888', marginTop: '2px', fontFamily: 'Caveat, cursive' }}>
                      {photo.caption}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
