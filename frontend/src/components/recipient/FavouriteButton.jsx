import { Heart } from 'lucide-react'

export default function FavouriteButton({ active, onToggle, busy = false }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={busy}
      aria-pressed={active}
      aria-label={active ? 'Remove from favourites' : 'Add to favourites'}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors ${
        active ? 'bg-rose text-cream' : 'bg-papercard text-brown border border-beige hover:bg-beige/40'
      } disabled:opacity-60`}
    >
      <Heart size={16} fill={active ? 'currentColor' : 'none'} />
      {active ? 'Favourited ♡' : 'Favourite this letter'}
    </button>
  )
}
