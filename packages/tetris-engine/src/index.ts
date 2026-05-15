// Tetris Engine — Public API
// A pure TypeScript Tetris core engine with no UI dependencies.

// Types
export type {
  PieceType,
  Rotation,
  ShapeGrid,
  Position,
  ActivePiece,
  Cell,
  Board,
  GamePhase,
  ScoreState,
  GameState,
  GameEventType,
  GameEvent,
  GameEventHandler,
  LineClearEvent,
  TetrisConfig,
} from "./types";

// Engine class
export { TetrisEngine } from "./engine";

// Board utilities (for advanced use / testing)
export {
  createBoard,
  cloneBoard,
  collides,
  canPlace,
  lockPiece,
  findFullRows,
  clearRows,
  getGhostPosition,
  renderBoardWithPiece,
} from "./board";

// Piece definitions (for advanced use / testing)
export {
  getShape,
  getWallKicks,
  getSpawnCol,
  getFilledCells,
  ALL_PIECE_TYPES,
} from "./pieces";

// Scoring utilities
export {
  calcLineScore,
  calcSoftDropScore,
  calcHardDropScore,
  updateScore,
} from "./scoring";

// Constants
export { DEFAULT_CONFIG, LEVEL_SPEEDS, LINE_SCORES, getSpeedForLevel } from "./constants";
