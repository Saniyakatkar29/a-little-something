export default function ScrapbookCard({ children, tilt = 0, className = '' }) {
  return (
    <div
      className={`bg-papercard rounded-lg shadow-soft p-6 relative ${className}`}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      {children}
    </div>
  )
}
