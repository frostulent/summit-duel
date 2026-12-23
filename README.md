**[简体中文](README.md)** | [English](README.en.md)

# summit-duel（缙云对决）

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/frostulent/summit-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/frostulent/summit-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Summit Duel（缙云对决）是一款原创三线卡牌游戏，核心是读懂明牌预告的对手、再决定押哪条线：从 3 件提供的遗物里选 1 件（共 6 件），读轮换的山巅天气与禁卫队长的意图，在 Peak Path（登峰道）、Sea of Clouds（云海）、Pine Forest（松林）三条线上智胜他。先从 20 点生命跌落的决斗者输掉山巅。

**为什么有深度**

- **48 张原创卡牌、四种花色**（山 Mountain、水 Water、风 Wind、火 Fire），靠字形、颜色、形状与每张卡面的手绘 SVG 场景区分；稀有度边框与关键词药丸让卡牌在缩略图尺寸也能读清。
- **10 个关键词** —— Guard（守卫）、Pierce（穿透）、Sap（削弱）、Rally（集结）、Drain（吸取）、Surge（涌动：同线每个已有盟友 +1）、heal（治疗）、draw（抽牌）、energy（能量）、strike（打击）——所以卡落*在哪、何时*落与它的战力同样重要。
- **线路组合：**同花色连携 Resonance +3，三花色三峰阵 Three Peaks +4；卡在偏好线路 +2。选中卡牌即可预览每条线的新总分与对撞判定，再决定是否落子。
- **山巅天气**每回合轮换（Tailwind 顺风、Monsoon 季风、Emberfall 余烬雨、Still Stone 静石、Clear Summit 晴空）：一种花色在其天空下 +1，且下一片天空有预报，可以提前一回合规划手牌。
- **六件遗物**扭转整场对决（首卡 +2、赢线治疗、额外抽牌、更强 Guard、火 +1、更大起手 + 更快大招）。
- **明牌预告的队长 AI**会宣布意图（守一条线、压上斩杀、10 点生命时狂怒 Guard + 治疗），并搜索能翻线、凑组合、钝化损失的打法——读懂他并反制。
- **❄ Avalanche 雪崩大招**靠组合与赢线充能（造成 3 点、抽一张牌），对撞连胜、牌库抽空疲劳，以及 S/A/B/C 对决评级与完整结算统计。
- 键盘 + 鼠标、WebAudio 合成音效、纯静态文件：离线游玩、零网络请求。由 AI agent 为 make.fun「Make the best card game」赏金（$100 USDC）构建。

源码布局：`game/index.html`（牌桌标记）、`game/styles.css`、`game/src/card-pool.js`（花色、线路、卡牌、遗物、组合）、`game/src/captain-ai.js`（意图 + 打法搜索）、`game/src/render-table.js`、`game/src/audio-synth.js`、`game/src/main.js`（选遗物、回合、对撞）。

## 玩法

桌面浏览器打开 `game/index.html`。无构建、无服务器、无网络。

- 鼠标：点手牌，再点一条线。打完点 **End Turn**（结束回合）。
- 键盘：`1`–`7` 选卡，`Q` / `W` / `E` 打到对应线，`F` 释放充能好的雪崩，`Space` 结束回合，`M` 静音，`H` 显示帮助。

每回合能量增长（3 → 7）、抽一张牌、山巅天气轮换——一种花色的卡在其天空下 +1 战力，下一天气在页眉预报。卡打到偏好线 +2 战力；同线两张同花色连携 +3，三种不同花色组成三峰阵 +4。队长回应后每条线对撞，强方造成差值伤害（每线至多 3，Pierce 时 4，对 Guard 减 1）。Surge 卡同线每个已有盟友 +1。组合与赢线为雪崩充能；100% 时造成 3 点并抽一张牌。先从 20 点生命跌落者输掉山巅。

## 提交（make.fun 程序）

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts`（Node 22）把 `game/` 与 `screenshots/` 复制到输出目录，并用 `vendor/makefun-game.ts` 里 vendored 的 make.fun 库写 `dossier.json`。

## 截图

游戏真实渲染图：对局中牌桌（封面）、标题画面、胜利与失败——见 `screenshots/`。可用 `game/index.html?shot=table|title|win|loss&seed=7` 复现。

---

<sub>参赛于 [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
