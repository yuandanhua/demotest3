import type { Board, ActivePiece, Cell } from "./types";
import { getShape, getFilledCells } from "./pieces";

/** Create an empty board */
export function createBoard(rows: number, cols: number): Board {
  return Array.from({ length: rows }, () => Array(cols).fill(null));
}

/** Deep-clone a board */
export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

/** Check if a piece at a given position collides with the board or boundaries */
export function collides(
  board: Board,
  piece: ActivePiece,
  boardRows: number,
  boardCols: number,
): boolean {
  const shape = getShape(piece.type, piece.rotation);
  const cells = getFilledCells(shape);
  for (const [dr, dc] of cells) {
    const r = piece.position.row + dr;
    const c = piece.position.col + dc;
    if (r < 0 || r >= boardRows || c < 0 || c >= boardCols) return true;
    if (r >= 0 && board[r][c] !== null) return true;
  }
  return false;
}

/** Check if a piece can be placed at a specific position */
export function canPlace(
  board: Board,
  piece: ActivePiece,
  boardRows: number,
  boardCols: number,
): boolean {
  return !collides(board, piece, boardRows, boardCols);
}

/** Lock a piece onto the board (permanent placement) */
export function lockPiece(board: Board, piece: ActivePiece): Board {
  const newBoard = cloneBoard(board);
  const shape = getShape(piece.type, piece.rotation);
  const cells = getFilledCells(shape);
  for (const [dr, dc] of cells) {
    const r = piece.position.row + dr;
    const c = piece.position.col + dc;
    if (r >= 0 && r < newBoard.length && c >= 0 && c < newBoard[0].length) {
      newBoard[r][c] = piece.type;
    }
  }
  return newBoard;
}

/** Find all full rows and return their indices */
export function findFullRows(board: Board): number[] {
  const fullRows: number[] = [];
  for (let r = 0; r < board.length; r++) {
    if (board[r].every((cell) => cell !== null)) {
      fullRows.push(r);
    }
  }
  return fullRows;
}

/** Clear the given rows and add empty rows at the top */
export function clearRows(board: Board, rows: number[]): Board {
  if (rows.length === 0) return board;
  const newBoard = cloneBoard(board);
  // Sort descending so we splice from bottom up
  const sorted = [...rows].sort((a, b) => b - a);
  for (const row of sorted) {
    newBoard.splice(row, 1);
  }
  const cols = newBoard.length > 0 ? newBoard[0].length : board[0].length;
  for (let i = 0; i < rows.length; i++) {
    newBoard.unshift(Array(cols).fill(null));
  }
  return newBoard;
}

/** Get the ghost piece position (hard drop destination) */
export function getGhostPosition(
  board: Board,
  piece: ActivePiece,
  boardRows: number,
  boardCols: number,
): ActivePiece {
  const ghost: ActivePiece = {
    ...piece,
    position: { ...piece.position },
  };
  while (
    canPlace(
      board,
      { ...ghost, position: { row: ghost.position.row + 1, col: ghost.position.col } },
      boardRows,
      boardCols,
    )
  ) {
    ghost.position.row++;
  }
  return ghost;
}

/** Check if a piece is above the visible board (game over check) */
export function isPieceAboveBoard(piece: ActivePiece): boolean {
  const shape = getShape(piece.type, piece.rotation);
  const cells = getFilledCells(shape);
  return cells.some(([dr]) => piece.position.row + dr < 0);
}

/** Render the board with the current piece merged in (for display) */
export function renderBoardWithPiece(board: Board, piece: ActivePiece | null): (Cell | "ghost")[][] {
  const display: (Cell | "ghost")[][] = board.map((row) => [...row]);
  if (!piece) return display;

  // Ghost piece
  const ghostPiece: ActivePiece = { ...piece, position: { ...piece.position } };
  while (
    canPlace(
      board,
      { ...ghostPiece, position: { row: ghostPiece.position.row + 1, col: ghostPiece.position.col } },
      display.length,
      display[0].length,
    )
  ) {
    ghostPiece.position.row++;
  }

  // Draw ghost
  const ghostShape = getShape(ghostPiece.type, ghostPiece.rotation);
  for (const [dr, dc] of getFilledCells(ghostShape)) {
    const r = ghostPiece.position.row + dr;
    const c = ghostPiece.position.col + dc;
    if (r >= 0 && r < display.length && c >= 0 && c < display[0].length && display[r][c] === null) {
      display[r][c] = "ghost";
    }
  }

  // Draw current piece (overwrites ghost if overlapping)
  const shape = getShape(piece.type, piece.rotation);
  for (const [dr, dc] of getFilledCells(shape)) {
    const r = piece.position.row + dr;
    const c = piece.position.col + dc;
    if (r >= 0 && r < display.length && c >= 0 && c < display[0].length) {
      display[r][c] = piece.type;
    }
  }

  return display;
}
