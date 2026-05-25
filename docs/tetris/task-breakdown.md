# 俄罗斯方块项目 — 任务分解

## 工作分解结构 (WBS)

### 1. 引擎核心

| 编号 | 任务 | 依赖 | 优先级 | 涉及文件 |
|------|------|------|--------|---------|
| E-01 | 类型系统定义 | 无 | P0 | `types.ts` |
| E-02 | 棋盘逻辑（创建/碰撞/锁定/消行） | E-01 | P0 | `board.ts` |
| E-03 | 方块定义（Shape/SRS Wall Kick） | E-01 | P0 | `pieces.ts` |
| E-04 | 游戏引擎主循环 | E-02, E-03 | P0 | `engine.ts` |
| E-05 | 7-Bag 随机器 | E-03 | P0 | `engine.ts` |
| E-06 | 计分系统 | E-01 | P0 | `scoring.ts` |
| E-07 | 常量与速度曲线 | E-01 | P0 | `constants.ts` |
| E-08 | Ghost Piece 计算 | E-02 | P1 | `board.ts` |
| E-09 | 棋盘渲染辅助（renderBoardWithPiece） | E-02 | P1 | `board.ts` |
| E-10 | Hold 功能 | E-04 | P1 | `engine.ts` |
| E-11 | 公共 API 导出 | 全部引擎模块 | P0 | `index.ts` |

### 2. AI 系统

| 编号 | 任务 | 依赖 | 优先级 | 涉及文件 |
|------|------|------|--------|---------|
| A-01 | 棋盘评估启发式函数 | E-02 | P0 | `ai-evaluator.ts` |
| A-02 | 放置模拟与搜索 | A-01, E-03 | P0 | `ai-evaluator.ts` |
| A-03 | 难度预设（权重/延迟/噪声） | A-01 | P0 | `ai-evaluator.ts` |
| A-04 | AIPlayer 自动操控 | E-04, A-02 | P0 | `ai-player.ts` |

### 3. 对战系统

| 编号 | 任务 | 依赖 | 优先级 | 涉及文件 |
|------|------|------|--------|---------|
| B-01 | 垃圾行生成与注入 | E-02 | P0 | `garbage.ts` |
| B-02 | 垃圾行攻击表 | B-01 | P0 | `garbage.ts` |
| B-03 | BattleManager 双引擎协调 | E-04, A-04, B-01 | P0 | `battle-manager.ts` |
| B-04 | 垃圾行交换调度（pieceLock 触发） | B-03 | P0 | `battle-manager.ts` |
| B-05 | 对战胜负判定 | B-03 | P0 | `battle-manager.ts` |

### 4. UI 层

| 编号 | 任务 | 依赖 | 优先级 | 涉及文件 |
|------|------|------|--------|---------|
| U-01 | 方块渲染器（PieceRenderer） | 无 | P0 | `PieceRenderer.tsx` |
| U-02 | 游戏棋盘（GameBoard） | U-01 | P0 | `GameBoard.tsx` |
| U-03 | Next 预览 | U-01 | P0 | `NextPreview.tsx` |
| U-04 | Hold 区域 | U-01 | P0 | `HoldZone.tsx` |
| U-05 | HUD（分数/等级/行数） | 无 | P0 | `GameHUD.tsx` |
| U-06 | 主菜单 | 无 | P0 | `MainMenu.tsx` |
| U-07 | 模式选择 | 无 | P0 | `ModeSelect.tsx` |
| U-08 | 难度选择 | 无 | P0 | `DifficultySelect.tsx` |
| U-09 | 游戏结束弹窗 | 无 | P1 | `GameOverOverlay.tsx` |
| U-10 | 对战视图（双棋盘布局） | U-02, B-03 | P0 | `BattleView.tsx` |
| U-11 | 对战结束弹窗 | U-10 | P1 | `BattleGameOverOverlay.tsx` |
| U-12 | 设置面板 | 无 | P2 | `SettingsPanel.tsx` |
| U-13 | 单人模式 Hook | E-04 | P0 | `useTetrisGame.ts` |
| U-14 | 对战模式 Hook | B-03 | P0 | `useBattleGame.ts` |
| U-15 | 键盘输入 Hook | 无 | P0 | `useKeyboardInput.ts` |
| U-16 | Next.js 页面路由 | U-06, U-07 | P0 | `page.tsx` |

## 关键路径

```
E-01 → E-02 → E-04 → E-11 → U-13 → U-16
                   ↗
        E-03 ─────┘
        A-01 → A-02 → A-04 → B-03 → U-14 → U-10
                        B-01 ──┘
```

**关键路径**：E-01 → E-02 → E-04 → A-04 → B-03 → U-14 → U-16

## 里程碑

| 里程碑 | 包含任务 | 交付物 |
|--------|---------|--------|
| M1: 引擎可用 | E-01 ~ E-11 | 可独立运行的引擎包 |
| M2: AI 就绪 | A-01 ~ A-04 | 带 AI 对手的引擎 |
| M3: 对战完成 | B-01 ~ B-05 | 双人对战引擎 |
| M4: UI 上线 | U-01 ~ U-16 | 完整可玩游戏 |
