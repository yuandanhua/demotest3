"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Board, Cell, ActivePiece } from "@autodev/tetris-engine";
import { renderBoardWithPiece } from "@autodev/tetris-engine";

const PIECE_COLORS: Record<string, string> = {
  I: "#00f0f0",
  O: "#f0f000",
  T: "#a000f0",
  S: "#00f000",
  Z: "#f00000",
  J: "#0000f0",
  L: "#f0a000",
  ghost: "rgba(255,255,255,0.15)",
};

const PIECE_BORDER_COLORS: Record<string, string> = {
  I: "#00cccc",
  O: "#cccc00",
  T: "#8800cc",
  S: "#00cc00",
  Z: "#cc0000",
  J: "#0000cc",
  L: "#cc8800",
  ghost: "rgba(255,255,255,0.3)",
};

const CELL_SIZE = 30;
const BOARD_ROWS = 20;
const BOARD_COLS = 10;
const GRID_COLOR = "#1a1a2e";
const GRID_LINE_COLOR = "rgba(255,255,255,0.05)";

interface GameBoardProps {
  board: Board;
  currentPiece: ActivePiece | null;
}

export function GameBoard({ board, currentPiece }: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = BOARD_COLS * CELL_SIZE;
    const height = BOARD_ROWS * CELL_SIZE;

    // Clear
    ctx.fillStyle = GRID_COLOR;
    ctx.fillRect(0, 0, width, height);

    // Grid lines
    ctx.strokeStyle = GRID_LINE_COLOR;
    ctx.lineWidth = 1;
    for (let r = 0; r <= BOARD_ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * CELL_SIZE);
      ctx.lineTo(width, r * CELL_SIZE);
      ctx.stroke();
    }
    for (let c = 0; c <= BOARD_COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * CELL_SIZE, 0);
      ctx.lineTo(c * CELL_SIZE, height);
      ctx.stroke();
    }

    // Render board with current piece and ghost
    const display = renderBoardWithPiece(board, currentPiece);

    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        const cell = display[r]?.[c];
        if (cell) {
          const color = PIECE_COLORS[cell] ?? "#888";
          const borderColor = PIECE_BORDER_COLORS[cell] ?? "#666";
          const x = c * CELL_SIZE;
          const y = r * CELL_SIZE;

          ctx.fillStyle = color;
          ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);

          ctx.strokeStyle = borderColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 1.5, y + 1.5, CELL_SIZE - 3, CELL_SIZE - 3);

          // Highlight effect for active pieces (not ghost or locked)
          if (cell !== "ghost") {
            ctx.fillStyle = "rgba(255,255,255,0.1)";
            ctx.fillRect(x + 2, y + 2, CELL_SIZE - 6, 3);
          }
        }
      }
    }
  }, [board, currentPiece]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      width={BOARD_COLS * CELL_SIZE}
      height={BOARD_ROWS * CELL_SIZE}
      className="rounded-lg border-2 border-gray-700 shadow-xl"
    />
  );
}
