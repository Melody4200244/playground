import { useEffect, useRef, useState, useCallback } from 'react'

const GRID = 20
const CELL = 18
const W = GRID * CELL // 360

const DIR = { ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0],
               KeyW:[0,-1], KeyS:[0,1], KeyA:[-1,0], KeyD:[1,0] }

function rnd() { return Math.floor(Math.random() * GRID) }

function spawnFood(snake) {
  let pos
  do { pos = [rnd(), rnd()] }
  while (snake.some(s => s[0] === pos[0] && s[1] === pos[1]))
  return pos
}

function drawRoundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

export default function SnakeGame({ onCatMode }) {
  const canvasRef = useRef()
  const gameRef = useRef({
    snake: [[10,10],[9,10],[8,10]],
    dir: [1, 0],
    nextDir: [1, 0],
    food: [15, 10],
    score: 0,
    running: false,
  })
  const [phase, setPhase] = useState('idle') // idle, playing, over
  const [score, setScore] = useState(0)
  const [hi, setHi] = useState(() => +localStorage.getItem('snake-hi') || 0)
  const intervalRef = useRef(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const g = gameRef.current
    ctx.clearRect(0, 0, W, W)

    // Background grid
    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.015)'
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL)
      }
    }

    // Food glow
    const [fx, fy] = g.food
    const grd = ctx.createRadialGradient(fx*CELL+CELL/2, fy*CELL+CELL/2, 2, fx*CELL+CELL/2, fy*CELL+CELL/2, CELL)
    grd.addColorStop(0, 'rgba(255,107,107,0.9)')
    grd.addColorStop(1, 'rgba(255,107,107,0)')
    ctx.fillStyle = grd
    ctx.fillRect(fx*CELL-4, fy*CELL-4, CELL+8, CELL+8)
    drawRoundRect(ctx, fx*CELL+2, fy*CELL+2, CELL-4, CELL-4, 4, '#ff6b6b')

    // Snake
    g.snake.forEach(([sx, sy], i) => {
      const isHead = i === 0
      const ratio = i / g.snake.length
      const color = isHead
        ? '#00e5ff'
        : `hsl(${180 + ratio * 80}, 100%, ${60 - ratio * 20}%)`
      drawRoundRect(ctx, sx*CELL+1, sy*CELL+1, CELL-2, CELL-2, isHead ? 5 : 3, color)
      if (isHead) {
        // Eyes
        const eyeOffset = g.dir[0] !== 0 ? [0, g.dir[0] > 0 ? -4 : 4] : [g.dir[1] > 0 ? 4 : -4, 0]
        ctx.fillStyle = '#000'
        ctx.beginPath()
        ctx.arc(sx*CELL + CELL/2 + g.dir[0]*3 + eyeOffset[0], sy*CELL + CELL/2 + g.dir[1]*3 + eyeOffset[1], 2, 0, Math.PI*2)
        ctx.fill()
      }
    })
  }, [])

  const tick = useCallback(() => {
    const g = gameRef.current
    g.dir = g.nextDir
    const head = [g.snake[0][0] + g.dir[0], g.snake[0][1] + g.dir[1]]

    // Wall collision
    if (head[0] < 0 || head[0] >= GRID || head[1] < 0 || head[1] >= GRID) {
      endGame(); return
    }
    // Self collision
    if (g.snake.some(s => s[0] === head[0] && s[1] === head[1])) {
      endGame(); return
    }

    g.snake.unshift(head)
    if (head[0] === g.food[0] && head[1] === g.food[1]) {
      g.score++
      g.food = spawnFood(g.snake)
      setScore(g.score)
    } else {
      g.snake.pop()
    }
    draw()
  }, [draw])

  const endGame = useCallback(() => {
    clearInterval(intervalRef.current)
    const g = gameRef.current
    if (g.score > hi) {
      localStorage.setItem('snake-hi', g.score)
      setHi(g.score)
    }
    setPhase('over')
    onCatMode('idle')
  }, [hi, onCatMode])

  const startGame = () => {
    const g = gameRef.current
    g.snake = [[10,10],[9,10],[8,10]]
    g.dir = [1, 0]; g.nextDir = [1, 0]
    g.food = spawnFood(g.snake)
    g.score = 0
    setScore(0)
    setPhase('playing')
    draw()
  }

  useEffect(() => {
    if (phase !== 'playing') return
    const speed = Math.max(60, 130 - score * 5)
    intervalRef.current = setInterval(tick, speed)
    return () => clearInterval(intervalRef.current)
  }, [phase, score, tick])

  useEffect(() => {
    const onKey = (e) => {
      if (phase !== 'playing') return
      if (DIR[e.code]) {
        e.preventDefault()
        const [nx, ny] = DIR[e.code]
        const [cx, cy] = gameRef.current.dir
        if (nx !== -cx || ny !== -cy) gameRef.current.nextDir = [nx, ny]
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase])

  useEffect(() => { draw() }, [draw])

  const swipe = (dx, dy) => {
    const [cx, cy] = gameRef.current.dir
    const d = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]
    if (d[0] !== -cx || d[1] !== -cy) gameRef.current.nextDir = d
  }

  let touchStart = useRef(null)

  return (
    <div className="snake-wrap">
      <div className="game-hud">
        <span>Score <b style={{ color:'var(--accent2)' }}>{score}</b></span>
        <span>Best <b style={{ color:'var(--accent3)' }}>{hi}</b></span>
        <span style={{ fontSize:'0.75rem', color:'var(--text-dim)', fontFamily:'var(--mono)' }}>
          {phase === 'playing' ? 'WASD / Arrows' : ''}
        </span>
      </div>

      <div className="canvas-container" style={{ position:'relative' }}>
        <canvas
          ref={canvasRef}
          width={W} height={W}
          style={{ display:'block', borderRadius: 12, border:'1px solid var(--glass-border)', background:'rgba(5,5,21,0.8)' }}
          onTouchStart={e => { touchStart.current = [e.touches[0].clientX, e.touches[0].clientY] }}
          onTouchEnd={e => {
            if (!touchStart.current || phase !== 'playing') return
            const dx = e.changedTouches[0].clientX - touchStart.current[0]
            const dy = e.changedTouches[0].clientY - touchStart.current[1]
            swipe(dx, dy)
          }}
        />
        {phase !== 'playing' && (
          <div className="canvas-overlay">
            {phase === 'over' && <div className="overlay-title">💀 Game Over</div>}
            {phase === 'idle' && <div className="overlay-title">🐍 Snake</div>}
            {phase === 'over' && <div className="overlay-sub">Score: {score}</div>}
            <button className="btn btn-primary" onClick={startGame}>
              {phase === 'over' ? 'Play Again' : 'Start'}
            </button>
          </div>
        )}
      </div>

      {/* Mobile d-pad */}
      <div className="dpad">
        <button className="dpad-btn" onClick={() => { gameRef.current.nextDir = [0,-1] }}>▲</button>
        <div style={{ display:'flex', gap:4 }}>
          <button className="dpad-btn" onClick={() => { gameRef.current.nextDir = [-1,0] }}>◀</button>
          <button className="dpad-btn" onClick={() => { gameRef.current.nextDir = [1,0] }}>▶</button>
        </div>
        <button className="dpad-btn" onClick={() => { gameRef.current.nextDir = [0,1] }}>▼</button>
      </div>
    </div>
  )
}
