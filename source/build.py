#!/usr/bin/env python3
"""python3 build.py：把 main.html＋ui.css＋view3/core/hud/net/ui＋three＋peerjs 組成單一檔案 index.html。背景圖在 bg/。"""
import base64,json,os,re,sys
H=os.path.dirname(os.path.abspath(__file__))+'/';rd=lambda f:open(H+f,encoding='utf8').read()
t=rd('main.html')
# 更新紀錄：從 ../CHANGELOG.md 挑出給玩家看的條列（「給開發者」以後的不放），嵌進 guide.js
def releases():
    if not os.path.exists(H+'../CHANGELOG.md'):print('注意：找不到 CHANGELOG.md，遊戲裡的更新紀錄會是空的');return []
    R=[];on=False
    for l in open(H+'../CHANGELOG.md',encoding='utf8').read().split('\n'):
        m=re.match(r'## v([\d.]+)（(\d{4})-(\d\d)-(\d\d)）',l)
        if m:R.append([m[1],f'{m[2]}/{m[3]}/{m[4]}',[]]);on=True;continue
        if l.startswith('給開發者'):on=False
        m=re.match(r'\s*- (.*)',l)
        if on and m:R[-1][2].append(re.sub(r'\[([^\]]*)\]\([^)]*\)',r'\1',m[1]).replace('`','').replace('&','&amp;').replace('<','&lt;'))
    return R
NOTES=releases();notes=json.dumps(NOTES,ensure_ascii=False,separators=(',',':'))
v=re.search(r"const VER='([^']+)'",t)[1]
if NOTES and NOTES[0][0]!=v:print(f'注意：CHANGELOG.md 最上面是 v{NOTES[0][0]}，遊戲是 v{v}。先寫好更新紀錄再建置。')
# 字體：從完整的 Cubic 11 挑出遊戲用到的字，再加上原本就有的常用字
if os.path.exists(H+'cubic-full.ttf'):
    from fontTools import subset;from fontTools.ttLib import TTFont
    use={ord(c) for f in ('main.html','gear.js','maps.js','env.js','brk.js','arsenal.js','classes.js','duel.js','core.js','beast.js','hud.js','skin.js','net.js','sandbox.js','tryout.js','tower-ui.js','streak.js','feel.js','arms2.js','versus.js','lesson.js','newbie.js','ui.js','guide.js','tower-run.js','tower-path.js','tower-meta.js','tower-arms.js','tower-scene.js','tower-boss.js','tower-orn.js','tower-coin.js') for c in rd(f)}|{ord(c) for c in notes};old=set(TTFont(H+'cubic.woff2').getBestCmap())
    if (use-old)&set(TTFont(H+'cubic-full.ttf').getBestCmap()):
        o=subset.Options();o.flavor='woff2';f=subset.load_font(H+'cubic-full.ttf',o);s=subset.Subsetter(o);s.populate(unicodes=use|old);s.subset(f);subset.save_font(f,H+'cubic.woff2',o);print('font updated')
for k,f in (('AUDIO','audio.js'),('SOUNDBANK','soundbank.json'),('AUDIOGLUE','glue.js'),('CSS','ui.css'),('SKINCSS','skin.css'),('VIEW','view3.js'),('VIEW2','classes-view.js'),('VIEW3','duel-view.js'),('GEAR','gear.js'),('MAPS','maps.js'),('ARSENAL','arsenal.js'),('ARSENAL2','classes.js'),('DUEL','duel.js'),('CORE','core.js'),('BEAST','beast.js'),('HUD','hud.js'),('SKIN','skin.js'),('NET','net.js'),('ENV','env.js'),('BRK','brk.js'),('SANDBOX','sandbox.js'),('LOCKON','lockon.js'),('TOWERRUN','tower-run.js'),('TOWERPATH','tower-path.js'),('TOWERMETA','tower-meta.js'),('TOWERARMS','tower-arms.js'),('TOWERSCENE','tower-scene.js'),('TOWERBOSS','tower-boss.js'),('TOWERORN','tower-orn.js'),('TOWERCOIN','tower-coin.js'),('TOWERUI','tower-ui.js'),('TRYOUT','tryout.js'),('STREAK','streak.js'),('FEEL','feel.js'),('ARMS2','arms2.js'),('VERSUS','versus.js'),('LESSON','lesson.js'),('NEWBIE','newbie.js'),('UI','ui.js'),('GUIDE','guide.js')):t=t.replace(f'/*{k}*/',rd(f))
im={'bg_'+k:'data:image/png;base64,'+base64.b64encode(open(H+f'bg/bg_{k}.png','rb').read()).decode() for k in 'skv'}
t=t.replace('/*NOTESDATA*/[]',notes.replace('</','<\\/'))
t=t.replace('/*MOTION*/',rd('motion.js')).replace('/*MOTION2*/',rd('motion2.js')).replace('/*MOTION3*/',rd('motion3.js')+rd('feel-view.js'))
t=t.replace('/*SKILLFX*/',rd('skillfx.js').replace('/*ARMS2VIEW*/',rd('arms2-view.js')))
t=t.replace('/*ARMGRADE*/',rd('arm-grade.js')).replace('/*SMOOTH*/',rd('smooth.js'))
safe=lambda s:s.replace('</script','<\\/script')
t=t.replace('/*ART*/','\n'.join(rd(f) for f in ['art-core.js', 'art-people.js', 'art-things.js', 'art-scene.js', 'scene-night.js', 'scene-pixel.js', 'detail.js', 'arm-look.js', 'foe-look.js', 'pixel.js']))
for k,v in (('FONT','data:font/woff2;base64,'+base64.b64encode(open(H+'cubic.woff2','rb').read()).decode()),('IMGS',json.dumps(im)),('PEERJS',safe(rd('peerjs.min.js'))),('THREE',safe(rd('three.min.js')))):t=t.replace(f'/*{k}*/',v)
open(H+'index.html','w',encoding='utf8').write(t);print('index.html',len(t.encode()))
# 順便更新程式地圖 MAP.md（用法見 map.py）
sys.path.insert(0,H);sys.dont_write_bytecode=True;import map as codemap;codemap.make()
