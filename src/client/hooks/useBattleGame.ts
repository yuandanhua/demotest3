"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BattleManager,
  type BattleState,
  type BattleWinner,
  type Difficulty,
  type GameState,
} from "@autodev/tetris-engine";

export type BattleScreen = "menu" | "difficultySelect" | "playing" | "gameOver";

export interface BattleGameHandle {
  screen: BattleScreen;
  battleState: BattleState | null;
  playerState: GameState | null;
  aiState: GameState | null;
  winner: BattleWinner;
  difficulty: Difficulty;
  startTime: number | null;
  selectDifficulty: () => void;
  startBattle: (difficulty: Difficulty) => void;
  goToMenu: () => void;
  restartBattle: () => void;
  backFromDifficulty: () => void;
}

export function useBattleGame(): BattleGameHandle {
  const [screen, setScreen] = useState<BattleScreen>("menu");
  const [battleState, setBattleState] = useState<BattleState | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [startTime, setStartTime] = useState<number | null>(null);
  const managerRef = useRef<BattleManager | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);

  const cleanup = useCallback(() => {
    unsubRef.current?.();
    unsubRef.current = null;
    managerRef.current?.destroy();
    managerRef.current = null;
  }, []);

  const initBattle = useCallback(
    (diff: Difficulty) => {
      cleanup();
      const manager = new BattleManager({ difficulty: diff });
      managerRef.current = manager;

      const unsub = manager.onBattleState((state) => {
        setBattleState(state);
        if (state.phase === "gameover") {
          setScreen("gameOver");
        }
      });
      unsubRef.current = unsub;
      setBattleState(manager.getBattleState());
      return manager;
    },
    [cleanup],
  );

  const selectDifficulty = useCallback(() => {
    setScreen("difficultySelect");
  }, []);

  const startBattle = useCallback(
    (diff: Difficulty) => {
      setDifficulty(diff);
      const manager = initBattle(diff);
      manager.start();
      setStartTime(Date.now());
      setScreen("playing");
    },
    [initBattle],
  );

  const goToMenu = useCallback(() => {
    cleanup();
    setBattleState(null);
    setStartTime(null);
    setScreen("menu");
  }, [cleanup]);

  const restartBattle = useCallback(() => {
    const manager = initBattle(difficulty);
    manager.start();
    setStartTime(Date.now());
    setScreen("playing");
  }, [initBattle, difficulty]);

  const backFromDifficulty = useCallback(() => {
    setScreen("menu");
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    screen,
    battleState,
    playerState: battleState?.playerState ?? null,
    aiState: battleState?.aiState ?? null,
    winner: battleState?.winner ?? null,
    difficulty,
    startTime,
    selectDifficulty,
    startBattle,
    goToMenu,
    restartBattle,
    backFromDifficulty,
  };
}
