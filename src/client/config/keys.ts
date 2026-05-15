export interface KeyBindings {
  moveLeft: string;
  moveRight: string;
  softDrop: string;
  hardDrop: string;
  rotateCW: string;
  rotateCCW: string;
  hold: string;
  pause: string;
}

export type KeyAction = keyof KeyBindings;

export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  moveLeft: "ArrowLeft",
  moveRight: "ArrowRight",
  softDrop: "ArrowDown",
  hardDrop: " ",
  rotateCW: "ArrowUp",
  rotateCCW: "z",
  hold: "c",
  pause: "p",
};

const STORAGE_KEY = "tetris.keyBindings";

export function loadKeyBindings(): KeyBindings {
  if (typeof window === "undefined") return DEFAULT_KEY_BINDINGS;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...DEFAULT_KEY_BINDINGS, ...JSON.parse(stored) };
  } catch {
    /* ignore */
  }
  return DEFAULT_KEY_BINDINGS;
}

export function saveKeyBindings(bindings: KeyBindings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bindings));
  } catch {
    /* ignore */
  }
}

export function formatKey(key: string): string {
  const labels: Record<string, string> = {
    " ": "Space",
    ArrowLeft: "←",
    ArrowRight: "→",
    ArrowUp: "↑",
    ArrowDown: "↓",
    Escape: "Esc",
  };
  return labels[key] ?? key.toUpperCase();
}
