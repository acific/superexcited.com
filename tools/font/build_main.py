# Builds the main font, SuperExcited.ttf and super-excited.woff2. Usage: build_main.py <out dir>
# Needs: pip install fonttools brotli skia-pathops. Every shape is in main_glyphs.py.
import sys,pathops
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.svgLib.path import parse_path
from main_glyphs import G
out=sys.argv[1]; CAP=700; K=CAP/600
def path(d,t):
    p=pathops.Path(); parse_path(d,TransformPen(p.getPen(),t)); p.simplify(fix_winding=True); return p
# side bearings: straight sides, round sides, diagonal or open sides
L={**dict.fromkeys('BDEFHIKLMNPRU1',18),**dict.fromkeys('CGOQS023568',12),**dict.fromkeys('AVWXYTZJ479',6)}
R={**dict.fromkeys('HIMNUJ1',18),**dict.fromkeys('BDGOPQSC0235689',12),**dict.fromkeys('EFLZ',12),**dict.fromkeys('ATVWYXKR47',6)}
shapes={}; adv={}; cmap={}
for c,(d,holes,sx) in G.items():
    t=(K*sx,0,0,-K if c=='9' else K,0,CAP if c=='9' else 0); p=path(d,t)
    for h in holes: p=pathops.op(p,path(h,t),pathops.PathOp.DIFFERENCE)
    l,r=L.get(c,14),R.get(c,14); x0,_,x1,_=p.bounds; q=pathops.Path(); p.draw(TransformPen(q.getPen(),(1,0,0,1,l*K-x0,0)))
    n=c if c.isalpha() else 'uni%04X'%ord(c); shapes[n]=q; adv[n]=round(x1-x0+(l+r)*K); cmap[ord(c)]=n
    if c.isalpha(): cmap[ord(c.lower())]=n
order=['.notdef','space']+list(shapes)
t=(K,0,0,K,40,0); shapes['.notdef']=pathops.op(path("M0 0 V600 H300 V0Z",t),path("M40 40 V560 H260 V40Z",t),pathops.PathOp.DIFFERENCE)
adv['.notdef']=430; adv['space']=170; cmap[32]=cmap[160]='space'
gl={}
for n in order:
    pen=TTGlyphPen(None)
    if n in shapes: shapes[n].draw(Cu2QuPen(pen,.6))
    gl[n]=pen.glyph()
fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(gl)
g=fb.font['glyf']; fb.setupHorizontalMetrics({n:(adv[n],getattr(g[n],'xMin',0) or 0) for n in order})
fb.setupHorizontalHeader(ascent=900,descent=-200)
fb.setupNameTable(dict(familyName='Super Excited',styleName='Regular',uniqueFontIdentifier='SuperExcited-2.0',fullName='Super Excited',psName='SuperExcited-Regular',version='Version 2.000',copyright='Copyright 2026 Super Excited. All rights reserved.'))
fb.setupOS2(version=4,sTypoAscender=900,sTypoDescender=-200,sTypoLineGap=0,usWinAscent=950,usWinDescent=250,sCapHeight=CAP,sxHeight=CAP,usWeightClass=400,fsSelection=0x40|0x80,fsType=0)
fb.setupPost()
addOpenTypeFeaturesFromString(fb.font,"feature kern { pos [A] [T V W Y] -50; pos [T V W Y] [A] -50; pos [T V Y P F] [J] -45; pos [P F] [A] -50; pos [L] [T V W Y] -60; pos [R K] [T V W Y] -8; pos [X] [O C G Q] -52; pos [O C G Q] [X] -40; pos [K A R] [O C G Q] -14; pos [O D Q] [A] -12; pos [A] [O C G Q U] -12; } kern;")
fb.save(out+'/SuperExcited.ttf'); f=TTFont(out+'/SuperExcited.ttf'); f.flavor='woff2'; f.save(out+'/super-excited.woff2'); print(len(order),'glyphs')
