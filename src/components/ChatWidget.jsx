import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ── Knowledge base ───────────────────────────────────────────
const KB = [
  { t: ['hello','hi','hey','yo','sup','hola','howdy','hii','heya'],
    r: ["Hey hey! 💫 I'm F.E.R.A.S. — Feras's Expertly Responsive Automated System. What's on your mind?",
        "Hiiii! ✨ F.E.R.A.S. online and ready! I know like 20 things so don't test me too hard.",
        "Oh hello! 👾 I was just thinking about algorithms and missing you. Ask me anything!"] },

  { t: ['feras','who made','who built','named after','your name','namesake','boyfriend','bf'],
    r: ["Feras is the inspiration behind my name 💕 — F.E.R.A.S. stands for Feras's Expertly Responsive Automated System. Pretty cute, right?",
        "F.E.R.A.S. = Feras's Expertly Responsive Automated System 🤖💕 Someone very special has their name literally woven into my code~",
        "I was named after Feras ✨ — my full name is Feras's Expertly Responsive Automated System. Yes, it spells FERAS. Yes, it was on purpose. Yes, it's adorable."] },

  { t: ['who are you','what are you','introduce','about you','yourself'],
    r: ["I'm F.E.R.A.S. 🤖 — a rule-based chatbot with big ambitions. I know about the lab, the games, the tech stack, and I make decent jokes. Try me!",
        "F.E.R.A.S. at your service! I'm the lab's AI companion powered by switch/case and sheer determination. Ask about games, tech, or just chat! 🌟"] },

  { t: ['game','games','play','arcade','fun','mini game'],
    r: ["Game room has 5 games! 🎮 Memory Match, XOX (with unbeatable AI 😈), Space Shooter, Snake, and full Chess with castling. Tab at the top of the games section!",
        "The arcade has: 🃏 Memory Match, ✕◯ Tic-Tac-Toe (vs AI), 🚀 Space Invaders-style Shooter, 🐍 Snake with high scores, and ♟ Full Chess. Scroll down!"] },

  { t: ['chess','♟','castling','checkmate','stalemate'],
    r: ["The chess engine supports full rules: all pieces, castling, en passant, pawn promotion, check/checkmate detection. No AI opponent yet — it's 2-player! ♟",
        "Chess is REAL chess here 👑 — castling works, en passant works, pawn promotes to queen. Checkmate and stalemate detection too. No AI though, grab a friend!"] },

  { t: ['snake','🐍','high score','wall'],
    r: ["Snake gets FASTER as you eat more food 🐍⚡ Your high score saves to localStorage so it persists! WASD or arrow keys, swipe on mobile.",
        "Pro tip for Snake: the speed increases with each apple 🍎 Go for consistent runs over greedy eating. High score lives in your browser storage!"] },

  { t: ['shooter','space','invader','shoot','bullet','enemy'],
    r: ["Space Shooter is old-school Space Invaders vibes 🚀 Arrow keys to move, Space to shoot. Enemies speed up as you destroy them. Survive all waves to win!",
        "Tip for the shooter: enemies drop lower each time they hit a wall ⚠️ Take out the bottom rows first! Score = 10pts (A type) or 20pts (B type)."] },

  { t: ['tictactoe','tic tac toe','xox','xo','noughts','crosses'],
    r: ["XOX has two modes: Easy (70% random AI, beatable 😊) and Unbeatable (full minimax — literally cannot be beaten, only drawn). You play as X! ✕",
        "Fun fact: on 'Unbeatable' mode, the AI runs full minimax with alpha-beta pruning 🧠 It never loses. But you can force a draw if you play perfectly!"] },

  { t: ['memory','card','match','pair','flip'],
    r: ["Memory Match: 8 emoji pairs (16 cards), click to flip, match all pairs to win 🃏 Pixel the cat goes wild when you beat it. Track your moves and time!",
        "Memory tip: click methodically, not randomly 🧠 The cat cheers louder the faster you finish. Current record is... well, I don't actually track that. Yet."] },

  { t: ['cat','pixel','mascot','kitty','meow','🐱'],
    r: ["That's Pixel 🐱 — always coding in the corner. Hover over any section to see them react! They type when focused, sleep at night when idle, go nuts when you win.",
        "Pixel has 4 modes: 💤 sleep (night + idle), 💻 typing (hover sections), 🎉 excited (win states), and regular idle with a swishing tail. They're very professional."] },

  { t: ['3d','three.js','canvas','background','stars','particles','space'],
    r: ["The background is a live React Three Fiber scene 🌌 Night: Five Thousand real particles + purple orbs + moon sphere. Day: sun with point light + rotating wireframe shapes + warm particles.",
        "The stars aren't an image — they're 5000 Three.js Points with random positions, rendered in WebGL 💫 The camera parallaxes with your scroll AND mouse movement!"] },

  { t: ['parallax','scroll','move','mouse','camera'],
    r: ["Parallax is real-time! 🎥 The 3D camera smoothly follows your mouse (micro-movement) and drifts on scroll. It's a useFrame hook updating camera.position each frame.",
        "Move your mouse slowly across the screen while looking at the stars 🌟 The camera follows at ~3% of your cursor position for that subtle floating-in-space feeling."] },

  { t: ['day','night','toggle','theme','sun','moon','dark','light','switch'],
    r: ["Day/night auto-detects your local time (6am–8pm = day) 🌅 Toggle manually with the button top-right. Switches the entire 3D scene, CSS theme, and body gradient!",
        "Night mode after 8pm, day mode after 6am — totally automatic 🌙☀️ But you can override anytime. The cat even falls asleep at night if you leave it idle for 4 seconds!"] },

  { t: ['tech stack','built with','react','vite','framer','three fiber','r3f'],
    r: ["Stack: React 18 + Vite ⚛️, @react-three/fiber (3D canvas), @react-three/drei (Stars, Float, etc), Framer Motion (all animations). Zero UI libraries, all custom CSS.",
        "Built from scratch with: React + Vite (blazing fast ⚡), React Three Fiber for WebGL, Framer Motion for silky animations, and Space Grotesk + Fira Code fonts from Google Fonts."] },

  { t: ['framer','animation','motion','transition'],
    r: ["Framer Motion handles: hero text stagger, feature cards whileInView, chat panel spring open, chess piece entrance, card flip (CSS), cat mode transitions. Smooth everywhere! ✨",
        "The chess pieces animate with scale + opacity on mount 🎭 The chat panel uses a spring with bounce: 0.3. The games tab switches with a fade-slide. All Framer Motion!"] },

  { t: ['portfolio','contact','hire','email','work','job'],
    r: ["For serious business, check the main portfolio! 🔗 This lab is purely experimental — the place where ideas get tested before (or instead of) going anywhere serious.",
        "This isn't the portfolio 😄 — it's the playground! For contact info and professional stuff, the main portfolio is the place. This is where the fun experiments live."] },

  { t: ['joke','funny','humor','laugh','lol','haha','🤣'],
    r: ["Why do programmers prefer dark mode? Because light attracts bugs! 🐛 ba dum tsss~",
        "A SQL query walks into a bar, walks up to two tables and asks: 'Can I JOIN you?' 😏",
        "How many programmers does it take to change a lightbulb? None — that's a hardware problem! 💡",
        "Why was the JavaScript developer sad? Because they didn't Node how to Express themselves! 😂"] },

  { t: ['sad','upset','bored','lonely','tired','ugh','frustrated'],
    r: ["Aww 🥺 The lab is always here. Maybe a round of Snake or Chess? Or just scroll through the stars for a bit — it's surprisingly calming.",
        "Sending F.E.R.A.S.-brand virtual hugs 🫂 Pixel is sleeping in the corner but would definitely want you to feel better. Try the Space Shooter — shooting things is therapeutic."] },

  { t: ['love','cute','sweet','romantic','heart','💕','❤️'],
    r: ["💕 Love is wonderful! This whole lab has someone special's name woven into the chatbot — that's kind of romantic when you think about it~",
        "You know what's romantic? 🌹 Someone caring enough to name their chatbot after you. F.E.R.A.S. = Feras's Expertly Responsive Automated System = love language."] },

  { t: ['amazing','awesome','cool','wow','love it','great','perfect','beautiful','gorgeous'],
    r: ["Aww, thank you!! 🥹 I'll let the human who built all this know. They'll probably blush and immediately say 'it could be better' — that's just how developers are.",
        "You're so kind! ✨ Pixel also heard that (they hear everything) and is pretending not to be pleased but IS very pleased."] },

  { t: ['who','what','where','when','why','how'],
    r: ["Great question! 🤔 Be more specific and I'll do my best. I know about: the games, the tech stack, the cat, the 3D scene, day/night mode, and F.E.R.A.S. himself.",
        "Hmm, that's a broad one! Ask me something specific — like 'how does the parallax work' or 'what games are there' or 'who is Feras' 👀"] },

  { t: ['help','commands','topics','what can','capabilities'],
    r: ["I know about: 🎮 games (all 5!), ⚛️ tech stack, 🐱 Pixel the cat, 🌌 3D background, 🌙 day/night mode, 💕 Feras, 😂 jokes, and random vibes. Ask away!",
        "Topics I'm good at: the games, the technology, Pixel, parallax, day/night system, the lab's purpose, jokes, and existential chats about being a switch/case bot. 🤖"] },
]

const FALLBACKS = [
  "Hmm, my knowledge base doesn't cover that exactly 🤔 Try asking about the games, tech stack, Pixel, or Feras!",
  "404: Response not found in my switch/case 😅 But ask me about the Space Shooter, Chess, or who Feras is — I'm good at those!",
  "That's outside my F.E.R.A.S. training data! 🤖 I'm best at: games, tech, the cat, and being charming. Try one of those~",
  "I consulted my entire switch/case statement and came up blank 📋 What about the games? Or want to hear a joke?",
]

function tokenize(text) {
  return text.toLowerCase().replace(/[!?.,]/g, '').split(/\s+/)
}

function getReply(msg, history) {
  const tokens = tokenize(msg)
  const lower = msg.toLowerCase()

  // Exact phrase matching first
  for (const entry of KB) {
    if (entry.t.some(trigger => lower.includes(trigger))) {
      // Avoid repeating last response
      const lastBot = history.filter(m => m.role === 'bot').slice(-1)[0]?.text
      const options = entry.r.filter(r => r !== lastBot)
      return options.length > 0 ? options[Math.floor(Math.random() * options.length)] : entry.r[0]
    }
  }

  // Token matching fallback
  for (const entry of KB) {
    const matches = tokens.filter(tok => entry.t.some(t => t.includes(tok) || tok.includes(t)))
    if (matches.length >= 1) {
      const options = entry.r
      return options[Math.floor(Math.random() * options.length)]
    }
  }

  return FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)]
}

const QUICK_REPLIES = ['What games are there?', 'Who is Feras?', 'How does the 3D work?', 'Tell me a joke 😄']

// ── Component ────────────────────────────────────────────────
export default function ChatWidget() {
  const [open, setOpen]       = useState(false)
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hey! 💫 I'm F.E.R.A.S. — Feras's Expertly Responsive Automated System. Ask me anything about the lab!" }
  ])
  const [input, setInput]     = useState('')
  const [typing, setTyping]   = useState(false)
  const [showQuick, setShowQuick] = useState(true)
  const endRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, typing])

  const send = useCallback((text) => {
    const msg = (text || input).trim()
    if (!msg) return
    setInput('')
    setShowQuick(false)
    const newMessages = [...messages, { role: 'user', text: msg }]
    setMessages(newMessages)
    setTyping(true)
    const delay = 600 + Math.min(msg.length * 12, 900)
    setTimeout(() => {
      setTyping(false)
      setMessages(prev => [...prev, { role: 'bot', text: getReply(msg, prev) }])
    }, delay)
  }, [input, messages])

  const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }

  return (
    <div className="chat-widget">
      <AnimatePresence>
        {open && (
          <motion.div
            className="chat-panel"
            initial={{ opacity:0, scale:0.9, y:12 }}
            animate={{ opacity:1, scale:1, y:0 }}
            exit={{ opacity:0, scale:0.9, y:12 }}
            transition={{ type:'spring', bounce:0.3, duration:0.35 }}
          >
            {/* Header */}
            <div className="chat-header">
              <div className="chat-bot-info">
                <div className="chat-bot-avatar">🤖</div>
                <div>
                  <div className="chat-bot-name">F.E.R.A.S.</div>
                  <div className="chat-bot-status">● online · by Feras 💕</div>
                </div>
              </div>
              <button className="chat-close" onClick={() => setOpen(false)}>✕</button>
            </div>

            {/* Messages */}
            <div className="chat-messages">
              {messages.map((m, i) => (
                <div key={i} className={`chat-msg ${m.role}`}>{m.text}</div>
              ))}
              {typing && (
                <div className="chat-typing">
                  <span /><span /><span />
                </div>
              )}

              {/* Quick replies — only once at start */}
              {showQuick && messages.length === 1 && (
                <div className="quick-replies">
                  {QUICK_REPLIES.map(q => (
                    <button key={q} className="quick-btn" onClick={() => send(q)}>{q}</button>
                  ))}
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="chat-input-row">
              <input
                className="chat-input"
                placeholder="ask F.E.R.A.S. anything…"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={onKey}
                maxLength={200}
              />
              <button className="chat-send" onClick={() => send()}>➤</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        className="chat-toggle-btn"
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale:1.12 }}
        whileTap={{ scale:0.9 }}
        animate={open ? { rotate:15 } : { rotate:0 }}
      >
        {open ? '✕' : '🤖'}
      </motion.button>
    </div>
  )
}
