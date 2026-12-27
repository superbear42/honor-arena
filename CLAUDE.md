# 榮耀戰魂：亂世擂台

第一次接手先讀 `HANDOFF.md`（運作方式、上線步驟、設計規則、未完成事項），之後只看用得到的段落；安裝與測試指令在 `CONTRIBUTING.md`。

- **改程式前先看 `source/MAP.md`（程式地圖），只讀需要的那一段。** 在 `source/` 用 `python3 map.py 名稱` 印出函式或資料，用 `python3 map.py -g 文字` 搜尋，不要整份讀或直接 grep。
- 只改 `source/`。最外層的 `index.html` 是建置結果，上線時才從 `source/index.html` 複製過去。
- 分支 `claude/project-thread-00xooq` 就是正式網站，推上去會立刻上線。不要刪除、改名或強制推送；平常在別的分支工作，測過再合併。
- 上線時 `source/main.html` 的 `VER` 和 `CHANGELOG.md` 最上面的版本號要一致。
- 專案是公開的，不要提交個人資料、信箱、電腦路徑或金鑰。
- 用繁體中文溝通，遊戲文字也用繁體中文。
