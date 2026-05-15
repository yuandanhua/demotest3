"use client";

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
  const elapsed = startTime ? Date.now() - startTime : 0;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-gray-700 bg-gray-900/80 p-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Score
        </div>
        <div className="mt-1 font-mono text-2xl font-bold text-white">
          {score.score.toLocaleString()}
        </div>
      </div>
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Level
        </div>
        <div className="mt-1 font-mono text-xl font-bold text-cyan-400">
          {score.level}
        </div>
      </div>
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Lines
        </div>
        <div className="mt-1 font-mono text-xl font-bold text-green-400">
          {score.lines}
        </div>
      </div>
      {startTime && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Time
          </div>
          <div className="mt-1 font-mono text-lg text-gray-300">
            {formatTime(isPaused ? elapsed : elapsed)}
          </div>
        </div>
      )}
    </div>
  );
}
