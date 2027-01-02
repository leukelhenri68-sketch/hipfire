# Zweig-Atlas 1024: links ein Tannenast (Ansatz unten), rechts oben und unten zwei Laubbüschel. Zweige und Blätter: Poly Haven, CC0
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import random, math, sys
T,OUT=sys.argv[1],sys.argv[2]; R=random.Random(7)
def lade(m):
    d=Image.open(T+m+'_diff_1k.png').convert('RGB'); a=Image.open(T+m+'_alpha_1k.png')
    if a.mode.startswith('I'): a=a.convert('I').point(lambda v:v/257)
    a=a.convert('L'); d=d.convert('RGBA'); d.putalpha(a); return d
def teil(im,box):
    c=im.crop(box); b=c.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox(); return c.crop(b)
def hell(im,f,s=1.,rgb=(1,1,1)):
    r,g,b,a=im.split(); return Image.merge('RGBA',[c.point(lambda v,k=k:min(255,int(v*f*k))) for c,k in zip((r,g,b),rgb)]+[a])
def setz(W,im,x,y,ang,l,f,ax=.5,sq=1.,rgb=(1,1,1)):
    # Ansatz (ax, unten) nach x,y; Richtung ang (0 = nach oben, im Uhrzeigersinn), Länge l
    s=l/im.height; w=max(2,int(im.width*s*sq)); h=max(2,int(l)); k=hell(im,f,1,rgb).resize((w,h),Image.LANCZOS); D=int(2*math.hypot(w,h))+4; c=Image.new('RGBA',(D,D),(0,0,0,0)); c.paste(k,(D//2-int(w*ax),D//2-h)); c=c.rotate(-math.degrees(ang),Image.BICUBIC); W.alpha_composite(c,(0,0)) if False else paste(W,c,int(x-D/2),int(y-D/2))
def paste(W,c,x,y):
    x0,y0=max(0,x),max(0,y); x1,y1=min(W.width,x+c.width),min(W.height,y+c.height)
    if x1<=x0 or y1<=y0: return
    W.alpha_composite(c.crop((x0-x,y0-y,x1-x,y1-y)),(x0,y0))
fir=lade('fir_tree_01_twig'); tw=[teil(fir,b) for b in [(192,30,440,326),(660,30,972,390),(305,405,665,805),(640,455,990,858)]]
S=2; A=Image.new('RGBA',(512*S,1024*S),(0,0,0,0)); dr=ImageDraw.Draw(A); X=256*S
L=[]
for i in range(30):
    t=.03+.95*i/29; e=1 if i&1 else -1; y=(1012-t*960)*S; l=(60+205*(1-t)**.75*min(1,.55+t*2.2))*S*R.uniform(.86,1.08); a=e*math.radians(R.uniform(50,64)-14*t); L.append((t,y,l,a,e))
for t,y,l,a,e in L: # Seitentriebe
    n=max(2,int(l/(34*S))); x1=X+math.sin(a)*l*.8; y1=y-math.cos(a)*l*.8; dr.line([(X,y),(x1,y1)],fill=(74,56,36,255),width=int(3*S))
P=[]
for t,y,l,a,e in L:
    n=max(2,int(l/(30*S)))
    for k in range(n+1):
        u=.12+.80*k/n; side=1 if k&1 else -1; px=X+math.sin(a)*l*u; py=y-math.cos(a)*l*u; an=a+side*math.radians(R.uniform(26,44)) if k<n else a; P.append((R.random()*.6+u*.4,px,py,an,R.uniform(78,112)*S*(1-.25*t),R.choice(tw),u))
for k in range(16): P.append((R.random(),X,(1000-k*60)*S,(1 if k&1 else -1)*math.radians(R.uniform(12,30)),R.uniform(90,120)*S,R.choice(tw),.3))
P.sort(key=lambda p:p[0])
for q,px,py,an,l,im,u in P: setz(A,im,px,py,an,l,(.62+.55*q)*R.uniform(.92,1.08),rgb=(1.0+.12*u,1.05+.10*u,.95))
dr=ImageDraw.Draw(A); dr.line([(X,1024*S),(X,420*S)],fill=(70,52,34,255),width=int(8*S)); dr.line([(X,430*S),(X,90*S)],fill=(84,66,40,255),width=int(4*S)); setz(A,tw[3],X,120*S,0,110*S,1.1)
lv=lade('tree_small_02_leaves'); la=lv.getchannel('A').point(lambda v:255 if v>200 else 0).filter(ImageFilter.MinFilter(15)).filter(ImageFilter.MaxFilter(15)); lv.putalpha(la); bl=[teil(lv,b) for b in [(30,150,200,300),(30,325,200,430),(50,460,200,550),(20,590,210,715),(40,730,240,850),(45,860,200,975),(200,410,440,525),(225,540,430,650),(240,760,430,875),(235,880,430,1010)]]
bl=[b.rotate(90,expand=True) for b in bl] # Stiel nach unten
def blatt1(c): # künstlich: ein sauberes Blatt, falls der Ausschnitt Ränder hat
    return c
def busch(seed,n,w=512,h=512,schlank=1.):
    r=random.Random(seed); W=Image.new('RGBA',(w*S,h*S),(0,0,0,0)); d=ImageDraw.Draw(W); cx,cy=w*S/2,h*S*.98; N=[]
    for i in range(13):
        a=math.radians(-78+156*i/12+r.uniform(-8,8)); l=h*S*(.86-.30*abs(a)/1.3)*r.uniform(.80,1.0); pts=[(cx+math.sin(a*(.45+.55*u))*l*u*schlank,cy-math.cos(a*(.45+.55*u))*l*u) for u in [k/12 for k in range(13)]]; d.line(pts,fill=(70,56,38,255),width=2*S)
        for k in range(3,13): 
            for m in range(n): N.append((pts[k][0]+r.uniform(-20,20)*S,pts[k][1]+r.uniform(-20,20)*S,a+r.uniform(-1.5,1.5),r.uniform(40,66)*S,r.random()))
    N.sort(key=lambda p:p[4])
    for x,y,a,l,q in N: setz(W,r.choice(bl),min(max(x,l*.8),w*S-l*.8),min(max(y,l*.9),h*S-l*.1),a,l,(.50+.72*q)*r.uniform(.9,1.1),sq=r.uniform(.55,1.),rgb=(1+.18*q,1+.06*q,.86))
    return W
V=Image.new('RGBA',(1024*S,1024*S),(0,0,0,0)); V.paste(A,(0,0)); V.paste(busch(3,4),(512*S,0)); V.paste(busch(11,3),(512*S,512*S))
V=V.resize((1024,1024),Image.LANCZOS)
# Farbe unter durchsichtigen Stellen auffüllen, damit die Ränder nicht dunkel werden
def fuell(im):
    a=im.getchannel('A'); base=Image.new('RGB',im.size,(58,70,34)); base.paste(im.convert('RGB'),(0,0),a.point(lambda v:255 if v>150 else 0)); m=a.point(lambda v:255 if v>150 else 0); cur=base; 
    for r in (2,4,8,16):
        b=Image.composite(cur,Image.new('RGB',im.size,(0,0,0)),m).filter(ImageFilter.BoxBlur(r)); w=m.filter(ImageFilter.BoxBlur(r)); 
        bp,wp=b.load(),w.load()
        import array
        px=cur.load(); mp=m.load(); nm=m.copy(); np_=nm.load()
        for y in range(im.height):
            for x in range(im.width):
                if mp[x,y]==0 and wp[x,y]>6: q=255/wp[x,y]; c=bp[x,y]; px[x,y]=(min(255,int(c[0]*q)),min(255,int(c[1]*q)),min(255,int(c[2]*q))); np_[x,y]=255
        m=nm
    o=cur.convert('RGBA'); o.putalpha(a); return o
V=fuell(V); V.save(OUT+'zweig.png'); V.save(OUT+'zweig.webp',quality=82,alpha_quality=90,exact=True,method=6); V.resize((512,512),Image.LANCZOS).save(OUT+'zweig_s.webp',quality=82,alpha_quality=90,exact=True,method=6)
B=Image.new('RGB',V.size,(120,140,170)); B.paste(V,(0,0),V); B.save(OUT+'zweig_v.png')
