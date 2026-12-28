import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, Image, Video, ArrowLeft, Upload } from 'lucide-react'
import memoryService from '../../services/memoryService.js'
import { errorMessage } from '../../services/api.js'

const TILTS = [-5, 3, -2, 6, -4, 3, -7, 2, -4, 5]

function PolaroidThumb({ item, onDelete }) {
  const tilt = TILTS[Math.abs(item.memory_id.charCodeAt(0)) % TILTS.length]
  return (
    <div style={{ position: 'relative', display: 'inline-block', margin: '12px', verticalAlign: 'top' }}>
      <div style={{
        background: 'white',
        padding: '8px 8px 32px',
        boxShadow: '4px 6px 20px rgba(0,0,0,0.15)',
        transform: `rotate(${tilt}deg)`,
        borderRadius: '2px',
        transition: 'transform 0.2s',
      }}>
        {item.media_type === 'video' ? (
          <video src={item.image_url} style={{ width: '160px', height: '120px', objectFit: 'cover', display: 'block' }} />
        ) : (
          <img src={item.image_url} alt={item.caption || 'memory'}
            style={{ width: '160px', height: '120px', objectFit: 'cover', display: 'block' }} />
        )}
        {item.caption && (
          <p style={{ fontFamily: 'Caveat, cursive', fontSize: '13px', color: '#583D3C', textAlign: 'center', marginTop: '6px', padding: '0 4px' }}>
            {item.caption}
          </p>
        )}
      </div>
      <button
        onClick={() => onDelete(item.memory_id)}
        style={{
          position: 'absolute', top: '-8px', right: '-8px',
          background: 'rgba(141,85,91,0.9)', border: 'none',
          borderRadius: '50%', width: '28px', height: '28px',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        }}
        title="Remove"
      >
        <Trash2 size={13} color="white" />
      </button>
    </div>
  )
}

function UploadPanel({ recipientId, onAdded }) {
  const [caption, setCaption] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = async (file, mediaType) => {
    setUploading(true)
    setError('')
    try {
      // Get signature
      const sig = await memoryService.getUploadSignature(recipientId, mediaType)

      // Upload to Cloudinary
      const form = new FormData()
      form.append('file', file)
      form.append('api_key', sig.api_key)
      form.append('timestamp', String(sig.timestamp))
      form.append('signature', sig.signature)
      form.append('folder', sig.folder)

      const rt = sig.resource_type || mediaType
      const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloud_name}/${rt}/upload`, {
        method: 'POST', body: form
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error?.message || 'Upload failed')
      }
      const body = await res.json()

      // Save to backend
      await memoryService.addMemory(recipientId, {
        image_url: body.secure_url,
        caption: caption.trim() || null,
        media_type: mediaType,
      })
      setCaption('')
      onAdded()
    } catch (err) {
      setError(err.message || errorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div style={{
      background: '#fff9f5', borderRadius: '16px', padding: '20px',
      border: '2px dashed #D9BFAE', marginBottom: '24px',
    }}>
      <h3 style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#8D555B', marginBottom: '12px' }}>
        Add a memory
      </h3>

      <label style={{ display: 'block', marginBottom: '14px' }}>
        <span style={{ fontSize: '13px', color: '#583D3C', fontWeight: 500 }}>Caption (optional)</span>
        <input value={caption} onChange={e => setCaption(e.target.value)}
          placeholder="the story behind this moment…"
          style={{
            marginTop: '6px', width: '100%', borderRadius: '10px',
            border: '2px solid #D9BFAE', padding: '8px 12px',
            fontFamily: 'Caveat, cursive', fontSize: '17px', color: '#583D3C',
            boxSizing: 'border-box',
          }} />
      </label>

      {error && <p style={{ color: 'red', fontSize: '13px', marginBottom: '10px' }}>{error}</p>}
      {uploading && <p style={{ fontFamily: 'Caveat, cursive', fontSize: '17px', color: '#888', marginBottom: '10px' }}>uploading… ♡</p>}

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <label style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: uploading ? '#D9BFAE' : '#8D555B', color: 'white',
          borderRadius: '50px', padding: '10px 20px',
          fontFamily: 'Caveat, cursive', fontSize: '17px',
          cursor: uploading ? 'not-allowed' : 'pointer',
        }}>
          <Image size={16} /> Add Photo
          <input type="file" accept="image/jpeg,image/png,image/gif,image/webp"
            disabled={uploading}
            onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) handleFile(f, 'image') }}
            style={{ display: 'none' }} />
        </label>

        <label style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: uploading ? '#D9BFAE' : '#465747', color: 'white',
          borderRadius: '50px', padding: '10px 20px',
          fontFamily: 'Caveat, cursive', fontSize: '17px',
          cursor: uploading ? 'not-allowed' : 'pointer',
        }}>
          <Video size={16} /> Add Video
          <input type="file" accept="video/mp4,video/quicktime,video/webm"
            disabled={uploading}
            onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) handleFile(f, 'video') }}
            style={{ display: 'none' }} />
        </label>
      </div>
    </div>
  )
}

function LanePage({ recipient, onBack }) {
  const [lane, setLane] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () =>
    memoryService.getLane(recipient.user_id)
      .then(setLane)
      .catch(err => setError(errorMessage(err)))
      .finally(() => setLoading(false))

  useEffect(() => { load() }, [recipient.user_id])

  const deleteItem = async (memoryId) => {
    if (!confirm('Remove this memory?')) return
    await memoryService.deleteMemory(recipient.user_id, memoryId)
    load()
  }

  return (
    <div>
      <button onClick={onBack} style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        background: 'none', border: 'none', cursor: 'pointer',
        fontFamily: 'Caveat, cursive', fontSize: '20px', color: '#8D555B',
        marginBottom: '20px', padding: 0,
      }}>
        <ArrowLeft size={18} /> Back to all lanes
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <div style={{
          width: '48px', height: '48px', borderRadius: '50%',
          background: 'linear-gradient(135deg, #fce4ec, #e8f5e9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Caveat, cursive', fontSize: '20px', color: '#8D555B',
          border: '2px solid #D9BFAE',
        }}>
          {recipient.display_name[0]}
        </div>
        <div>
          <h1 style={{ fontFamily: 'Caveat, cursive', fontSize: '28px', color: '#8D555B', margin: 0 }}>
            {recipient.display_name}'s Memory Lane
          </h1>
          <p style={{ fontSize: '12px', color: '#888', margin: '2px 0 0' }}>
            only {recipient.display_name} can see this
          </p>
        </div>
      </div>

      <UploadPanel recipientId={recipient.user_id} onAdded={load} />

      {error && <p style={{ color: 'red', marginBottom: '16px' }}>{error}</p>}
      {loading && <p style={{ fontFamily: 'Caveat, cursive', fontSize: '20px', color: '#888' }}>loading…</p>}

      {!loading && lane && lane.items.length === 0 && (
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '20px', color: '#888', textAlign: 'center', padding: '40px' }}>
          no memories yet — add the first one ♡
        </p>
      )}

      {/* Scattered polaroid grid */}
      <div style={{
        background: '#f5ede0',
        borderRadius: '20px',
        padding: '24px',
        minHeight: '200px',
        backgroundImage: `repeating-linear-gradient(transparent, transparent 27px, #e8d5be 27px, #e8d5be 28px)`,
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
          {lane?.items.map((item) => (
            <PolaroidThumb key={item.memory_id} item={item} onDelete={deleteItem} />
          ))}
        </div>
        {lane && lane.items.length > 0 && (
          <p style={{ fontFamily: 'Caveat, cursive', fontSize: '16px', color: '#888', textAlign: 'right', marginTop: '12px' }}>
            {lane.items.length} memories
          </p>
        )}
      </div>
    </div>
  )
}

export default function ManageMemories() {
  const [lanes, setLanes] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')

  const load = () =>
    memoryService.listSummary()
      .then(setLanes)
      .catch(() => setError('Could not load memory lanes.'))
      .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  if (selected) {
    return <LanePage recipient={selected} onBack={() => { setSelected(null); load() }} />
  }

  return (
    <div>
      <h1 style={{ fontFamily: 'Caveat, cursive', fontSize: '32px', color: '#8D555B', marginBottom: '8px' }}>
        Memory Lanes 📸
      </h1>
      <p style={{ fontSize: '14px', color: '#888', marginBottom: '28px' }}>
        Each friend has their own private memory lane. Only they can see their photos and videos.
      </p>

      {error && <p style={{ color: 'red', marginBottom: '16px' }}>{error}</p>}
      {loading && <p style={{ fontFamily: 'Caveat, cursive', fontSize: '22px', color: '#888' }}>loading…</p>}
      {!loading && !lanes.length && (
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: '20px', color: '#888' }}>
          add friends first to create their memory lanes ♡
        </p>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
        {lanes.map((lane, i) => (
          <motion.div
            key={lane.user_id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            onClick={() => setSelected(lane)}
            style={{
              background: 'white',
              borderRadius: '20px',
              padding: '24px',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(141,85,91,0.1)',
              border: '2px dashed #D9BFAE',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            whileHover={{ scale: 1.03, boxShadow: '0 8px 28px rgba(141,85,91,0.18)' }}
          >
            {/* Avatar */}
            <div style={{
              width: '56px', height: '56px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #fce4ec, #e8f5e9)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Caveat, cursive', fontSize: '24px', color: '#8D555B',
              border: '2px solid #D9BFAE', marginBottom: '12px',
            }}>
              {lane.display_name[0]}
            </div>
            <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '17px', color: '#583D3C', margin: '0 0 4px' }}>
              {lane.display_name}
            </p>
            <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>@{lane.username}</p>
            <div style={{
              marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed #D9BFAE',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}>
              <span style={{ fontSize: '18px' }}>📸</span>
              <span style={{ fontFamily: 'Caveat, cursive', fontSize: '17px', color: '#8D555B' }}>
                {lane.media_count} {lane.media_count === 1 ? 'memory' : 'memories'}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
