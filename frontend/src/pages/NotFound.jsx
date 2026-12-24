import { Link } from 'react-router-dom'
import EnvelopeIllustration from '../components/ui/EnvelopeIllustration.jsx'

export default function NotFound() {
  return (
    <div className="min-h-screen paper-texture flex flex-col items-center justify-center px-6 text-center">
      <EnvelopeIllustration size={180} />
      <h1 className="font-serif text-3xl text-brown mt-6">This page seems to have slipped out of the scrapbook</h1>
      <p className="font-hand text-xl text-rose mt-2">but you can always come back home ♡</p>
      <Link to="/" className="mt-8 bg-rose text-cream px-5 py-2 rounded-full text-sm hover:bg-brown transition-colors">
        Back to the front page
      </Link>
    </div>
  )
}
