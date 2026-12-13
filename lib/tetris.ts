export const WIDTH = 10;
export const HEIGHT = 20;

//tetris shakllari
export const SHAPES = [
  [[1, 1, 1, 1]],
  [
    [1, 1],
    [1, 1],
  ],
  [
    [0, 1, 0],
    [1, 1, 1],
  ],
  [
    [1, 0, 0],
    [1, 1, 1],
  ],
  [
    [0, 0, 1],
    [1, 1, 1],
  ],
  [
    [0, 1, 1],
    [1, 1, 0],
  ],
  [
    [1, 1, 0],
    [0, 1, 1],
  ],
];

export type Piece = { shape: number[][]; kind: number; x: number; y: number };
export type Game = {
  board: number[][];
  piece: Piece;
  next: number;
  score: number;
  lines: number;
  status: "ready" | "playing" | "paused" | "over";
};
export type Action =
  | "start"
  | "pause"
  | "restart"
  | "left"
  | "right"
  | "down"
  | "rotate"
  | "drop"
  | "tick";

const emptyBoard = () =>
  Array.from({ length: HEIGHT }, () => Array<number>(WIDTH).fill(0));
const randomKind = () => Math.floor(Math.random() * SHAPES.length);
const makePiece = (kind: number): Piece => ({
  shape: SHAPES[kind],
  kind,
  x: Math.floor((WIDTH - SHAPES[kind][0].length) / 2),
  y: 0,
});

export const initialGame = (): Game => ({
  board: emptyBoard(),
  piece: makePiece(0),
  next: 3,
  score: 0,
  lines: 0,
  status: "ready",
});

// bu  element har safar teppadan paastga tushgan 0 elementlar orqali pastga tushib boradi massiv pastga tushishi uchun
// elementlar  0 lardan iborat bolishi kerak agar  matritsada 1 soni bo'lsa demak u pastga tusha olmaydi va to'qnashadi.
// aynan shu shartni  fits  tekshirib beradi bizga
export function fits(board: number[][], piece: Piece): boolean {
  return piece.shape.every((row, y) =>
    row.every((cell, x) => {
      if (!cell) return true;
      const px = piece.x + x;
      const py = piece.y + y;
      return px >= 0 && px < WIDTH && py < HEIGHT && (py < 0 || !board[py][px]);
    }),
  );
}
// bu funksya endi tushayotgan element eng tubiga tushsa yoki boshqa element bilan toqnashsa shu tetris donasini
// toqnashgan joydagi  0  larni  donachaning 1 lari bilan almashtirib boardni toldirib beradi
function lock(game: Game, piece: Piece, bonus = 0): Game {
  const board = game.board.map((row) => [...row]);
  piece.shape.forEach((row, y) =>
    row.forEach((cell, x) => {
      if (cell && y + piece.y >= 0)
        board[y + piece.y][x + piece.x] = piece.kind + 1;
    }),
  );

  // bu yerda toliq toldirilgan qatorllarni olib tashlaydi
  const remaining = board.filter((row) => row.some((cell) => !cell));

  //olib tashlagn qatorlar soni score va bonus va lines kabi ozgaruvchilar uchun kerak boladi
  const cleared = HEIGHT - remaining.length;

  while (remaining.length < HEIGHT)
    remaining.unshift(Array<number>(WIDTH).fill(0));
  const nextPiece = makePiece(game.next);
  const level = Math.floor(game.lines / 20) + 1;
  return {
    ...game,
    board: remaining,
    piece: nextPiece,
    next: randomKind(),
    score: game.score + [0, 100, 300, 500, 800][cleared] * level + bonus,
    lines: game.lines + cleared,
    status: fits(remaining, nextPiece) ? "playing" : "over",
  };
}

// bu funksiya oyinning asosiy boshqaruv mantigi hisoblanadi, o'yin ichidagi  barcha amallar shu funksiya orqali amalga oshiriladi.
// masalan o'yin boshlash, pauza qilish, elementni chapga yoki o'ngga surish, elementni pastga tushirish
export function gameReducer(game: Game, action: Action): Game {
  if (action === "restart") return { ...initialGame(), status: "playing" };
  if (action === "start" && game.status === "ready")
    return { ...game, status: "playing" };
  if (
    action === "pause" &&
    (game.status === "playing" || game.status === "paused")
  )
    return {
      ...game,
      status: game.status === "playing" ? "paused" : "playing",
    };
  //oynalmayotganda ya'ni ready paused overda boshqarish harakatlarini to'xtatadi
  if (game.status !== "playing") return game;

  //agar ongga yoki chapga surilsa fits orqali tekshirib true bolsa  surib beradi
  if (action === "left" || action === "right") {
    const piece = {
      ...game.piece,
      x: game.piece.x + (action === "left" ? -1 : 1),
    };
    return fits(game.board, piece) ? { ...game, piece } : game;
  }
  if (action === "rotate") {
    const shape = game.piece.shape[0].map((_, i) =>
      game.piece.shape.map((row) => row[i]).reverse(),
    );

    //bu shart  rotate qilinatyhganda shaklda boardan tashqariga chiqb ketmasligi uchun kerak
    //tasavvur qilamiz chetdad element turibti bu jarayonda avval shu holida tekshiradi  rotate qilinsa tashqariga chiqb ketmaydimi
    // keyin  -1 lik suradi (chapga) keyin 1 lik suradi (o'ngga)  keyin -2 lik(chapga) suradi keyin 2 lik (o'ngga) surib
    // tekshiadi. bizga 2 gacha tekshirsak yetadi sababi eng uzuni ham kengligi 4  bolgani uchun , agar 5 bolganda  -3 va 3 ni ham tekshirish kerak bolardi
    for (const offset of [0, -1, 1, -2, 2]) {
      const piece = { ...game.piece, shape, x: game.piece.x + offset };
      if (fits(game.board, piece)) return { ...game, piece };
    }
    return game;
  }

  if (action === "drop") {
    let piece = { ...game.piece };
    let distance = 0;
    while (fits(game.board, { ...piece, y: piece.y + 1 })) {
      piece = { ...piece, y: piece.y + 1 };
      distance++;
    }
    return lock(game, piece, distance * 2);
  }
  // tick avotmatik pastga tushirish uchun  down esa  foydalanuchi pastga tezroq tushirish uchun ishlatiladi
  if (action === "tick" || action === "down") {
    const piece = { ...game.piece, y: game.piece.y + 1 };
    return fits(game.board, piece)
      ? { ...game, piece, score: game.score + (action === "down" ? 1 : 0) }
      : lock(game, game.piece);
  }
  return game;
}
