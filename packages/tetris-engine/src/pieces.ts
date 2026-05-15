import type { PieceType, Rotation, ShapeGrid } from "./types";

// ── Shape definitions (spawn rotation = 0) ──
// Each shape is defined as a 2D boolean grid where true = filled cell.

const SHAPES: Record<PieceType, Record<Rotation, ShapeGrid>> = {
  I: {
    0: [
      [false, false, false, false],
      [true, true, true, true],
      [false, false, false, false],
      [false, false, false, false],
    ],
    1: [
      [false, false, true, false],
      [false, false, true, false],
      [false, false, true, false],
      [false, false, true, false],
    ],
    2: [
      [false, false, false, false],
      [false, false, false, false],
      [true, true, true, true],
      [false, false, false, false],
    ],
    3: [
      [false, true, false, false],
      [false, true, false, false],
      [false, true, false, false],
      [false, true, false, false],
    ],
  },
  O: {
    0: [
      [true, true],
      [true, true],
    ],
    1: [
      [true, true],
      [true, true],
    ],
    2: [
      [true, true],
      [true, true],
    ],
    3: [
      [true, true],
      [true, true],
    ],
  },
  T: {
    0: [
      [false, true, false],
      [true, true, true],
      [false, false, false],
    ],
    1: [
      [false, true, false],
      [false, true, true],
      [false, true, false],
    ],
    2: [
      [false, false, false],
      [true, true, true],
      [false, true, false],
    ],
    3: [
      [false, true, false],
      [true, true, false],
      [false, true, false],
    ],
  },
  S: {
    0: [
      [false, true, true],
      [true, true, false],
      [false, false, false],
    ],
    1: [
      [false, true, false],
      [false, true, true],
      [false, false, true],
    ],
    2: [
      [false, false, false],
      [false, true, true],
      [true, true, false],
    ],
    3: [
      [true, false, false],
      [true, true, false],
      [false, true, false],
    ],
  },
  Z: {
    0: [
      [true, true, false],
      [false, true, true],
      [false, false, false],
    ],
    1: [
      [false, false, true],
      [false, true, true],
      [false, true, false],
    ],
    2: [
      [false, false, false],
      [true, true, false],
      [false, true, true],
    ],
    3: [
      [false, true, false],
      [true, true, false],
      [true, false, false],
    ],
  },
  J: {
    0: [
      [true, false, false],
      [true, true, true],
      [false, false, false],
    ],
    1: [
      [false, true, true],
      [false, true, false],
      [false, true, false],
    ],
    2: [
      [false, false, false],
      [true, true, true],
      [false, false, true],
    ],
    3: [
      [false, true, false],
      [false, true, false],
      [true, true, false],
    ],
  },
  L: {
    0: [
      [false, false, true],
      [true, true, true],
      [false, false, false],
    ],
    1: [
      [false, true, false],
      [false, true, false],
      [false, true, true],
    ],
    2: [
      [false, false, false],
      [true, true, true],
      [true, false, false],
    ],
    3: [
      [true, true, false],
      [false, true, false],
      [false, true, false],
    ],
  },
};

// ── SRS Wall Kick Data ──
// Format: [fromRotation][toRotation] = array of (dx, dy) offsets to try

type KickTable = Record<string, [number, number][]>;

const KICKS_JLSTZ: KickTable = {
  "0>1": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  "1>0": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  "1>2": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  "2>1": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  "2>3": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  "3>2": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  "3>0": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  "0>3": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};

const KICKS_I: KickTable = {
  "0>1": [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  "1>0": [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  "1>2": [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  "2>1": [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  "2>3": [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  "3>2": [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  "3>0": [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  "0>3": [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

// O piece never kicks — no separate table needed, handled by getWallKicks

// ── Public API ──

export function getShape(type: PieceType, rotation: Rotation): ShapeGrid {
  return SHAPES[type][rotation];
}

export function getWallKicks(
  type: PieceType,
  from: Rotation,
  to: Rotation,
): [number, number][] {
  if (type === "O") return [[0, 0]];
  const key = `${from}>${to}`;
  const table = type === "I" ? KICKS_I : KICKS_JLSTZ;
  return table[key] ?? [[0, 0]];
}

/** Spawn column for each piece type (centered on standard 10-wide board) */
export function getSpawnCol(type: PieceType, boardCols: number): number {
  const shape = getShape(type, 0);
  const pieceWidth = shape[0].length;
  return Math.floor((boardCols - pieceWidth) / 2);
}

/** Get the filled cell positions of a shape relative to its top-left corner */
export function getFilledCells(shape: ShapeGrid): [number, number][] {
  const cells: [number, number][] = [];
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) cells.push([r, c]);
    }
  }
  return cells;
}

/** All 7 piece types */
export const ALL_PIECE_TYPES: PieceType[] = [
  "I",
  "O",
  "T",
  "S",
  "Z",
  "J",
  "L",
];
