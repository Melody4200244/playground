import { motion } from 'framer-motion'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
}

const item = {
  hidden: { opacity: 0, y: 30 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

export default function Hero({ isDay, onCatMode }) {
  return (
    <section className="hero">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}
      >
        <motion.div variants={item} className="hero-badge">
          <span>⚡</span>
          <span>welcome to the experiment lab</span>
        </motion.div>

        <motion.h1 variants={item} className="hero-title">
          <span className="line1">where code</span>
          <span className="line2">comes alive</span>
        </motion.h1>

        <motion.p variants={item} className="hero-sub">
          A creative sandbox for{' '}
          <span className="mono">exploring</span>,{' '}
          <span className="mono">experimenting</span>, and shipping
          things that spark joy. Less polish, more play.
        </motion.p>

        <motion.div variants={item} className="hero-ctas">
          <button
            className="btn btn-primary"
            onClick={() => document.getElementById('game').scrollIntoView({ behavior: 'smooth' })}
            onMouseEnter={() => onCatMode('excited')}
            onMouseLeave={() => onCatMode('idle')}
          >
            🎮 Play the game
          </button>
          <button
            className="btn btn-outline"
            onClick={() => document.getElementById('about').scrollIntoView({ behavior: 'smooth' })}
            onMouseEnter={() => onCatMode('typing')}
            onMouseLeave={() => onCatMode('idle')}
          >
            📖 Explore
          </button>
        </motion.div>

        <motion.div variants={item} className="scroll-hint">
          <span>scroll</span>
          <div className="scroll-arrow" />
        </motion.div>
      </motion.div>
    </section>
  )
}
