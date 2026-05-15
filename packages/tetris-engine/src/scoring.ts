import type { ScoreState } from "./types";
import { LINE_SCORES } from "./constants";

/** Calculate score from cleared lines and current level */
export function calcLineScore(lineCount: number, level: number): number {
  if (lineCount <= 0 || lineCount > 4) return 0;
  return LINE_SCORES[lineCount] * level;
}

/** Soft drop score bonus (1 point per cell dropped) */
export function calcSoftDropScore(cellsDropped: number): number {
  return cellsDropped;
}

/** Hard drop score bonus (2 points per cell dropped) */
export function calcHardDropScore(cellsDropped: number): number {
  return cellsDropped * 2;
}

/** Update score state after clearing lines */
export function updateScore(
  current: ScoreState,
  linesCleared: number,
  linesPerLevel: number,
): ScoreState {
  if (linesCleared <= 0) return current;

  const addedScore = calcLineScore(linesCleared, current.level);
  const newLines = current.lines + linesCleared;
  const newLevel = Math.floor(newLines / linesPerLevel) + 1;

  return {
    score: current.score + addedScore,
    level: newLevel,
    lines: newLines,
  };
}
