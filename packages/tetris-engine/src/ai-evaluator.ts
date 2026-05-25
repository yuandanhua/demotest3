// AI Board Evaluator — Pierre Dellacherie-inspired heuristic
// Scores board positions to guide AI piece placement decisions.

import type { Board, ActivePiece, PieceType, Rotation } from "./types";
import { getShape } from "./pieces";
import { canPlace, lockPiece, findFullRows, clearRows } from "./board";

/** Weight configuration for the evaluation heuristic */
export interface AIWeights {
  /** Penalize aggregate column height */
  aggregateHeight: number;
  /** Reward complete (full) lines */
  completeLines: number;
  /** Penalize holes (empty cells below filled cells) */
  holes: number;
  /** Penalize bumpiness (height variance between adjacent columns) */
  bumpiness: number;
  /** Reward lower max height (secondary height control) */
  maxHeight: number;
}

/** Difficulty presets that map to weight quality and decision timing */
export interface DifficultyConfig {
  label: string;
  /** Evaluation weights — better weights = smarter AI */
  weights: AIWeights;
  /** Delay in ms between AI moves (lower = faster) */
  moveDelay: number;
  /** Random noise added to final score (0 = perfect, higher = dumber) */
  noiseRange: number;
}

export const DIFFICULTY_PRESETS: Record<string, DifficultyConfig> = {
  easy: {
    label: "easy",
    weights: {
      aggregateHeight: -0.3,
      completeLines: 0.4,
      holes: -0.2,
      bumpiness: -0.1,
      maxHeight: -0.1,
    },
    moveDelay: 600,
    noiseRange: 2.0,
  },
  medium: {
    label: "medium",
    weights: {
      aggregateHeight: -0.51,
      completeLines: 0.76,
      holes: -0.36,
      bumpiness: -0.18,
      maxHeight: -0.15,
    },
    moveDelay: 300,
    noiseRange: 0.5,
  },
  hard: {
    label: "hard",
    weights: {
      aggregateHeight: -0.66,
      completeLines: 1.0,
      holes: -0.5,
      bumpiness: -0.25,
      maxHeight: -0.2,
    },
    moveDelay: 100,
    noiseRange: 0,
  },
};

export type Difficulty = "easy" | "medium" | "hard";

/** A candidate placement for the current piece */
export interface Placement {
  rotation: Rotation;
  col: number;
  score: number;
}

// ── Board analysis helpers ──

function getColumnHeights(board: Board): number[] {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const heights: number[] = [];
  for (let c = 0; c < cols; c++) {
    let h = 0;
    for (let r = 0; r < rows; r++) {
      if (board[r][c] !== null) {
        h = rows - r;
        break;
      }
    }
    heights.push(h);
  }
  return heights;
}

function countHoles(board: Board): number {
  let holes = 0;
  const cols = board[0]?.length ?? 0;
  for (let c = 0; c < cols; c++) {
    let foundBlock = false;
    for (let r = 0; r < board.length; r++) {
      if (board[r][c] !== null) {
        foundBlock = true;
      } else if (foundBlock) {
        holes++;
      }
    }
  }
  return holes;
}

function countCompleteLines(board: Board): number {
  return findFullRows(board).length;
}

function calcBumpiness(heights: number[]): number {
  let bump = 0;
  for (let i = 1; i < heights.length; i++) {
    bump += Math.abs(heights[i] - heights[i - 1]);
  }
  return bump;
}

function calcAggregateHeight(heights: number[]): number {
  return heights.reduce((sum, h) => sum + h, 0);
}

// ── Evaluate a board state ──

export function evaluateBoard(board: Board, weights: AIWeights): number {
  const heights = getColumnHeights(board);
  return (
    weights.aggregateHeight * calcAggregateHeight(heights) +
    weights.completeLines * countCompleteLines(board) +
    weights.holes * countHoles(board) +
    weights.bumpiness * calcBumpiness(heights) +
    weights.maxHeight * -Math.max(...heights)
  );
}

// ── Simulate a placement ──

function simulatePlacement(
  board: Board,
  piece: PieceType,
  rotation: Rotation,
  col: number,
  boardRows: number,
  boardCols: number,
): Board | null {
  // Build a test piece at the target position
  const testPiece: ActivePiece = {
    type: piece,
    rotation,
    position: { row: 0, col },
  };

  // Check if the piece can even exist at this position at the top
  if (!canPlace(board, testPiece, boardRows, boardCols)) {
    return null;
  }

  // Hard drop: move down as far as possible
  while (
    canPlace(
      board,
      { ...testPiece, position: { row: testPiece.position.row + 1, col } },
      boardRows,
      boardCols,
    )
  ) {
    testPiece.position.row++;
  }

  // Lock and clear lines
  let newBoard = lockPiece(board, testPiece);
  const fullRows = findFullRows(newBoard);
  if (fullRows.length > 0) {
    newBoard = clearRows(newBoard, fullRows);
  }

  return newBoard;
}

// ── Find best placement ──

export function findBestPlacement(
  board: Board,
  piece: PieceType,
  boardRows: number,
  boardCols: number,
  weights: AIWeights,
  noiseRange: number = 0,
): Placement | null {
  let bestPlacement: Placement | null = null;
  let bestScore = -Infinity;

  for (let rot = 0; rot < 4; rot++) {
    const shape = getShape(piece, rot as Rotation);
    const pieceWidth = shape[0].length;

    for (let col = 0; col <= boardCols - pieceWidth; col++) {
      const resultBoard = simulatePlacement(board, piece, rot as Rotation, col, boardRows, boardCols);
      if (resultBoard === null) continue;

      const noise = noiseRange > 0
        ? (Math.random() - 0.5) * 2 * noiseRange
        : 0;
      const score = evaluateBoard(resultBoard, weights) + noise;

      if (score > bestScore) {
        bestScore = score;
        bestPlacement = { rotation: rot as Rotation, col, score };
      }
    }
  }

  return bestPlacement;
}
