const SKILLS = [
  { label: 'React',       icon: '⚛️' },
  { label: 'TypeScript',  icon: '🔷' },
  { label: 'Node.js',     icon: '🟢' },
  { label: 'Python',      icon: '🐍' },
  { label: 'Three.js',    icon: '▲' },
  { label: 'CSS / GSAP',  icon: '🎨' },
  { label: 'PostgreSQL',  icon: '🐘' },
  { label: 'Docker',      icon: '🐳' },
  { label: 'Git',         icon: '🔀' },
  { label: 'Figma',       icon: '🎭' },
  { label: 'GraphQL',     icon: '🔗' },
  { label: 'Linux',       icon: '🐧' },
  { label: 'Rust',        icon: '🦀' },
  { label: 'Next.js',     icon: '🔲' },
]

// Duplicate for seamless loop
const DOUBLED = [...SKILLS, ...SKILLS]

export default function SkillsStrip({ onCatMode }) {
  return (
    <section className="skills-section">
      <span className="skills-label">// tech stack &amp; tools</span>
      <div
        className="skills-track-wrapper"
        onMouseEnter={() => onCatMode('typing')}
        onMouseLeave={() => onCatMode('idle')}
      >
        <div className="skills-track">
          {DOUBLED.map((skill, i) => (
            <div key={i} className="skill-chip">
              <span className="skill-icon">{skill.icon}</span>
              <span>{skill.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
