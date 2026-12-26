#!/usr/bin/env python3
"""python3 apply-lock.py <原始碼資料夾> [test]：裝上鎖定模組（先裝好 lobby-sandbox）。加 test 會連測試場一起裝，只給測試檔用。"""
import os,shutil,sys
S=os.path.dirname(os.path.abspath(__file__))+'/';D=sys.argv[1].rstrip('/')+'/';T='test' in sys.argv[2:];F={}
rd=lambda f:F.setdefault(f,open(D+f,encoding='utf8').read())
def rep(f,a,b):
    t=rd(f)
    if b in t:return
    if t.count(a)!=1:sys.exit(f'{f} 找不到要改的地方（出現 {t.count(a)} 次）：{a[:80]}')
    F[f]=t.replace(a,b)
rep('main.html','/*UI*/','/*LOCKON*/\n/*UI*/')
rep('main.html','window.duel={','window.duel={LK,softT,freeLook,pickSoft,')
rep('build.py',"('UI','ui.js')","('LOCKON','lockon.js'),('UI','ui.js')")
rep('ui.js',"if(!L_()||!alive()||p.state==='emote'){const s=SET.sens","if(freeLook()){const s=SET.sens")
rep('main.html','inv:0,blood:1,','inv:0,lk:0,blood:1,')
rep('ui.js',"<label>上下視角</label>","<label>沒鎖定時</label>${seg('lk',['角色面向敵人','鏡頭也跟著轉','自己轉視角'],SET.lk|0)}<label>上下視角</label>")
rep('ui.js',"inv(){SET.inv=+v;save()},","inv(){SET.inv=+v;save()},lk(){SET.lk=+v;LK.id=null;save()},")
# 設定多了一排，「完成」移到標題旁邊，矮視窗才不用捲動
rep('ui.js','<div class="sheet"><h2>設定</h2><div class="set">','<div class="sheet"><div class="shead"><h2>設定</h2><button class="btn main" data-a="back">完成</button></div><div class="set">')
rep('ui.js','SET.limb)}</div><button class="btn main" data-a="back">完成</button></div>`}','SET.limb)}</div></div>`}')
rep('ui.css','gap:calc(var(--p)*7) calc(var(--p)*12);align-items:center;margin-bottom:calc(var(--p)*10)}','gap:calc(var(--p)*5) calc(var(--p)*12);align-items:center;margin-bottom:calc(var(--p)*2)}\n.shead{display:flex;justify-content:space-between;align-items:center;margin-bottom:calc(var(--p)*5)}.shead h2,.shead .btn{margin:0}')
if T:
    rep('main.html','/* ---------- 每一格 ---------- */','/*LOCKTEST*/\n/* ---------- 每一格 ---------- */')
    rep('main.html','window.duel={LK,','window.duel={LT,ltDo,LK,')
    rep('build.py',"('LOCKON','lockon.js'),","('LOCKON','lockon.js'),('LOCKTEST','locktest.js'),")
    rep('build.py',"'sandbox.js','ui.js')","'sandbox.js','locktest.js','ui.js')")
    if '.lt.l{' not in rd('ui.css'):F['ui.css']+=open(S+'lt.css',encoding='utf8').read()
for f,t in F.items():open(D+f,'w',encoding='utf8').write(t)
for f in ['lockon.js']+(['locktest.js'] if T else []):shutil.copyfile(S+f,D+f)
print('已裝好，接著跑 build.py')
