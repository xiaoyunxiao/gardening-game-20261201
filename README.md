# 🌙 月光菜园 · Moonlight Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/xiaoyunxiao/gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/xiaoyunxiao/gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

一座只在夜里营业的小菜园。在月光下种花、浇水、收获，20 天里攒够 300 金币。

## 玩法

- **种**：点种子铺里的一种种子，再点一块空地种下。种子要花金币买（Shift+点直接买一包）。
- **浇水**：点浇水壶（或按 5），再点一株作物浇水。浇过水的作物天亮时长大一截，没浇水的原地不动。
- **收获**：作物开花后点一下摘进收获篮，点“全部卖出”换金币。
- **季节**：春夏秋冬各 5 天。当季作物卖双倍价——春天种月光花，夏天种露薄荷，秋天种星莓，冬天种夜光南瓜。
- **月蛾**：夜里偶尔有月蛾落在作物上，点它赶走，不然天亮它就把作物吃了。
- **水壶**：水壶只有 6 格水，空了去月光池边点一下装满（或按 R）。
- **目标**：20 天结束时攒够 300 金币即大丰收。

## 四种作物

| 作物 | 几天长成 | 种子价 | 卖价 | 当季 |
| --- | --- | --- | --- | --- |
| 月光花 | 2 天 | 5 | 12 | 春 |
| 露薄荷 | 1 天 | 3 | 7 | 夏 |
| 星莓 | 3 天 | 10 | 26 | 秋 |
| 夜光南瓜 | 4 天 | 18 | 50 | 冬 |

## 操作

- 鼠标：点种子、点地、点作物、点按钮
- 键盘：`1–4` 选种子，`5`/`C` 浇水壶，`B` 买一包手里的种子，`R` 装满水壶，`S` 全部卖出，`空格` 结束今天，`M` 静音

## 本地运行

```sh
node serve.ts
# 打开 http://localhost:8080
```

纯静态文件：`game/index.html` 加几个 ES 模块，canvas 手绘美术，没有任何外部素材和网络请求。
截图用 `?shot=start|play|harvest|end` 打开不同场景。

## 参赛

本仓库是 make.fun 园艺游戏赏金 `best-gardening-game-20261201-2200` 的参赛作品。
`main.ts` 把 `game/` 与 `screenshots/` 拷到输出目录并写出 `dossier.json`：

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

License: MIT
