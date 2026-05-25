// Garbage Line System — generates and injects garbage rows into a board

import type { Board, PieceType } from "./types";
import { cloneBoard } from "./board";
import { ALL_PIECE_TYPES } from "./pieces";

/** Configuration for how lines cleared translate to garbage lines sent */
export interface GarbageConfig {
  /** Maps lines cleared to garbage lines sent. Default: { 1:0, 2:1, 3:2, 4:4 } */
  attackTable: Record<number, number>;
}

export const DEFAULT_GARBAGE_CONFIG: GarbageConfig = {
  attackTable: { 1: 0, 2: 1, 3: 2, 4: 4 },
};

/** Calculate how many garbage lines to send for a given number of lines cleared */
export function calcGarbageToSend(linesCleared: number, config: GarbageConfig = DEFAULT_GARBAGE_CONFIG): number {
  return config.attackTable[linesCleared] ?? 0;
}

/** Generate a single garbage row with one random gap */
function createGarbageRow(cols: number, gapCol?: number): Board[number] {
  const gap = gapCol ?? Math.floor(Math.random() * cols);
  // Use a random piece type for the filled cells (visual variety)
  const fillType: PieceType = ALL_PIECE_TYPES[Math.floor(Math.random() * ALL_PIECE_TYPES.length)];
  return Array.from({ length: cols }, (_, c) => (c === gap ? null : fillType));
}

/** Result of adding garbage lines to a board */
export interface GarbageResult {
  /** The new board with garbage added */
  board: Board;
  /** Whether the garbage caused a game over (cells pushed above visible area) */
  overflow: boolean;
}

/**
 * Add garbage lines to the bottom of the board.
 * Existing rows are pushed upward. If any non-null cell is pushed above row 0,
 * the board overflows (game over condition).
 */
export function addGarbageLines(board: Board, count: number, gapCol?: number): GarbageResult {
  if (count <= 0) return { board, overflow: false };

  const cols = board[0]?.length ?? 0;
  const newBoard = cloneBoard(board);

  // Check if pushing rows up will overflow
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < cols; c++) {
      if (newBoard[r][c] !== null) {
        return { board: newBoard, overflow: true };
      }
    }
  }

  // Remove top rows that are being pushed off
  newBoard.splice(0, count);

  // Add garbage rows at the bottom
  for (let i = 0; i < count; i++) {
    newBoard.push(createGarbageRow(cols, gapCol));
  }

  return { board: newBoard, overflow: false };
}
