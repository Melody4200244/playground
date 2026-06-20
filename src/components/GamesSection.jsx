import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import MemoryGame    from './MemoryGame'
import TicTacToe    from './games/TicTacToe'
import SpaceShooter from './games/SpaceShooter'
import SnakeGame    from './games/SnakeGame'
import Chess        from './games/Chess'

const TABS = [
  { id: 'memory',   label: 'Memory',  icon: '🃏' },
  { id: 'ttt',      label: 'XOX',     icon: '✕◯' },
  { id: 'shooter',  label: 'Shooter', icon: '🚀' },
  { id: 'snake',    label: 'Snake',   icon: '🐍' },
  { id: 'chess',    label: 'Chess',   icon: '♟' },
]

export default function GamesSection({ onCatMode }) {
  const [active, setActive] = useState('memory')

  const switchTab = (id) => {
    setActive(id)
    onCatMode('idle')
  }

  return (
    <section className="games-section" id="game">
      <motion.div
        className="section-heading"
        initial={{ opacity:0, y:20 }}
        whileInView={{ opacity:1, y:0 }}
        viewport={{ once:true }}
        transition={{ duration:0.6 }}
      >
        <span className="section-tag">// arcade</span>
        <h2 className="section-title">The <em>Game Room</em></h2>
      </motion.div>

      <div className="games-tabs">
        {TABS.map(tab => (
          <motion.button
            key={tab.id}
            className={`games-tab ${active === tab.id ? 'active' : ''}`}
            onClick={() => switchTab(tab.id)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          className="games-content glass"
          initial={{ opacity:0, y:16 }}
          animate={{ opacity:1, y:0 }}
          exit={{ opacity:0, y:-16 }}
          transition={{ duration:0.25 }}
        >
          {active === 'memory'  && <MemoryGame    onCatMode={onCatMode} />}
          {active === 'ttt'     && <TicTacToe     onCatMode={onCatMode} />}
          {active === 'shooter' && <SpaceShooter  onCatMode={onCatMode} />}
          {active === 'snake'   && <SnakeGame     onCatMode={onCatMode} />}
          {active === 'chess'   && <Chess         onCatMode={onCatMode} />}
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
