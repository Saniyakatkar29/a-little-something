import EnvelopeIllustration from '../ui/EnvelopeIllustration.jsx'
import CountdownTimer from '../CountdownTimer.jsx'

export default function SealedCapsuleView({ status }) {
  return (
    <div className="text-center py-8">
      <EnvelopeIllustration size={220} />
      <h2 className="font-serif text-2xl text-brown mt-4">Your Time Capsule is sealed</h2>
      <p className="font-hand text-xl text-rose mt-2">safely locked until 2028 ♡</p>
      <p className="text-xs uppercase tracking-widest text-sage mt-6 mb-3">it unlocks on</p>
      <p className="text-sm text-brown/80 mb-8">1 January 2028 at 12:00 AM IST</p>
      <CountdownTimer targetIso={status.unlock_at} />
    </div>
  )
}
