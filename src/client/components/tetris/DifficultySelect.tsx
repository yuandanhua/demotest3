"use client";

import { useTranslation } from "@/i18n/use-translation";
import type { Difficulty } from "@autodev/tetris-engine";

interface DifficultySelectProps {
  onSelect: (difficulty: Difficulty) => void;
  onBack: () => void;
}

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  easy: "bg-green-600 hover:bg-green-500",
  medium: "bg-yellow-600 hover:bg-yellow-500",
  hard: "bg-red-600 hover:bg-red-500",
};

export function DifficultySelect({ onSelect, onBack }: DifficultySelectProps) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-950 to-gray-900">
      <div className="flex flex-col items-center gap-6">
        <h2 className="text-3xl font-bold text-white">
          {t.tetris.battle.selectDifficulty}
        </h2>
        <div className="flex flex-col gap-3">
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff}
              onClick={() => onSelect(diff)}
              className={`min-w-[220px] rounded-lg px-8 py-3 text-lg font-bold text-white transition-colors ${DIFFICULTY_COLORS[diff]}`}
            >
              {t.tetris.battle[diff]}
            </button>
          ))}
        </div>
        <button
          onClick={onBack}
          className="text-sm text-gray-400 transition-colors hover:text-white"
        >
          {t.tetris.settings.back}
        </button>
      </div>
    </div>
  );
}
