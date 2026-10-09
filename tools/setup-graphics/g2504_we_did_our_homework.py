from PIL import Image, ImageDraw, ImageFont
import glob, math
# CM 25-04 We Did Our Homework. Top-down plan in feet. x right, y downrange. Positions solved from the brief's floor outline.
S_=15.8; XMIN,XMAX,YMIN,YMAX=-5.4,24.6,-4.9,37.8
W,H=int((XMAX-XMIN)*S_),int((YMAX-YMIN)*S_)
def bgimg(w,h):
    im=Image.new('RGB',(w,h)); px=im.load()
    for y in range(h):
        for x in range(w):
            t=min(1,math.hypot((x-w/2)/(w/2),(y-h/2)/(h/2)))
            px[x,y]=(int(12-8*t),int(30-17*t),int(26-17*t))
    return im
fb=[p for p in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in p and 'LiberationSans-' in p][0]
F=lambda n: ImageFont.truetype(fb,n)
amber=(246,173,40,255); light=(222,224,218,255); gray=(150,152,146,255); line=(125,135,130,255)
tg=Image.open('assets/ui/uspsa-target-trex-standard.png').crop((14,10,139,217))

class Plan:
    def __init__(s,w,h,xmin,ymax,sc,top=0):
        s.w,s.h,s.xmin,s.ymax,s.sc,s.top=w,h,xmin,ymax,sc,top
        s.base=bgimg(w,h).convert('RGBA'); s.ov=Image.new('RGBA',(w,h),(0,0,0,0)); s.d=ImageDraw.Draw(s.ov)
    def flush(s):
        s.base=Image.alpha_composite(s.base,s.ov); s.ov=Image.new('RGBA',(s.w,s.h),(0,0,0,0)); s.d=ImageDraw.Draw(s.ov)
    def T(s,x,y): return ((x-s.xmin)*s.sc, s.top+(s.ymax-y)*s.sc)
    def P(s,pts): return [s.T(*p) for p in pts]
    def seg(s,p0,p1,col,w=2): s.d.line((*s.T(*p0),*s.T(*p1)),fill=col,width=w)
    def dashed(s,p0,p1,col=line,dash=9,gap=6,w=2):
        (x0,y0),(x1,y1)=s.T(*p0),s.T(*p1); L=math.hypot(x1-x0,y1-y0)
        if L==0: return
        n=int(L//(dash+gap))+1; ux,uy=(x1-x0)/L,(y1-y0)/L
        for k in range(n):
            a=k*(dash+gap); b=min(L,a+dash); s.d.line((x0+ux*a,y0+uy*a,x0+ux*b,y0+uy*b),fill=col,width=w)
    def head(s,tip,frm,col,sz=9):
        (tx,ty),(fx,fy)=tip,frm; a=math.atan2(ty-fy,tx-fx)
        s.d.polygon([(tx,ty),(tx-sz*math.cos(a-0.4),ty-sz*math.sin(a-0.4)),(tx-sz*math.cos(a+0.4),ty-sz*math.sin(a+0.4))],fill=col)
    def dim(s,p0,p1,lbl,lp,anchor='mm',size=22):
        a,b=s.T(*p0),s.T(*p1); s.d.line((*a,*b),fill=amber,width=2); s.head(b,a,amber); s.head(a,b,amber)
        if lbl: s.d.text(s.T(*lp),lbl,font=F(size),fill=amber,anchor=anchor)
    def badge(s,p,n):
        cx,cy=s.T(*p); s.d.ellipse((cx-10,cy-10,cx+10,cy+10),fill=amber); s.d.text((cx,cy),str(n),font=F(16),fill=(14,20,17,255),anchor='mm')
    def numdim(s,p0,p1,lbl,lp,n,bp,anchor='mm',size=22):
        s.dim(p0,p1,lbl,lp,anchor,size); s.badge(bp,n)
    def bar(s,x0,x1,y0,y1,fill=(150,153,148,215)):
        s.d.polygon([s.T(x0,y0),s.T(x1,y0),s.T(x1,y1),s.T(x0,y1)],fill=fill,outline=(232,234,228,255))
    def target(s,x,y,name,size=None):
        h=int(3.4*s.sc); sp=tg.resize((int(tg.width*h/tg.height),h),Image.LANCZOS)
        cx,cy=s.T(x,y); s.ov.paste(sp,(int(cx-sp.width/2),int(cy-sp.height)),sp)
        s.d.text((cx,cy-sp.height-12),name,font=F(size or 22),fill=light,anchor='mm')

# ---------------- overview ----------------
sys_path='tools/setup-graphics'
import sys; sys.path.insert(0,sys_path)
from angled import render_oblique, cover_sprite
low=cover_sprite(Image.open('assets/ui/uspsa-target-trex-standard.png').crop((14,10,139,217)),'low')
LOWBOX=[(0,0),(8,0),(8,8),(0,8)]; UPBOX=[(8,12),(16,12),(16,20),(8,20)]
o=Plan(W,H,XMIN,YMAX,S_)
fp=[(-4,0),(23,0),(23,32),(-4,32)]
for a,b in zip(fp,fp[1:]+fp[:1]): o.dashed(a,b,(90,104,98,255),w=2)
o.d.text(o.T(9.5,31.2),"Stage footprint 27 × 32 ft",font=F(16),fill=(120,134,128,255),anchor='mm')
for ar in (LOWBOX,UPBOX):
    o.d.polygon(o.P(ar),fill=(40,44,42,255)); o.d.line(o.P(ar+[ar[0]]),fill=(205,207,200,255),width=3)
o.d.text(o.T(4,4),"Shooting\narea",font=F(17),fill=gray,anchor='mm',align='center')
o.d.text(o.T(12,16),"Shooting\narea",font=F(17),fill=gray,anchor='mm',align='center')
o.flush()
o.bar(-0.25,0.25,4,12)
o.bar(7.75,8.25,12,20)
o.bar(8,16,19.75,20.25)
o.flush()
def tgt(x,y,name,cov=False,size=None):
    if not cov: return o.target(x,y,name,size)
    h=int(3.4*o.sc); sp=low.resize((int(low.width*h/low.height),h),Image.LANCZOS)
    cx,cy=o.T(x,y); o.ov.paste(sp,(int(cx-sp.width/2),int(cy-sp.height)),sp)
    o.d.text((cx,cy-sp.height-12),name,font=F(size or 22),fill=light,anchor='mm')
tgt(-3,12,'T1',True); tgt(1,32,'T2'); tgt(6,24,'T3'); tgt(17,28,'T4'); tgt(22,28,'T5')
o.flush()
# dimensions
o.dim((0,-1.0),(8,-1.0),"8'",(4,-1.9))
o.dim((9.3,0),(9.3,8),"8'",(9.9,4),'lm')
o.dim((-1.3,0),(-1.3,4),"4'",(-1.9,2),'rm')
o.dim((8,10.2),(16,10.2),"8'",(12,9.2))
o.dim((17.3,12),(17.3,20),"8'",(17.9,16),'lm')
o.dim((-2,10.8),(0,10.8),"2'",(-1,9.8))
o.dashed((0,12),(0,10.8),line,w=2)
o.dim((0,12.4),(0,31.6),"20'",(0.5,22),'lm')
o.dashed((8,20),(8,22.6),line,w=2); o.dim((7,22.6),(8,22.6),None,(0,0))
o.d.text(o.T(6.6,22.6),"1'",font=F(22),fill=amber,anchor='rm')
o.dashed((7,24),(9.6,24),line,w=2); o.dim((9.6,20.2),(9.6,24),"4'",(10.1,22.1),'lm')
o.dashed((16,20),(16,28),line,w=2); o.dim((15.5,20.2),(15.5,27.8),"8'",(15.0,24),'rm')
o.dim((17,26.7),(22,26.7),"5'",(19.5,25.7))
o.d.text(o.T(-4.9,-3.3),"Start anywhere inside either shooting area",font=F(15),fill=gray,anchor='lm')
o.flush()
overview=o.base.convert('RGB')

# ---------------- T1 hard cover panel ----------------
PH=330
pn=Image.new('RGB',(W,PH)); pn.paste(bgimg(W,PH),(0,0)); pd=ImageDraw.Draw(pn)
pd.line((0,2,W,2),fill=line,width=2); pd.text((14,34),"T1 hard cover",font=F(22),fill=amber,anchor='lm'); pd.line((0,58,W,58),fill=line,width=2)
th_=230; spr_=low.resize((int(low.width*th_/low.height),th_),Image.LANCZOS)
sx_=24+26; pn_=pn.convert('RGBA'); pn_.paste(spr_,(sx_,76),spr_); pn=pn_.convert('RGB'); pd=ImageDraw.Draw(pn)
ay=76+int(th_*70/207)
pd.line((sx_-26,ay,sx_+spr_.width+26,ay),fill=amber,width=2)
for (tx,fx) in ((sx_-26,sx_+10),):
    pass
tx0=sx_+spr_.width+34
for i,t_ in enumerate(["Black cover begins at","the bottom of the A-zone","and covers everything","below it.","","All targets: 5 ft to","the shoulders."]):
    pd.text((tx0,104+i*25),t_,font=F(16),fill=light if i<4 else gray,anchor='lm')
cover=pn

angled=render_oblique({
 'areas':[LOWBOX,UPBOX],
 'walls':[(0,4,0,12,8,''),(8,12,8,20,8,''),(8,20,16,20,8,'8-ft wall')],
 'targets':[(-3,12,'T1',{'cover':'low'}),(1,32,'T2'),(6,24,'T3'),(17,28,'T4'),(22,28,'T5')],
 'height_dim':(16,20,8),
 'shear':-0.2,'depth':0.85,'zs':0.7,
 'footnote':'Gray panels are 8-ft-tall walls that block the view.'},W)
parts=[overview,cover,angled]
final=Image.new('RGB',(W,sum(p.size[1] for p in parts)))
yy=0
for p_ in parts:
    final.paste(p_,(0,yy)); yy+=p_.size[1]
final.save('assets/ui/uspsa-25-04-setup.png'); print(final.size, round(final.size[0]/final.size[1],3))
