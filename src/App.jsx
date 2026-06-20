import { useState, useEffect, useCallback } from 'react'
import Scene3D        from './components/Scene3D'
import Hero           from './components/Hero'
import SkillsStrip    from './components/SkillsStrip'
import AboutSection   from './components/AboutSection'
import GamesSection   from './components/GamesSection'
import CatMascot      from './components/CatMascot'
import ChatWidget     from './components/ChatWidget'
import DayNightToggle from './components/DayNightToggle'

function isCurrentlyDay() {
  const h = new Date().getHours()
  return h >= 6 && h < 20
}

export default function App() {
  const [isDay, setIsDay]       = useState(isCurrentlyDay)
  const [catMode, setCatMode]   = useState('idle')

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDay ? 'day' : 'night')
    document.body.style.background = isDay
      ? 'linear-gradient(180deg, #87ceeb 0%, #b8e4f4 50%, #e0f7fa 100%)'
      : 'linear-gradient(180deg, #050515 0%, #0d0820 50%, #050515 100%)'
  }, [isDay])

  // Cat sleeps at night when idle
  useEffect(() => {
    if (!isDay && catMode === 'idle') {
      const t = setTimeout(() => setCatMode('sleep'), 4000)
      return () => clearTimeout(t)
    }
    if (isDay && catMode === 'sleep') setCatMode('idle')
  }, [isDay, catMode])

  const onCatMode = useCallback((mode) => {
    setCatMode(mode)
    // Reset sleep timer on any interaction
    if (mode !== 'sleep') return
  }, [])

  const handleSectionHover = useCallback((mode) => {
    if (catMode !== 'excited') setCatMode(mode)
  }, [catMode])

  return (
    <>
      {/* 3D Background */}
      <Scene3D isDay={isDay} />

      {/* Fixed UI */}
      <nav className="navbar">
        <div className="nav-logo">
          &lt;<span>lab</span> /&gt;
        </div>
        <div className="nav-right">
          <DayNightToggle
            isDay={isDay}
            onToggle={() => {
              setIsDay(d => !d)
              setCatMode('idle')
            }}
          />
        </div>
      </nav>

      <CatMascot mode={catMode} />
      <ChatWidget />

      {/* Scrollable content */}
      <main className="content">
        <Hero
          isDay={isDay}
          onCatMode={(m) => handleSectionHover(m)}
        />

        <div className="divider" />

        <SkillsStrip onCatMode={(m) => handleSectionHover(m)} />

        <div className="divider" />

        <AboutSection onCatMode={(m) => handleSectionHover(m)} />

        <div className="divider" />

        <GamesSection onCatMode={(m) => setCatMode(m)} />

        <footer className="footer">
          <p>
            built with ⚡ React, Three.js &amp; Framer Motion ·{' '}
            <a href="#top">back to top ↑</a>
          </p>
        </footer>
      </main>
    </>
  )
}
