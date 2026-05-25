"use client";

import { useRef } from "react";
import { useTranslation } from "@/i18n/use-translation";
import type { ScoreState } from "@autodev/tetris-engine";

interface GameHUDProps {
  score: ScoreState;
  startTime: number | null;
  isPaused: boolean;
}

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

export function GameHUD({ score, startTime, isPaused }: GameHUDProps) {
  const { t } = useTranslation();
  const pausedElapsedRef = useRef(0);

  const elapsed = startTime ? Date.now() - startTime : 0;

  // Freeze displayed time while paused
  if (isPaused && elapsed > 0) {
    pausedElapsedRef.current = elapsed;
  } else if (!isPaused) {
    pausedElapsedRef.current = 0;
  }
  const displayElapsed = isPaused ? pausedElapsedRef.current : elapsed;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-gray-700 bg-gray-900/80 p-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
          {t.tetris.game.score}
        </div>
        <div className="mt-1 font-mono text-2xl font-bold text-white">
          {score.score.toLocaleString()}
        </div>
      </div>
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
          {t.tetris.game.level}
        </div>
        <div className="mt-1 font-mono text-xl font-bold text-cyan-400">
          {score.level}
        </div>
      </div>
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
          {t.tetris.game.lines}
        </div>
        <div className="mt-1 font-mono text-xl font-bold text-green-400">
          {score.lines}
        </div>
      </div>
      {startTime && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
            {t.tetris.game.time}
          </div>
          <div className="mt-1 font-mono text-lg text-gray-300">
            {formatTime(displayElapsed)}
          </div>
        </div>
      )}
    </div>
  );
}
