# CM 25-04 We Did Our Homework. One oblique drawing in the style of 03-09: dimensions run along the slanted
# depth lines, walls are tall panels, targets stand upright. Positions solved from the brief's build diagram
# (feet: x right, y downrange from the front of the lower shooting area).
from PIL import Image, ImageDraw, ImageFont
import glob, math, sys
sys.path.insert(0,'tools/setup-graphics')
from angled import cover_sprite
W=660; S=22; SH=-0.17; DEP=0.8; ZS=0.75; OX=202; OY=709; H=850
img=Image.new('RGB',(W,H)); px=img.load()
for y in range(H):
    for x in range(W):
        t=min(1,math.hypot((x-W/2)/(W/2),(y-H/2)/(H/2)))
        px[x,y]=(int(12-8*t),int(30-17*t),int(26-17*t))
d=ImageDraw.Draw(img,'RGBA')
fb=[p for p in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in p and 'LiberationSans-' in p][0]
F=lambda n: ImageFont.truetype(fb,n)
amber=(246,173,40); light=(222,224,218); gray=(150,152,146); line=(125,135,130)
def U(x,y,z=0): return (OX+(x+SH*y)*S, OY-(y*DEP+z*ZS)*S)
def dashed(p0,p1,col=line,dash=12,gap=8,w=2):
    (x0,y0),(x1,y1)=U(*p0),U(*p1); L=math.hypot(x1-x0,y1-y0); n=int(L//(dash+gap))+1; ux,uy=(x1-x0)/L,(y1-y0)/L
    for i in range(n):
        a=i*(dash+gap); b=min(L,a+dash); d.line((x0+ux*a,y0+uy*a,x0+ux*b,y0+uy*b),fill=col,width=w)
def head(tip,frm,col=amber,s=11):
    (tx,ty),(fx,fy)=tip,frm; a=math.atan2(ty-fy,tx-fx)
    d.polygon([(tx,ty),(tx-s*math.cos(a-0.4),ty-s*math.sin(a-0.4)),(tx-s*math.cos(a+0.4),ty-s*math.sin(a+0.4))],fill=col)
def arrow(p0,p1,w=3):
    a,b=U(*p0),U(*p1); d.line((*a,*b),fill=amber,width=w); head(b,a); head(a,b)
def label(p,t,anchor='mm',size=22,col=amber): d.text(U(*p),t,font=F(size),fill=col,anchor=anchor)
tg=Image.open('assets/ui/uspsa-target-trex-standard.png').crop((14,10,139,217))
cov=cover_sprite(tg,'low')
TH=int(5.2*ZS*S)
def target(x,y,name,cover=False,sub=None):
    art=cov if cover else tg; sp=art.resize((int(tg.width*TH/tg.height),TH),Image.LANCZOS)
    bx,by=U(x,y); img.paste(sp,(int(bx-sp.width/2),int(by-sp.height)),sp)
    d.text((bx,by-sp.height-16),name,font=F(26),fill=light,anchor='mm')
    if sub: d.text((bx,by-sp.height-42),sub,font=F(18),fill=amber,anchor='mm')
LOW=[(0,0),(8,0),(8,8),(0,8)]; UP=[(8,12),(16,12),(16,20),(8,20)]
for ar in (LOW,UP):
    d.polygon([U(*p) for p in ar],fill=(40,44,42,255)); d.line([U(*p) for p in ar+[ar[0]]],fill=(205,207,200),width=2)
label((4,4),'Shooting\narea',size=18,col=gray); label((12,16),'Shooting\narea',size=18,col=gray)
d.multiline_text(U(4,4),'',font=F(18)) if False else None
def wall(x0,y0,x1,y1,h=8):
    q=[U(x0,y0),U(x1,y1),U(x1,y1,h),U(x0,y0,h)]
    d.polygon(q,fill=(150,153,148,235)); d.line(q+[q[0]],fill=(232,234,228),width=2)
# 8 ft from the back wall's right end to T4's left leg: measured out to the right, clear of the walls
dashed((16,20),(24.4,20)); dashed((16,28),(24.4,28)); arrow((24,20.2),(24,27.8)); label((23.6,24),'8 ft','rm')
# draw far things first
target(1,32,'T2')
target(17,28,'T4'); target(22,28,'T5')
target(6,24,'T3')
wall(8,20,16,20); wall(8,12,8,20)
target(-3,12,'T1',cover=True,sub='hard cover')
wall(0,4,0,12)
# guide lines and dimensions
dashed((0,0),(-2.2,0)); dashed((0,4),(-2.2,4)); arrow((-1.8,0.1),(-1.8,3.9)); label((-2.3,2),'4 ft','rm')
dashed((0,0),(0,-1.9)); dashed((8,0),(8,-1.9)); arrow((0.1,-1.6),(7.9,-1.6)); label((4,-3.3),'8 ft')
dashed((8,0),(10.2,0)); dashed((8,8),(10.2,8)); arrow((9.8,0.1),(9.8,7.9)); label((10.5,4),'8 ft','lm')
dashed((-2,12),(-2,10.6)); dashed((0,12),(0,10.6)); arrow((-1.9,10.9),(-0.1,10.9)); label((-1,9.5),'2 ft')
dashed((0,12),(0,32)); arrow((-0.0,12.4),(0,31.6)); label((-0.5,22),'20 ft','rm')
dashed((8,12),(8,10.2)); dashed((16,12),(16,10.2)); arrow((8.1,10.5),(15.9,10.5)); label((12,9.2),'8 ft')
dashed((16,12),(18.3,12)); dashed((16,20),(18.3,20)); arrow((17.9,12.1),(17.9,19.9)); label((18.6,16),'8 ft','lm')
# 1 ft: T3's right leg to the line of the upper left wall (drawn up to T3's row), framed by two ground guides
dashed((8,20),(8,24.3),col=amber,w=2); dashed((7,24),(7,22.0),col=amber,w=2); arrow((7.04,22.9),(7.96,22.9)); label((6.7,22.9),'1 ft','rm',size=22)
dashed((8,20),(3.2,20)); dashed((7,24),(3.2,24)); arrow((3.6,20.1),(3.6,23.9)); label((3.2,22),'4 ft','rm')
# 5 ft: centre to centre, measured above the target names so it cannot be mistaken for anything on the floor
bx4,by4=U(17,28); bx5,by5=U(22,28); ytop=by4-TH-16-18; ya=ytop-26
for bx in (bx4,bx5):
    for k in range(3): d.line((bx,ytop-k*10,bx,ytop-k*10-6),fill=line,width=2)
d.line((bx4,ya,bx5,ya),fill=amber,width=3); head((bx5,ya),(bx4,ya)); head((bx4,ya),(bx5,ya))
d.text(((bx4+bx5)/2,ya-16),'5 ft, center to center',font=F(22),fill=amber,anchor='mm')
label((-3,10.4),'hard cover','mm',size=19,col=gray) if False else None
d.text((14,H-34),'Gray panels are 8-ft walls. T1 hard cover starts at the bottom of the A-zone.',font=F(15),fill=gray,anchor='lm')
d.text((14,H-14),'Start anywhere inside either shooting area.',font=F(15),fill=gray,anchor='lm')
img.save('assets/ui/uspsa-25-04-setup.png'); print(img.size, round(img.size[0]/img.size[1],3))
