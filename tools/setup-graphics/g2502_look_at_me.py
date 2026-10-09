# CM 25-02 Look at Me I Am the Captain Now. Two oblique drawings in the style of 03-09 / 25-04: the whole stage, then
# the target row zoomed in. Dimensions run along the slanted depth lines, walls are tall panels, targets stand upright.
# Positions solved from the brief's floor outline (feet: x right, y downrange from the front of the shooting area's leg).
from PIL import Image, ImageDraw, ImageFont
import glob, math, sys
sys.path.insert(0,'tools/setup-graphics')
from angled import cover_sprite
W=660; SH=-0.17; DEP=0.8; ZS=0.75
fb=[p for p in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in p and 'LiberationSans-' in p][0]
F=lambda n: ImageFont.truetype(fb,n)
amber=(246,173,40); light=(222,224,218); gray=(150,152,146); line=(125,135,130)
tg=Image.open('assets/ui/uspsa-target-trex-standard.png').crop((14,10,139,217)); cov=cover_sprite(tg)
class Scene:
    def __init__(s,H,S,OX,OY,title=None,YO=0):
        s.H,s.S,s.OX,s.OY,s.YO=H,S,OX,OY,YO
        s.img=Image.new('RGB',(W,H)); px=s.img.load()
        for y in range(H):
            for x in range(W):
                t=min(1,math.hypot((x-W/2)/(W/2),(y-H/2)/(H/2))); px[x,y]=(int(12-8*t),int(30-17*t),int(26-17*t))
        s.d=ImageDraw.Draw(s.img,'RGBA'); s.TH=int(5.2*ZS*S)
        if title:
            s.d.line((0,1,W,1),fill=line,width=2); s.d.text((14,22),title,font=F(22),fill=amber,anchor='lm'); s.d.line((0,40,W,40),fill=line,width=2)
    def U(s,x,y,z=0): return (s.OX+(x+SH*y)*s.S, s.OY-((y-s.YO)*DEP+z*ZS)*s.S)
    def dashed(s,p0,p1,col=line,dash=12,gap=8,w=2):
        (x0,y0),(x1,y1)=s.U(*p0),s.U(*p1); L=math.hypot(x1-x0,y1-y0); n=int(L//(dash+gap))+1; ux,uy=(x1-x0)/L,(y1-y0)/L
        for i in range(n):
            a=i*(dash+gap); b=min(L,a+dash); s.d.line((x0+ux*a,y0+uy*a,x0+ux*b,y0+uy*b),fill=col,width=w)
    def head(s,tip,frm,col=amber,sz=11):
        (tx,ty),(fx,fy)=tip,frm; a=math.atan2(ty-fy,tx-fx)
        s.d.polygon([(tx,ty),(tx-sz*math.cos(a-0.4),ty-sz*math.sin(a-0.4)),(tx-sz*math.cos(a+0.4),ty-sz*math.sin(a+0.4))],fill=col)
    def arrow(s,p0,p1,w=3,sz=11):
        a,b=s.U(*p0),s.U(*p1); s.d.line((*a,*b),fill=amber,width=w); s.head(b,a,sz=sz); s.head(a,b,sz=sz)
    def label(s,p,t,anchor='mm',size=22,col=amber): s.d.text(s.U(*p),t,font=F(size),fill=col,anchor=anchor)
    def target(s,x,y,name,cover=False,dx=0):
        art=cov if cover else tg; sp=art.resize((int(tg.width*s.TH/tg.height),s.TH),Image.LANCZOS)
        bx,by=s.U(x,y); s.img.paste(sp,(int(bx-sp.width/2),int(by-sp.height)),sp)
        s.d.text((bx+dx,by-sp.height-16),name,font=F(26),fill=light,anchor='mm')
    def wall(s,x0,y0,x1,y1,h=8,a=235):
        q=[s.U(x0,y0),s.U(x1,y1),s.U(x1,y1,h),s.U(x0,y0,h)]
        s.d.polygon(q,fill=(150,153,148,a)); s.d.line(q+[q[0]],fill=(232,234,228),width=2)
    def area(s,pts):
        s.d.polygon([s.U(*p) for p in pts],fill=(40,44,42,255)); s.d.line([s.U(*p) for p in pts+[pts[0]]],fill=(205,207,200),width=2)
AREA=[(0,0),(4,0),(4,12),(-8,12),(-8,8),(0,8)]
def aim(s):
    (ax0,ay0),(ax1,ay1)=s.U(-2,24),s.U(-8,12.3); L_=math.hypot(ax1-ax0,ay1-ay0); ux_,uy_=(ax1-ax0)/L_,(ay1-ay0)/L_
    for i_ in range(int(L_//9)):
        if i_%2==0: s.d.line((ax0+ux_*i_*9,ay0+uy_*i_*9,ax0+ux_*(i_*9+5),ay0+uy_*(i_*9+5)),fill=light,width=3)
    s.head((ax1,ay1),(ax0,ay0),light,11)

# ---------------- whole stage ----------------
o=Scene(1150,26,447,1015)
o.area(AREA); o.label((-3,10),'Shooting area',size=18,col=gray)
o.dashed((-8,12),(-8,42)); aim(o)
o.target(-8,42,'T1'); o.target(-2,24,'T2'); o.target(3,24,'T3'); o.wall(-3,20,1,20)
o.target(6,19.2,'T4',cover=True); o.target(8,19.2,'T5'); o.wall(4,12,4,20); o.wall(4,4,4,12)
o.arrow((-8,12.6),(-8,41.4)); o.label((-7.4,31),'30 ft','lm')
o.dashed((0,0),(0,-1.9)); o.dashed((4,0),(4,-1.9)); o.arrow((0.1,-1.6),(3.9,-1.6)); o.label((2,-3.3),'4 ft')
o.dashed((0,0),(-2.3,0)); o.dashed((0,8),(-2.3,8)); o.arrow((-1.9,0.1),(-1.9,7.9)); o.label((-2.4,4),'8 ft','rm')
o.dashed((-8,8),(-8,6.2)); o.dashed((0,8),(0,6.2)); o.arrow((-7.9,6.5),(-0.1,6.5)); o.label((-4,5.3),'8 ft')
o.dashed((-8,12),(-8,13.9)); o.dashed((4,12),(4,13.9)); o.arrow((-7.9,13.5),(3.9,13.5)); o.label((-2,14.9),'12 ft')
for yy in (0,4,12,20): o.dashed((4,yy),(2.3,yy))
o.arrow((3.0,0.1),(3.0,3.9)); o.label((2.6,2),'4 ft','rm',size=20)
o.arrow((3.0,4.1),(3.0,11.9)); o.label((2.6,8),'8 ft','rm',size=20)
o.arrow((3.0,12.1),(3.0,19.9)); o.label((2.6,16),'8 ft','rm',size=20)
o.d.text((14,o.H-40),'T2 (dotted line) is aimed at the front left corner. T1 is 30 ft past that corner.',font=F(15),fill=gray,anchor='lm')
o.d.text((14,o.H-18),'Gray panels are 8-ft walls. The target area is enlarged below.',font=F(15),fill=gray,anchor='lm')

# ---------------- target row, enlarged ----------------
e=Scene(690,38,378,630,'Target area, enlarged',YO=13)
TOPY=lambda: e.U(0,24)[1]-e.TH-70
ya=TOPY()
# leaders for the row above the names (drawn first so the targets cover them)
bxs={k:e.U(k,24)[0] for k in (-2,1,2)}
for k in (-2,1,2):
    for t in range(0,int(e.U(0,24)[1]-ya-8),20): e.d.line((bxs[k],ya+t,bxs[k],ya+t+11),fill=line,width=2)
e.wall(4,15.4,4,20.0)
e.target(-2,24,'T2'); e.target(3,24,'T3'); e.wall(-3,20,1,20,a=185)
e.target(6,19.2,'T4',cover=True); e.target(8,19.2,'T5')
# T2 to the line continuing from the wall's right end, then to T3's near leg
e.d.line((bxs[-2],ya,bxs[1],ya),fill=amber,width=3); e.head((bxs[1],ya),(bxs[-2],ya)); e.head((bxs[-2],ya),(bxs[1],ya))
e.d.text(((bxs[-2]+bxs[1])/2,ya-17),'3 ft',font=F(22),fill=amber,anchor='mm')
e.d.line((bxs[1],ya,bxs[2],ya),fill=amber,width=3); e.head((bxs[2],ya),(bxs[1],ya),sz=8); e.head((bxs[1],ya),(bxs[2],ya),sz=8)
e.d.text(((bxs[1]+bxs[2])/2,ya-17),'1 ft',font=F(20),fill=amber,anchor='mm')
# along the front of the T2 wall and the long wall
for xx in (-3,1,4): e.dashed((xx,19.9),(xx,17.5))
e.arrow((-2.9,18.0),(0.9,18.0)); e.label((-1,17.0),'4 ft')
e.arrow((1.1,18.0),(3.9,18.0)); e.label((2.5,17.0),'3 ft')
# T2 stands behind its wall
e.dashed((-3,20),(-4.2,20)); e.dashed((-2.7,24),(-4.2,24)); e.arrow((-3.95,20.1),(-3.95,23.9)); e.label((-4.3,22),'4 ft','rm')
# T4 and T5
e.dashed((5,19.2),(5,16.0)); e.arrow((4.05,16.4),(4.95,16.4),sz=8); e.label((3.7,16.4),'1 ft','rm',size=20)
e.dashed((7,19.2),(7,14.4)); e.arrow((4.05,14.8),(6.95,14.8)); e.label((5.5,13.8),'3 ft')
parts=[o.img,e.img]
final=Image.new('RGB',(W,sum(p.size[1] for p in parts))); yy=0
for p in parts: final.paste(p,(0,yy)); yy+=p.size[1]
final.save('assets/ui/uspsa-25-02-setup.png'); print(final.size, round(final.size[0]/final.size[1],3))
