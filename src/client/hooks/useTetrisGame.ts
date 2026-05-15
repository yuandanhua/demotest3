"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  TetrisEngine,
  DEFAULT_CONFIG,
  type GameState,
  type GamePhase,
  type PieceType,
  type Board,
  type ActivePiece,
  type ScoreState,
  getGhostPosition,
} from "@autodev/tetris-engine";

export type GameScreen = "menu" | "modeSelect" | "playing" | "gameOver";

export interface TetrisGameHandle {
  screen: GameScreen;
  gameState: GameState | null;
  engine: TetrisEngine | null;
  startTime: number | null;
  startGame: () => void;
  selectMode: () => void;
  goToMenu: () => void;
  restartGame: () => void;
  backFromModeSelect: () => void;
}

export function useTetrisGame(): TetrisGameHandle {
  const [screen, setScreen] = useState<GameScreen>("menu");
  const [gameState, setGameState] = useState<GameState | null>(null);
  const engineRef = useRef<TetrisEngine | null>(null);
  const [startTime, setStartTime] = useState<number | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const cleanup = useCallback(() => {
    unsubscribeRef.current?.();
    unsubscribeRef.current = null;
    engineRef.current?.destroy();
    engineRef.current = null;
  }, []);

  const initEngine = useCallback(() => {
    cleanup();
    const engine = new TetrisEngine(DEFAULT_CONFIG);
    engineRef.current = engine;

    const unsub = engine.on((event) => {
      setGameState(engine.getState());
      if (event.type === "gameOver") {
        setScreen("gameOver");
      }
    });
    unsubscribeRef.current = unsub;
    setGameState(engine.getState());
    return engine;
  }, [cleanup]);

  const startGame = useCallback(() => {
    const engine = initEngine();
    engine.start();
    setStartTime(Date.now());
    setScreen("playing");
  }, [initEngine]);

  const selectMode = useCallback(() => {
    setScreen("modeSelect");
  }, []);

  const goToMenu = useCallback(() => {
    cleanup();
    setGameState(null);
    setStartTime(null);
    setScreen("menu");
  }, [cleanup]);

  const restartGame = useCallback(() => {
    const engine = initEngine();
    engine.start();
    setStartTime(Date.now());
    setScreen("playing");
  }, [initEngine]);

  const backFromModeSelect = useCallback(() => {
    setScreen("menu");
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    screen,
    gameState,
    engine: engineRef.current,
    startTime,
    startGame,
    selectMode,
    goToMenu,
    restartGame,
    backFromModeSelect,
  };
}
