"use client";

import { useCallback, useEffect, useRef } from "react";
import type { TetrisEngine } from "@autodev/tetris-engine";
import type { KeyBindings, KeyAction } from "@/client/config/keys";

export interface KeyboardInputOptions {
  engine: TetrisEngine | null;
  keyBindings: KeyBindings;
  onPause: () => void;
  disabled?: boolean;
}

const actionMap: Record<KeyAction, (engine: TetrisEngine) => void> = {
  moveLeft: (e) => e.moveLeft(),
  moveRight: (e) => e.moveRight(),
  softDrop: (e) => e.moveDown(),
  hardDrop: (e) => e.hardDrop(),
  rotateCW: (e) => e.rotateCW(),
  rotateCCW: (e) => e.rotateCCW(),
  hold: (e) => e.hold(),
  pause: () => {}, // handled separately
};

export function useKeyboardInput({
  engine,
  keyBindings,
  onPause,
  disabled = false,
}: KeyboardInputOptions): void {
  const engineRef = useRef(engine);
  engineRef.current = engine;
  const bindingsRef = useRef(keyBindings);
  bindingsRef.current = keyBindings;
  const onPauseRef = useRef(onPause);
  onPauseRef.current = onPause;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (disabled || !engineRef.current) return;

      const key = e.key;
      const bindings = bindingsRef.current;

      for (const [action, keyVal] of Object.entries(bindings)) {
        if (key === keyVal) {
          e.preventDefault();
          if (action === "pause") {
            onPauseRef.current();
          } else {
            actionMap[action as KeyAction](engineRef.current);
          }
          return;
        }
      }
    },
    [disabled],
  );

  useEffect(() => {
    if (disabled) return;
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown, disabled]);
}
