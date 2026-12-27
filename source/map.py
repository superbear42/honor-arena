#!/usr/bin/env python3
"""程式地圖。用意是少讀程式：先看 MAP.md，再只印出需要的那一段。
python3 map.py            重做 MAP.md（build.py 每次也會做）
python3 map.py 名稱 …     印出這個函式或資料的定義、包住它的地方、哪些檔案用到
python3 map.py 檔名.js    列出這個檔案裡的名稱和行號
python3 map.py -g 文字    搜尋文字，每筆只印前後一小段（程式的行很長，不要直接 grep）
常見改動的對照表寫在 map-guide.md，用手改；其他都是自動產生。"""
import bisect,os,re,sys
H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(H+f,encoding='utf8').read()
ID=r'[A-Za-z_$][\w$]*'
def files():
    """照 main.html 和 build.py 裡出現的順序排，跳過外部函式庫"""
    b=rd('build.py').split('for k,f in',1)[1];o=[]
    for f in re.findall(r"'([\w-]+\.js)'",b):
        if f not in o and f not in('three.min.js','peerjs.min.js'):o.append(f)
    return o+sorted(f for f in os.listdir(H) if f.endswith('.js') and f not in o and '.min.' not in f)
def blank(s):
    """把註解、字串、正規式的內容換成空白，長度不變。樣板字串的 ${} 裡面留著"""
    o=list(s);n=len(s);i=0;st=[];last=''
    def wipe(a,b):
        for k in range(a,min(b,n)):
            if o[k]!='\n':o[k]=' '
    def tpl(i):
        while i<n:
            if s[i]=='\\':wipe(i,i+2);i+=2;continue
            if s[i]=='`':return i+1
            if s.startswith('${',i):st.append('t');return i+2
            wipe(i,i+1);i+=1
        return i
    while i<n:
        c=s[i]
        if s.startswith('//',i):j=s.find('\n',i);j=n if j<0 else j;wipe(i,j);i=j;continue
        if s.startswith('/*',i):j=s.find('*/',i+2)+2;j=n if j<2 else j;wipe(i,j);i=j;continue
        if c in'\'"':
            j=i+1
            while j<n and s[j]!=c:j+=2 if s[j]=='\\' else 1
            wipe(i+1,j);i=j+1;last=c;continue
        if c=='`':i=tpl(i+1);last='`';continue
        if c=='/' and (last in'(,=:[!&|?{};+-*%<>~^' or re.search(r'\breturn\s*$',s[max(0,i-9):i])):
            j=i+1;q=0
            while j<n and(s[j]!='/' or q):
                if s[j]=='\\':j+=1
                elif s[j]=='[':q=1
                elif s[j]==']':q=0
                j+=1
            wipe(i+1,j);i=j+1;last='/';continue
        if c=='{':st.append('{')
        elif c=='}' and st and st.pop()=='t':i=tpl(i+1);last='`';continue
        if not c.isspace():last=c
        i+=1
    return''.join(o)
class F:
    def __init__(s,f):
        s.f=f;s.t=rd(f);s.b=blank(s.t);s.nl=[i for i,c in enumerate(s.t) if c=='\n']
        m=re.match(r'\s*/\*\s*=+\s*(.+?)\s*=+',s.t);s.title=m[1] if m else ''
        s.names={}
        # 宣告：function a(、const a=…,b=…（跟著逗號往後找同一層的名稱）
        for m in re.finditer(r'(?<![\w$.])function\s+('+ID+r')\s*\(',s.b):s.names.setdefault(m[1],m.start())
        for m in re.finditer(r'(?<![\w$.])(?:const|let|var)\s+(?=[\w$])',s.b):
            i=m.end();d=0;new=1
            while i<len(s.b):
                if new:
                    q=re.compile(ID).match(s.b,i)
                    if q and s.b[q.end():q.end()+1]in('=',',',';') and s.b[q.end():q.end()+2]!='=>' and s.depth(m.start())<3:s.names.setdefault(q[0],i)
                    new=0
                c=s.b[i]
                if c in'([{':d+=1
                elif c in')]}':
                    d-=1
                    if d<0:break
                elif d==0 and c==';':break
                elif d==0 and c==',':
                    new=1;i+=1
                    while i<len(s.b) and s.b[i].isspace():i+=1
                    continue
                i+=1
        s.wrap={}
        for m in re.finditer(r'(?<![\w$.])(?:const|let)\s+(?:[^;{}()]*,)?'+ID+r'=((?:'+ID+r'\.)*'+ID+r')[;,]',s.b):
            n=m[1]
            if re.compile(re.escape(n)+r'\s*=\s*(?:async\s*)?(?:function|\(|'+ID+r'\s*=>)').search(s.b,m.end(),m.end()+400):s.wrap.setdefault(n,m.start())
    dp=None
    def depth(s,i):
        if s.dp is None:
            s.dp=[0];s.di=[0];d=0
            for m in re.finditer(r'[{}]',s.b):d+=1 if m[0]=='{' else -1;s.di.append(m.start());s.dp.append(d)
        return s.dp[bisect.bisect_right(s.di,i)-1]
    def line(s,i):return bisect.bisect_left(s.nl,i)+1
    def stmt(s,i):
        """從 i 開始到這一段結束"""
        d=0;fn=s.b.startswith('function',i);k=i
        while k<len(s.b):
            c=s.b[k]
            if c in'([{':d+=1
            elif c in')]}':
                d-=1
                if d<0:break
                if d==0 and c=='}' and fn:k+=1;break
            elif d==0 and c in',;' and not fn:break
            k+=1
        return s.t[i:k]
def make():
    A=[F(f) for f in files()];cnt={}
    words={a.f:set(re.findall(ID,a.b)) for a in A}
    own={}
    for a in A:
        for n in a.names:own.setdefault(n,a.f)
    for a in A:
        for n in a.names:cnt[n]=sum(n in w for w in words.values())
    L=['# 程式地圖','','由 `map.py` 自動產生，不要手改；上半部的對照表改 `map-guide.md`。','',rd('map-guide.md').strip(),'','## 每個檔案（照載入順序）','','名稱後面是行號，只列其他檔案最常用到的幾個；完整清單用 `python3 map.py 檔名.js`。','']
    for a in A:
        top=[n for n in a.names if own[n]==a.f and a.depth(a.names[n])<2 and len(n)>2 and cnt[n]>2]
        top=sorted(sorted(top,key=lambda n:-cnt[n])[:8],key=lambda n:a.names[n])
        L.append(f'- **{a.f}**（{len(a.t.encode())//1024+1}KB）{a.title}'+('：' if top else '')+'、'.join(f'{n} {a.line(a.names[n])}' for n in top))
    W={}
    for a in A:
        for n in a.wrap:W.setdefault(n,[]).append(a.f[:-3])
    L+=['','## 被後面檔案包住的函式','','改這些函式前要知道：右邊的檔案會依序再包一層。只列被包兩次以上的。','']
    L+=[f'- {n}：{"、".join(w)}' for n,w in sorted(W.items(),key=lambda x:(-len(x[1]),x[0])) if len(w)>1]
    t='\n'.join(L)+'\n'
    if not os.path.exists(H+'MAP.md') or rd('MAP.md')!=t:open(H+'MAP.md','w',encoding='utf8',newline='\n').write(t)
    return t
def cut(t,n):return t if len(t)<=n else t[:n]+f' …（還有 {len(t)-n} 字，加 -a 看全部）'
def show(n,full):
    A=[F(f) for f in files()];N=10**9 if full else 2500;hit=0;use=[]
    for a in A:
        k=len(re.findall(r'(?<![\w$])'+re.escape(n)+r'(?![\w$])',a.b))
        if k:use.append(f'{a.f[:-3]}×{k}')
        done=set()
        if n in a.names:i=a.names[n];done.add(a.line(i));hit=1;print(f'== {a.f}:{a.line(i)}\n{cut(a.stmt(i),N)}')
        for m in re.finditer(r'(?<![\w$])'+re.escape(n)+r'\s*=\s*(?=(?:async\s*)?(?:function|\(|'+ID+r'\s*=>))',a.b):
            if a.line(m.start()) in done and n in a.names and abs(m.start()-a.names[n])<9:continue
            hit=1;print(f'== {a.f}:{a.line(m.start())}（{"包住" if n in a.wrap else "指定"}）\n{cut(a.stmt(m.start()),N)}')
        for m in re.finditer(r'(?<=[{,\s])'+re.escape(n)+r'\s*(?=:\s*[{\[]|\([^()]*\)\s*\{)',a.b):
            if a.b[:m.start()].rstrip()[-1:] in'{,' :hit=1;print(f'== {a.f}:{a.line(m.start())}（欄位）\n{cut(a.stmt(m.start()),N//3)}')
    print('用到的檔案：'+('、'.join(use) or '沒有')+('' if hit else '。找不到定義，試試 -g'))
def grep(q):
    c=0
    for f in files()+['main.html']:
        t=rd(f)
        for m in re.finditer(re.escape(q),t):
            c+=1
            if c<=40:print(f'{f}:{t.count(chr(10),0,m.start())+1}  '+t[max(0,m.start()-50):m.end()+90].replace('\n','⏎'))
    print(f'共 {c} 筆'+('，只列前 40 筆' if c>40 else ''))
if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf8')
    if os.name!='nt':import signal;signal.signal(signal.SIGPIPE,signal.SIG_DFL)
    v=sys.argv[1:]
    if not v:print('MAP.md',len(make().encode()))
    elif v[0]=='-g':grep(' '.join(v[1:]))
    else:
        full='-a' in v
        for n in v:
            if n=='-a':continue
            if n.endswith('.js'):
                a=F(n);print(f'{n} {a.title}\n'+'、'.join(f'{k} {a.line(i)}' for k,i in sorted(a.names.items(),key=lambda x:x[1]) if a.depth(i)<2)+('\n包住：'+'、'.join(a.wrap) if a.wrap else ''))
            else:show(n,full)
