export default function WashiTape({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`h-3 w-40 bg-rose/25 border-y border-dashed border-rose/40 ${className}`}
      style={{ clipPath: 'polygon(2% 0%, 98% 2%, 100% 100%, 0% 96%)' }}
    />
  )
}
