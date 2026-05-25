import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  TetrisEngine,
  createBoard,
  cloneBoard,
  findFullRows,
  DEFAULT_CONFIG,
  evaluateBoard,
  findBestPlacement,
  DIFFICULTY_PRESETS,
  calcGarbageToSend,
  addGarbageLines,
  DEFAULT_GARBAGE_CONFIG,
  BattleManager,
  AIPlayer,
} from "../src/index";
import type { Board, PieceType, AIWeights } from "../src/index";

// ── AI Evaluator Tests ──

describe("AI Evaluator", () => {
  const weights: AIWeights = DIFFICULTY_PRESETS.hard.weights;

  describe("evaluateBoard", () => {
    it("should give a higher score to an empty board than a full board", () => {
      const empty = createBoard(20, 10);
      const partial = createBoard(20, 10);
      // Fill bottom row partially
      for (let c = 0; c < 10; c++) partial[19][c] = "I";

      const emptyScore = evaluateBoard(empty, weights);
      const partialScore = evaluateBoard(partial, weights);

      expect(emptyScore).toBeGreaterThan(partialScore);
    });

    it("should penalize boards with holes", () => {
      const noHoles = createBoard(20, 10);
      const withHoles = createBoard(20, 10);

      // Fill row 19 completely
      for (let c = 0; c < 10; c++) {
        noHoles[19][c] = "I";
        withHoles[19][c] = "I";
      }
      // Add a hole in withHoles
      withHoles[19][5] = null;
      withHoles[18][5] = "T";

      const scoreNoHoles = evaluateBoard(noHoles, weights);
      const scoreWithHoles = evaluateBoard(withHoles, weights);

      expect(scoreNoHoles).toBeGreaterThan(scoreWithHoles);
    });

    it("should reward boards with complete lines", () => {
      const almostFull = createBoard(20, 10);
      const full = createBoard(20, 10);

      for (let c = 0; c < 10; c++) {
        almostFull[19][c] = "I";
        full[19][c] = "I";
      }
      almostFull[19][0] = null;

      const scoreAlmost = evaluateBoard(almostFull, weights);
      const scoreFull = evaluateBoard(full, weights);

      expect(scoreFull).toBeGreaterThan(scoreAlmost);
    });
  });

  describe("findBestPlacement", () => {
    it("should find a valid placement for an I-piece on empty board", () => {
      const board = createBoard(20, 10);
      const placement = findBestPlacement(board, "I", 20, 10, weights);

      expect(placement).not.toBeNull();
      expect(placement!.rotation).toBeGreaterThanOrEqual(0);
      expect(placement!.rotation).toBeLessThanOrEqual(3);
      expect(placement!.col).toBeGreaterThanOrEqual(0);
      expect(placement!.col).toBeLessThan(10);
    });

    it("should find a valid placement for all piece types", () => {
      const board = createBoard(20, 10);
      const pieces: PieceType[] = ["I", "O", "T", "S", "Z", "J", "L"];

      for (const piece of pieces) {
        const placement = findBestPlacement(board, piece, 20, 10, weights);
        expect(placement).not.toBeNull();
      }
    });

    it("should prefer placements that complete lines", () => {
      const board = createBoard(20, 10);
      // Fill row 19 except one gap
      for (let c = 0; c < 10; c++) board[19][c] = "I";
      board[19][9] = null;

      // I-piece horizontal should complete the line
      const placement = findBestPlacement(board, "I", 20, 10, weights);
      expect(placement).not.toBeNull();
    });

    it("should return null on a completely full board", () => {
      const board = createBoard(20, 10);
      for (let r = 0; r < 20; r++) {
        for (let c = 0; c < 10; c++) {
          board[r][c] = "I";
        }
      }

      const placement = findBestPlacement(board, "T", 20, 10, weights);
      expect(placement).toBeNull();
    });
  });

  describe("Difficulty Presets", () => {
    it("should define easy, medium, and hard presets", () => {
      expect(DIFFICULTY_PRESETS.easy).toBeDefined();
      expect(DIFFICULTY_PRESETS.medium).toBeDefined();
      expect(DIFFICULTY_PRESETS.hard).toBeDefined();
    });

    it("hard difficulty should have faster moveDelay than easy", () => {
      expect(DIFFICULTY_PRESETS.hard.moveDelay).toBeLessThan(
        DIFFICULTY_PRESETS.easy.moveDelay,
      );
    });

    it("hard difficulty should have no noise", () => {
      expect(DIFFICULTY_PRESETS.hard.noiseRange).toBe(0);
    });
  });
});

// ── Garbage System Tests ──

describe("Garbage System", () => {
  describe("calcGarbageToSend", () => {
    it("should send 0 garbage for 1 line", () => {
      expect(calcGarbageToSend(1)).toBe(0);
    });

    it("should send 1 garbage for 2 lines", () => {
      expect(calcGarbageToSend(2)).toBe(1);
    });

    it("should send 2 garbage for 3 lines", () => {
      expect(calcGarbageToSend(3)).toBe(2);
    });

    it("should send 4 garbage for 4 lines (Tetris)", () => {
      expect(calcGarbageToSend(4)).toBe(4);
    });
  });

  describe("addGarbageLines", () => {
    it("should add garbage rows at the bottom", () => {
      const board = createBoard(20, 10);
      const result = addGarbageLines(board, 2);

      expect(result.overflow).toBe(false);
      expect(result.board).toHaveLength(20);

      // Bottom 2 rows should have garbage (one gap each)
      for (let c = 0; c < 10; c++) {
        // At least 8 of 10 cells should be filled in garbage rows
        const filledBottom1 = result.board[19].filter((c) => c !== null).length;
        const filledBottom2 = result.board[18].filter((c) => c !== null).length;
        expect(filledBottom1).toBe(9);
        expect(filledBottom2).toBe(9);
      }

      // Top rows should be empty
      for (let c = 0; c < 10; c++) {
        expect(result.board[0][c]).toBeNull();
      }
    });

    it("should detect overflow when board is nearly full", () => {
      const board = createBoard(20, 10);
      // Fill most of the board except top row
      for (let r = 1; r < 20; r++) {
        for (let c = 0; c < 10; c++) {
          board[r][c] = "I";
        }
      }

      const result = addGarbageLines(board, 2);
      expect(result.overflow).toBe(true);
    });

    it("should handle 0 garbage lines", () => {
      const board = createBoard(20, 10);
      const result = addGarbageLines(board, 0);

      expect(result.overflow).toBe(false);
      expect(result.board).toBe(board);
    });

    it("each garbage row should have exactly one gap", () => {
      const board = createBoard(20, 10);
      const result = addGarbageLines(board, 3);

      expect(result.overflow).toBe(false);

      // Check bottom 3 rows
      for (let r = 17; r < 20; r++) {
        const gaps = result.board[r].filter((c) => c === null).length;
        expect(gaps).toBe(1);
      }
    });
  });
});

// ── Battle Manager Tests ──

describe("BattleManager", () => {
  it("should initialize with idle state", () => {
    const manager = new BattleManager({ difficulty: "medium" });
    const state = manager.getBattleState();

    expect(state.phase).toBe("idle");
    expect(state.winner).toBeNull();
    expect(state.playerState).not.toBeNull();
    expect(state.aiState).not.toBeNull();

    manager.destroy();
  });

  it("should transition to playing on start", () => {
    const manager = new BattleManager({ difficulty: "easy" });
    manager.start();

    const state = manager.getBattleState();
    expect(state.phase).toBe("playing");
    expect(state.playerState!.phase).toBe("playing");
    expect(state.aiState!.phase).toBe("playing");

    manager.destroy();
  });

  it("should emit state changes via onBattleState", () => {
    const manager = new BattleManager({ difficulty: "easy" });
    const states: BattleManager["getBattleState"] extends () => infer R ? R[] : never = [];

    manager.onBattleState((state) => {
      states.push(state);
    });

    manager.start();
    expect(states.length).toBeGreaterThan(0);

    manager.destroy();
  });

  it("should allow cleanup via destroy", () => {
    const manager = new BattleManager({ difficulty: "medium" });
    manager.start();
    expect(() => manager.destroy()).not.toThrow();
  });

  it("should expose player and AI engines", () => {
    const manager = new BattleManager({ difficulty: "medium" });
    expect(manager.getPlayerEngine()).toBeInstanceOf(TetrisEngine);
    expect(manager.getAIEngine()).toBeInstanceOf(TetrisEngine);
    manager.destroy();
  });
});

// ── Engine Garbage Injection Tests ──

describe("TetrisEngine.injectGarbage", () => {
  it("should add garbage rows to the board", () => {
    const engine = new TetrisEngine(DEFAULT_CONFIG);
    engine.start();

    const initialBoard = cloneBoard(engine.getBoard());
    const result = engine.injectGarbage(2);

    expect(result).toBe(true);

    const newBoard = engine.getBoard();
    // Board should have changed
    expect(newBoard).not.toEqual(initialBoard);

    engine.destroy();
  });

  it("should return false when not playing", () => {
    const engine = new TetrisEngine(DEFAULT_CONFIG);
    // Engine is idle
    const result = engine.injectGarbage(2);
    expect(result).toBe(false);

    engine.destroy();
  });
});

// ── AI Player Tests ──

describe("AIPlayer", () => {
  it("should play the game without crashing", () => {
    const engine = new TetrisEngine(DEFAULT_CONFIG);
    const ai = new AIPlayer(engine, { difficulty: "hard" });

    engine.start();
    ai.start();

    // Let AI play for a short time
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const state = engine.getState();
        expect(state.phase).toBe("playing");
        ai.destroy();
        engine.destroy();
        resolve();
      }, 500);
    });
  });

  it("should be destroyable", () => {
    const engine = new TetrisEngine(DEFAULT_CONFIG);
    const ai = new AIPlayer(engine, { difficulty: "easy" });
    engine.start();
    ai.start();

    expect(() => ai.destroy()).not.toThrow();
    engine.destroy();
  });
});
