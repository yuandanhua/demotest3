"use client";

import { useTranslation } from "@/i18n/use-translation";
import type { BattleWinner } from "@autodev/tetris-engine";

interface BattleGameOverOverlayProps {
  winner: BattleWinner;
  onRestart: () => void;
  onMenu: () => void;
}

export function BattleGameOverOverlay({
  winner,
  onRestart,
  onMenu,
}: BattleGameOverOverlayProps) {
  const { t } = useTranslation();

  const isWin = winner === "player";
  const title = isWin ? t.tetris.battle.youWin : t.tetris.battle.youLose;
  const titleColor = isWin ? "text-yellow-400" : "text-red-400";

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-6 rounded-xl border border-gray-700 bg-gray-900 p-8 shadow-2xl">
        <h2 className={`text-4xl font-black ${titleColor}`}>
          {title}
        </h2>
        <div className="flex gap-3">
          <button
            onClick={onRestart}
            className="rounded-lg bg-cyan-600 px-6 py-2 font-bold text-white transition-colors hover:bg-cyan-500"
          >
            {t.tetris.gameOver.restart}
          </button>
          <button
            onClick={onMenu}
            className="rounded-lg border border-gray-600 px-6 py-2 text-gray-300 transition-colors hover:border-gray-400 hover:text-white"
          >
            {t.tetris.gameOver.backToMenu}
          </button>
        </div>
      </div>
    </div>
  );
}
