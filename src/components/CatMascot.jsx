import { motion, AnimatePresence } from 'framer-motion'

const CAT_COLOR = '#C4A882'
const EAR_INNER = '#F0B8B8'

const BUBBLES = {
  idle:    '// waiting for input...',
  typing:  'const magic = () => ✨',
  excited: 'YOU DID IT!! 🎉🎉',
  sleep:   'Zzz... 💤',
}

/* ── Cat SVG ─────────────────────────────────────────────── */
function CatSVG({ mode }) {
  const isTyping  = mode === 'typing'
  const isExcited = mode === 'excited'
  const isSleep   = mode === 'sleep'

  return (
    <svg
      width="110"
      height="130"
      viewBox="0 0 110 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.4))' }}
    >
      {/* Tail */}
      <motion.path
        d="M80 105 Q102 88 96 68 Q90 52 98 42"
        stroke={CAT_COLOR}
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
        animate={
          isExcited
            ? { pathLength: [1, 0.9, 1], rotate: [0, 20, -20, 0] }
            : { rotate: 0 }
        }
        style={{ transformOrigin: '80px 105px' }}
        transition={isExcited ? { duration: 0.4, repeat: Infinity, ease: 'easeInOut' } : {}}
        className={isExcited ? undefined : 'cat-tail'}
      />

      {/* Body */}
      <motion.g
        className="cat-body-group"
        animate={isExcited ? { scale: [1, 1.05, 1] } : {}}
        transition={isExcited ? { duration: 0.3, repeat: Infinity, ease: 'easeInOut' } : {}}
      >
        <ellipse cx="52" cy="93" rx="30" ry="32" fill={CAT_COLOR} />
      </motion.g>

      {/* Ears */}
      <polygon points="30,29 23,8 42,24" fill={CAT_COLOR} />
      <polygon points="74,29 81,8 62,24" fill={CAT_COLOR} />
      <polygon points="31,27 25,11 41,23" fill={EAR_INNER} />
      <polygon points="73,27 79,11 63,23" fill={EAR_INNER} />

      {/* Head */}
      <circle cx="52" cy="50" r="27" fill={CAT_COLOR} />

      {/* Eyes */}
      {isSleep ? (
        <>
          <path d="M41 50 Q44 46 47 50" stroke="#555" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M57 50 Q60 46 63 50" stroke="#555" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      ) : isExcited ? (
        <>
          <ellipse cx="42" cy="50" rx="7" ry="8" fill="white" />
          <ellipse cx="62" cy="50" rx="7" ry="8" fill="white" />
          <circle cx="42" cy="50" r="5.5" fill="#222" />
          <circle cx="62" cy="50" r="5.5" fill="#222" />
          <circle cx="44" cy="47.5" r="2" fill="white" />
          <circle cx="64" cy="47.5" r="2" fill="white" />
          {/* Star eyes */}
          <text x="36" y="54" fontSize="10" fill="#FFD700">✦</text>
          <text x="56" y="54" fontSize="10" fill="#FFD700">✦</text>
        </>
      ) : (
        <>
          <ellipse cx="42" cy="50" rx="7" ry="7" fill="white" />
          <ellipse cx="62" cy="50" rx="7" ry="7" fill="white" />
          <motion.g
            className="cat-eye"
            animate={isTyping ? { scaleY: [1, 0.1, 1] } : {}}
            transition={isTyping ? { duration: 0.2, repeat: Infinity, repeatDelay: 2.5 } : {}}
          >
            <circle cx="42" cy="50" r="4.5" fill="#333" />
            <circle cx="62" cy="50" r="4.5" fill="#333" />
            <circle cx="44" cy="48" r="1.5" fill="white" />
            <circle cx="64" cy="48" r="1.5" fill="white" />
          </motion.g>
        </>
      )}

      {/* Nose */}
      <ellipse cx="52" cy="59" rx="3" ry="2" fill={EAR_INNER} />

      {/* Mouth */}
      <path d="M49,61 Q52,65 55,61" stroke="#999" strokeWidth="1.5" fill="none" strokeLinecap="round" />

      {/* Whiskers left */}
      <line x1="18" y1="55" x2="44" y2="57" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" />
      <line x1="16" y1="61" x2="44" y2="61" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" />
      <line x1="18" y1="67" x2="44" y2="65" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" />

      {/* Whiskers right */}
      <line x1="60" y1="57" x2="86" y2="55" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" />
      <line x1="60" y1="61" x2="88" y2="61" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" />
      <line x1="60" y1="65" x2="86" y2="67" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" />

      {/* Laptop base */}
      <rect x="22" y="114" width="62" height="14" rx="4" fill="#2a2a3e" />
      {/* Laptop screen */}
      <rect x="24" y="98" width="58" height="38" rx="5" fill="#1a1a3e" />
      <rect x="27" y="101" width="52" height="32" rx="3" fill="#0d0d2a" />

      {/* Code on screen */}
      <text x="30" y="111" fontSize="5.5" fill="#00e5ff" fontFamily="monospace">const x = () =&gt; &#123;</text>
      <text x="30" y="119" fontSize="5.5" fill="#ff6bff" fontFamily="monospace">  return ✨magic</text>
      <text x="30" y="127" fontSize="5.5" fill="#00e5ff" fontFamily="monospace">&#125;</text>

      {/* Paws */}
      <motion.ellipse
        cx="34"
        cy="126"
        rx="13"
        ry="7"
        fill={CAT_COLOR}
        animate={isTyping ? { y: [0, -5, 0] } : {}}
        transition={isTyping ? { duration: 0.3, repeat: Infinity, ease: 'easeInOut' } : {}}
      />
      <motion.ellipse
        cx="70"
        cy="126"
        rx="13"
        ry="7"
        fill={CAT_COLOR}
        animate={isTyping ? { y: [-5, 0, -5] } : {}}
        transition={isTyping ? { duration: 0.3, repeat: Infinity, ease: 'easeInOut' } : {}}
      />

      {/* Excited sparkles */}
      {isExcited && (
        <>
          <motion.text
            x="85" y="30" fontSize="14"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.3, 0.5], y: [-5, -15, -25] }}
            transition={{ duration: 1, repeat: Infinity, ease: 'easeOut' }}
          >✨</motion.text>
          <motion.text
            x="5" y="40" fontSize="12"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5], y: [-5, -12, -20] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut', delay: 0.3 }}
          >⭐</motion.text>
        </>
      )}
    </svg>
  )
}

/* ── Exported component ──────────────────────────────────── */
export default function CatMascot({ mode = 'idle' }) {
  return (
    <div className="cat-wrapper">
      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          className="cat-bubble"
          initial={{ opacity: 0, y: 6, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          {BUBBLES[mode] ?? BUBBLES.idle}
        </motion.div>
      </AnimatePresence>

      <motion.div
        animate={mode === 'excited' ? { rotate: [-3, 3, -3] } : { rotate: 0 }}
        transition={mode === 'excited' ? { duration: 0.25, repeat: Infinity } : {}}
      >
        <CatSVG mode={mode} />
      </motion.div>
    </div>
  )
}
