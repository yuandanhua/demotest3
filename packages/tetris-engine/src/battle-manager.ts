// Battle Manager — orchestrates a vs-AI battle between two TetrisEngine instances
// Handles garbage line exchange, win/loss detection, and game flow.

import { TetrisEngine } from "./engine";
import type { GameState, GameEvent, LineClearEvent } from "./types";
import { AIPlayer, type AIPlayerConfig } from "./ai-player";
import type { Difficulty } from "./ai-evaluator";
import type { GarbageConfig } from "./garbage";
import { calcGarbageToSend, DEFAULT_GARBAGE_CONFIG } from "./garbage";

export type BattlePhase = "idle" | "countdown" | "playing" | "gameover";

export type BattleWinner = "player" | "ai" | "draw" | null;

export interface BattleState {
  phase: BattlePhase;
  playerState: GameState | null;
  aiState: GameState | null;
  winner: BattleWinner;
  pendingGarbageToPlayer: number;
  pendingGarbageToAI: number;
}

export type BattleEventHandler = (state: BattleState) => void;

export interface BattleConfig {
  difficulty: Difficulty;
  garbageConfig?: GarbageConfig;
  aiConfig?: AIPlayerConfig;
}

const PLAYER_KEYS = {
  boardRows: 20,
  boardCols: 10,
  nextQueueSize: 3,
  initialLevel: 1,
  initialSpeed: 1000,
  linesPerLevel: 10,
};

export class BattleManager {
  private playerEngine: TetrisEngine;
  private aiEngine: TetrisEngine;
  private aiPlayer: AIPlayer;
  private garbageConfig: GarbageConfig;
  private battleState: BattleState;
  private listeners: BattleEventHandler[] = [];

  // Track pending garbage to deliver after piece lock
  private pendingToPlayer = 0;
  private pendingToAI = 0;

  // Subscriptions
  private playerUnsub: (() => void) | null = null;
  private aiUnsub: (() => void) | null = null;

  constructor(config: BattleConfig) {
    this.garbageConfig = config.garbageConfig ?? DEFAULT_GARBAGE_CONFIG;

    this.playerEngine = new TetrisEngine(PLAYER_KEYS);
    this.aiEngine = new TetrisEngine(PLAYER_KEYS);

    const aiConfig: AIPlayerConfig = config.aiConfig ?? { difficulty: config.difficulty };
    this.aiPlayer = new AIPlayer(this.aiEngine, aiConfig);

    this.battleState = {
      phase: "idle",
      playerState: this.playerEngine.getState(),
      aiState: this.aiEngine.getState(),
      winner: null,
      pendingGarbageToPlayer: 0,
      pendingGarbageToAI: 0,
    };
  }

  // ── Public API ──

  getBattleState(): BattleState {
    return this.battleState;
  }

  getPlayerEngine(): TetrisEngine {
    return this.playerEngine;
  }

  getAIEngine(): TetrisEngine {
    return this.aiEngine;
  }

  /** Start the battle */
  start(): void {
    if (this.battleState.phase !== "idle") return;

    // Subscribe to both engines
    this.playerUnsub = this.playerEngine.on((e) => this.handlePlayerEvent(e));
    this.aiUnsub = this.aiEngine.on((e) => this.handleAIEvent(e));

    this.playerEngine.start();
    this.aiEngine.start();
    this.aiPlayer.start();

    this.updateBattleState("playing");
  }

  /** Pause the battle */
  pause(): void {
    if (this.battleState.phase !== "playing") return;
    this.playerEngine.pause();
    this.aiEngine.pause();
    this.aiPlayer.paused = true;
  }

  /** Resume the battle */
  resume(): void {
    if (this.battleState.phase !== "playing") return;
    this.playerEngine.resume();
    this.aiEngine.resume();
    this.aiPlayer.paused = false;
  }

  /** Reset and start fresh */
  reset(): void {
    this.destroy();
    this.playerEngine = new TetrisEngine(PLAYER_KEYS);
    this.aiEngine = new TetrisEngine(PLAYER_KEYS);
    this.aiPlayer = new AIPlayer(this.aiEngine, { difficulty: "medium" });
    this.pendingToPlayer = 0;
    this.pendingToAI = 0;
    this.battleState = {
      phase: "idle",
      playerState: this.playerEngine.getState(),
      aiState: this.aiEngine.getState(),
      winner: null,
      pendingGarbageToPlayer: 0,
      pendingGarbageToAI: 0,
    };
    this.emit();
  }

  /** Clean up all resources */
  destroy(): void {
    this.aiPlayer.destroy();
    this.playerUnsub?.();
    this.aiUnsub?.();
    this.playerEngine.destroy();
    this.aiEngine.destroy();
    this.playerUnsub = null;
    this.aiUnsub = null;
  }

  /** Subscribe to battle state changes */
  onBattleState(handler: BattleEventHandler): () => void {
    this.listeners.push(handler);
    return () => {
      this.listeners = this.listeners.filter((h) => h !== handler);
    };
  }

  // ── Internal ──

  private handlePlayerEvent(event: GameEvent): void {
    if (event.type === "lineClear") {
      const data = event.data as LineClearEvent;
      const garbage = calcGarbageToSend(data.lineCount, this.garbageConfig);
      if (garbage > 0) {
        this.pendingToAI += garbage;
      }
    }

    if (event.type === "pieceLock" && this.pendingToAI > 0) {
      this.deliverGarbageToAI(this.pendingToAI);
      this.pendingToAI = 0;
    }

    if (event.type === "gameOver") {
      this.endGame("ai");
      return;
    }

    this.emit();
  }

  private handleAIEvent(event: GameEvent): void {
    if (event.type === "lineClear") {
      const data = event.data as LineClearEvent;
      const garbage = calcGarbageToSend(data.lineCount, this.garbageConfig);
      if (garbage > 0) {
        this.pendingToPlayer += garbage;
      }
    }

    if (event.type === "pieceLock" && this.pendingToPlayer > 0) {
      this.deliverGarbageToPlayer(this.pendingToPlayer);
      this.pendingToPlayer = 0;
    }

    if (event.type === "gameOver") {
      this.endGame("player");
      return;
    }

    this.emit();
  }

  private deliverGarbageToPlayer(count: number): void {
    const state = this.playerEngine.getState();
    if (state.phase !== "playing") return;

    const success = this.playerEngine.injectGarbage(count);
    if (!success) {
      this.endGame("ai");
      return;
    }
    this.emit();
  }

  private deliverGarbageToAI(count: number): void {
    const state = this.aiEngine.getState();
    if (state.phase !== "playing") return;

    const success = this.aiEngine.injectGarbage(count);
    if (!success) {
      this.endGame("player");
      return;
    }
    this.emit();
  }

  private endGame(winner: BattleWinner): void {
    this.aiPlayer.paused = true;
    this.updateBattleState("gameover", winner);
  }

  private updateBattleState(phase: BattlePhase, winner?: BattleWinner): void {
    this.battleState = {
      phase,
      playerState: this.playerEngine.getState(),
      aiState: this.aiEngine.getState(),
      winner: winner ?? this.battleState.winner,
      pendingGarbageToPlayer: this.pendingToPlayer,
      pendingGarbageToAI: this.pendingToAI,
    };
    this.emit();
  }

  private emit(): void {
    this.battleState = {
      ...this.battleState,
      playerState: this.playerEngine.getState(),
      aiState: this.aiEngine.getState(),
      pendingGarbageToPlayer: this.pendingToPlayer,
      pendingGarbageToAI: this.pendingToAI,
    };
    for (const handler of this.listeners) {
      handler(this.battleState);
    }
  }
}
