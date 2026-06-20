import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ── Piece symbols ───────────────────────────────────────────
const SYM = {
  w: { k:'♔', q:'♕', r:'♖', b:'♗', n:'♘', p:'♙' },
  b: { k:'♚', q:'♛', r:'♜', b:'♝', n:'♞', p:'♟' },
}

// ── Board init ──────────────────────────────────────────────
function createBoard() {
  const board = Array(8).fill(null).map(() => Array(8).fill(null))
  const back = ['r','n','b','q','k','b','n','r']
  back.forEach((type, i) => {
    board[0][i] = { type, color: 'b' }
    board[7][i] = { type, color: 'w' }
    board[1][i] = { type: 'p', color: 'b' }
    board[6][i] = { type: 'p', color: 'w' }
  })
  return board
}

// ── Move helpers ────────────────────────────────────────────
function inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8 }

function slide(board, r, c, dirs) {
  const piece = board[r][c]
  const moves = []
  for (const [dr, dc] of dirs) {
    let nr = r + dr, nc = c + dc
    while (inBounds(nr, nc)) {
      if (!board[nr][nc]) { moves.push([nr, nc]) }
      else { if (board[nr][nc].color !== piece.color) moves.push([nr, nc]); break }
      nr += dr; nc += dc
    }
  }
  return moves
}

function rookMoves(board, r, c)   { return slide(board, r, c, [[0,1],[0,-1],[1,0],[-1,0]]) }
function bishopMoves(board, r, c) { return slide(board, r, c, [[1,1],[1,-1],[-1,1],[-1,-1]]) }
function queenMoves(board, r, c)  { return [...rookMoves(board, r, c), ...bishopMoves(board, r, c)] }

function knightMoves(board, r, c) {
  const piece = board[r][c]
  return [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]
    .map(([dr, dc]) => [r+dr, c+dc])
    .filter(([nr, nc]) => inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc].color !== piece.color))
}

function pawnMoves(board, r, c, ep) {
  const piece = board[r][c]
  const dir = piece.color === 'w' ? -1 : 1
  const start = piece.color === 'w' ? 6 : 1
  const moves = []
  if (inBounds(r+dir, c) && !board[r+dir][c]) {
    moves.push([r+dir, c])
    if (r === start && !board[r+2*dir][c]) moves.push([r+2*dir, c])
  }
  for (const dc of [-1, 1]) {
    const nr = r+dir, nc = c+dc
    if (inBounds(nr, nc)) {
      if (board[nr][nc] && board[nr][nc].color !== piece.color) moves.push([nr, nc])
      if (ep && nr === ep[0] && nc === ep[1]) moves.push([nr, nc])
    }
  }
  return moves
}

function kingMoves(board, r, c) {
  const piece = board[r][c]
  return [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]
    .map(([dr, dc]) => [r+dr, c+dc])
    .filter(([nr, nc]) => inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc].color !== piece.color))
}

function rawMoves(board, r, c, ep = null) {
  const p = board[r][c]
  if (!p) return []
  switch (p.type) {
    case 'p': return pawnMoves(board, r, c, ep)
    case 'r': return rookMoves(board, r, c)
    case 'n': return knightMoves(board, r, c)
    case 'b': return bishopMoves(board, r, c)
    case 'q': return queenMoves(board, r, c)
    case 'k': return kingMoves(board, r, c)
    default:  return []
  }
}

function applyMove(board, fr, fc, tr, tc) {
  const next = board.map(row => row.map(cell => cell ? { ...cell } : null))
  next[tr][tc] = next[fr][fc]
  next[fr][fc] = null
  // Pawn promotion auto-queen
  if (next[tr][tc]?.type === 'p' && (tr === 0 || tr === 7)) next[tr][tc].type = 'q'
  // En passant capture
  if (next[tr][tc]?.type === 'p' && fc !== tc && !board[tr][tc]) {
    next[fr][tc] = null
  }
  return next
}

function findKing(board, color) {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (board[r][c]?.type === 'k' && board[r][c]?.color === color) return [r, c]
  return null
}

function isAttacked(board, row, col, byColor, ep = null) {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = board[r][c]
      if (!p || p.color !== byColor) continue
      if (rawMoves(board, r, c, ep).some(([mr, mc]) => mr === row && mc === col)) return true
    }
  return false
}

function inCheck(board, color, ep = null) {
  const k = findKing(board, color)
  if (!k) return false
  return isAttacked(board, k[0], k[1], color === 'w' ? 'b' : 'w', ep)
}

function legalMoves(board, r, c, ep = null) {
  const p = board[r][c]
  if (!p) return []
  return rawMoves(board, r, c, ep).filter(([tr, tc]) => !inCheck(applyMove(board, r, c, tr, tc), p.color))
}

function addCastling(board, r, c, castleRights, moves) {
  const p = board[r][c]
  if (p?.type !== 'k' || inCheck(board, p.color)) return
  const row = p.color === 'w' ? 7 : 0
  if (r !== row || c !== 4) return
  const rights = castleRights[p.color]
  // Kingside
  if (rights.k && !board[row][5] && !board[row][6] &&
      board[row][7]?.type === 'r' && board[row][7]?.color === p.color &&
      !isAttacked(board, row, 5, p.color === 'w' ? 'b' : 'w') &&
      !isAttacked(board, row, 6, p.color === 'w' ? 'b' : 'w')) {
    moves.push([row, 6])
  }
  // Queenside
  if (rights.q && !board[row][3] && !board[row][2] && !board[row][1] &&
      board[row][0]?.type === 'r' && board[row][0]?.color === p.color &&
      !isAttacked(board, row, 3, p.color === 'w' ? 'b' : 'w') &&
      !isAttacked(board, row, 2, p.color === 'w' ? 'b' : 'w')) {
    moves.push([row, 2])
  }
}

function hasAnyLegal(board, color, ep) {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (board[r][c]?.color === color && legalMoves(board, r, c, ep).length > 0) return true
  return false
}

// ── Component ────────────────────────────────────────────────
export default function Chess({ onCatMode }) {
  const [board, setBoard]       = useState(createBoard)
  const [turn, setTurn]         = useState('w')
  const [sel, setSel]           = useState(null)   // [r,c]
  const [moves, setMoves]       = useState([])
  const [ep, setEp]             = useState(null)   // en passant target [r,c]
  const [castleRights, setCastleRights] = useState({ w:{k:true,q:true}, b:{k:true,q:true} })
  const [status, setStatus]     = useState('playing') // playing, check, checkmate, stalemate
  const [lastMove, setLastMove] = useState(null)
  const [captured, setCaptured] = useState({ w:[], b:[] })

  const reset = useCallback(() => {
    setBoard(createBoard())
    setTurn('w'); setSel(null); setMoves([]); setEp(null)
    setCastleRights({ w:{k:true,q:true}, b:{k:true,q:true} })
    setStatus('playing'); setLastMove(null); setCaptured({ w:[], b:[] })
  }, [])

  const handleClick = useCallback((r, c) => {
    if (status === 'checkmate' || status === 'stalemate') return
    const piece = board[r][c]

    // Move execution
    if (sel) {
      const isValid = moves.some(([mr, mc]) => mr === r && mc === c)
      if (isValid) {
        let nextBoard = applyMove(board, sel[0], sel[1], r, c)
        const selPiece = board[sel[0]][sel[1]]
        const newEp = selPiece.type === 'p' && Math.abs(r - sel[0]) === 2 ? [(r+sel[0])>>1, c] : null
        const newCap = { ...captured }

        if (board[r][c]) newCap[selPiece.color] = [...(newCap[selPiece.color]||[]), board[r][c]]

        // Castling rook move
        const newCR = { w:{...castleRights.w}, b:{...castleRights.b} }
        if (selPiece.type === 'k') {
          const row = selPiece.color === 'w' ? 7 : 0
          if (c === 6 && sel[1] === 4) { // Kingside
            nextBoard[row][5] = nextBoard[row][7]; nextBoard[row][7] = null
          }
          if (c === 2 && sel[1] === 4) { // Queenside
            nextBoard[row][3] = nextBoard[row][0]; nextBoard[row][0] = null
          }
          newCR[selPiece.color] = { k:false, q:false }
        }
        if (selPiece.type === 'r') {
          if (sel[1] === 7) newCR[selPiece.color].k = false
          if (sel[1] === 0) newCR[selPiece.color].q = false
        }

        const opp = turn === 'w' ? 'b' : 'w'
        const nowInCheck = inCheck(nextBoard, opp, newEp)
        const hasMoves   = hasAnyLegal(nextBoard, opp, newEp)
        const newStatus  = !hasMoves ? (nowInCheck ? 'checkmate' : 'stalemate') : nowInCheck ? 'check' : 'playing'
        if (newStatus === 'checkmate') onCatMode('excited')

        setBoard(nextBoard)
        setTurn(opp)
        setSel(null); setMoves([])
        setEp(newEp)
        setCastleRights(newCR)
        setStatus(newStatus)
        setLastMove([sel, [r, c]])
        setCaptured(newCap)
        return
      }
      // Re-select own piece
      if (piece?.color === turn) {
        const m = legalMoves(board, r, c, ep)
        const extra = [...m]; addCastling(board, r, c, castleRights, extra)
        setSel([r, c]); setMoves(extra)
      } else {
        setSel(null); setMoves([])
      }
      return
    }

    // Select piece
    if (piece?.color === turn) {
      const m = legalMoves(board, r, c, ep)
      const extra = [...m]; addCastling(board, r, c, castleRights, extra)
      setSel([r, c]); setMoves(extra)
      onCatMode('typing')
    }
  }, [board, turn, sel, moves, ep, castleRights, status, captured, onCatMode])

  const isLight = (r, c) => (r + c) % 2 === 0
  const isLastMove = (r, c) => lastMove && ((lastMove[0][0]===r&&lastMove[0][1]===c)||(lastMove[1][0]===r&&lastMove[1][1]===c))
  const isValid = (r, c) => moves.some(([mr, mc]) => mr === r && mc === c)

  return (
    <div className="chess-wrap">
      <div className="chess-info">
        <div className={`chess-turn ${turn}`}>
          {status === 'checkmate' ? `${turn === 'w' ? '⚫ Black' : '⚪ White'} wins by checkmate! ♟` :
           status === 'stalemate' ? '🤝 Stalemate — draw!' :
           status === 'check'     ? `${turn === 'w' ? '⚪ White' : '⚫ Black'} is in check! ⚠️` :
           `${turn === 'w' ? '⚪ White' : '⚫ Black'} to move`}
        </div>
        <div className="captured-row">
          <span>{captured.w.map(p => SYM.b[p.type]).join('')}</span>
          <span>{captured.b.map(p => SYM.w[p.type]).join('')}</span>
        </div>
      </div>

      <div className="chess-board-wrap">
        {/* Rank labels */}
        <div className="chess-labels-col">
          {[8,7,6,5,4,3,2,1].map(n => <div key={n} className="chess-lbl">{n}</div>)}
        </div>
        <div>
          <div className="chess-board">
            {board.map((row, r) => row.map((piece, c) => {
              const selected = sel && sel[0]===r && sel[1]===c
              const validDot = isValid(r, c)
              const capture  = validDot && !!board[r][c]
              const highlight = isLastMove(r, c)
              return (
                <div
                  key={`${r}-${c}`}
                  className={`chess-sq ${isLight(r,c)?'light':'dark'} ${selected?'sel':''} ${highlight?'hlast':''}`}
                  onClick={() => handleClick(r, c)}
                >
                  {piece && (
                    <motion.span
                      key={`${r}-${c}-${piece.type}-${piece.color}`}
                      className={`chess-piece ${piece.color}`}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.15 }}
                    >
                      {SYM[piece.color][piece.type]}
                    </motion.span>
                  )}
                  {validDot && !capture && <div className="valid-dot" />}
                  {capture && <div className="valid-ring" />}
                </div>
              )
            }))}
          </div>
          {/* File labels */}
          <div className="chess-labels-row">
            {['a','b','c','d','e','f','g','h'].map(l => <div key={l} className="chess-lbl">{l}</div>)}
          </div>
        </div>
      </div>

      <div style={{ display:'flex', gap:12, marginTop:12 }}>
        <button className="btn btn-outline" onClick={reset} style={{ fontSize:'0.85rem', padding:'8px 18px' }}>
          🔄 New Game
        </button>
        {(status === 'checkmate' || status === 'stalemate') && (
          <button className="btn btn-primary" onClick={reset} style={{ fontSize:'0.85rem', padding:'8px 18px' }}>
            Play Again ♟
          </button>
        )}
      </div>
    </div>
  )
}
