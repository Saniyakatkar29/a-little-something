export default function PolaroidFrame({ src, caption, tilt = -2 }) {
  return (
    <figure className="inline-block bg-white p-3 pb-8 shadow-soft" style={{ transform: `rotate(${tilt}deg)` }}>
      {src ? (
        <img src={src} alt={caption || 'Scrapbook photograph'} className="w-56 h-44 object-cover" />
      ) : (
        <div className="w-56 h-44 bg-beige flex items-center justify-center text-brown/60 text-sm">photograph</div>
      )}
      <figcaption className="font-hand text-center text-lg text-brown mt-2">{caption}</figcaption>
    </figure>
  )
}
