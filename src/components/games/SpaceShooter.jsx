import { useEffect, useRef, useState, useCallback } from 'react'

const CW = 420, CH = 520, PS = 4 // canvas width, height, pixel scale

const SPRITES = {
  player: [
    [0,0,1,0,0],
    [0,0,1,0,0],
    [0,1,1,1,0],
    [1,1,1,1,1],
    [1,0,1,0,1],
  ],
  enemyA: [
    [0,1,0,1,0],
    [1,1,1,1,1],
    [1,0,1,0,1],
    [0,1,0,1,0],
    [1,0,0,0,1],
  ],
  enemyB: [
    [0,0,1,0,0],
    [0,1,1,1,0],
    [1,1,0,1,1],
    [1,1,1,1,1],
    [0,1,0,1,0],
  ],
  boss: [
    [1,0,1,0,1,0,1],
    [1,1,1,1,1,1,1],
    [0,1,1,1,1,1,0],
    [1,1,0,1,0,1,1],
    [1,0,1,1,1,0,1],
  ],
}

function spr(ctx, name, x, y, color) {
  const s = SPRITES[name]
  ctx.fillStyle = color
  s.forEach((row, r) => row.forEach((on, c) => {
    if (on) ctx.fillRect(x + c*PS, y + r*PS, PS-1, PS-1)
  }))
}

function initEnemies() {
  const list = []
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      list.push({ x: 20 + col*50, y: 40 + row*44, alive: true, type: row < 2 ? 'enemyB' : 'enemyA' })
    }
  }
  return list
}

export default function SpaceShooter({ onCatMode }) {
  const canvasRef = useRef()
  const [phase, setPhase] = useState('idle')
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [hiScore, setHiScore] = useState(() => +localStorage.getItem('shooter-hi') || 0)
  const rafRef = useRef(null)

  const G = useRef({
    player: { x: CW/2 - 10, y: CH - 50, vx: 0 },
    enemies: [],
    bullets: [],
    enemyBullets: [],
    explosions: [],
    score: 0,
    lives: 3,
    dir: 1,
    enemySpeed: 0.6,
    lastEShot: 0,
    lastPShot: 0,
    keys: {},
    phase: 'idle',
    levelTimer: 0,
  })

  const drawStarfield = useCallback((ctx, t) => {
    ctx.fillStyle = '#050515'
    ctx.fillRect(0, 0, CW, CH)
    // Static stars
    const stars = [[23,45],[67,112],[150,30],[300,80],[380,200],[100,300],[250,400],[40,480],[390,350],[200,250]]
    stars.forEach(([x,y]) => {
      const blink = 0.5 + 0.5 * Math.sin(t * 0.003 + x)
      ctx.fillStyle = `rgba(255,255,255,${blink * 0.6})`
      ctx.fillRect(x, y, 2, 2)
    })
    // Grid scanlines
    ctx.fillStyle = 'rgba(0,229,255,0.02)'
    for (let y = 0; y < CH; y += 20) ctx.fillRect(0, y, CW, 1)
  }, [])

  const draw = useCallback((timestamp) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const g = G.current
    ctx.imageSmoothingEnabled = false

    drawStarfield(ctx, timestamp)

    // HUD
    ctx.fillStyle = 'rgba(0,229,255,0.12)'
    ctx.fillRect(0, 0, CW, 26)
    ctx.font = `bold 11px 'Fira Code', monospace`
    ctx.fillStyle = '#00e5ff'
    ctx.fillText(`SCORE: ${g.score}`, 10, 17)
    ctx.fillStyle = '#ff6b6b'
    ctx.fillText(`LIVES: ${'♥ '.repeat(g.lives)}`, CW - 120, 17)
    ctx.fillStyle = '#9370db'
    ctx.fillText(`HI: ${hiScore}`, CW/2 - 25, 17)

    // Player
    const pp = g.player
    spr(ctx, 'player', pp.x, pp.y, '#00e5ff')
    // Engine glow
    ctx.fillStyle = 'rgba(0,229,255,0.4)'
    ctx.fillRect(pp.x + PS*2, pp.y + PS*5 + 2, PS, 4 + Math.random()*4)

    // Enemies
    g.enemies.forEach(e => {
      if (!e.alive) return
      const col = e.type === 'enemyB' ? '#ff6bff' : '#9370db'
      spr(ctx, e.type, e.x, e.y, col)
    })

    // Player bullets
    g.bullets.forEach(b => {
      ctx.fillStyle = '#00ffaa'
      ctx.shadowBlur = 8; ctx.shadowColor = '#00ffaa'
      ctx.fillRect(b.x, b.y, 3, 10)
      ctx.shadowBlur = 0
    })

    // Enemy bullets
    g.enemyBullets.forEach(b => {
      ctx.fillStyle = '#ff6b6b'
      ctx.shadowBlur = 6; ctx.shadowColor = '#ff6b6b'
      ctx.fillRect(b.x, b.y, 3, 8)
      ctx.shadowBlur = 0
    })

    // Explosions
    g.explosions = g.explosions.filter(e => e.frame < 12)
    g.explosions.forEach(ex => {
      const r = ex.frame * 2.5
      const alpha = 1 - ex.frame / 12
      ctx.strokeStyle = `rgba(255, ${150 - ex.frame*12}, 50, ${alpha})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(ex.x, ex.y, r, 0, Math.PI * 2)
      ctx.stroke()
      if (ex.frame > 2) {
        ctx.strokeStyle = `rgba(255, 220, 50, ${alpha * 0.5})`
        ctx.arc(ex.x, ex.y, r * 1.5, 0, Math.PI * 2)
        ctx.stroke()
      }
      ex.frame++
    })

    // Bottom barrier line
    ctx.fillStyle = 'rgba(0,229,255,0.15)'
    ctx.fillRect(0, CH - 30, CW, 1)
  }, [drawStarfield, hiScore])

  const update = useCallback((timestamp) => {
    const g = G.current
    const dt = 16

    // Player movement
    if (g.keys['ArrowLeft'] || g.keys['KeyA']) g.player.x = Math.max(0, g.player.x - 4)
    if (g.keys['ArrowRight'] || g.keys['KeyD']) g.player.x = Math.min(CW - 20, g.player.x + 4)

    // Player shoot
    if ((g.keys['Space'] || g.keys['ArrowUp']) && timestamp - g.lastPShot > 280) {
      g.bullets.push({ x: g.player.x + 8, y: g.player.y })
      g.lastPShot = timestamp
    }

    // Move bullets
    g.bullets = g.bullets.filter(b => b.y > -10)
    g.bullets.forEach(b => b.y -= 8)
    g.enemyBullets = g.enemyBullets.filter(b => b.y < CH)
    g.enemyBullets.forEach(b => b.y += 4)

    // Move enemies
    const alive = g.enemies.filter(e => e.alive)
    if (alive.length === 0) { g.phase = 'win'; setPhase('win'); onCatMode('excited'); return }

    const maxX = Math.max(...alive.map(e => e.x))
    const minX = Math.min(...alive.map(e => e.x))
    const spd = g.enemySpeed * (1 + (32 - alive.length) * 0.05)

    if (maxX > CW - 30 || minX < 4) {
      g.dir *= -1
      alive.forEach(e => e.y += 10)
      g.enemySpeed = Math.min(g.enemySpeed * 1.1, 3)
    }
    alive.forEach(e => e.x += spd * g.dir)

    // Enemy reaches player row
    if (alive.some(e => e.y + PS*5 >= g.player.y - 10)) {
      g.phase = 'gameover'; setPhase('gameover'); return
    }

    // Enemy random shoot
    if (timestamp - g.lastEShot > 1200 - alive.length * 20) {
      const shooter = alive[Math.floor(Math.random() * alive.length)]
      g.enemyBullets.push({ x: shooter.x + 8, y: shooter.y + PS*5 })
      g.lastEShot = timestamp
    }

    // Bullet-enemy collision
    g.bullets = g.bullets.filter(bullet => {
      const hit = g.enemies.find(e => e.alive &&
        bullet.x >= e.x - 2 && bullet.x <= e.x + PS*5 + 2 &&
        bullet.y >= e.y - 2 && bullet.y <= e.y + PS*5 + 2
      )
      if (hit) {
        hit.alive = false
        g.explosions.push({ x: hit.x + PS*2.5, y: hit.y + PS*2.5, frame: 0 })
        g.score += hit.type === 'enemyB' ? 20 : 10
        setScore(g.score)
        if (g.score > hiScore) { localStorage.setItem('shooter-hi', g.score); setHiScore(g.score) }
        return false
      }
      return true
    })

    // Enemy bullet - player collision
    const pp = g.player
    g.enemyBullets = g.enemyBullets.filter(b => {
      if (b.x >= pp.x && b.x <= pp.x + PS*5 && b.y >= pp.y && b.y <= pp.y + PS*5) {
        g.explosions.push({ x: pp.x + 10, y: pp.y + 10, frame: 0 })
        g.lives--
        setLives(g.lives)
        if (g.lives <= 0) { g.phase = 'gameover'; setPhase('gameover') }
        return false
      }
      return true
    })
  }, [hiScore, onCatMode])

  const loop = useCallback((timestamp) => {
    if (G.current.phase !== 'playing') return
    update(timestamp)
    draw(timestamp)
    rafRef.current = requestAnimationFrame(loop)
  }, [update, draw])

  const start = () => {
    const g = G.current
    g.enemies = initEnemies()
    g.bullets = []; g.enemyBullets = []; g.explosions = []
    g.player = { x: CW/2 - 10, y: CH - 50 }
    g.score = 0; g.lives = 3; g.dir = 1; g.enemySpeed = 0.6; g.keys = {}
    g.phase = 'playing'
    setScore(0); setLives(3); setPhase('playing')
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(loop)
  }

  useEffect(() => {
    const down = (e) => {
      G.current.keys[e.code] = true
      if (['Space','ArrowUp','ArrowDown'].includes(e.code) && G.current.phase === 'playing') e.preventDefault()
    }
    const up = (e) => { G.current.keys[e.code] = false }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    // Initial draw
    const canvas = canvasRef.current
    if (canvas) draw(0)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      cancelAnimationFrame(rafRef.current)
    }
  }, [draw])

  return (
    <div className="shooter-wrap">
      <div style={{ position:'relative' }}>
        <canvas
          ref={canvasRef}
          width={CW} height={CH}
          style={{ display:'block', borderRadius:12, border:'1px solid var(--glass-border)', imageRendering:'pixelated' }}
        />
        {phase !== 'playing' && (
          <div className="canvas-overlay">
            {phase === 'idle' && <div className="overlay-title">🚀 Space Shooter</div>}
            {phase === 'gameover' && <div className="overlay-title" style={{color:'#ff6b6b'}}>💥 GAME OVER</div>}
            {phase === 'win' && <div className="overlay-title" style={{color:'#00ffaa'}}>🎉 YOU WIN!</div>}
            {(phase === 'gameover' || phase === 'win') && (
              <div className="overlay-sub mono">Score: {score}</div>
            )}
            {phase === 'idle' && (
              <div className="overlay-sub" style={{textAlign:'center',maxWidth:240}}>
                Arrow keys / WASD to move<br/>Space to shoot
              </div>
            )}
            <button className="btn btn-primary" onClick={start}>
              {phase === 'idle' ? 'Launch 🚀' : 'Play Again'}
            </button>
          </div>
        )}
      </div>

      {/* Mobile controls */}
      <div className="shooter-controls">
        <button className="dpad-btn"
          onPointerDown={() => { G.current.keys['ArrowLeft'] = true }}
          onPointerUp={() => { G.current.keys['ArrowLeft'] = false }}>◀</button>
        <button className="dpad-btn shoot-btn"
          onPointerDown={() => { G.current.keys['Space'] = true }}
          onPointerUp={() => { G.current.keys['Space'] = false }}>🔫</button>
        <button className="dpad-btn"
          onPointerDown={() => { G.current.keys['ArrowRight'] = true }}
          onPointerUp={() => { G.current.keys['ArrowRight'] = false }}>▶</button>
      </div>
    </div>
  )
}
