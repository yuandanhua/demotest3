"use client";

import { useCallback, useState } from "react";
import { useTranslation } from "@/i18n/use-translation";
import {
  DEFAULT_KEY_BINDINGS,
  loadKeyBindings,
  saveKeyBindings,
  formatKey,
  type KeyBindings,
  type KeyAction,
} from "@/client/config/keys";

interface SettingsPanelProps {
  onBack: () => void;
}

const BINDING_LABELS: Record<KeyAction, string> = {
  moveLeft: "settings.moveLeft",
  moveRight: "settings.moveRight",
  softDrop: "settings.softDrop",
  hardDrop: "settings.hardDrop",
  rotateCW: "settings.rotateCW",
  rotateCCW: "settings.rotateCCW",
  hold: "settings.hold",
  pause: "settings.pause",
};

export function SettingsPanel({ onBack }: SettingsPanelProps) {
  const { t } = useTranslation();
  const [bindings, setBindings] = useState<KeyBindings>(loadKeyBindings);
  const [listening, setListening] = useState<KeyAction | null>(null);

  const handleStartListen = useCallback((action: KeyAction) => {
    setListening(action);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!listening) return;
      e.preventDefault();
      e.stopPropagation();

      const newBindings = { ...bindings, [listening]: e.key };
      setBindings(newBindings);
      saveKeyBindings(newBindings);
      setListening(null);
    },
    [listening, bindings],
  );

  const handleReset = useCallback(() => {
    if (window.confirm(t.tetris.settings.resetConfirm)) {
      setBindings(DEFAULT_KEY_BINDINGS);
      saveKeyBindings(DEFAULT_KEY_BINDINGS);
    }
  }, [t]);

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-950 to-gray-900"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="flex flex-col items-center gap-6">
        <h2 className="text-3xl font-bold text-white">
          {t.tetris.settings.title}
        </h2>

        <div className="flex flex-col gap-2">
          {(Object.entries(BINDING_LABELS) as [KeyAction, string][]).map(
            ([action, labelKey]) => {
              const isListening = listening === action;
              const label = t.tetris.settings[
                labelKey.split(".")[1] as keyof (typeof t.tetris)["settings"]
              ];

              return (
                <div
                  key={action}
                  className="flex items-center justify-between gap-4 rounded-lg border border-gray-700 bg-gray-800/50 px-4 py-2"
                >
                  <span className="text-gray-300">{label}</span>
                  <button
                    onClick={() => handleStartListen(action)}
                    className={`min-w-[100px] rounded px-3 py-1 text-center font-mono text-sm transition-colors ${
                      isListening
                        ? "animate-pulse bg-cyan-700 text-white"
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }`}
                  >
                    {isListening
                      ? t.tetris.settings.pressKey
                      : formatKey(bindings[action])}
                  </button>
                </div>
              );
            },
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onBack}
            className="rounded-lg border border-gray-600 px-6 py-2 text-gray-300 transition-colors hover:border-gray-400 hover:text-white"
          >
            {t.tetris.settings.back}
          </button>
          <button
            onClick={handleReset}
            className="rounded-lg bg-red-900/50 px-6 py-2 text-red-300 transition-colors hover:bg-red-800/50"
          >
            {t.tetris.settings.reset}
          </button>
        </div>
      </div>
    </div>
  );
}
