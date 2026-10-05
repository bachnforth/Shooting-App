from PIL import Image, ImageDraw, ImageFont
import glob, math
# Top-down plan in feet. x right, y downrange. Positions solved from the brief's floor outline.
S_=15.8; XMIN,XMAX,YMIN,YMAX=-4.9,26.2,-3.8,33.4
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
o=Plan(W,H,XMIN,YMAX,S_)
# stage footprint
fp=[(0,0),(24,0),(24,28),(0,28)]
for a,b in zip(fp,fp[1:]+fp[:1]): o.dashed(a,b,(90,104,98,255),w=2)
o.d.text(o.T(12,26.4),"Stage footprint 24 × 28 ft",font=F(17),fill=(120,134,128,255),anchor='mm')
area=[(0,0),(22,0),(22,4),(4,4),(4,12),(0,12)]
o.d.polygon(o.P(area),fill=(40,44,42,255)); o.d.line(o.P(area+[area[0]]),fill=(205,207,200,255),width=3)
o.d.text(o.T(11,1.9),"Shooting area",font=F(19),fill=gray,anchor='mm')
o.flush()
o.bar(3.75,4.25,4,20)                 # long wall (two 8-ft walls)
o.seg((3.65,12),(4.35,12),(232,234,228,255),2)
o.bar(10,18,3.75,4.25)                # lower wall
o.bar(10,18,11.75,12.25)              # upper wall
o.flush()
# start marks
for xm in (1.25,2.75):
    cx,cy=o.T(xm,12); o.d.text((cx,cy),"X",font=F(22),fill=amber,anchor='mm')
for xx,nm in ((2,'T1'),(6,'T2'),(9,'T3'),(18,'T4')): o.target(xx,20,nm)
o.target(23,28,'T5')
o.flush()
# dimensions
o.dim((0,-1.2),(22,-1.2),"22'",(11,-2.2))
o.dim((-1.3,0),(-1.3,12),"12'",(-1.9,6),'rm')
o.dim((0,13.2),(4,13.2),"4'",(2,14.2))
o.dim((23.2,0),(23.2,4),"4'",(23.8,2),'lm')
o.dim((4,5.4),(10,5.4),"6'",(7,6.4))
o.dim((10,5.4),(18,5.4),"8'",(14,6.4))
o.dim((18,5.4),(22,5.4),"4'",(20,6.4))
o.dim((14,4.6),(14,11.4),"8'",(14.5,9.6),'lm')
o.dim((10,13.3),(18,13.3),"8'",(14,14.3))
o.dim((5.4,4.6),(5.4,12),"8'",(5.9,9.6),'lm')
o.dim((5.4,12),(5.4,20),"8'",(5.9,16),'lm')
o.dim((19.6,12),(19.6,20),"8'",(20.1,16),'lm')
o.dim((22,4),(22,28),"24'",(21.5,24),'rm')
o.d.text(o.T(-1.6,-3.2),"Start marks: 18 in apart, centered on the up-range line (X)",font=F(15),fill=gray,anchor='lm')
o.flush()
overview=o.base.convert('RGB')

# ---------------- enlarged target row, numbered ----------------
DW=W
dx0,dx1,dy0,dy1=0.0,20.6,13.9,24.6
S2=DW/(dx1-dx0); TOP=44
DH=int((dy1-dy0)*S2)+TOP
legend=["1  T1's right leg to the long wall.",
        "2  Long wall to T2's left leg.",
        "3  Long wall to T3's left leg.",
        "4  T2's left leg to T4's left leg."]
LEG_H=len(legend)*27+24
d2=Plan(DW,DH+LEG_H,dx0,dy1,S2,TOP)
d2.d.text((14,TOP/2),"Target row, enlarged",font=F(22),fill=amber,anchor='lm')
d2.d.line((0,TOP-2,DW,TOP-2),fill=line,width=2)
d2.bar(3.7,4.3,dy0,20.05)
d2.flush()
for xx,nm in ((2,'T1'),(6,'T2'),(9,'T3'),(18,'T4')): d2.target(xx,20,nm,size=24)
d2.flush()
# dashed lines drop from the leg positions to the rows that start or end there
rows=[(3,4,18.5,"1'",1,'left'),(4,5,17.5,"1'",2,'right'),(4,8,16.5,"4'",3,'right'),(5,17,15.5,"12'",4,'right')]
for x_,ylow in ((3,18.5),(5,15.5),(8,16.5),(17,15.5)): d2.dashed((x_,19.8),(x_,ylow),line,w=2)
for (xa,xb,yy,lbl,n,side) in rows:
    d2.dim((xa,yy),(xb,yy),None,(0,0))
    if side=='left':
        d2.d.text(d2.T(xa-0.35,yy),lbl,font=F(21),fill=amber,anchor='rm'); d2.badge((xa-1.5,yy),n)
    else:
        d2.d.text(d2.T(xb+0.35,yy),lbl,font=F(21),fill=amber,anchor='lm'); d2.badge((xb+0.35+(1.0 if len(lbl)<3 else 1.45),yy),n)
d2.flush()
ly=DH+18
for i,t_ in enumerate(legend): d2.d.text((14,ly+i*27),t_,font=F(17),fill=light,anchor='lm')
d2.flush()
detail=d2.base.convert('RGB')
import sys; sys.path.insert(0,'tools/setup-graphics')
from angled import render_angled
angled=render_angled({'camera':((10,-24,16),(11.5,15,3),560),
 'area':[(0,0),(22,0),(22,4),(4,4),(4,12),(0,12)],
 'walls':[(4,4,4,12,8,'long wall'),(4,12,4,20,8,''),(10,4,18,4,8,"8-ft wall"),(10,12,18,12,8,"8-ft wall")],
 'targets':[(2,20,'T1'),(6,20,'T2'),(9,20,'T3'),(18,20,'T4'),(23,28,'T5')],
 'start_marks':[(1.25,12),(2.75,12)],
 'height_dim':(18.4,4,8),'height_label_side':'right',
 'footnote':'Gray panels are 8-ft-tall walls that block the view.'},W,440)
parts=[angled,overview,detail]
final=Image.new('RGB',(W,sum(p.size[1] for p in parts)))
yy=0
for p_ in parts:
    final.paste(p_,(0,yy)); yy+=p_.size[1]
final.save('assets/ui/uspsa-25-03-setup.png'); print(final.size, round(final.size[0]/final.size[1],3))
