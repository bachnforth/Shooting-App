from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import glob, math
OX,OY,SC=150,-45,0.74
W,H=int((1330-OX)*SC),int((1185-OY)*SC)
img=Image.new('RGB',(W,H)); px=img.load()
for y in range(H):
    for x in range(W):
        t=min(1,math.hypot((x-W/2)/(W/2),(y-H/2)/(H/2)))
        px[x,y]=(int(12-8*t),int(30-17*t),int(26-17*t))
d=ImageDraw.Draw(img)
fb=[p for p in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in p and 'LiberationSans-' in p][0]
fr=[p for p in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'LiberationSans-Regular' in p][0]
F=lambda n: ImageFont.truetype(fb,n)
amber=(246,173,40); light=(222,224,218); gray=(150,152,146); line=(125,135,130)
T=lambda x,y:((x-OX)*SC,(y-OY)*SC)
def P(pts): return [T(*p) for p in pts]
def dashed(p0,p1,col,dash=16,gap=10,w=2):
    (x0,y0),(x1,y1)=T(*p0),T(*p1); L=math.hypot(x1-x0,y1-y0); n=int(L//(dash+gap))+1
    ux,uy=(x1-x0)/L,(y1-y0)/L
    for i in range(n):
        a=i*(dash+gap); b=min(L,a+dash)
        d.line((x0+ux*a,y0+uy*a,x0+ux*b,y0+uy*b),fill=col,width=w)
def arrowhead(tip,frm,col,s=13):
    (tx,ty),(fx,fy)=tip,frm; a=math.atan2(ty-fy,tx-fx)
    d.polygon([(tx,ty),(tx-s*math.cos(a-0.4),ty-s*math.sin(a-0.4)),(tx-s*math.cos(a+0.4),ty-s*math.sin(a+0.4))],fill=col)
def arrow(p0,p1,col=amber,both=True,w=3):
    a,b=T(*p0),T(*p1); d.line((*a,*b),fill=col,width=w); arrowhead(b,a,col)
    if both: arrowhead(a,b,col)
# reference lines (dash-dot style)
dashed((300,187),(1260,187),line); dashed((565,437),(1170,437),line); dashed((340,650),(1090,650),line); dashed((165,937),(1170,937),line)
d.text(T(268,187),'0',font=F(22),fill=gray,anchor='rm')
# targets
tg=Image.open('assets/ui/uspsa-target-trex-standard.png').crop((14,10,139,217))
def sprite(h,dim=1.0):
    s=tg.resize((int(tg.width*h/tg.height),h),Image.LANCZOS)
    if dim!=1.0:
        a=s.split()[3]; s=ImageEnhance.Brightness(s.convert('RGB')).enhance(dim).convert('RGBA'); s.putalpha(a)
    return s
def shadow(x,y,w):
    lay=Image.new('RGBA',img.size,(0,0,0,0)); ImageDraw.Draw(lay).ellipse((x-w,y-9,x+w,y+9),fill=(0,0,0,120)); img.paste(Image.alpha_composite(img.convert('RGBA'),lay).convert('RGB'))
def place(cx,base_y,h,label=None,dim=1.0,ly=None):
    s=sprite(h,dim); x,y=T(cx,base_y); shadow(x,y,s.width*0.62); img.paste(s,(int(x-s.width/2),int(y-s.height)),s)
    if label: d.text((x,y-s.height-18),label,font=F(30),fill=light,anchor='mm')
# T1 / T4 on the 10 ft line
place(525,437,118,'T1'); place(1098,437,118,'T4')
# T2, no-shoot (center, on top), T3 on the 0 line
place(812,187,128); place(922,187,128); d.text(T(740,115),'T2',font=F(30),fill=light,anchor='mm'); d.text(T(996,115),'T3',font=F(30),fill=light,anchor='mm'); place(860,187,128,None,dim=0.6)
# no-shoot crossing
cxm=T(860,187)[0]; xa=(cxm-24,62); xb=(cxm+24,98); xc=(cxm+24,62); xd=(cxm-24,98)
d.line((*xa,*xb),fill=amber,width=6); d.line((*xc,*xd),fill=amber,width=6)
d.text(T(860,-8),'No-shoot',font=F(26),fill=amber,anchor='mm')
# vision barriers (oblique panels)
for sh_ in ([(583,650),(620,437),(655,447),(620,662)],[(983,650),(1020,437),(1055,447),(1020,662)]):
    lay=Image.new('RGBA',img.size,(0,0,0,0)); ImageDraw.Draw(lay).polygon(P(sh_),fill=(0,0,0,100)); img.paste(Image.alpha_composite(img.convert('RGBA'),lay).convert('RGB')); d=ImageDraw.Draw(img)
for pts in ([(620,250),(620,437),(583,650),(583,437)],[(1007,250),(1020,437),(983,650),(983,437)]):
    d.polygon(P(pts),fill=(150,153,148),outline=(232,234,228))
    d.line(P([pts[0],pts[3]]),fill=(232,234,228),width=2)
# center line (amber dashed) and CL mark
dashed((855,187),(727,937),amber,w=3)
d.text(T(800,690),'CL',font=F(26),fill=gray,anchor='mm')
# dimensions
arrow((308,190),(177,925)); d.text(T(262,560),'30 ft',font=F(28),fill=amber,anchor='lm')
arrow((458,190),(378,645)); d.text(T(424,330),'18 ft',font=F(28),fill=amber,anchor='rm')
arrow((1197,193),(1153,430)); d.text(T(1210,313),'10 ft',font=F(28),fill=amber,anchor='lm')
for y,l in ((487,'4.75 ft'),(575,'3.75 ft')):
    xl=583 if y==487 else 597; xr=983
    arrow((xl,y),(805 if y==487 else 793,y)); arrow((805 if y==487 else 793,y),(xr,y),both=False)
    d.text(T((xl+(805 if y==487 else 793))/2,y-18),l,font=F(26),fill=amber,anchor='mm')
    d.text(T(((805 if y==487 else 793)+xr)/2,y-18),l,font=F(26),fill=amber,anchor='mm')
# barrier labels
d.text(T(560,712),'8-ft-by-8-ft\nvision barrier',font=F(26),fill=gray,anchor='mm',align='center')
d.text(T(1040,712),'8-ft-by-8-ft\nvision barrier',font=F(26),fill=gray,anchor='mm',align='center')
# shooting area (parallelogram) with its dimensions outside the box
d.polygon(P([(600,937),(852,937),(832,1062),(580,1062)]),fill=(40,44,42),outline=(205,207,200))
d.text(T(612,1040),'XX',font=F(24),fill=amber,anchor='lm')
d.text(T(822,1040),'XX',font=F(24),fill=amber,anchor='rm')
# 8 ft along the bottom edge
dashed((580,1062),(580,1118),line); dashed((832,1062),(832,1118),line)
arrow((580,1105),(832,1105)); d.text(T(706,1148),'8 ft',font=F(26),fill=amber,anchor='mm')
# 4 ft along the right edge
dashed((852,937),(912,937),line); dashed((832,1062),(892,1062),line)
arrow((902,945),(882,1054)); d.text(T(930,1000),'4 ft',font=F(26),fill=amber,anchor='lm')
# person for scale: 5 ft 10 in, with the barrier height (8 ft = 187 px) as the yardstick
bx_,by_=T(716,1052); h_=int(187*SC/0.74*5.83/8*0.74) if False else int(5.83/8*187*SC)
lay=Image.new('RGBA',img.size,(0,0,0,0)); ld=ImageDraw.Draw(lay)
ld.ellipse((bx_-26,by_-8,bx_+26,by_+8),fill=(0,0,0,130))
body=[(-0.11,-0.80),(-0.17,-0.78),(-0.20,-0.52),(-0.15,-0.50),(-0.12,-0.62),(-0.09,-0.55),(-0.09,0),(-0.01,0),(0,-0.42),(0.01,0),(0.09,0),(0.09,-0.55),(0.12,-0.62),(0.15,-0.50),(0.20,-0.52),(0.17,-0.78),(0.11,-0.80)]
ld.polygon([(bx_+u*h_,by_+v*h_) for u,v in body],fill=(196,200,194,235),outline=(60,66,62))
ld.ellipse((bx_-0.075*h_,by_-0.975*h_,bx_+0.075*h_,by_-0.825*h_),fill=(196,200,194,235),outline=(60,66,62))
img.paste(Image.alpha_composite(img.convert('RGBA'),lay).convert('RGB'))
img.save('assets/ui/uspsa-03-09-setup.png'); print(img.size, round(img.size[0]/img.size[1],3))
