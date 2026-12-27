#!/usr/bin/env python3
"""python3 build.py：把 main.html＋ui.css＋view3/core/hud/net/ui＋three＋peerjs 組成單一檔案 index.html。背景圖在 bg/。"""
import base64,json,os,sys
H=os.path.dirname(os.path.abspath(__file__))+'/';rd=lambda f:open(H+f,encoding='utf8').read()
t=rd('main.html')
# 字體：從完整的 Cubic 11 挑出遊戲用到的字，再加上原本就有的常用字
if os.path.exists(H+'cubic-full.ttf'):
    from fontTools import subset;from fontTools.ttLib import TTFont
    use={ord(c) for f in ('main.html','gear.js','maps.js','env.js','brk.js','arsenal.js','classes.js','duel.js','core.js','beast.js','hud.js','skin.js','net.js','sandbox.js','tryout.js','tower-ui.js','streak.js','feel.js','arms2.js','versus.js','lesson.js','ui.js','tower-run.js','tower-path.js','tower-meta.js','tower-arms.js','tower-scene.js','tower-boss.js','tower-orn.js','tower-coin.js') for c in rd(f)};old=set(TTFont(H+'cubic.woff2').getBestCmap())
    if (use-old)&set(TTFont(H+'cubic-full.ttf').getBestCmap()):
        o=subset.Options();o.flavor='woff2';f=subset.load_font(H+'cubic-full.ttf',o);s=subset.Subsetter(o);s.populate(unicodes=use|old);s.subset(f);subset.save_font(f,H+'cubic.woff2',o);print('font updated')
for k,f in (('AUDIO','audio.js'),('SOUNDBANK','soundbank.json'),('AUDIOGLUE','glue.js'),('CSS','ui.css'),('SKINCSS','skin.css'),('VIEW','view3.js'),('VIEW2','classes-view.js'),('VIEW3','duel-view.js'),('GEAR','gear.js'),('MAPS','maps.js'),('ARSENAL','arsenal.js'),('ARSENAL2','classes.js'),('DUEL','duel.js'),('CORE','core.js'),('BEAST','beast.js'),('HUD','hud.js'),('SKIN','skin.js'),('NET','net.js'),('ENV','env.js'),('BRK','brk.js'),('SANDBOX','sandbox.js'),('LOCKON','lockon.js'),('TOWERRUN','tower-run.js'),('TOWERPATH','tower-path.js'),('TOWERMETA','tower-meta.js'),('TOWERARMS','tower-arms.js'),('TOWERSCENE','tower-scene.js'),('TOWERBOSS','tower-boss.js'),('TOWERORN','tower-orn.js'),('TOWERCOIN','tower-coin.js'),('TOWERUI','tower-ui.js'),('TRYOUT','tryout.js'),('STREAK','streak.js'),('FEEL','feel.js'),('ARMS2','arms2.js'),('VERSUS','versus.js'),('LESSON','lesson.js'),('UI','ui.js')):t=t.replace(f'/*{k}*/',rd(f))
im={'bg_'+k:'data:image/png;base64,'+base64.b64encode(open(H+f'bg/bg_{k}.png','rb').read()).decode() for k in 'skv'}
t=t.replace('/*MOTION*/',rd('motion.js')).replace('/*MOTION2*/',rd('motion2.js')).replace('/*MOTION3*/',rd('motion3.js')+rd('feel-view.js'))
t=t.replace('/*SKILLFX*/',rd('skillfx.js').replace('/*ARMS2VIEW*/',rd('arms2-view.js')))
t=t.replace('/*ARMGRADE*/',rd('arm-grade.js'))
safe=lambda s:s.replace('</script','<\\/script')
t=t.replace('/*ART*/','\n'.join(rd(f) for f in ['art-core.js', 'art-people.js', 'art-things.js', 'art-scene.js', 'scene-night.js', 'scene-pixel.js', 'detail.js', 'arm-look.js', 'foe-look.js', 'pixel.js']))
for k,v in (('FONT','data:font/woff2;base64,'+base64.b64encode(open(H+'cubic.woff2','rb').read()).decode()),('IMGS',json.dumps(im)),('PEERJS',safe(rd('peerjs.min.js'))),('THREE',safe(rd('three.min.js')))):t=t.replace(f'/*{k}*/',v)
open(H+'index.html','w',encoding='utf8').write(t);print('index.html',len(t.encode()))
# 順便更新程式地圖 MAP.md（用法見 map.py）
sys.path.insert(0,H);sys.dont_write_bytecode=True;import map as codemap;codemap.make()
