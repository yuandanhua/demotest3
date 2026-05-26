export type Locale = "en" | "zh";
export const SUPPORTED_LOCALES: Locale[] = ["en", "zh"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "tetris.locale";

export interface TetrisTranslations {
  mainMenu: {
    title: string;
    startGame: string;
    settings: string;
    exit: string;
  };
  modeSelect: {
    title: string;
    singlePlayer: string;
    aiBattle: string;
    multiplayer: string;
    comingSoon: string;
  };
  game: {
    score: string;
    level: string;
    lines: string;
    paused: string;
    resume: string;
    holdPiece: string;
    nextPiece: string;
    time: string;
    pausedHint: string;
  };
  gameOver: {
    title: string;
    finalScore: string;
    linesCleared: string;
    gameTime: string;
    restart: string;
    backToMenu: string;
  };
  settings: {
    title: string;
    moveLeft: string;
    moveRight: string;
    softDrop: string;
    hardDrop: string;
    rotateCW: string;
    rotateCCW: string;
    hold: string;
    pause: string;
    pressKey: string;
    reset: string;
    back: string;
    resetConfirm: string;
  };
  battle: {
    selectDifficulty: string;
    easy: string;
    medium: string;
    hard: string;
    you: string;
    ai: string;
    youWin: string;
    youLose: string;
  };
}

export interface TranslationDictionary {
  tetris: TetrisTranslations;
}
