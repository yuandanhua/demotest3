"use client";

import type { PieceType } from "@autodev/tetris-engine";
import { PieceRenderer } from "./PieceRenderer";

interface NextPreviewProps {
  nextPieces: PieceType[];
}

export function NextPreview({ nextPieces }: NextPreviewProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-gray-700 bg-gray-900/80 p-3">
      <h3 className="text-center text-xs font-bold uppercase tracking-wider text-gray-400">
        NEXT
      </h3>
      {nextPieces.slice(0, 3).map((piece, i) => (
        <div
          key={`${i}-${piece}`}
          className="flex items-center justify-center rounded border border-gray-700/50 bg-gray-800/50 p-2"
        >
          <PieceRenderer piece={piece} />
        </div>
      ))}
    </div>
  );
}
