import { motion } from 'framer-motion'

const FEATURES = [
  {
    icon: '🌌',
    title: 'Living 3D World',
    desc: 'The background you\'re floating through is a React Three Fiber scene — real-time WebGL, not a video.',
    tag: 'three.js + r3f',
  },
  {
    icon: '🌗',
    title: 'Day / Night System',
    desc: 'Automatically syncs to your local clock. Toggle it manually any time to shift the whole dimension.',
    tag: 'auto + manual',
  },
  {
    icon: '🐱',
    title: 'Pixel the Cat',
    desc: 'Pixel is always coding in the corner. Hover over sections to see what they\'re working on.',
    tag: 'framer motion',
  },
  {
    icon: '🎮',
    title: 'Memory Game',
    desc: 'A little emoji matching game hiding below. Can you beat it in under 20 moves?',
    tag: 'built-in',
  },
  {
    icon: '👾',
    title: 'BYTE the Chatbot',
    desc: 'Ask BYTE anything about this lab. It\'s not powered by AI — it\'s powered by vibes and switch/case.',
    tag: 'rule-based',
  },
  {
    icon: '🛸',
    title: 'Parallax Scroll',
    desc: 'Scroll and move your mouse — the 3D scene shifts around you like you\'re drifting through space.',
    tag: 'live parallax',
  },
]

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

export default function AboutSection({ onCatMode }) {
  return (
    <section className="about-section" id="about">
      <motion.div
        className="section-heading"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <span className="section-tag">// what lives here</span>
        <h2 className="section-title">
          The lab's <em>features</em>
        </h2>
      </motion.div>

      <motion.div
        className="features-grid"
        variants={{ show: { transition: { staggerChildren: 0.08 } } }}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
      >
        {FEATURES.map((f) => (
          <motion.div
            key={f.title}
            className="feature-card"
            variants={cardVariants}
            onMouseEnter={() => onCatMode('typing')}
            onMouseLeave={() => onCatMode('idle')}
          >
            <span className="feature-icon">{f.icon}</span>
            <div className="feature-title">{f.title}</div>
            <p className="feature-desc">{f.desc}</p>
            <span className="feature-tag">{f.tag}</span>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}
