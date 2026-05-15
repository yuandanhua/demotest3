// ── Piece types ──

/** The 7 standard Tetromino shapes */
export type PieceType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

/** Rotation states: 0=spawn, 1=CW, 2=180°, 3=CCW */
export type Rotation = 0 | 1 | 2 | 3;

/** A 2D boolean grid representing a piece shape at a given rotation */
export type ShapeGrid = boolean[][];

/** Position on the board (row, col) */
export interface Position {
  row: number;
  col: number;
}

/** A piece that is on the board (has position + type + rotation) */
export interface ActivePiece {
  type: PieceType;
  rotation: Rotation;
  position: Position;
}

// ── Board types ──

/** Cell content: null = empty, PieceType = filled by that piece */
export type Cell = PieceType | null;

/** The game board grid */
export type Board = Cell[][];

// ── Game state ──

export type GamePhase = "idle" | "playing" | "paused" | "gameover";

export interface ScoreState {
  score: number;
  level: number;
  lines: number;
}

export interface GameState {
  phase: GamePhase;
  board: Board;
  currentPiece: ActivePiece | null;
  nextPieces: PieceType[];
  holdPiece: PieceType | null;
  canHold: boolean;
  score: ScoreState;
}

// ── Engine events ──

export type GameEventType =
  | "stateChange"
  | "lineClear"
  | "levelUp"
  | "gameOver"
  | "hold"
  | "pieceLock";

export interface LineClearEvent {
  rows: number[];
  lineCount: number;
}

export interface GameEvent {
  type: GameEventType;
  state: GameState;
  data?: LineClearEvent | unknown;
}

export type GameEventHandler = (event: GameEvent) => void;

// ── Engine config ──

export interface TetrisConfig {
  boardRows?: number;
  boardCols?: number;
  nextQueueSize?: number;
  initialLevel?: number;
  initialSpeed?: number;
  linesPerLevel?: number;
}
