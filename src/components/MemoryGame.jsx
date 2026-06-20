import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const EMOJIS = ['🐱', '🐶', '🦊', '🐸', '🐝', '🦋', '🌸', '🚀']

function createDeck() {
  return [...EMOJIS, ...EMOJIS]
    .sort(() => Math.random() - 0.5)
    .map((emoji, id) => ({ id, emoji, flipped: false, matched: false }))
}

export default function MemoryGame({ onCatMode }) {
  const [cards, setCards] = useState(createDeck)
  const [selected, setSelected] = useState([])
  const [moves, setMoves] = useState(0)
  const [time, setTime] = useState(0)
  const [running, setRunning] = useState(false)
  const [won, setWon] = useState(false)
  const [locked, setLocked] = useState(false)
  const timerRef = useRef(null)

  // Start timer on first flip
  useEffect(() => {
    if (running && !won) {
      timerRef.current = setInterval(() => setTime(t => t + 1), 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [running, won])

  // Check win
  useEffect(() => {
    if (cards.length > 0 && cards.every(c => c.matched)) {
      setWon(true)
      setRunning(false)
      onCatMode('excited')
    }
  }, [cards, onCatMode])

  // Handle second-card matching logic
  useEffect(() => {
    if (selected.length !== 2) return
    setLocked(true)
    const [a, b] = selected
    if (cards[a].emoji === cards[b].emoji) {
      setCards(prev => prev.map((c, i) => i === a || i === b ? { ...c, matched: true } : c))
      setSelected([])
      setLocked(false)
    } else {
      const t = setTimeout(() => {
        setCards(prev => prev.map((c, i) => i === a || i === b ? { ...c, flipped: false } : c))
        setSelected([])
        setLocked(false)
      }, 900)
      return () => clearTimeout(t)
    }
  }, [selected])

  const flip = useCallback((idx) => {
    if (locked) return
    if (cards[idx].matched || cards[idx].flipped) return
    if (selected.length === 1 && selected[0] === idx) return

    if (!running) setRunning(true)
    setCards(prev => prev.map((c, i) => i === idx ? { ...c, flipped: true } : c))
    setSelected(prev => [...prev, idx])
    setMoves(m => m + (selected.length === 1 ? 1 : 0))
  }, [locked, cards, selected, running])

  const reset = () => {
    setCards(createDeck())
    setSelected([])
    setMoves(0)
    setTime(0)
    setRunning(false)
    setWon(false)
    setLocked(false)
    onCatMode('idle')
  }

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <section className="game-section" id="game">
      <motion.div
        className="section-heading"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <span className="section-tag">// mini game</span>
        <h2 className="section-title">
          Memory <em>Match</em>
        </h2>
      </motion.div>

      <div className="game-stats">
        <div>moves <span>{moves}</span></div>
        <div>time <span>{fmt(time)}</span></div>
        <div>pairs <span>{cards.filter(c => c.matched).length / 2}/8</span></div>
      </div>

      <AnimatePresence mode="wait">
        {won ? (
          <motion.div
            key="win"
            className="glass game-win"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', bounce: 0.4 }}
          >
            <h3>🎉 You won!</h3>
            <p>{moves} moves · {fmt(time)} · Pixel is proud of you</p>
            <button className="btn btn-primary" onClick={reset}>Play again</button>
          </motion.div>
        ) : (
          <motion.div key="board" className="memory-grid">
            {cards.map((card, idx) => (
              <div
                key={card.id}
                className="memory-card"
                onClick={() => flip(idx)}
                onMouseEnter={() => onCatMode('typing')}
                onMouseLeave={() => won ? null : onCatMode('idle')}
              >
                <div className={`card-inner ${card.flipped || card.matched ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}>
                  <div className="card-front">✦</div>
                  <div className="card-back">{card.emoji}</div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {!won && (
        <button className="btn btn-outline" onClick={reset} style={{ marginTop: 8 }}>
          🔄 Shuffle
        </button>
      )}
    </section>
  )
}
