## 怎麼用

1. 先在下面找到檔案，不要整份讀。
2. `python3 map.py 名稱` 只印出那個函式或資料，也會列出包住它的檔案。
3. `python3 map.py -g 文字` 搜尋。程式的行很長，直接 `grep` 會印出一大堆。

## 常見改動

| 想改 | 看這裡 |
| --- | --- |
| 武器數值、說明、不能擋的清單 | `gear.js`：`WPN`、`UNB` |
| 武器連段、節奏、頓挫 | `feel.js`：`FEEL`、`FEEL2`（變招、衝刺擊） |
| 細劍、齊眉棍、鏈錘、蛇腹劍 | `arms2.js`，外觀在 `arms2-view.js` |
| 職業、天生特長 | `arsenal.js`：`CLS`；斯巴達、蒙古、豹、關刀在 `classes.js` |
| 架勢、鬥志、武學、絕技 | `duel.js`：`poise`、`ARTS`、`ULTS` |
| 單挑、團戰、敵人連段習慣、相剋提示 | `versus.js`：`SEQ`、`CUE` |
| 教學關的課程、步驟、提示 | `lesson.js`：`L` |
| 敵人屬性、AI 難度、每波敵人 | `core.js`：`FOE`、`DIFF`、`WAVES` |
| 爬塔卡片 | `tower-run.js`：`CARD` |
| 爬塔銀兩收入、價格、事件 | `tower-path.js`：`ECO`、`px`、`EV` |
| 爬塔神兵、淬鍊 | `tower-arms.js`：`ARM`、`TMP` |
| 爬塔飾品 | `tower-orn.js`：`ORN` |
| 換一批、鍛造、商人 | `tower-coin.js`：`LV`、`again` |
| 地圖和障礙物 | `maps.js`：`MAP`；機關在 `env.js` |
| 戰鬥介面、選單 | `hud.js`、`ui.js`；外框和圖示在 `skin.js` |
| 角色姿勢、招式特效 | `motion.js`、`feel-view.js`、`skillfx.js` |
| 連線欄位（新增資料要放行） | `net.js`：`okState`；`core.js`：`readCoop` |
| 說明書、遊戲介紹、更新紀錄頁 | `guide.js`（內容來自 `CHANGELOG.md` 和遊戲資料） |
| 載入、進場、打鬥中的停頓，影子合併 | `smooth.js`；新增材質種類要加進 `warmG` |
| 版本號 | `main.html`：`VER` |
