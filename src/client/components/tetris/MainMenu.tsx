"use client";

import { useTranslation } from "@/i18n/use-translation";

interface MainMenuProps {
  onStart: () => void;
  onSettings: () => void;
  onExit: () => void;
}

export function MainMenu({ onStart, onSettings, onExit }: MainMenuProps) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-950 to-gray-900">
      <div className="flex flex-col items-center gap-8">
        <h1 className="text-6xl font-black tracking-tight text-white">
          {t.tetris.mainMenu.title}
        </h1>
        <div className="flex flex-col gap-3">
          <button
            onClick={onStart}
            className="min-w-[200px] rounded-lg bg-cyan-600 px-8 py-3 text-lg font-bold text-white transition-colors hover:bg-cyan-500"
          >
            {t.tetris.mainMenu.startGame}
          </button>
          <button
            onClick={onSettings}
            className="min-w-[200px] rounded-lg border border-gray-600 px-8 py-3 text-lg text-gray-300 transition-colors hover:border-gray-400 hover:text-white"
          >
            {t.tetris.mainMenu.settings}
          </button>
          <button
            onClick={onExit}
            className="min-w-[200px] rounded-lg border border-gray-700 px-8 py-3 text-lg text-gray-500 transition-colors hover:border-gray-500 hover:text-gray-300"
          >
            {t.tetris.mainMenu.exit}
          </button>
        </div>
      </div>
    </div>
  );
}
