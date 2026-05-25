// AI Player — autonomously controls a TetrisEngine instance
// Watches for new pieces and computes optimal placements.

import type { TetrisEngine } from "./engine";
import type { GameEvent, GameEventHandler } from "./types";
import type { Difficulty, DifficultyConfig } from "./ai-evaluator";
import { DIFFICULTY_PRESETS, findBestPlacement } from "./ai-evaluator";

export interface AIPlayerConfig {
  difficulty: Difficulty;
  /** Override the default difficulty preset */
  preset?: DifficultyConfig;
}

/**
 * AIPlayer attaches to a TetrisEngine and plays autonomously.
 * It listens for pieceLock events to decide the next placement,
 * then executes it via engine.moveLeft/moveRight/rotateCW/hardDrop.
 */
export class AIPlayer {
  private engine: TetrisEngine;
  private config: DifficultyConfig;
  private unsub: (() => void) | null = null;
  private acting = false;
  private destroyed = false;
  /** Set to true to suppress AI move execution (e.g. during garbage injection) */
  public paused = false;

  constructor(engine: TetrisEngine, config: AIPlayerConfig) {
    this.engine = engine;
    this.config = config.preset ?? DIFFICULTY_PRESETS[config.difficulty];
  }

  /** Start the AI — subscribe to engine events and begin playing */
  start(): void {
    if (this.destroyed) return;

    const handler: GameEventHandler = (event: GameEvent) => {
      if (event.type === "pieceLock" || event.type === "stateChange") {
        if (
          !this.acting &&
          !this.paused &&
          event.state.phase === "playing" &&
          event.state.currentPiece
        ) {
          this.scheduleMove();
        }
      }
    };

    this.unsub = this.engine.on(handler);

    // Kick off first move if there's already a piece
    const state = this.engine.getState();
    if (state.phase === "playing" && state.currentPiece) {
      this.scheduleMove();
    }
  }

  /** Stop the AI and clean up */
  destroy(): void {
    this.destroyed = true;
    this.unsub?.();
    this.unsub = null;
  }

  private scheduleMove(): void {
    this.acting = true;
    setTimeout(() => {
      if (this.destroyed || this.paused) {
        this.acting = false;
        return;
      }
      this.executeMove();
      this.acting = false;
    }, this.config.moveDelay);
  }

  private executeMove(): void {
    const state = this.engine.getState();
    if (state.phase !== "playing" || !state.currentPiece) return;

    const cfg = this.engine.getConfig();
    const placement = findBestPlacement(
      state.board,
      state.currentPiece.type,
      cfg.boardRows,
      cfg.boardCols,
      this.config.weights,
      this.config.noiseRange,
    );

    if (!placement) return;

    // Execute rotation first
    const currentRot = state.currentPiece.rotation;
    const rotations = ((placement.rotation - currentRot + 4) % 4) as 0 | 1 | 2 | 3;
    for (let i = 0; i < rotations; i++) {
      this.engine.rotateCW();
    }

    // Execute horizontal movement
    const currentCol = this.engine.getCurrentPiece()?.position.col;
    if (currentCol !== undefined && currentCol !== null) {
      const delta = placement.col - currentCol;
      if (delta > 0) {
        for (let i = 0; i < delta; i++) this.engine.moveRight();
      } else if (delta < 0) {
        for (let i = 0; i < -delta; i++) this.engine.moveLeft();
      }
    }

    // Hard drop
    this.engine.hardDrop();
  }
}
