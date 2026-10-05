from PIL import Image, ImageDraw, ImageFont
import glob, math
# Top-down plan, feet. x right, y downrange. Positions solved from the brief's floor outline.
S_=19; XMIN,XMAX,YMIN,YMAX=-10.2,11.8,-4.6,47.6
W,H=int((XMAX-XMIN)*S_),int((YMAX-YMIN)*S_)
img=Image.new('RGB',(W,H)); px=img.load()
for y in range(H):
    for x in range(W):
        t=min(1,math.hypot((x-W/2)/(W/2),(y-H/2)/(H/2)))
        px[x,y]=(int(12-8*t),int(30-17*t),int(26-17*t))
base=img.convert('RGBA'); ov=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
def flush():
    global base,ov,d
    base=Image.alpha_composite(base,ov); ov=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
fb=[p for p in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in p and 'LiberationSans-' in p][0]
F=lambda n: ImageFont.truetype(fb,n)
amber=(246,173,40,255); light=(222,224,218,255); gray=(150,152,146,255); line=(125,135,130,255)
def T(x,y): return ((x-XMIN)*S_,(YMAX-y)*S_)
def P(pts): return [T(*p) for p in pts]
def seg(p0,p1,col,w=2): d.line((*T(*p0),*T(*p1)),fill=col,width=w)
def dashed(p0,p1,col=line,dash=10,gap=7,w=2):
    (x0,y0),(x1,y1)=T(*p0),T(*p1); L=math.hypot(x1-x0,y1-y0); n=int(L//(dash+gap))+1; ux,uy=(x1-x0)/L,(y1-y0)/L
    for i in range(n):
        a=i*(dash+gap); b=min(L,a+dash); d.line((x0+ux*a,y0+uy*a,x0+ux*b,y0+uy*b),fill=col,width=w)
def head(tip,frm,col,s=9):
    (tx,ty),(fx,fy)=tip,frm; a=math.atan2(ty-fy,tx-fx)
    d.polygon([(tx,ty),(tx-s*math.cos(a-0.4),ty-s*math.sin(a-0.4)),(tx-s*math.cos(a+0.4),ty-s*math.sin(a+0.4))],fill=col)
def dim(p0,p1,lbl,lp,anchor='mm',size=24):
    a,b=T(*p0),T(*p1); d.line((*a,*b),fill=amber,width=2); head(b,a,amber); head(a,b,amber)
    d.text(T(*lp),lbl,font=F(size),fill=amber,anchor=anchor)
tg=Image.open('assets/ui/uspsa-target-trex-standard.png').crop((14,10,139,217))
SPR=int(3.4*S_)
spr=tg.resize((int(tg.width*SPR/tg.height),SPR),Image.LANCZOS)
# T4 hard cover: black over the right of the A-zone, following the target body's outline (shaded D-zone ring included,
# chamfered lower corner kept, stand legs untouched, head box uncovered)
tgc=tg.copy().convert('RGBA'); cpx=tgc.load()
cover_mask=Image.new('L',tgc.size,0)
ImageDraw.Draw(cover_mask).polygon([(82,25),(87,25),(87,23),(105,23),(105,25),(122,25),(122,87),(99,108),(82,108)],fill=255)
cm=cover_mask.load()
for yy in range(tgc.size[1]):
    for xx in range(tgc.size[0]):
        if cm[xx,yy] and cpx[xx,yy][3]>150: cpx[xx,yy]=(6,6,6,255)
spr_cover=tgc.resize(spr.size,Image.LANCZOS)
def target(x,y,name,cover=False):
    cx,cy=T(x,y); sp_=spr_cover if cover else spr
    ov.paste(sp_,(int(cx-sp_.width/2),int(cy-sp_.height)),sp_)
    d.text((cx,cy-spr.height-14),name,font=F(26),fill=light,anchor='mm')
# --- shooting area (L) ---
area=[(0,0),(4,0),(4,12),(-8,12),(-8,8),(0,8)]
d.polygon(P(area),fill=(40,44,42,255)); d.line(P(area+[area[0]]),fill=(205,207,200,255),width=3)
d.text(T(-4,10),'Shooting area',font=F(22),fill=gray,anchor='mm')
flush()
# --- T1 with a broken 30 ft dimension ---
T1Y=42.0
dim((-8,12),(-8,T1Y),"30'",(-7.2,27),'lm',size=26)
target(-8,T1Y,'T1')
# --- T2 behind its 4 ft wall, aimed at the front left corner ---
(ax0,ay0),(ax1,ay1)=T(-2,24),T(-8,12); L_=math.hypot(ax1-ax0,ay1-ay0); ux_,uy_=(ax1-ax0)/L_,(ay1-ay0)/L_
for i_ in range(int(L_//9)):
    if i_%2==0: d.line((ax0+ux_*i_*9,ay0+uy_*i_*9,ax0+ux_*(i_*9+5),ay0+uy_*(i_*9+5)),fill=light,width=3)
head((ax1,ay1),(ax0,ay0),light,11)
target(-2,24,'T2')
flush()
wall=P([(-3,20.2),(1,20.2),(1,19.8),(-3,19.8)])
d.polygon(wall,fill=(150,153,148,150),outline=(232,234,228,255))
# --- long wall (two 8 ft walls) ---
lw=P([(3.8,4),(4.2,4),(4.2,20),(3.8,20)])
d.polygon(lw,fill=(150,153,148,200),outline=(232,234,228,255))
seg((3.7,12),(4.3,12),(232,234,228,255),2)
flush()
target(3,24,'T3')
target(6,19.2,'T4',cover=True)
target(8,19.2,'T5')
flush()
# --- dimensions ---
# shooting area
dim((0,-1.0),(4,-1.0),"4'",(2,-1.9))
dim((-1.0,0),(-1.0,8),"8'",(-1.5,4),'rm')
dim((-8,6.9),(0,6.9),"8'",(-4,5.9))
dim((-8,13.3),(4,13.3),"12'",(-2,14.3))
# long wall chain, inside the shooting area edge
dim((3.0,0),(3.0,4),"4'",(2.55,2),'rm')
dim((3.0,4),(3.0,12),"8'",(2.55,8),'rm')
dim((3.0,12),(3.0,20),"8'",(2.55,14.2),'rm')
# T2 wall: depth from the shooting area and back to T2
dim((-3.9,12),(-3.9,20),"8'",(-3.45,16),'lm')
# (the T2-to-T5 area measurements are in the enlarged detail below)
# object labels
d.text(T(-1,20.75),"4-ft wall",font=F(17),fill=gray,anchor='mm')
d.text(T(4.7,9.2),"Long wall:\ntwo 8-ft walls",font=F(17),fill=gray,anchor='lm')
# box around the area shown enlarged below
(x0_,y0_),(x1_,y1_)=T(-4.7,16.3),T(9.6,28.6)
for (xa_,ya_,xb_,yb_) in ((x0_,y0_,x1_,y0_),(x1_,y0_,x1_,y1_),(x1_,y1_,x0_,y1_),(x0_,y1_,x0_,y0_)):
    L2=math.hypot(xb_-xa_,yb_-ya_); n2=int(L2//12); ux2,uy2=(xb_-xa_)/L2,(yb_-ya_)/L2
    for i2 in range(n2):
        if i2%2==0: d.line((xa_+ux2*i2*12,ya_+uy2*i2*12,xa_+ux2*(i2*12+7),ya_+uy2*(i2*12+7)),fill=amber,width=2)
d.text((x1_-4,y0_+14),"Enlarged below",font=F(17),fill=amber,anchor='rm')
(lx0,ly0)=T(-9.8,-3.4); (lx1,ly1)=T(-8.6,-3.4)
for i_ in range(int((lx1-lx0)//9)+1):
    if i_%2==0: d.line((lx0+i_*9,ly0,min(lx1,lx0+i_*9+5),ly0),fill=light,width=3)
d.text(T(-8.2,-3.4),"T2 is aimed at the front left corner",font=F(20),fill=gray,anchor='lm')
flush()
overview=base.convert('RGB')

# ================= enlarged detail with numbered measurements =================
DW=overview.size[0]
dx0,dx1,dy0,dy1=-5.0,9.8,15.4,28.7
S2=DW/(dx1-dx0)
TOP=44
DH=int((dy1-dy0)*S2)+TOP
LEG_H=8*27+24
detail=Image.new('RGB',(DW,DH+LEG_H)); dpx=detail.load()
for y in range(DH+LEG_H):
    for x in range(DW):
        t=min(1,math.hypot((x-DW/2)/(DW/2),(y-(DH+LEG_H)/2)/((DH+LEG_H)/2)))
        dpx[x,y]=(int(12-8*t),int(30-17*t),int(26-17*t))
dbase=detail.convert('RGBA'); dov=Image.new('RGBA',detail.size,(0,0,0,0)); dd=ImageDraw.Draw(dov)
def dflush():
    global dbase,dov,dd
    dbase=Image.alpha_composite(dbase,dov); dov=Image.new('RGBA',detail.size,(0,0,0,0)); dd=ImageDraw.Draw(dov)
def TD(x,y): return ((x-dx0)*S2,TOP+(dy1-y)*S2)
def dseg(p0,p1,col,w=2): dd.line((*TD(*p0),*TD(*p1)),fill=col,width=w)
def ddash(p0,p1,col=line,dash=9,gap=6,w=2):
    (x0,y0),(x1,y1)=TD(*p0),TD(*p1); L=math.hypot(x1-x0,y1-y0); n=int(L//(dash+gap))+1; ux,uy=(x1-x0)/L,(y1-y0)/L
    for k in range(n):
        a=k*(dash+gap); b=min(L,a+dash); dd.line((x0+ux*a,y0+uy*a,x0+ux*b,y0+uy*b),fill=col,width=w)
def dhead(tip,frm,col,s_=9):
    (tx,ty),(fx,fy)=tip,frm; a=math.atan2(ty-fy,tx-fx)
    dd.polygon([(tx,ty),(tx-s_*math.cos(a-0.4),ty-s_*math.sin(a-0.4)),(tx-s_*math.cos(a+0.4),ty-s_*math.sin(a+0.4))],fill=col)
def badge(p,n):
    cx,cy=TD(*p); dd.ellipse((cx-11,cy-11,cx+11,cy+11),fill=amber); dd.text((cx,cy),str(n),font=F(17),fill=(14,20,17,255),anchor='mm')
def ddim(p0,p1,lbl,lp,n,badge_p,anchor='mm',size=24):
    a,b=TD(*p0),TD(*p1); dd.line((*a,*b),fill=amber,width=2); dhead(b,a,amber); dhead(a,b,amber)
    dd.text(TD(*lp),lbl,font=F(size),fill=amber,anchor=anchor); badge(badge_p,n)
def dtarget(x,y,name,cover=False):
    h=int(3.4*S2); sp=tg.resize((int(tg.width*h/tg.height),h),Image.LANCZOS)
    if cover:
        sp=tgc.resize(sp.size,Image.LANCZOS)
    cx,cy=TD(x,y); dov.paste(sp,(int(cx-sp.width/2),int(cy-sp.height)),sp)
    dd.text((cx,cy-sp.height-14),name,font=F(24),fill=light,anchor='mm')
dd.text((14,TOP/2),"Target area, enlarged",font=F(22),fill=amber,anchor='lm')
dd.line((0,TOP-2,DW,TOP-2),fill=line,width=2)
# long wall and T2 wall
bar=lambda x0,x1,y0,y1: [TD(x0,y0),TD(x1,y0),TD(x1,y1),TD(x0,y1)]
dd.polygon(bar(3.75,4.25,15.4,20.05),fill=(150,153,148,215),outline=(232,234,228,255))
dd.text(TD(3.55,16.4),"long wall",font=F(16),fill=gray,anchor='rm')
dd.polygon(bar(-3,1,19.7,20.3),fill=(150,153,148,170),outline=(232,234,228,255))
dd.text(TD(-1,21.05),"4-ft wall",font=F(16),fill=gray,anchor='mm')
dflush()
dtarget(-2,24,'T2'); dtarget(3,24,'T3'); dtarget(6,19.2,'T4',cover=True); dtarget(8,19.2,'T5')
dflush()
# witness lines (what each measurement starts and ends on)
ddash((-2,24.0),(-2,22.0)); ddash((1,20.3),(1,23.0)); ddash((2,24.0),(2,22.0))
ddash((-3,19.7),(-3,18.0)); ddash((1,19.7),(1,18.0)); ddash((4,19.7),(4,18.0))
ddash((-3.0,20.0),(-4.3,20.0)); ddash((-2.6,24.0),(-4.3,24.0))
ddash((5,19.2),(5,18.0)); ddash((7,19.2),(7,16.5))
# numbered measurements
ddim((-3,18.6),(1,18.6),"4'",(-1,17.85),1,(-1.95,17.85))
ddim((1,18.6),(4,18.6),"3'",(2.5,17.85),2,(1.55,17.85))
ddim((-4.0,20),(-4.0,24),"4'",(-3.55,22.0),3,(-4.0,22.0),'lm')
ddim((-2,22.4),(1,22.4),"3'",(-0.5,23.25),4,(-1.35,23.25))
ddim((1,22.4),(2,22.4),"1'",(1.5,23.25),5,(1.5,23.9) if False else (2.35,22.4),size=20)
ddim((4,18.0),(5,18.0),"1'",(4.62,17.35),6,(5.35,17.35),'mm',size=20)
ddim((4,16.5),(7,16.5),"3'",(5.9,15.8),7,(4.9,15.8))
dflush()
# key
legend=["1  Width of the T2 wall.",
        "2  Gap from the T2 wall to the long wall.",
        "3  T2 stands this far behind its wall.",
        "4  T2's center to the dashed line that continues",
        "    from the T2 wall's right end.",
        "5  That dashed line to T3's near leg.",
        "6  Long wall to T4's near leg.",
        "7  Long wall to where T4 and T5 meet."]
ly=DH+18
for i,t_ in enumerate(legend):
    dd.text((14,ly+i*27),t_,font=F(17),fill=light if t_[0].isdigit() else gray,anchor='lm')
dflush()
detail=dbase.convert('RGB')
import sys; sys.path.insert(0,'tools/setup-graphics')
from angled import render_oblique
angled=render_oblique({
 'area':[(0,0),(4,0),(4,12),(-8,12),(-8,8),(0,8)],
 'walls':[(4,4,4,12,8,''),(4,12,4,20,8,''),(-3,20,1,20,8,'4-ft wall')],
 'targets':[(-2,24,'T2'),(3,24,'T3',{'dx':8}),(6,19.2,'T4',{'cover':True}),(8,19.2,'T5',{'dx':6})],
 'height_dim':(4,4,8),
 'shear':0.55,'depth':0.85,'zs':0.8,
 'footnote':'T1 is 30 ft downrange of the front left corner (see plan).'},DW)
parts=[angled,overview,detail]
final=Image.new('RGB',(DW,sum(p_.size[1] for p_ in parts)))
yy_=0
for p_ in parts:
    final.paste(p_,(0,yy_)); yy_+=p_.size[1]
final.save('assets/ui/uspsa-25-02-setup.png'); print(final.size, round(final.size[0]/final.size[1],3))
