"use client";

import { useTranslation } from "@/i18n/use-translation";
import type { ScoreState } from "@autodev/tetris-engine";

interface GameOverOverlayProps {
  score: ScoreState;
  startTime: number | null;
  onRestart: () => void;
  onMenu: () => void;
}

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

export function GameOverOverlay({
  score,
  startTime,
  onRestart,
  onMenu,
}: GameOverOverlayProps) {
  const { t } = useTranslation();
  const elapsed = startTime ? Date.now() - startTime : 0;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-6 rounded-xl border border-gray-700 bg-gray-900 p-8 shadow-2xl">
        <h2 className="text-4xl font-black text-red-400">
          {t.tetris.gameOver.title}
        </h2>

        <div className="flex flex-col gap-2 text-center">
          <div>
            <span className="text-sm text-gray-400">
              {t.tetris.gameOver.finalScore}
            </span>
            <div className="font-mono text-3xl font-bold text-white">
              {score.score.toLocaleString()}
            </div>
          </div>
          <div>
            <span className="text-sm text-gray-400">
              {t.tetris.gameOver.linesCleared}
            </span>
            <div className="font-mono text-2xl text-green-400">
              {score.lines}
            </div>
          </div>
          <div>
            <span className="text-sm text-gray-400">
              {t.tetris.gameOver.gameTime}
            </span>
            <div className="font-mono text-2xl text-cyan-400">
              {formatTime(elapsed)}
            </div>
          </div>
        </div>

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
