# 鎖定方式（還沒合併）

設定裡多一排「沒鎖定時」，每個人各自選，存在自己的瀏覽器（`SET.lk`）：

- 0 角色面向敵人（預設）：角色自動面朝最近的敵人，鏡頭慢慢跟
- 1 鏡頭也跟著轉
- 2 自己轉視角：舊方式

以 v1.6.0 的原始碼為底。在專案最外層執行：

```
python pending/lock-on/apply-lock.py source
cd source
python build.py
```

對不上要改的地方會停下來、不寫檔。裝好後手動試三種方式，再跑 `tests/rules.js`、`tests/net.js`，通過就照 HANDOFF.md 上線成新版本，並刪掉這個資料夾。
