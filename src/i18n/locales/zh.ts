import type { TranslationDictionary } from "../types";

const zh: TranslationDictionary = {
  tetris: {
    mainMenu: {
      title: "\u4fc4\u7f57\u65af\u65b9\u5757",
      startGame: "\u5f00\u59cb\u6e38\u620f",
      settings: "\u8bbe\u7f6e",
      exit: "\u9000\u51fa",
    },
    modeSelect: {
      title: "\u9009\u62e9\u6a21\u5f0f",
      singlePlayer: "\u5355\u4eba\u6a21\u5f0f",
      aiBattle: "\u4eba\u673a\u5bf9\u6218",
      multiplayer: "\u591a\u4eba\u6a21\u5f0f",
      comingSoon: "\u5373\u5c06\u63a8\u51fa",
    },
    game: {
      score: "\u5206\u6570",
      level: "\u7b49\u7ea7",
      lines: "\u6d88\u884c\u6570",
      paused: "\u5df2\u6682\u505c",
      resume: "\u7ee7\u7eed",
      holdPiece: "\u5b58\u50a8",
      nextPiece: "\u4e0b\u4e00\u4e2a",
      time: "\u65f6\u95f4",
      pausedHint: "\u6309 P \u7ee7\u7eed\u6e38\u620f",
    },
    gameOver: {
      title: "\u6e38\u620f\u7ed3\u675f",
      finalScore: "\u6700\u7ec8\u5f97\u5206",
      linesCleared: "\u6d88\u9664\u884c\u6570",
      gameTime: "\u6e38\u620f\u65f6\u957f",
      restart: "\u91cd\u65b0\u5f00\u59cb",
      backToMenu: "\u8fd4\u56de\u83dc\u5355",
    },
    settings: {
      title: "\u6309\u952e\u8bbe\u7f6e",
      moveLeft: "\u5de6\u79fb",
      moveRight: "\u53f3\u79fb",
      softDrop: "\u8f6f\u964d",
      hardDrop: "\u786c\u964d",
      rotateCW: "\u987a\u65f6\u9488\u65cb\u8f6c",
      rotateCCW: "\u9006\u65f6\u9488\u65cb\u8f6c",
      hold: "\u5b58\u50a8\u65b9\u5757",
      pause: "\u6682\u505c",
      pressKey: "\u8bf7\u6309\u4e0b\u65b0\u6309\u952e\u2026",
      reset: "\u6062\u590d\u9ed8\u8ba4",
      back: "\u8fd4\u56de",
      resetConfirm: "\u786e\u5b9a\u6062\u590d\u6240\u6709\u6309\u952e\u4e3a\u9ed8\u8ba4\u8bbe\u7f6e\uff1f",
    },
    battle: {
      selectDifficulty: "\u9009\u62e9\u96be\u5ea6",
      easy: "\u7b80\u5355",
      medium: "\u4e2d\u7b49",
      hard: "\u56f0\u96be",
      you: "\u4f60",
      ai: "AI",
      youWin: "\u4f60\u8d62\u4e86\uff01",
      youLose: "AI \u83b7\u80dc",
    },
  },
};

export default zh;
