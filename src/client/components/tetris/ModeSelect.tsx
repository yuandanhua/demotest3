"use client";

import { useTranslation } from "@/i18n/use-translation";

interface ModeSelectProps {
  onSelect: () => void;
  onAISelect: () => void;
  onBack: () => void;
}

export function ModeSelect({ onSelect, onAISelect, onBack }: ModeSelectProps) {
  const { t } = useTranslation();

  const modes = [
    { key: "single", label: t.tetris.modeSelect.singlePlayer, enabled: true, action: onSelect },
    { key: "ai", label: t.tetris.modeSelect.aiBattle, enabled: true, action: onAISelect },
    { key: "multi", label: t.tetris.modeSelect.multiplayer, enabled: false, action: undefined },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-950 to-gray-900">
      <div className="flex flex-col items-center gap-6">
        <h2 className="text-3xl font-bold text-white">
          {t.tetris.modeSelect.title}
        </h2>
        <div className="flex flex-col gap-3">
          {modes.map((mode) => (
            <button
              key={mode.key}
              onClick={mode.enabled ? mode.action : undefined}
              disabled={!mode.enabled}
              className={`min-w-[220px] rounded-lg px-8 py-3 text-lg font-bold transition-colors ${
                mode.enabled
                  ? "bg-cyan-600 text-white hover:bg-cyan-500"
                  : "cursor-not-allowed border border-gray-700 bg-gray-800/50 text-gray-500"
              }`}
            >
              {mode.label}
              {!mode.enabled && (
                <span className="ml-2 text-xs text-gray-600">
                  ({t.tetris.modeSelect.comingSoon})
                </span>
              )}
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
