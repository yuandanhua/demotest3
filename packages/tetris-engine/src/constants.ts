import type { TetrisConfig } from "./types";

export const DEFAULT_CONFIG: Required<TetrisConfig> = {
  boardRows: 20,
  boardCols: 10,
  nextQueueSize: 3,
  initialLevel: 1,
  initialSpeed: 1000,
  linesPerLevel: 10,
};

/** Speed in ms per level (guideline-inspired curve) */
export const LEVEL_SPEEDS: Record<number, number> = {
  1: 1000,
  2: 793,
  3: 618,
  4: 473,
  5: 355,
  6: 262,
  7: 190,
  8: 135,
  9: 94,
  10: 64,
  11: 43,
  12: 28,
  13: 18,
  14: 11,
  15: 7,
};

/** Lines cleared → base score multiplier (NES-style) */
export const LINE_SCORES: Record<number, number> = {
  1: 100,
  2: 300,
  3: 500,
  4: 800,
};

export function getSpeedForLevel(level: number): number {
  if (level in LEVEL_SPEEDS) return LEVEL_SPEEDS[level];
  // Beyond 15, cap at 7ms
  return 7;
}
