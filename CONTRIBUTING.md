# 一起開發的說明

接手整個專案的話，先讀 [HANDOFF.md](HANDOFF.md)。

遊戲原始碼在 [`source/`](source/)。最外層的 `index.html` 是組好、給網站用的檔案，**請不要直接改它**。

網站使用的分支是 `claude/project-thread-00xooq`，推上去就會立刻上線，所以**請不要直接推到這個分支**，改完一律另開分支送 Pull request（PR）。`main` 目前沒有遊戲內容，不用理它。

## 1. 準備工具

- [Git](https://git-scm.com/)、[Python 3](https://www.python.org/)、[Node.js](https://nodejs.org/) 18 以上、Chrome 或 Edge。
- 這個專案是公開的，提交紀錄會帶出你的信箱。不想公開的話，先到 [GitHub 信箱設定](https://github.com/settings/emails) 打開 **Keep my email addresses private**，再把那一頁給你的 `noreply` 信箱設成 `git config user.email`。

## 2. 拿到程式

```
git clone -b claude/project-thread-00xooq https://github.com/superbear42/honor-arena.git
cd honor-arena
git switch -c my-feature
```

`my-feature` 換成這次要做的東西，例如 `new-map-desert`。每次開始新的內容前，先拿最新版再開分支：

```
git switch claude/project-thread-00xooq
git pull
git switch -c 下一個分支名稱
```

## 3. 建置和試玩

```
cd source
pip install fonttools brotli
python build.py
```

用瀏覽器打開產生的 `source/index.html` 就能玩。改完程式要重新執行 `python build.py` 才會生效。Mac 或 Linux 的指令可能是 `python3`、`pip3`。

`fonttools` 用來補上新用到的中文字；`build.py` 如果更新了 `cubic.woff2`，請一起提交。

## 4. 測試

第一次先安裝（在 `source/` 裡）：

```
npm install
npx playwright install chromium
```

之後每次改完：

```
python build.py
npm test
```

| 指令 | 測什麼 |
| --- | --- |
| `node tests/rules.js` | 攻防規則 |
| `node tests/passives.js` | 職業特長 |
| `node tests/pacing.js` | 狂按格擋、分批進場、障礙物間距、道具刷新 |
| `node tests/classes.js` | 職業天賦、技能、絕技 |
| `npm run test:net` | 三人連線：闖關、玩家混戰、大混戰 |
| `node tests/party.js 5 coop` | 2 到 5 人從開房間打到結算。人數後面可以接 `coop`、`beast`、`brawl`、`pvp`、`tower` |
| `npm run test:env` | 三人連線的場景互動 |
| `node tests/lobby.js 1` | 大廳、沙盒、鎖定方式（`0` 測闖關） |
| `node tests/tryout.js` | 練習場和大廳換職業、武器、招式 |
| `node tests/streak.js` | 連戰奪刃的規則；加 `sim` 用機器人看難度曲線 |
| `node tests/feel.js` | 二十把武器的連段、節奏和傷害 |
| `node tests/tower-orn.js unit`（或 `flow`、`net`） | 爬塔飾品 |
| `node tests/tower-coin.js unit`、`flow`、`net` | 爬塔銀兩、換一批、商人、武器鍛造 |
| `node tests/versus.js` | 單挑和團戰規則 |
| `node tests/lesson.js` | 教學關，用真的按鍵把每一課做完 |
| `node tests/newbie.js` | 新玩家的第一場：敵人在鏡頭前、按鍵提示、敗因、預設難度 |
| `node tests/smooth.js` | 有沒有打鬥中臨時準備的著色器、貼圖分段繪製 |
| `node tests/arms2.js` | 四把新武器、變招、衝刺擊 |
| `node tests/arm-grade.js` | 武器鍛造後外觀有沒有改變 |
| `node tests/pose.js` | 關節角度和穿模，可只測幾把，例如 `kat,sns` |
| `node tests/env-rules.js` | 場景互動逐項規則，印出數值，自己看 |
| `node tests/break-rules.js`、`node tests/break-net.js` | 場景破壞：逐項規則、三人同步（後面加 `pvp` 測混戰），自己看輸出 |
| `node tests/tower.js solo`、`boss`、`net` | 爬塔：單人五十層、BOSS 階段、三人連線 |
| `node tests/tower-run.js cards`、`flow`、`net`、`drop` | 爬塔獎勵：每張卡、單人節奏、三人同步、發呆和斷線 |
| `node tests/tower-path.js solo`、`net` | 爬塔路線、商店、事件、精英 |
| `node tests/tower-meta.js solo`、`net` | 爬塔塔印、開局方式、結算 |
| `node tests/tower-arms.js arms`、`flow`、`net` | 爬塔神兵、覺醒、淬鍊 |
| `node tests/tower-scene.js unit`、`flow`、`net` | 爬塔場面、宿敵、人物、新流派 |
| `node tests/tower-boss.js unit`、`net` | 爬塔 BOSS 的場地招式 |
| `node tests/stealth.js pvp` | 忍者隱身 |
| `node tests/duel-net.js` | 玩家互打；後面加 `old` 測版本不同的提示 |

連線測試最後要出現 `errors []` 或 `錯誤 []`。規則和職業測試請看有沒有 `FAIL`：有 `FAIL` 時指令也不會報錯，要自己看輸出。職業測試帶有亂數，偶爾會冒出一兩項 `FAIL`；重跑三次都是同一項失敗，才算真的壞掉。

## 5. 送 Pull request

```
git add 你改的檔案
git commit -m "新增沙漠地圖"
git push -u origin my-feature
```

再打開 `https://github.com/superbear42/honor-arena/compare/claude/project-thread-00xooq...my-feature`（`my-feature` 換成你的分支名稱），按 **Create pull request**。如果從別的地方開 PR，**base 選 `claude/project-thread-00xooq`**（預設會是 `main`，要改），**compare 選你的分支**。內容請寫：

1. 加了或改了什麼，玩家會看到什麼。
2. 怎麼試。
3. 跑過哪些測試、結果如何。
4. 圖片、音效、字體的來源和授權。只能用可以公開使用的素材。

**接下來會怎樣：** 我們會看過內容、跑測試，再和正在開發的版本整合，編上新版本號後上線。會大改玩法的內容，請先跟專案主人講好再做。

**比較好合併的做法：** 一個 PR 只做一件事，新內容盡量放在新檔案，不要順便重新排版別人的程式。

請不要改 `index.html`（最外層）、`CHANGELOG.md` 和 `VER` 版本號，這些由上線時統一更新。

## 6. 檔案在哪裡

| 檔案 | 內容 |
| --- | --- |
| `main.html`、`build.py` | 頁面骨架、組合成單一檔案。新增檔案要在這兩個檔案都接上 |
| `MAP.md`、`map.py`、`map-guide.md` | 程式地圖（建置時自動更新）、查詢工具、手寫的對照表 |
| `core.js` | 戰鬥、人形敵人 AI、流程、難度 |
| `duel.js` | 架勢、鬥志、絕技與招式 |
| `beast.js` | 野獸 AI、陣營、選目標 |
| `gear.js`、`arsenal.js`、`classes.js` | 武器、技能、護甲、職業 |
| `maps.js`、`env.js` | 地圖、場景互動與機關 |
| `view3.js`、`classes-view.js`、`duel-view.js` | 3D 模型、姿勢、特效 |
| `art-core.js`、`art-people.js`、`art-things.js`、`art-scene.js` | 三渲二美術：共用工具、人物、武器與野獸、場景 |
| `hud.js`、`ui.js`、`ui.css` | 鏡頭、戰鬥介面、選單、大廳 |
| `audio.js`、`glue.js` | 音樂音效、接到遊戲事件 |
| `soundbank.json`、`SOUND-CREDITS.md` | 真實錄音的音效和樂器音色（建置時嵌進網頁）、素材來源與授權 |
| `versus.js` | 單挑和團戰兩套敵人打法、相剋提示（接在 `arms2.js` 後面） |
| `lesson.js` | 教學關（接在 `versus.js` 後面、`ui.js` 前面） |
| `newbie.js` | 新玩家的按鍵提示和敗因（接在 `lesson.js` 後面、`ui.js` 前面） |
| `guide.js` | 說明書、遊戲介紹、更新紀錄頁（接在 `ui.js` 後面）。更新紀錄由 `build.py` 從 `CHANGELOG.md` 嵌入；改了按鍵、攻防、爬塔、場地規則要改這裡的字 |
| `smooth.js` | 減少載入和打鬥中的停頓、合併影子（插在 `view3.js` 最後面） |
| `sandbox.js` | 大廳的自由沙盒、木人、陪練 |
| `brk.js` | 場景破壞：障礙物耐久、碎裂、倒下 |
| `scene-night.js` | 六張地圖的夜景、裝飾、粒子（只管外觀，接在 `art-scene.js` 後面） |
| `scene-pixel.js` | 六張地圖的像素地面、圍牆、天空和光束（只管外觀，接在 `scene-night.js` 後面） |
| `detail.js` | 十二職業的特色配件和會擺動的披風（只管外觀，接在 `scene-pixel.js` 後面） |
| `arm-look.js` | 十把神兵的專屬模型（只管外觀，接在 `detail.js` 後面） |
| `foe-look.js` | 敵兵造型、玩家飄帶、敵我描邊顏色（只管外觀，接在 `arm-look.js` 後面） |
| `pixel.js` | 角色的像素標記和兵器碰撞的火星（只管外觀，接在 `foe-look.js` 後面） |
| `lockon.js` | 沒鎖定時的三種面向方式 |
| `tryout.js` | 練習場和大廳隨時換裝 |
| `streak.js` | 單人玩法「連戰奪刃」 |
| `feel.js` | 每把武器的連段、節奏、距離和頓挫，以及變招和衝刺擊 |
| `arms2.js`、`arms2-view.js` | 細劍、齊眉棍、鏈錘、蛇腹劍的規則；外觀和動作（由 `build.py` 插進 `skillfx.js`） |
| `arm-grade.js` | 武器鍛造升階後的外觀（只管外觀，由 `build.py` 插進 `skillfx.js` 最後面，要在 `arms2-view.js` 之後） |
| `skin.js`、`skin.css` | 介面共用外觀：漆木牌外框、圖示、標題字 |
| `tower-orn.js` | 爬塔的飾品 |
| `tower-coin.js` | 爬塔銀兩的用途：換一批、商人、武器鍛造、買塔印（接在 `tower-orn.js` 後面） |
| `tower-ui.js` | 爬塔的選卡、商店、右上角牌子和搭配頁 |
| `motion.js` | 人形角色的動作和骨骼（只管外觀，由 `build.py` 插進 `view3.js`） |
| `motion2.js` | 野獸的動作和十二種絕技的姿勢（只管外觀，要在 `motion.js` 後面） |
| `motion3.js` | 跑步拿武器的姿勢，手、手肘、武器避開身體（只管外觀，要在 `motion2.js` 後面） |
| `feel-view.js` | 普通攻擊的姿勢，依武器和連段第幾下變化（只管外觀，接在 `motion3.js` 後面） |
| `skillfx.js` | 武器招式和武學的動作、特效（只管外觀，放在 `view3.js` 最後面） |
| `tower-run.js`、`tower-path.js`、`tower-meta.js`、`tower-arms.js`、`tower-scene.js`、`tower-boss.js` | 爬塔的獎勵、路線、局外成長、神兵、樓層場面、BOSS 招式（設計見 `tower-design.md`） |
| `net.js` | 多人連線（2 到 5 人） |

## 7. 容易踩到的地方

- **連線：** `net.js` 的 `okState` 會過濾每個玩家傳來的資料。加新職業、武器、模式或欄位時要一起放行，不然別人的畫面看不到。
- **難度：** 五級難度只靠敵人的 AI 行為區分，不調血量、傷害和數量。只有爬塔例外，可以逐層提高數值。
- **座標、體力和分批進場：** 場地座標要乘 `GS`，玩家體力上限用 `PST`，還沒進場的敵人在 `coop.que`。
