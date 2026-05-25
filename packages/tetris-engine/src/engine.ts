import type {
  ActivePiece,
  Board,
  GameState,
  GamePhase,
  GameEvent,
  GameEventHandler,
  GameEventType,
  PieceType,
  Rotation,
  ScoreState,
  TetrisConfig,
} from "./types";
import { DEFAULT_CONFIG, getSpeedForLevel } from "./constants";
import {
  getWallKicks,
  getSpawnCol,
  ALL_PIECE_TYPES,
} from "./pieces";
import {
  createBoard,
  cloneBoard,
  collides,
  canPlace,
  lockPiece,
  findFullRows,
  clearRows,
} from "./board";
import { addGarbageLines } from "./garbage";
import { updateScore, calcSoftDropScore, calcHardDropScore } from "./scoring";

// ── Bag randomizer (7-bag system) ──

class BagRandomizer {
  private bag: PieceType[] = [];

  next(): PieceType {
    if (this.bag.length === 0) this.refill();
    return this.bag.pop()!;
  }

  private refill(): void {
    this.bag = [...ALL_PIECE_TYPES];
    // Fisher-Yates shuffle
    for (let i = this.bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
    }
  }

  peek(count: number): PieceType[] {
    const result: PieceType[] = [];
    const saved = [...this.bag];
    for (let i = 0; i < count; i++) {
      result.push(this.next());
    }
    this.bag = saved;
    return result;
  }
}

// ── Main Engine ──

export class TetrisEngine {
  private config: Required<TetrisConfig>;
  private state: GameState;
  private randomizer: BagRandomizer;
  private listeners: GameEventHandler[] = [];
  private dropTimer: ReturnType<typeof setInterval> | null = null;

  constructor(config: TetrisConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.randomizer = new BagRandomizer();
    this.state = this.createInitialState();
  }

  // ── Public API: State ──

  getState(): GameState {
    return this.state;
  }

  getConfig(): Required<TetrisConfig> {
    return { ...this.config };
  }

  getPhase(): GamePhase {
    return this.state.phase;
  }

  getBoard(): Board {
    return this.state.board;
  }

  getScore(): ScoreState {
    return this.state.score;
  }

  getCurrentPiece(): ActivePiece | null {
    return this.state.currentPiece;
  }

  getNextPieces(): PieceType[] {
    return this.state.nextPieces;
  }

  getHoldPiece(): PieceType | null {
    return this.state.holdPiece;
  }

  // ── Public API: Game flow ──

  start(): void {
    if (this.state.phase !== "idle") return;
    this.state.phase = "playing";
    this.spawnPiece();
    this.startDropTimer();
    this.emit("stateChange");
  }

  pause(): void {
    if (this.state.phase !== "playing") return;
    this.state.phase = "paused";
    this.stopDropTimer();
    this.emit("stateChange");
  }

  resume(): void {
    if (this.state.phase !== "paused") return;
    this.state.phase = "playing";
    this.startDropTimer();
    this.emit("stateChange");
  }

  reset(): void {
    this.stopDropTimer();
    this.randomizer = new BagRandomizer();
    this.state = this.createInitialState();
    this.emit("stateChange");
  }

  // ── Public API: Movement ──

  moveLeft(): boolean {
    if (!this.state.currentPiece || this.state.phase !== "playing") return false;
    const moved: ActivePiece = {
      ...this.state.currentPiece,
      position: {
        row: this.state.currentPiece.position.row,
        col: this.state.currentPiece.position.col - 1,
      },
    };
    if (canPlace(this.state.board, moved, this.config.boardRows, this.config.boardCols)) {
      this.state.currentPiece = moved;
      return true;
    }
    return false;
  }

  moveRight(): boolean {
    if (!this.state.currentPiece || this.state.phase !== "playing") return false;
    const moved: ActivePiece = {
      ...this.state.currentPiece,
      position: {
        row: this.state.currentPiece.position.row,
        col: this.state.currentPiece.position.col + 1,
      },
    };
    if (canPlace(this.state.board, moved, this.config.boardRows, this.config.boardCols)) {
      this.state.currentPiece = moved;
      return true;
    }
    return false;
  }

  moveDown(): boolean {
    if (!this.state.currentPiece || this.state.phase !== "playing") return false;
    const moved: ActivePiece = {
      ...this.state.currentPiece,
      position: {
        row: this.state.currentPiece.position.row + 1,
        col: this.state.currentPiece.position.col,
      },
    };
    if (canPlace(this.state.board, moved, this.config.boardRows, this.config.boardCols)) {
      this.state.currentPiece = moved;
      this.state.score = {
        ...this.state.score,
        score: this.state.score.score + calcSoftDropScore(1),
      };
      return true;
    }
    // Can't move down → lock
    this.lockAndContinue();
    return false;
  }

  hardDrop(): number {
    if (!this.state.currentPiece || this.state.phase !== "playing") return 0;
    let dropped = 0;
    while (
      canPlace(
        this.state.board,
        {
          ...this.state.currentPiece,
          position: {
            row: this.state.currentPiece.position.row + 1,
            col: this.state.currentPiece.position.col,
          },
        },
        this.config.boardRows,
        this.config.boardCols,
      )
    ) {
      this.state.currentPiece.position.row++;
      dropped++;
    }
    this.state.score = {
      ...this.state.score,
      score: this.state.score.score + calcHardDropScore(dropped),
    };
    this.lockAndContinue();
    return dropped;
  }

  // ── Public API: Rotation ──

  rotateCW(): boolean {
    return this.tryRotate(1);
  }

  rotateCCW(): boolean {
    return this.tryRotate(-1);
  }

  // ── Public API: Hold ──

  hold(): boolean {
    if (!this.state.currentPiece || !this.state.canHold || this.state.phase !== "playing") {
      return false;
    }

    const currentType = this.state.currentPiece.type;
    if (this.state.holdPiece === null) {
      // No hold piece yet → swap with next
      this.state.holdPiece = currentType;
      this.spawnPiece();
    } else {
      // Swap with held piece
      const heldType = this.state.holdPiece;
      this.state.holdPiece = currentType;
      this.spawnSpecificPiece(heldType);
    }

    this.state.canHold = false;
    this.emit("hold");
    return true;
  }

  // ── Public API: Garbage injection (for battle mode) ──

  /**
   * Inject garbage rows at the bottom of the board.
   * Returns true if garbage was injected without overflow, false if game over.
   */
  injectGarbage(count: number): boolean {
    if (this.state.phase !== "playing" || count <= 0) return false;

    const result = addGarbageLines(this.state.board, count);
    if (result.overflow) {
      this.gameOver();
      return false;
    }

    this.state.board = result.board;

    // If current piece is now colliding with the new board, try to respawn
    if (this.state.currentPiece) {
      if (collides(
        this.state.board,
        this.state.currentPiece,
        this.config.boardRows,
        this.config.boardCols,
      )) {
        // Try moving piece up
        const piece = this.state.currentPiece;
        const moved: ActivePiece = {
          ...piece,
          position: { row: piece.position.row - count, col: piece.position.col },
        };
        if (canPlace(this.state.board, moved, this.config.boardRows, this.config.boardCols)) {
          this.state.currentPiece = moved;
        } else {
          // Can't place piece — game over
          this.gameOver();
          return false;
        }
      }
    }

    this.emit("stateChange");
    return true;
  }

  // ── Public API: Events ──

  on(handler: GameEventHandler): () => void {
    this.listeners.push(handler);
    return () => {
      this.listeners = this.listeners.filter((h) => h !== handler);
    };
  }

  off(handler: GameEventHandler): void {
    this.listeners = this.listeners.filter((h) => h !== handler);
  }

  // ── Public API: Tick (for external timer integration) ──

  tick(): void {
    if (this.state.phase !== "playing" || !this.state.currentPiece) return;
    const moved: ActivePiece = {
      ...this.state.currentPiece,
      position: {
        row: this.state.currentPiece.position.row + 1,
        col: this.state.currentPiece.position.col,
      },
    };
    if (canPlace(this.state.board, moved, this.config.boardRows, this.config.boardCols)) {
      this.state.currentPiece = moved;
    } else {
      this.lockAndContinue();
    }
  }

  // ── Internal ──

  private createInitialState(): GameState {
    const queue: PieceType[] = [];
    for (let i = 0; i < this.config.nextQueueSize + 1; i++) {
      queue.push(this.randomizer.next());
    }
    return {
      phase: "idle",
      board: createBoard(this.config.boardRows, this.config.boardCols),
      currentPiece: null,
      nextPieces: queue.slice(1), // first is for spawn
      holdPiece: null,
      canHold: true,
      score: {
        score: 0,
        level: this.config.initialLevel,
        lines: 0,
      },
    };
  }

  private spawnPiece(): void {
    const type = this.state.nextPieces.shift()!;
    // Replenish next queue
    this.state.nextPieces.push(this.randomizer.next());
    this.spawnSpecificPiece(type);
  }

  private spawnSpecificPiece(type: PieceType): void {
    const col = getSpawnCol(type, this.config.boardCols);
    const piece: ActivePiece = {
      type,
      rotation: 0,
      position: { row: 0, col },
    };

    // If spawn position collides, try one row above
    if (collides(this.state.board, piece, this.config.boardRows, this.config.boardCols)) {
      piece.position.row = -1;
      if (collides(this.state.board, piece, this.config.boardRows, this.config.boardCols)) {
        // Game over
        this.state.currentPiece = piece;
        this.gameOver();
        return;
      }
    }

    this.state.currentPiece = piece;
    this.state.canHold = true;
  }

  private lockAndContinue(): void {
    if (!this.state.currentPiece) return;

    this.state.board = lockPiece(this.state.board, this.state.currentPiece);
    this.emit("pieceLock");

    // Check for line clears
    const fullRows = findFullRows(this.state.board);
    if (fullRows.length > 0) {
      this.state.board = clearRows(this.state.board, fullRows);
      const prevLevel = this.state.score.level;
      this.state.score = updateScore(
        this.state.score,
        fullRows.length,
        this.config.linesPerLevel,
      );
      this.emit("lineClear", { rows: fullRows, lineCount: fullRows.length });
      if (this.state.score.level > prevLevel) {
        this.emit("levelUp");
        // Update drop speed
        this.restartDropTimer();
      }
    }

    // Spawn next piece
    this.spawnPiece();
  }

  private tryRotate(direction: 1 | -1): boolean {
    if (!this.state.currentPiece || this.state.phase !== "playing") return false;

    const piece = this.state.currentPiece;
    const newRotation: Rotation = ((piece.rotation + direction + 4) % 4) as Rotation;
    const kicks = getWallKicks(piece.type, piece.rotation, newRotation);

    for (const [dx, dy] of kicks) {
      const rotated: ActivePiece = {
        ...piece,
        rotation: newRotation,
        position: {
          row: piece.position.row - dy,
          col: piece.position.col + dx,
        },
      };
      if (canPlace(this.state.board, rotated, this.config.boardRows, this.config.boardCols)) {
        this.state.currentPiece = rotated;
        return true;
      }
    }

    return false;
  }

  private gameOver(): void {
    this.state.phase = "gameover";
    this.stopDropTimer();
    this.emit("gameOver");
  }

  private emit(type: GameEventType, data?: unknown): void {
    const event: GameEvent = {
      type,
      state: this.snapshot(),
      data,
    };
    for (const handler of this.listeners) {
      handler(event);
    }
  }

  private snapshot(): GameState {
    return {
      phase: this.state.phase,
      board: cloneBoard(this.state.board),
      currentPiece: this.state.currentPiece
        ? { ...this.state.currentPiece, position: { ...this.state.currentPiece.position } }
        : null,
      nextPieces: [...this.state.nextPieces],
      holdPiece: this.state.holdPiece,
      canHold: this.state.canHold,
      score: { ...this.state.score },
    };
  }

  private startDropTimer(): void {
    this.stopDropTimer();
    const speed = getSpeedForLevel(this.state.score.level);
    this.dropTimer = setInterval(() => this.tick(), speed);
  }

  private stopDropTimer(): void {
    if (this.dropTimer !== null) {
      clearInterval(this.dropTimer);
      this.dropTimer = null;
    }
  }

  private restartDropTimer(): void {
    if (this.state.phase === "playing") {
      this.startDropTimer();
    }
  }

  /** Clean up timers (call when engine is no longer needed) */
  destroy(): void {
    this.stopDropTimer();
    this.listeners = [];
  }
}
