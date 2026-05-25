# 俄罗斯方块项目 — 约束文件

## 技术约束

| 约束 | 说明 |
|------|------|
| 语言 | TypeScript 5.x 严格模式，不允许 `any` 类型 |
| 引擎零依赖 | `packages/tetris-engine` 不允许引入任何外部 npm 包 |
| UI 框架 | React 18 + Next.js App Router |
| 样式方案 | Tailwind CSS，不使用 CSS-in-JS 库 |
| 模块系统 | ES Modules（`import/export`），引擎层不允许 CommonJS |

## 性能指标

| 指标 | 目标值 | 验证方式 |
|------|--------|---------|
| 渲染帧率 | ≥ 60fps | Chrome DevTools Performance 面板 |
| AI 决策延迟（hard） | ≤ 100ms | `findBestPlacement` 执行时间 |
| AI 决策延迟（easy） | ≤ 600ms | 由 `moveDelay` 配置控制 |
| 引擎 tick 间隔 | 最快 7ms（15 级） | `LEVEL_SPEEDS` 常量定义 |
| 状态快照开销 | < 1ms | `snapshot()` 深拷贝 20×10 棋盘 |

## 游戏规则约束

| 规则 | 实现 |
|------|------|
| 棋盘尺寸 | 20 行 × 10 列（标准尺寸） |
| 方块种类 | 7 种标准 Tetromino（I/O/T/S/Z/J/L） |
| 旋转系统 | SRS（Super Rotation System），含踢墙数据 |
| 随机器 | 7-Bag 系统（Fisher-Yates 洗牌） |
| Next 队列 | 默认 3 个预览 |
| Hold 规则 | 每次锁定后可 Hold 一次，不可连续 Hold |
| 消行计分 | NES 风格：1=100, 2=300, 3=500, 4=800（×等级） |
| 升级 | 每 10 行升一级，共 15 级速度曲线 |
| 垃圾行攻击 | 消 1=0行, 消 2=1行, 消 3=2行, 消 4=4行 |

## AI 系统约束

| 约束 | 说明 |
|------|------|
| 评估算法 | Pierre Dellacherie 启发式（高度/消行/空洞/凹凸） |
| 搜索方式 | 暴力穷举所有旋转×位置组合（4 旋转 × 10 列） |
| 难度分级 | easy/medium/hard，通过权重质量、延迟、噪声区分 |
| 不完美性 | easy/medium 通过 `noiseRange` 引入随机偏差，避免过于完美 |

## 兼容性要求

| 环境 | 要求 |
|------|------|
| 浏览器 | Chrome 90+、Firefox 90+、Safari 15+、Edge 90+ |
| Node.js | ≥ 18.x（引擎测试运行环境） |
| 移动端 | 当前不支持触控，仅桌面键盘操作 |

## 代码规范

| 规范 | 说明 |
|------|------|
| 命名 | 变量/函数 camelCase，类 PascalCase，常量 UPPER_SNAKE |
| 文件组织 | 一个文件一个主类/模块，辅助函数在同一文件 |
| 不可变数据 | 引擎返回新对象/数组，不直接修改传入参数（board 操作除外，使用 cloneBoard） |
| 事件系统 | 观察者模式，handler 返回 unsubscribe 函数 |
| 资源清理 | 引擎/AI/BattleManager 均提供 `destroy()` 方法清理定时器和监听器 |

## 安全要求

| 要求 | 说明 |
|------|------|
| 无用户输入注入 | 游戏无表单提交，无 XSS 风险面 |
| 无网络通信 | 纯本地运行，无 API 调用 |
| 无本地存储 | 当前版本不使用 localStorage/cookie |
