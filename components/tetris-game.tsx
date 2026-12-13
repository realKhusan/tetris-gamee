'use client'

import { useEffect, useReducer } from 'react'
import { ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUp, Blocks, Keyboard, Pause, Play, RotateCcw, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fits, gameReducer, HEIGHT, initialGame, SHAPES, WIDTH, type Action, type Piece } from '@/lib/tetris'

function MiniPiece({ kind }: { kind: number }) {
  const shape = SHAPES[kind]
  return <div className="mini-piece" style={{ gridTemplateColumns: `repeat(${shape[0].length}, 22px)` }} aria-label="Keyingi shakl">
    {shape.flatMap((row, y) => row.map((cell, x) => <span key={`${x}-${y}`} className={cell ? `mini-cell block-${kind}` : 'mini-empty'} />))}
  </div>
}

function Board({ board, piece }: { board: number[][]; piece: Piece }) {
  const display = board.map(row => [...row])
  let ghost = { ...piece }
  while (fits(board, { ...ghost, y: ghost.y + 1 })) ghost = { ...ghost, y: ghost.y + 1 }
  ghost.shape.forEach((row, y) => row.forEach((cell, x) => { if (cell && ghost.y + y >= 0) display[ghost.y + y][ghost.x + x] = -1 }))
  piece.shape.forEach((row, y) => row.forEach((cell, x) => { if (cell && piece.y + y >= 0) display[piece.y + y][piece.x + x] = piece.kind + 1 }))
  return <div className="board-grid" role="img" aria-label="Tetris o‘yin maydoni, 10 ustun va 20 qator">
    {display.flatMap((row, y) => row.map((cell, x) => <span key={`${x}-${y}`} className={`board-cell ${cell === -1 ? 'ghost-cell' : cell > 0 ? `filled-cell block-${cell - 1}` : ''}`} />))}
  </div>
}

const controls = [
  { keys: ['←', '→'], label: 'Harakatlanish' },
  { keys: ['↑'], label: 'Aylantirish' },
  { keys: ['↓'], label: 'Tezlashtirish' },
  { keys: ['SPACE'], label: 'Darhol tushirish' },
]

export function TetrisGame() {
  const [game, dispatch] = useReducer(gameReducer, undefined, initialGame)
  const level = Math.floor(game.lines / 20) + 1
  useEffect(() => {
    if (game.status !== 'playing') return
    const timer = window.setInterval(() => dispatch('tick'), Math.max(100, 800 - (level - 1) * 65))
    return () => window.clearInterval(timer)
  }, [game.status, level])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const actions: Record<string, Action> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down', ArrowUp: 'rotate', ' ': 'drop', p: 'pause', P: 'pause' }
      const action = actions[event.key]
      if (action) { event.preventDefault(); dispatch(action) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return <div className="app-shell">
    <header className="site-header"><div className="header-inner"><div className="brand"><span className="brand-mark"><Blocks size={19} strokeWidth={2.3} /></span><span>block<span className="brand-muted">/</span>space</span></div><span className="header-note">Klassik o‘yin. Yangicha ko‘rinish.</span><span className="header-badge"><span className="status-dot" /> O‘YNASHGA TAYYOR</span></div></header>
    <main className="main-wrap">
      <div className="game-layout">
        <section className="game-card" aria-label="Tetris o‘yini">
          <div className="card-top"><div className="card-title"><span className="tiny-grid"><i /><i /><i /><i /></span><div><strong>TETRIS</strong><span>CLASSIC MODE</span></div></div><div className="game-live"><span className="status-dot" /> {game.status === 'playing' ? 'O‘YIN DAVOM ETMOQDA' : game.status === 'paused' ? 'TO‘XTATILDI' : 'CLASSIC'}</div></div>
          <div className="board-frame"><Board board={game.board} piece={game.piece} />
            {game.status !== 'playing' && <div className="board-overlay"><div className="overlay-symbol"><Blocks size={25} /></div><strong>{game.status === 'ready' ? 'O‘yinga tayyormisiz?' : game.status === 'paused' ? 'Biroz tanaffus.' : 'O‘yin tugadi.'}</strong><span>{game.status === 'ready' ? 'Boshlash uchun tugmani bosing' : game.status === 'paused' ? 'Davom etishga tayyor bo‘lsangiz' : `Siz ${game.score} ball to‘pladingiz`}</span><Button onClick={() => dispatch(game.status === 'ready' ? 'start' : game.status === 'paused' ? 'pause' : 'restart')}><Play data-icon="inline-start" fill="currentColor" />{game.status === 'ready' ? 'O‘yinni boshlash' : game.status === 'paused' ? 'Davom etish' : 'Qayta o‘ynash'}</Button></div>}
          </div>
          <div className="card-bottom"><span><span className="bottom-dot" /> BLOCKSPACE ARCADE</span><span>10 × 20 GRID</span></div>
        </section>
        <aside className="sidebar" aria-label="O‘yin ma’lumotlari">
          <section className="side-card score-card"><div className="side-heading"><span>NATIJA</span><span className="small-icon">↗</span></div><div className="score-number" aria-live="polite">{game.score.toLocaleString('en-US').padStart(5, '0')}</div><div className="score-sub">UMUMIY BALL</div><div className="stats-row"><div><span>DARAJA</span><strong>{String(level).padStart(2, '0')}</strong></div><div><span>QATORLAR</span><strong>{String(game.lines).padStart(2, '0')}</strong></div></div></section>
          <section className="side-card next-card"><div className="side-heading"><span>KEYINGI SHAKL</span><span className="side-index">01 / 01</span></div><div className="next-preview"><MiniPiece kind={game.next} /></div><p>Keyingi yurishingizni rejalashtiring.</p></section>
          <section className="side-card controls-card"><div className="side-heading"><span>BOSHQARUV</span><Keyboard size={16} /></div><div className="control-list">{controls.map(control => <div className="control-row" key={control.label}><span>{control.label}</span><div>{control.keys.map(key => <kbd key={key}>{key}</kbd>)}</div></div>)}</div></section>
          <div className="action-row"><Button variant="outline" onClick={() => dispatch('restart')}><RotateCcw data-icon="inline-start" /> Qayta boshlash</Button><Button variant="outline" onClick={() => dispatch('pause')} disabled={game.status === 'ready' || game.status === 'over'} aria-label={game.status === 'paused' ? 'Davom etish' : 'Pauza'}>{game.status === 'paused' ? <Play /> : <Pause />}</Button></div>
        </aside>
      </div>
      <MiniPiece kind={6} />
      <MiniPiece kind={5} />
      <MiniPiece kind={4} />
      <MiniPiece kind={3} />
      <MiniPiece kind={2} />
      <MiniPiece kind={1} />
      <div className="mobile-controls" aria-label="Mobil boshqaruv"><Button variant="outline" onClick={() => dispatch('left')} aria-label="Chapga"><ArrowLeft /></Button><Button variant="outline" onClick={() => dispatch('right')} aria-label="O‘ngga"><ArrowRight /></Button><Button variant="outline" onClick={() => dispatch('rotate')} aria-label="Aylantirish"><ArrowUp /></Button><Button variant="outline" onClick={() => dispatch('down')} aria-label="Pastga"><ArrowDown /></Button><Button variant="outline" onClick={() => dispatch('drop')} aria-label="Darhol tushirish"><ArrowDownToLine /></Button></div>
      <footer><span>© 2026 BLOCKSPACE <span className="footer-divider">/</span> BIR BLOKDA BIR OLAM</span><span><Volume2 size={14} /> OVOZSIZ REJIM</span></footer>
    </main>
  </div>
}
