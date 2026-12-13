export const WIDTH = 10
export const HEIGHT = 20

export const SHAPES = [
  [[1, 1, 1, 1]],
  [[1, 1], [1, 1]],
  [[0, 1, 0], [1, 1, 1]],
  [[1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [1, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  [[1, 1, 0], [0, 1, 1]],
]

export type Piece = { shape: number[][]; kind: number; x: number; y: number }
export type Game = { board: number[][]; piece: Piece; next: number; score: number; lines: number; status: 'ready' | 'playing' | 'paused' | 'over' }
export type Action = 'start' | 'pause' | 'restart' | 'left' | 'right' | 'down' | 'rotate' | 'drop' | 'tick'

const emptyBoard = () => Array.from({ length: HEIGHT }, () => Array<number>(WIDTH).fill(0))
const randomKind = () => Math.floor(Math.random() * SHAPES.length)
const makePiece = (kind: number): Piece => ({ shape: SHAPES[kind], kind, x: Math.floor((WIDTH - SHAPES[kind][0].length) / 2), y: 0 })
export const initialGame = (): Game => ({ board: emptyBoard(), piece: makePiece(2), next: 4, score: 0, lines: 0, status: 'ready' })

export function fits(board: number[][], piece: Piece): boolean {
  return piece.shape.every((row, y) => row.every((cell, x) => {
    if (!cell) return true
    const px = piece.x + x
    const py = piece.y + y
    return px >= 0 && px < WIDTH && py < HEIGHT && (py < 0 || !board[py][px])
  }))
}

function lock(game: Game, piece: Piece, bonus = 0): Game {
  const board = game.board.map(row => [...row])
  piece.shape.forEach((row, y) => row.forEach((cell, x) => {
    if (cell && y + piece.y >= 0) board[y + piece.y][x + piece.x] = piece.kind + 1
  }))
  const remaining = board.filter(row => row.some(cell => !cell))
  const cleared = HEIGHT - remaining.length
  while (remaining.length < HEIGHT) remaining.unshift(Array<number>(WIDTH).fill(0))
  const nextPiece = makePiece(game.next)
  const level = Math.floor(game.lines / 10) + 1
  return { ...game, board: remaining, piece: nextPiece, next: randomKind(), score: game.score + [0, 100, 300, 500, 800][cleared] * level + bonus, lines: game.lines + cleared, status: fits(remaining, nextPiece) ? 'playing' : 'over' }
}

export function gameReducer(game: Game, action: Action): Game {
  if (action === 'restart') return { ...initialGame(), status: 'playing' }
  if (action === 'start' && game.status === 'ready') return { ...game, status: 'playing' }
  if (action === 'pause' && (game.status === 'playing' || game.status === 'paused')) return { ...game, status: game.status === 'playing' ? 'paused' : 'playing' }
  if (game.status !== 'playing') return game
  if (action === 'left' || action === 'right') {
    const piece = { ...game.piece, x: game.piece.x + (action === 'left' ? -1 : 1) }
    return fits(game.board, piece) ? { ...game, piece } : game
  }
  if (action === 'rotate') {
    const shape = game.piece.shape[0].map((_, i) => game.piece.shape.map(row => row[i]).reverse())
    for (const offset of [0, -1, 1, -2, 2]) {
      const piece = { ...game.piece, shape, x: game.piece.x + offset }
      if (fits(game.board, piece)) return { ...game, piece }
    }
    return game
  }
  if (action === 'drop') {
    let piece = { ...game.piece }
    let distance = 0
    while (fits(game.board, { ...piece, y: piece.y + 1 })) { piece = { ...piece, y: piece.y + 1 }; distance++ }
    return lock(game, piece, distance * 2)
  }
  if (action === 'tick' || action === 'down') {
    const piece = { ...game.piece, y: game.piece.y + 1 }
    return fits(game.board, piece) ? { ...game, piece, score: game.score + (action === 'down' ? 1 : 0) } : lock(game, game.piece)
  }
  return game
}
