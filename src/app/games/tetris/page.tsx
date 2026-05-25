"use client";

import { useCallback, useState } from "react";
import { useTranslation } from "@/i18n/use-translation";
import { useTetrisGame } from "@/client/hooks/useTetrisGame";
import { useBattleGame } from "@/client/hooks/useBattleGame";
import { useKeyboardInput } from "@/client/hooks/useKeyboardInput";
import { loadKeyBindings } from "@/client/config/keys";
import type { KeyBindings } from "@/client/config/keys";
import { MainMenu } from "@/client/components/tetris/MainMenu";
import { ModeSelect } from "@/client/components/tetris/ModeSelect";
import { GameBoard } from "@/client/components/tetris/GameBoard";
import { NextPreview } from "@/client/components/tetris/NextPreview";
import { HoldZone } from "@/client/components/tetris/HoldZone";
import { GameHUD } from "@/client/components/tetris/GameHUD";
import { GameOverOverlay } from "@/client/components/tetris/GameOverOverlay";
import { SettingsPanel } from "@/client/components/tetris/SettingsPanel";
import { BattleView } from "@/client/components/tetris/BattleView";
import { BattleGameOverOverlay } from "@/client/components/tetris/BattleGameOverOverlay";
import { DifficultySelect } from "@/client/components/tetris/DifficultySelect";
import type { Difficulty } from "@autodev/tetris-engine";

type PageMode = "menu" | "modeSelect" | "single" | "battle";

export default function TetrisPage() {
  const { t } = useTranslation();
  const [pageMode, setPageMode] = useState<PageMode>("menu");
  const [showSettings, setShowSettings] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [keyBindings] = useState<KeyBindings>(loadKeyBindings);

  // Single player
  const game = useTetrisGame();
  // Battle mode
  const battle = useBattleGame();

  const togglePause = useCallback(() => {
    if (pageMode === "single") {
      if (!game.engine) return;
      if (isPaused) {
        game.engine.resume();
        setIsPaused(false);
      } else {
        game.engine.pause();
        setIsPaused(true);
      }
    }
  }, [pageMode, game.engine, isPaused]);

  useKeyboardInput({
    engine: pageMode === "single" ? game.engine : null,
    keyBindings,
    onPause: togglePause,
    disabled: pageMode !== "single" || showSettings,
  });

  if (showSettings) {
    return <SettingsPanel onBack={() => setShowSettings(false)} />;
  }

  // ── Battle mode ──
  if (pageMode === "battle") {
    switch (battle.screen) {
      case "difficultySelect":
        return (
          <DifficultySelect
            onSelect={(d: Difficulty) => battle.startBattle(d)}
            onBack={battle.backFromDifficulty}
          />
        );
      case "playing":
      case "gameOver":
        if (!battle.playerState || !battle.aiState) return null;
        return (
          <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-950 to-gray-900">
            <BattleView
              playerState={battle.playerState}
              aiState={battle.aiState}
              winner={battle.winner}
              startTime={battle.startTime}
              isPaused={false}
            />
            {battle.screen === "gameOver" && (
              <BattleGameOverOverlay
                winner={battle.winner}
                onRestart={battle.restartBattle}
                onMenu={() => {
                  setPageMode("menu");
                  battle.goToMenu();
                }}
              />
            )}
          </div>
        );
      default:
        return null;
    }
  }

  // ── Single player & menu ──
  switch (game.screen) {
    case "menu":
      return (
        <MainMenu
          onStart={game.selectMode}
          onSettings={() => setShowSettings(true)}
          onExit={() => {
            if (typeof window !== "undefined") window.close();
          }}
        />
      );
    case "modeSelect":
      return (
        <ModeSelect
          onSelect={() => {
            setPageMode("single");
            game.startGame();
          }}
          onAISelect={() => {
            setPageMode("battle");
            battle.selectDifficulty();
          }}
          onBack={game.backFromModeSelect}
        />
      );
    case "playing":
    case "gameOver":
      return (
        <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-950 to-gray-900">
          <div className="flex gap-4">
            {/* Left: Hold Zone */}
            <div className="flex flex-col items-center gap-4">
              <HoldZone
                holdPiece={game.gameState?.holdPiece ?? null}
                canHold={game.gameState?.canHold ?? false}
              />
            </div>

            {/* Center: Game Board */}
            <div className="relative">
              <GameBoard
                board={game.gameState?.board ?? []}
                currentPiece={game.gameState?.currentPiece ?? null}
              />
              {isPaused && game.screen === "playing" && (
                <div className="absolute inset-0 z-40 flex items-center justify-center rounded-lg bg-black/60 backdrop-blur-sm">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white">{t.tetris.game.paused}</div>
                    <div className="mt-2 text-sm text-gray-400">
                      {t.tetris.game.pausedHint}
                    </div>
                  </div>
                </div>
              )}
              {game.screen === "gameOver" && game.gameState && (
                <GameOverOverlay
                  score={game.gameState.score}
                  startTime={game.startTime}
                  onRestart={() => {
                    setIsPaused(false);
                    game.restartGame();
                  }}
                  onMenu={() => {
                    setIsPaused(false);
                    game.goToMenu();
                  }}
                />
              )}
            </div>

            {/* Right: Next Preview + HUD */}
            <div className="flex flex-col gap-4">
              <NextPreview
                nextPieces={game.gameState?.nextPieces ?? []}
              />
              {game.gameState && (
                <GameHUD
                  score={game.gameState.score}
                  startTime={game.startTime}
                  isPaused={isPaused}
                />
              )}
            </div>
          </div>
        </div>
      );
    default:
      return null;
  }
}
