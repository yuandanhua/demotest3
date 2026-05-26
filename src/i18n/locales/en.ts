import type { TranslationDictionary } from "../types";

const en: TranslationDictionary = {
  tetris: {
    mainMenu: {
      title: "Tetris",
      startGame: "Start Game",
      settings: "Settings",
      exit: "Exit",
    },
    modeSelect: {
      title: "Select Mode",
      singlePlayer: "Single Player",
      aiBattle: "vs AI",
      multiplayer: "Multiplayer",
      comingSoon: "Coming Soon",
    },
    game: {
      score: "Score",
      level: "Level",
      lines: "Lines",
      paused: "Paused",
      resume: "Resume",
      holdPiece: "Hold",
      nextPiece: "Next",
      time: "Time",
      pausedHint: "Press P to resume",
    },
    gameOver: {
      title: "Game Over",
      finalScore: "Final Score",
      linesCleared: "Lines Cleared",
      gameTime: "Game Time",
      restart: "Restart",
      backToMenu: "Back to Menu",
    },
    settings: {
      title: "Key Bindings",
      moveLeft: "Move Left",
      moveRight: "Move Right",
      softDrop: "Soft Drop",
      hardDrop: "Hard Drop",
      rotateCW: "Rotate CW",
      rotateCCW: "Rotate CCW",
      hold: "Hold Piece",
      pause: "Pause",
      pressKey: "Press a key\u2026",
      reset: "Reset to Defaults",
      back: "Back",
      resetConfirm: "Reset all key bindings to defaults?",
    },
    battle: {
      selectDifficulty: "Select Difficulty",
      easy: "Easy",
      medium: "Medium",
      hard: "Hard",
      you: "You",
      ai: "AI",
      youWin: "You Win!",
      youLose: "AI Wins",
    },
  },
};

export default en;
