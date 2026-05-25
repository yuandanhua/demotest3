# 俄罗斯方块项目 — 架构文件

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 游戏引擎 | TypeScript (零依赖) | `packages/tetris-engine` |
| UI 框架 | React 18 + Next.js | App Router |
| 语言 | TypeScript 5.x | 全项目严格模式 |
| 样式 | Tailwind CSS | 组件级内联样式 |
| 国际化 | `@/i18n/use-translation` | 自建 i18n 方案 |

## 系统架构

```
┌─────────────────────────────────────────────────┐
│                  Next.js App                     │
│         src/app/games/tetris/page.tsx            │
└────────────────────┬────────────────────────────┘
                     │
         ┌───────────┴───────────┐
         │                       │
┌────────▼────────┐   ┌─────────▼─────────┐
│  单人模式 Hook   │   │  对战模式 Hook     │
│ useTetrisGame    │   │ useBattleGame      │
└────────┬────────┘   └─────────┬─────────┘
         │                       │
         │              ┌────────▼────────┐
         │              │ BattleManager    │
         │              │ (垃圾行交换调度)  │
         │              └───┬─────────┬───┘
         │                  │         │
┌────────▼────────┐  ┌─────▼───┐ ┌───▼─────┐
│  TetrisEngine   │  │ Player  │ │   AI    │
│  (游戏核心)      │  │ Engine  │ │ Engine  │
└────────┬────────┘  └────┬────┘ └───┬─────┘
         │                │          │
┌────────▼────────────────▼──────────▼────────┐
│              共享引擎模块                      │
│  board.ts │ pieces.ts │ scoring.ts │ garbage  │
│  ai-evaluator.ts │ constants.ts │ types.ts   │
└──────────────────────────────────────────────┘
```

## 模块划分

### 引擎层 (`packages/tetris-engine/src/`)

| 模块 | 文件 | 职责 |
|------|------|------|
| 类型定义 | `types.ts` | 所有公共类型（Board、GameState、ActivePiece 等） |
| 游戏主引擎 | `engine.ts` | `TetrisEngine` 类，管理游戏状态机、下落计时、事件分发 |
| 棋盘逻辑 | `board.ts` | 创建/克隆棋盘、碰撞检测、锁定方块、消行、Ghost 计算 |
| 方块定义 | `pieces.ts` | 7 种方块的 4 旋转状态 ShapeGrid、SRS 踢墙数据、生成位置 |
| 计分系统 | `scoring.ts` | 消行计分（NES 风格乘数）、软降/硬降加分 |
| 常量配置 | `constants.ts` | 默认配置、速度曲线（15 级）、消行分值表 |
| AI 评估器 | `ai-evaluator.ts` | 启发式棋盘评估（Pierre Dellacherie）、最优放置搜索 |
| AI 玩家 | `ai-player.ts` | `AIPlayer` 类，自动操控引擎执行 AI 决策 |
| 垃圾行 | `garbage.ts` | 垃圾行生成与注入、溢出检测 |
| 对战管理 | `battle-manager.ts` | `BattleManager` 类，协调双引擎对战、垃圾行交换 |
| 公共 API | `index.ts` | 统一导出入口 |

### UI 层 (`src/`)

| 模块 | 路径 | 职责 |
|------|------|------|
| 页面入口 | `src/app/games/tetris/page.tsx` | Next.js 路由页面 |
| 设置页 | `src/app/games/tetris/settings/page.tsx` | 游戏设置页面 |
| 游戏主菜单 | `src/client/components/tetris/MainMenu.tsx` | 标题画面 |
| 模式选择 | `src/client/components/tetris/ModeSelect.tsx` | 单人/对战选择 |
| 难度选择 | `src/client/components/tetris/DifficultySelect.tsx` | AI 难度选择 |
| 游戏棋盘 | `src/client/components/tetris/GameBoard.tsx` | 棋盘渲染 |
| 方块渲染 | `src/client/components/tetris/PieceRenderer.tsx` | 单个方块格子渲染 |
| HUD | `src/client/components/tetris/GameHUD.tsx` | 分数/等级/行数显示 |
| 下一个预览 | `src/client/components/tetris/NextPreview.tsx` | Next 队列预览 |
| Hold 区 | `src/client/components/tetris/HoldZone.tsx` | Hold 方块显示 |
| 游戏结束 | `src/client/components/tetris/GameOverOverlay.tsx` | 单人结束弹窗 |
| 对战视图 | `src/client/components/tetris/BattleView.tsx` | 双棋盘对战布局 |
| 对战结束 | `src/client/components/tetris/BattleGameOverOverlay.tsx` | 对战结束弹窗 |
| 设置面板 | `src/client/components/tetris/SettingsPanel.tsx` | 游戏内设置 |
| 单人 Hook | `src/client/hooks/useTetrisGame.ts` | 单人模式状态管理 |
| 对战 Hook | `src/client/hooks/useBattleGame.ts` | 对战模式状态管理 |
| 键盘 Hook | `src/client/hooks/useKeyboardInput.ts` | 键盘输入映射 |

## 核心数据流

### 单人模式

```
用户按键 → useKeyboardInput → TetrisEngine.moveLeft/moveRight/rotateCW/rotateCCW/hardDrop/hold
                                    │
                                    ▼
                             状态更新 + 事件分发
                                    │
                          ┌─────────┴─────────┐
                          ▼                   ▼
                    React setState       计分/消行逻辑
                          │
                          ▼
                    UI 重新渲染
```

### 对战模式

```
玩家/AI 消行 → BattleManager 监听 lineClear 事件
                    │
                    ▼
            calcGarbageToSend(消行数)
                    │
                    ▼
            在对手 pieceLock 时注入垃圾行
                    │
                    ▼
            对手引擎 injectGarbage(count)
                    │
                    ├── 成功 → 继续游戏
                    └── 溢出 → 该对手负，游戏结束
```

## 接口定义

### TetrisEngine 公共 API

```typescript
class TetrisEngine {
  // 状态查询
  getState(): GameState
  getConfig(): Required<TetrisConfig>
  getPhase(): GamePhase
  getBoard(): Board
  getScore(): ScoreState
  getCurrentPiece(): ActivePiece | null
  getNextPieces(): PieceType[]
  getHoldPiece(): PieceType | null

  // 游戏流程
  start(): void
  pause(): void
  resume(): void
  reset(): void

  // 操作
  moveLeft(): boolean
  moveRight(): boolean
  moveDown(): boolean
  hardDrop(): number
  rotateCW(): boolean
  rotateCCW(): boolean
  hold(): boolean
  injectGarbage(count: number): boolean

  // 事件
  on(handler: GameEventHandler): () => void
  off(handler: GameEventHandler): void

  // 外部定时集成
  tick(): void
  destroy(): void
}
```

### BattleManager 公共 API

```typescript
class BattleManager {
  getBattleState(): BattleState
  getPlayerEngine(): TetrisEngine
  getAIEngine(): TetrisEngine

  start(): void
  pause(): void
  resume(): void
  reset(): void
  destroy(): void

  onBattleState(handler: BattleEventHandler): () => void
}
```

## 事件系统

引擎使用观察者模式，事件类型：

| 事件 | 触发时机 | 数据 |
|------|---------|------|
| `stateChange` | 任何状态变更 | — |
| `lineClear` | 消行完成 | `{ rows: number[], lineCount: number }` |
| `levelUp` | 等级提升 | — |
| `gameOver` | 游戏结束 | — |
| `hold` | 执行 Hold | — |
| `pieceLock` | 方块锁定 | — |

## 配置参数

```typescript
interface TetrisConfig {
  boardRows?: number        // 默认 20
  boardCols?: number        // 默认 10
  nextQueueSize?: number    // 默认 3
  initialLevel?: number     // 默认 1
  initialSpeed?: number     // 默认 1000ms
  linesPerLevel?: number    // 默认 10
}
```
