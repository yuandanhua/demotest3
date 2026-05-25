"use client";

import { useTranslation } from "@/i18n/use-translation";
import type { GameState } from "@autodev/tetris-engine";
import { GameBoard } from "./GameBoard";
import { GameHUD } from "./GameHUD";
import { NextPreview } from "./NextPreview";
import { HoldZone } from "./HoldZone";
import type { BattleWinner } from "@autodev/tetris-engine";

function PlayerLabel({ label, isWinner }: { label: string; isWinner: boolean }) {
  return (
    <div className="mb-2 text-center">
      <span className={`text-sm font-bold uppercase tracking-wider ${isWinner ? "text-yellow-400" : "text-gray-400"}`}>
        {label}
      </span>
    </div>
  );
}

interface BattleViewProps {
  playerState: GameState;
  aiState: GameState;
  winner: BattleWinner;
  startTime: number | null;
  isPaused: boolean;
}

export function BattleView({
  playerState,
  aiState,
  winner,
  startTime,
  isPaused,
}: BattleViewProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-start gap-6">
      {/* Player side */}
      <div className="flex flex-col items-center">
        <PlayerLabel
          label={t.tetris.battle.you}
          isWinner={winner === "player"}
        />
        <div className="flex gap-2">
          <div className="flex flex-col items-center gap-2">
            <HoldZone
              holdPiece={playerState.holdPiece}
              canHold={playerState.canHold}
            />
          </div>
          <div className="relative">
            <GameBoard
              board={playerState.board}
              currentPiece={playerState.currentPiece}
            />
            {isPaused && (
              <div className="absolute inset-0 z-40 flex items-center justify-center rounded-lg bg-black/60 backdrop-blur-sm">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">
                    {t.tetris.game.paused}
                  </div>
                  <div className="mt-1 text-xs text-gray-400">
                    {t.tetris.game.pausedHint}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <NextPreview nextPieces={playerState.nextPieces} />
            <GameHUD score={playerState.score} startTime={startTime} isPaused={isPaused} />
          </div>
        </div>
      </div>

      {/* VS divider */}
      <div className="flex items-center self-center">
        <span className="text-3xl font-black text-gray-600">VS</span>
      </div>

      {/* AI side */}
      <div className="flex flex-col items-center">
        <PlayerLabel
          label={t.tetris.battle.ai}
          isWinner={winner === "ai"}
        />
        <div className="flex gap-2">
          <div className="flex flex-col items-center gap-2">
            <HoldZone
              holdPiece={aiState.holdPiece}
              canHold={aiState.canHold}
            />
          </div>
          <GameBoard
            board={aiState.board}
            currentPiece={aiState.currentPiece}
          />
          <div className="flex flex-col gap-2">
            <NextPreview nextPieces={aiState.nextPieces} />
            <GameHUD score={aiState.score} startTime={startTime} isPaused={isPaused} />
          </div>
        </div>
      </div>
    </div>
  );
}
