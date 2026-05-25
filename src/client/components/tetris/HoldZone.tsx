"use client";

import { useTranslation } from "@/i18n/use-translation";
import type { PieceType } from "@autodev/tetris-engine";
import { PieceRenderer } from "./PieceRenderer";

interface HoldZoneProps {
  holdPiece: PieceType | null;
  canHold: boolean;
}

export function HoldZone({ holdPiece, canHold }: HoldZoneProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-gray-700 bg-gray-900/80 p-3">
      <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
        {t.tetris.game.holdPiece}
      </h3>
      <div
        className={`flex items-center justify-center rounded border border-gray-700/50 bg-gray-800/50 p-2 transition-opacity ${
          canHold ? "opacity-100" : "opacity-40"
        }`}
      >
        <PieceRenderer piece={holdPiece} />
      </div>
    </div>
  );
}
