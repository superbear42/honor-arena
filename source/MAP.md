# 程式地圖

由 `map.py` 自動產生，不要手改；上半部的對照表改 `map-guide.md`。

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

## 每個檔案（照載入順序）

名稱後面是行號，只列其他檔案最常用到的幾個；完整清單用 `python3 map.py 檔名.js`。

- **audio.js**（43KB）亂世擂台 聲音模組 第二版：SND 75、snk 159、sfx 160
- **glue.js**（5KB）把聲音接到遊戲：out 4、audio 5、matE 12、foeSwing 13、hot 28
- **view3.js**（68KB）立體畫面：box 24、free 178、side 191、spark 337、dust 340、shock 341、render 352、add 372
- **classes-view.js**（22KB）四個新職業的外觀：fold 13、XFX 105
- **duel-view.js**（2KB）武學的姿勢、丟出去的兵器
- **gear.js**（19KB）武器、技能、護甲、地上物品：WPN 4、WID 22、pool 62、GOLD_ 70、once 78、strikeOn 96、dir 103、back 103
- **maps.js**（26KB）新地圖：竹林、雪嶺、羅馬競技場：MAP 8、ALL 17、solve 27、next 44、rng 56、crowd 73、fire 76、build 152
- **arsenal.js**（15KB）職業、遠程武器、新武器的技能：CLS 3、CKEY 12、cls 12、power 15、landed 17、from 37、leg 44、dash 81
- **classes.js**（15KB）四個新職業：斯巴達戰士、蒙古戰士、豹戰士、關刀武將：bleed 30、XSK 80
- **duel.js**（13KB）攻防克制：架勢、拼刀、鬥志、起手、配招：poise 9、execDm 17、gain 19、free_ 20、clash 27、kit 45、skOf 46、CAST 48
- **core.js**（74KB）戰鬥核心（第三人稱、自由走動）：boss 71、ang 101、dist 101、off 104、coop 106、set 114、alive 118、push 318
- **beast.js**（13KB）野獸與陣營：near6 7、pickT 13、see 14、stay 14、mad 14、foeDmg 22、hitO 23、aoeAll 30
- **hud.js**（30KB）鏡頭與戰鬥介面：INK 2、PAPER 2、GOLD 2、STEEL 2、blade 44、open 77、hud 96、draw 156
- **skin.js**（14KB）共用外觀：漆木牌、黃銅、和紙：BRASS 8、DIM 8、title 31、key 31、keycap 36、mixC 61、icoU 98、wicoU 98
- **net.js**（9KB）連線：MAXP 4、clean 6、raw 7、Net 9
- **env.js**（37KB）場景互動：ENV 9、harm 26、ignite 33、burst 73、hurl 80、cool 90、use 119、told 250
- **brk.js**（12KB）場景破壞：restore 20、hit 25
- **sandbox.js**（14KB）自由沙盒：還沒開打前的場地：BOX 6、GLY 8、boxChar 18、boxWpn 19、boxCtl 22、solid 31
- **lockon.js**（4KB）鎖定方式：softT 10
- **tower-run.js**（23KB）爬塔的獎勵：節奏、三選一、多人同步：RUN 6、CARD 12、count 53、scale 54、hooks 59、close 90、one 126、wrapT 203
- **tower-path.js**（9KB）爬塔的路線：普通、精英、休息、商店、事件：PATH 4、WAY 6、quiet 7、gold 10、heal 11、cost 12、event 61
- **tower-meta.js**（9KB）爬塔的局外成長和結算：META 5、LOCK 8、has 18、unlock 21、opt 33、style 63、page 64、show 70
- **tower-arms.js**（22KB）爬塔的武器：神兵、覺醒、淬鍊：ARMS 7、ARM 10、blast 41、hold 53、temperDlg 66、charge 92、cap 93
- **tower-scene.js**（20KB）爬塔的場面、人物、身法和同伴：host 7、roll 16、join 27
- **tower-boss.js**（9KB）爬塔 BOSS 的場地機制：split 29、rocks 34
- **tower-orn.js**（21KB）爬塔的飾品：calm 36、PIX 39、state 65、mine_ 66、tagOf 73、dlg 77
- **tower-coin.js**（5KB）爬塔的銀兩花在哪：used 9、again 11、level 17
- **tower-ui.js**（8KB）爬塔的畫面：選卡、商店、神兵、右上角、我的搭配：TUI 5、art 11
- **tryout.js**（4KB）練習場與大廳：隨時換職業、武器、招式：trying 6
- **streak.js**（11KB）連戰奪刃：一對一，贏了拿走對手的武器，對手一場比一場聰明：STK 6、FEEL 12、begin 26、intro 51
- **feel.js**（13KB）武器手感：每把武器自己的連段、節奏、距離、頓挫：FEEL2 46、feelO 73、feelF 73、feelD 79、feelGb 81、feelHold 86
- **arms2.js**（12KB）第二批武器：細劍、齊眉棍、鏈錘、蛇腹劍
- **versus.js**（10KB）單挑與團戰：兩套打法：duel 14、mir 34
- **lesson.js**（13KB）教學關：一步一步做到才往下：LES 6、foe 8、base 53、leave 68、skip 73、mode 84、tick 114、line 134
- **newbie.js**（3KB）新玩家的第一場：def 7、why 18、keys 29
- **ui.js**（24KB）選單介面（網頁元素）：esc 3、seg 11、flag 41、sub_ 65、tell 70、lobby 72、name 87、act 96
- **guide.js**（9KB）說明書、遊戲介紹、更新紀錄：sec 8、rows 10、ctl 18、tower 34
- **motion.js**（18KB）角色動作：骨盆、脊椎、腳步、慣性：spr 9、ease 25、wrapA 25、animate 40、lame 68
- **motion2.js**（16KB）動作第二批：野獸的脊椎與撲擊、十二種絕技的專屬姿勢：bear 12、ULT 79
- **motion3.js**（13KB）身體不穿模：手、手肘、武器避開軀幹和頭：inBody 9、reach 18、fitBody 20、fast 20
- **feel-view.js**（7KB）普通攻擊的姿勢：依武器和連段第幾下換動作
- **skillfx.js**（42KB）武器技能（E、C）的動作和特效：put_ 17、flat 20、spike 56、fist 76、slam 178
- **arms2-view.js**（19KB）細劍、齊眉棍、鏈錘、蛇腹劍：模型、姿勢、技能
- **arm-grade.js**（17KB）武器升級的外觀
- **smooth.js**（11KB）：pin 12、skin 20、warm 32
- **art-core.js**（27KB）三渲二美術：材質、描邊、造型工具：LOOK 6、RIG 9、pth 68、deco 83、lathe 89、loft 93、deca 107、disc 108
- **art-people.js**（44KB）三渲二美術：人物：limb 3、flesh 5、boot 12、swingers 21、fur 23、lock 38、belt 55、stack 58
- **art-things.js**（18KB）三渲二美術：武器與野獸：wrapG 2、ext 7、eye 47
- **art-scene.js**（22KB）三渲二美術：場景：rndS 2、cvs 3、SW_ 8、PAINT 9、SKY 18
- **scene-night.js**（32KB）燈火夜祭：六張地圖的夜景、小裝飾、粒子
- **scene-pixel.js**（29KB）場景的像素貼圖與光影：run_ 18
- **detail.js**（28KB）十二職業的細節：cloth 35、horn 53
- **arm-look.js**（18KB）十把神兵的專屬模型：glow 7、rock 15
- **foe-look.js**（15KB）敵我一眼分清：tag 56
- **pixel.js**（3KB）像素風：角色標記、兵器碰撞的火星

## 被後面檔案包住的函式

改這些函式前要知道：右邊的檔案會依序再包一層。只列被包兩次以上的。

- hud：classes、sandbox、tower-run、tower-path、tower-arms、tower-scene、tower-boss、tower-orn、tower-ui、tryout、streak、arms2、versus、lesson、newbie
- stepCoop：env、brk、sandbox、tower-run、tower-arms、tower-scene、tower-boss、tower-orn、tryout、streak、versus、lesson
- hitFoe：classes、env、tower-run、tower-arms、tower-scene、tower-orn、tower-coin、feel、arms2、versus、lesson
- V3.render：env、brk、sandbox、lockon、tower-run、tower-arms、tower-scene、tower-boss、tryout、streak
- hitP：classes、env、tower-run、tower-arms、tower-orn、tower-coin、arms2、versus、lesson、newbie
- animate：motion2、feel-view、skillfx、arms2-view、arm-grade、art-people、detail、arm-look、foe-look
- coopEvent：classes、env、brk、sandbox、tower-run、tower-arms、tower-scene、tower-boss、arms2
- phase：env、brk、sandbox、tower-run、tower-path、tower-meta、tower-arms、tower-scene、tower-orn
- Net.set：env、brk、sandbox、tower-run、tower-arms、tower-scene、tower-orn、tower-coin
- foeDown：lockon、tower-run、tower-arms、tower-scene、tower-boss、tower-coin、streak、lesson
- readCoop：env、brk、sandbox、tower-run、tower-arms、tower-scene、tower-orn、tower-coin
- startCoop：env、brk、sandbox、tower-run、streak、versus、newbie
- take：classes、tower-arms、tower-scene、tower-orn、feel、arms2、newbie
- execDm：tower-run、tower-arms、tower-scene、tower-orn、versus、lesson
- evaded：tower-arms、tower-scene、tower-orn、tower-coin、lesson
- mkFoe：sandbox、tower-path、tower-scene、tower-boss、arms2
- swing：env、tower-arms、streak、feel、arms2
- weaponMesh：classes-view、arms2-view、arm-grade、art-things、arm-look
- H.begin：tower-meta、tower-arms、tower-scene、tower-orn
- downMe：sandbox、tower-orn、streak、lesson
- hitPl：classes、env、feel、arms2
- partE：sandbox、tower-run、tower-arms、tower-boss
- pose：motion2、motion3、feel-view、arms2-view
- power：classes、tower-run、tower-arms、tower-scene
- setWeapon：arms2-view、arm-grade、arm-look、foe-look
- startAtk：tower-arms、tower-orn、feel、arms2
- stepP：classes、env、lockon、feel
- H.next：tower-arms、tower-orn、tower-coin
- gotHit：classes、env、arms2
- init：smooth、art-core、scene-night
- newPose：classes-view、motion3、arms2-view
- newSkillPose：classes-view、duel-view、motion2
- push：env、tower-run、lesson
- rig：classes-view、art-people、foe-look
- setTheme：art-scene、scene-night、scene-pixel
- spend：tower-run、tower-arms、tower-orn
- stepE：sandbox、versus、lesson
- stepFx：skillfx、scene-night、pixel
- trail：skillfx、arms2-view、arm-grade
- arrowMe：classes、arms2
- attackE：env、versus
- clash：tower-arms、tower-orn
- clear：skillfx、smooth
- dodgeBtn：tower-arms、tower-orn
- draw：sandbox、tower-meta
- hurtE：sandbox、versus
- newSkill：classes、env
- onCut：sandbox、lesson
- overhead：sandbox、tower-run
- pickT：sandbox、tower-scene
- poise：tower-run、versus
- pracTick：sandbox、lesson
- rollGo：tower-run、tower-orn
- set：tower-arms、tower-orn
- spawn：tower-path、tower-scene
