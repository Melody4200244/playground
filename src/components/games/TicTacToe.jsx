import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]

function checkWinner(b) {
  for (const [a, bl, c] of LINES) {
    if (b[a] && b[a] === b[bl] && b[a] === b[c]) return { winner: b[a], line: [a, bl, c] }
  }
  return null
}

function minimax(board, isMax, depth = 0) {
  const r = checkWinner(board)
  if (r) return r.winner === 'O' ? 10 - depth : depth - 10
  if (board.every(Boolean)) return 0
  let best = isMax ? -Infinity : Infinity
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = isMax ? 'O' : 'X'
      const s = minimax(board, !isMax, depth + 1)
      board[i] = null
      best = isMax ? Math.max(best, s) : Math.min(best, s)
    }
  }
  return best
}

function getBestMove(board, difficulty) {
  if (difficulty === 'easy') {
    // 70% random, 30% smart
    if (Math.random() < 0.7) {
      const empty = board.map((v, i) => v ? null : i).filter(v => v !== null)
      return empty[Math.floor(Math.random() * empty.length)]
    }
  }
  let best = -Infinity, move = -1
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = 'O'
      const s = minimax(board, false)
      board[i] = null
      if (s > best) { best = s; move = i }
    }
  }
  return move
}

export default function TicTacToe({ onCatMode }) {
  const [board, setBoard] = useState(Array(9).fill(null))
  const [difficulty, setDifficulty] = useState('hard')
  const [status, setStatus] = useState('idle') // idle, playing, xwon, owon, draw
  const [winLine, setWinLine] = useState(null)
  const [scores, setScores] = useState({ x: 0, o: 0, d: 0 })
  const [isAiTurn, setIsAiTurn] = useState(false)

  const reset = () => {
    setBoard(Array(9).fill(null))
    setWinLine(null)
    setStatus('playing')
    setIsAiTurn(false)
  }

  const handleClick = (idx) => {
    if (status !== 'playing' || board[idx] || isAiTurn) return
    const next = [...board]
    next[idx] = 'X'
    const result = checkWinner(next)
    if (result) {
      setBoard(next); setWinLine(result.line); setStatus('xwon')
      setScores(s => ({ ...s, x: s.x + 1 })); onCatMode('excited')
      return
    }
    if (next.every(Boolean)) {
      setBoard(next); setStatus('draw'); setScores(s => ({ ...s, d: s.d + 1 })); return
    }
    setBoard(next)
    setIsAiTurn(true)
  }

  useEffect(() => {
    if (!isAiTurn || status !== 'playing') return
    const t = setTimeout(() => {
      setBoard(prev => {
        const next = [...prev]
        const move = getBestMove(next, difficulty)
        if (move === -1 || move === undefined) return prev
        next[move] = 'O'
        const result = checkWinner(next)
        if (result) {
          setWinLine(result.line); setStatus('owon')
          setScores(s => ({ ...s, o: s.o + 1 }))
        } else if (next.every(Boolean)) {
          setStatus('draw'); setScores(s => ({ ...s, d: s.d + 1 }))
        }
        setIsAiTurn(false)
        return next
      })
    }, 450)
    return () => clearTimeout(t)
  }, [isAiTurn, status, difficulty])

  const isDone = status === 'xwon' || status === 'owon' || status === 'draw'

  return (
    <div className="ttt-wrap">
      <div className="ttt-top">
        <div className="ttt-scores">
          <span style={{ color: 'var(--accent2)' }}>You: {scores.x}</span>
          <span style={{ color: 'var(--text-dim)' }}>Draw: {scores.d}</span>
          <span style={{ color: 'var(--accent3)' }}>AI: {scores.o}</span>
        </div>
        <div className="ttt-diff">
          <button className={`diff-btn ${difficulty === 'easy' ? 'active' : ''}`} onClick={() => { setDifficulty('easy'); reset() }}>Easy</button>
          <button className={`diff-btn ${difficulty === 'hard' ? 'active' : ''}`} onClick={() => { setDifficulty('hard'); reset() }}>Unbeatable</button>
        </div>
      </div>

      {status === 'idle' ? (
        <motion.button className="btn btn-primary" onClick={reset} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          Start Game ✕◯
        </motion.button>
      ) : (
        <>
          <div className="ttt-board">
            {board.map((cell, i) => (
              <motion.button
                key={i}
                className={`ttt-cell ${cell ? 'filled' : ''} ${winLine?.includes(i) ? 'win' : ''}`}
                onClick={() => handleClick(i)}
                whileHover={!cell && status === 'playing' ? { scale: 1.05 } : {}}
                whileTap={!cell && status === 'playing' ? { scale: 0.92 } : {}}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.03 }}
              >
                <AnimatePresence>
                  {cell && (
                    <motion.span
                      key={cell + i}
                      className={`ttt-mark ttt-${cell.toLowerCase()}`}
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', bounce: 0.5 }}
                    >
                      {cell}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            ))}
          </div>

          <div className="ttt-status">
            {isDone ? (
              <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="ttt-result">
                {status === 'xwon' && '🎉 You won!'}
                {status === 'owon' && '🤖 AI wins... try again?'}
                {status === 'draw' && "🤝 It's a draw!"}
                <button className="btn btn-outline" style={{ marginLeft: 12 }} onClick={reset}>Rematch</button>
              </motion.div>
            ) : (
              <span style={{ color: 'var(--text-dim)', fontFamily: 'var(--mono)', fontSize: '0.85rem' }}>
                {isAiTurn ? '🤖 AI is thinking...' : '👆 Your turn (X)'}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  )
}
