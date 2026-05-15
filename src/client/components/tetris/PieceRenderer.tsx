"use client";

import { useCallback, useEffect, useRef } from "react";
import type { PieceType } from "@autodev/tetris-engine";
import { getShape } from "@autodev/tetris-engine";

const PIECE_COLORS: Record<PieceType, string> = {
  I: "#00f0f0",
  O: "#f0f000",
  T: "#a000f0",
  S: "#00f000",
  Z: "#f00000",
  J: "#0000f0",
  L: "#f0a000",
};

const MINI_CELL = 18;

interface PieceRendererProps {
  piece: PieceType | null;
  label?: string;
}

export function PieceRenderer({ piece, label }: PieceRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !piece) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const shape = getShape(piece, 0);
    const rows = shape.length;
    const cols = shape[0].length;
    const canvasW = cols * MINI_CELL;
    const canvasH = rows * MINI_CELL;

    canvas.width = canvasW;
    canvas.height = canvasH;

    ctx.clearRect(0, 0, canvasW, canvasH);
    ctx.fillStyle = PIECE_COLORS[piece];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (shape[r][c]) {
          const x = c * MINI_CELL;
          const y = r * MINI_CELL;
          ctx.fillRect(x + 1, y + 1, MINI_CELL - 2, MINI_CELL - 2);
        }
      }
    }
  }, [piece]);

  useEffect(() => {
    draw();
  }, [draw]);

  if (!piece) {
    return (
      <div className="flex h-[72px] w-[72px] items-center justify-center rounded border border-gray-700 bg-gray-900/50">
        {label && <span className="text-xs text-gray-600">{label}</span>}
      </div>
    );
  }

  return <canvas ref={canvasRef} className="rounded" />;
}
