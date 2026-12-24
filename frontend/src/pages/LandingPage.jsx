import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn, Heart } from 'lucide-react'
import CountdownTimer from '../components/CountdownTimer.jsx'
import EnvelopeIllustration from '../components/ui/EnvelopeIllustration.jsx'
import WashiTape from '../components/ui/WashiTape.jsx'

// 31 December 2026, 00:00 IST == 2026-12-30T18:30:00Z
export const LETTER_RELEASE_TARGET = '2026-12-30T18:30:00Z'

export default function LandingPage() {
  return (
    <div className="min-h-screen paper-texture flex flex-col">
      <header className="max-w-5xl mx-auto w-full px-6 py-5 flex items-center justify-between">
        <span className="font-serif text-lg text-rose">A Little Something ♡</span>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 bg-rose text-cream px-4 py-2 rounded-full text-sm hover:bg-brown transition-colors"
        >
          <LogIn size={16} /> Log in
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-20 text-center">
        <WashiTape className="mb-8" />

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-serif text-4xl sm:text-6xl text-brown"
        >
          A Little Something
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="font-hand text-2xl sm:text-3xl text-rose mt-4"
        >
          for the people who made my year special
        </motion.p>

        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="my-10"
        >
          <EnvelopeIllustration size={260} />
        </motion.div>

        <p className="font-sans text-brown/80 max-w-md mb-10 leading-relaxed">
          Some people make an ordinary year extraordinary. This little corner of the
          internet is for them.
        </p>

        <section aria-label="Countdown to the year-end letters">
          <p className="font-sans text-xs uppercase tracking-[0.2em] text-sage mb-3">
            your letters unlock in
          </p>
          <CountdownTimer targetIso={LETTER_RELEASE_TARGET} />
        </section>

        <p className="font-hand text-lg text-brown/60 mt-12 flex items-center gap-2">
          made with care <Heart size={14} className="text-rose" fill="currentColor" />
        </p>
      </main>

      <footer className="text-center text-xs text-brown/50 pb-6">
        a private scrapbook — by invitation only
      </footer>
    </div>
  )
}
