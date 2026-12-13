"""Render the three local identity studies. Requires NumPy and Pillow."""
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

BASE = Path(__file__).resolve().parent
OUT = BASE / "dist" / "assets"
source = Image.open(BASE.parents[1].parent / "brand" / "logo-lockup-transparent.png").convert("RGBA")
logo = source.crop(source.getbbox())
logo.save(OUT / "wordmark.png", optimize=True)
emblem = logo.crop((0, 0, 160, logo.height))
emblem.save(OUT / "emblem.png", optimize=True)

# A texture in object coordinates keeps the supplied symbol on the metal face
# when the disc is viewed at an oblique angle.
tex_size = 1200
texture = Image.new("L", (tex_size, tex_size))
mark = emblem.getchannel("A").resize((398, 309), Image.Resampling.LANCZOS)
texture.paste(mark, ((tex_size-mark.width)//2, (tex_size-mark.height)//2))
draw = ImageDraw.Draw(texture)
font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 43)
def arc_label(label, centre, radius, reverse=False):
    spacing = .079
    for i, letter in enumerate(label):
        theta = centre + (i-(len(label)-1)/2)*spacing*(-1 if reverse else 1)
        glyph = Image.new("L",(90,90))
        ImageDraw.Draw(glyph).text((45,45),letter,font=font,anchor="mm",fill=230)
        glyph = glyph.rotate(-math.degrees(theta)+(180 if reverse else 0), resample=Image.Resampling.BICUBIC)
        xy = (int(600+radius*math.sin(theta))-45,int(600-radius*math.cos(theta))-45)
        texture.paste(glyph,xy,glyph)
arc_label("M A R K A N D T E L L",0,358)
arc_label("M U M B A I",math.pi,358,True)
for i in range(120):
    a=i*math.tau/120
    ra=498 if i%5 else 482
    draw.line([(600+ra*math.sin(a),600+ra*math.cos(a)),(600+511*math.sin(a),600+511*math.cos(a))],fill=145,width=2)
tex=np.asarray(texture.filter(ImageFilter.GaussianBlur(.6)))/255

# The lathe profile is the visible edge of each layer, revolved around Z.
# Intersect camera rays with its planes and conical segments. The renderer
# produces a transparent plate per layer so CSS can choreograph them separately.
profiles=[
 [(0,.078),(.68,.078),(.69,.071),(.76,.071),(.775,.077),(.80,.077),(.81,.072),(.86,.072),(.865,.084),(.94,.084),(.956,.080),(.974,.065),(.99,.038),(1,.010),(1,-.064),(.99,-.087),(.966,-.1),(0,-.1)],
 [(.52,.061),(.525,.075),(.55,.088),(.622,.088),(.63,.078),(.925,.078),(.955,.086),(.975,.080),(.99,.064),(1,.04),(1,-.046),(.985,-.070),(.96,-.081),(.54,-.081),(.516,-.055),(.516,.046),(.52,.061)],
 [(.60,.065),(.61,.08),(.635,.089),(.86,.089),(.868,.082),(.882,.089),(.951,.089),(.970,.08),(.988,.059),(1,.025),(1,-.076),(.992,-.102),(.968,-.121),(.63,-.121),(.602,-.102),(.595,-.077),(.595,.035),(.60,.065)]
]
def render(index):
    w,h=1100,795
    iy,ix=np.mgrid[:h,:w]
    u=(ix-w/2)/(w*.448)
    v=(h/2-iy)/(w*.448)
    a=math.radians(19)
    X=u*math.cos(a)+v*math.sin(a)
    V=-u*math.sin(a)+v*math.cos(a)
    elev=math.radians(32)
    cs,sn=math.cos(elev),math.sin(elev)
    Y=V*sn
    Z=V*cs
    front=np.full_like(X,-100.)
    nx=np.zeros_like(X);ny=nx.copy();nz=nx.copy()
    for (r0,z0),(r1,z1) in zip(profiles[index],profiles[index][1:]):
        dr,dz=r1-r0,z1-z0
        if abs(dz)<1e-8:
            t=(z0-Z)/sn; yy=Y-cs*t
            rr=np.hypot(X,yy);use=(rr>=min(r0,r1))&(rr<=max(r0,r1))&(t>front)
            nx[use]=0;ny[use]=0;nz[use]=np.sign(dr);front[use]=t[use]
        else:
            slope=dr/dz
            b=r0+slope*(Z-z0)
            aa=cs**2-(slope*sn)**2;bb=-2*(Y*cs+b*slope*sn);cc=X*X+Y*Y-b*b
            disc=bb*bb-4*aa*cc
            for sign in [1,-1]:
                t=(-bb+sign*np.sqrt(np.maximum(disc,0)))/(2*aa)
                zz=Z+t*sn; yy=Y-t*cs
                use=(disc>=0)&(zz>=min(z0,z1))&(zz<=max(z0,z1))&(t>front)
                rr=np.maximum(np.hypot(X[use],yy[use]),1e-8); side=-np.sign(dz)/math.hypot(1,slope)
                nx[use]=side*X[use]/rr;ny[use]=side*yy[use]/rr;nz[use]=-side*slope;front[use]=t[use]
    yy=Y-front*cs; zz=Z+front*sn; rr=np.hypot(X,yy); angle=np.arctan2(yy,X)
    covered=front>-99; top=nz>.92
    # Softbox streaks, a knurled edge, fine radial brushing and cut grooves.
    def band(pos,center,width): return np.exp(-((pos-center)/width)**2)
    light=55+130*band(angle,-2.28,.37)+110*band(angle,-.68,.54)+100*band(angle,-3.03,.2)+60*band(angle,1.31,.37)
    light+=30*nx-12*ny+65*nz
    edge=(abs(nz)<.25)&(rr>.94)
    knurl=(np.sin(218*angle+.9*zz*10)*.5+.5)**4
    light=np.where(edge,light*(.37+.69*knurl),light)
    brushed=132+60*np.cos(angle*2+.6)+24*np.sin(angle*4+1.4)+20*X
    brushed+=5*np.sin(rr*1750)+2*np.sin(rr*812)
    if index==1: brushed=brushed*.54+17+13*np.cos(angle*24)
    light=np.where(top,brushed,light)
    light+=np.where((nz>.25)&(nz<.92),45*band(angle,-2.1,1)+23,0)
    if index==0:
        inner=top & (rr<.86)
        # Graphite insert with an engraved identity and silver inlay.
        light=np.where(inner,23+6*np.cos(angle*2)+9*rr+6*X+1.2*np.sin(rr*2100),light)
        tx=np.clip(((X*.5+.5)*tex_size).astype(int),0,tex_size-1)
        ty=np.clip(((.5-yy*.5)*tex_size).astype(int),0,tex_size-1)
        ink=tex[ty,tx]
        light=np.where(inner,light*(1-ink)+ink*(202+27*X-35*yy),light)
        light+=np.where(top,25*band(rr,.695,.002)+20*band(rr,.776,.002),0)
    grain=np.random.default_rng(912+index).normal(0,2.1,rr.shape)
    shade=np.uint8(np.clip(light+grain,0,255))
    img=Image.fromarray(np.dstack([shade,shade,shade,np.uint8(covered)*255]))
    img.save(OUT/f"plate-{index+1}.webp",quality=92,method=6)
for layer in range(3):
    render(layer)
