# Builds the hand-drawn font, SuperExcitedHand.ttf and super-excited-hand.woff2. Usage: build_hand.py <LeagueSpartan.ttf> <out dir>
# Needs: pip install fonttools brotli skia-pathops
# Capitals are drawn in hand_glyphs.py from the snowboard photo; numbers and punctuation are League Spartan Black (OFL), narrowed and thickened.
import sys,pathops
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.svgLib.path import parse_path
from fontTools.varLib.instancer import instantiateVariableFont
from hand_glyphs import G
src,out=sys.argv[1:3]
CAP=700; K=CAP/600; LEAN=.075
def path(d,t):
    p=pathops.Path(); parse_path(d,TransformPen(p.getPen(),t)); p.simplify(fix_winding=True); return p
def into(p,gs,t): return TransformPen(p.getPen(glyphSet=gs),t)
def lean(p):
    q=pathops.Path(); p.draw(TransformPen(q.getPen(),(1,0,LEAN,1,-LEAN*CAP/2,0))); return q
shapes={}; adv={}; cmap={}
# side bearings: straight sides, round sides, open or diagonal sides
L={**dict.fromkeys('BDEFHIKLMNPRU',13),**dict.fromkeys('CGOQS',5),**dict.fromkeys('AVWXYTZJ',2)}
R={**dict.fromkeys('HIMNUJ',13),**dict.fromkeys('BDGOPQSRC',7),**dict.fromkeys('EFKLXZ',7),**dict.fromkeys('ATVWY',2)}
for c,(d,holes,sx) in G.items():
    t=(K*sx,0,0,K,0,0); p=path(d,t)
    for h in holes: p=pathops.op(p,path(h,t),pathops.PathOp.DIFFERENCE)
    x0,_,x1,_=p.bounds; q=pathops.Path(); p.draw(TransformPen(q.getPen(),(1,0,0,1,(L[c]+5)*K-x0,0)))
    n=c; shapes[n]=lean(q); adv[n]=round(x1-x0+(L[c]+R[c]+10)*K); cmap[ord(c)]=cmap[ord(c.lower())]=n
ls=instantiateVariableFont(TTFont(src),{'wght':900}); gs=ls.getGlyphSet(); lc=ls.getBestCmap()
cap=ls['OS/2'].sCapHeight; W=20; s=(CAP-W)/cap; sx=s*.76
for u in map(ord,"0123456789.,:;!?&-–—'\"‘’“”/()+#$%@*=©®™·•"):
    if u not in lc: print('missing',chr(u)); continue
    p=pathops.Path(); gs[lc[u]].draw(into(p,gs,(sx,0,0,s,0,W/2)))
    p.simplify(fix_winding=True); e=pathops.Path(p); e.stroke(W,pathops.LineCap.BUTT_CAP,pathops.LineJoin.MITER_JOIN,4)
    p=pathops.op(p,e,pathops.PathOp.UNION); n='uni%04X'%u
    x0,_,x1,_=p.bounds; q=pathops.Path(); p.draw(TransformPen(q.getPen(),(1,0,0,1,14-x0,0)))
    shapes[n]=lean(q); adv[n]=round(x1-x0+28); cmap[u]=n
order=['.notdef','space']+list(shapes)
box=path("M0 0 V600 H300 V0Z",(K,0,0,K,40,0)); box=pathops.op(box,path("M40 40 V560 H260 V40Z",(K,0,0,K,40,0)),pathops.PathOp.DIFFERENCE)
shapes['.notdef']=box; adv['.notdef']=430; adv['space']=170; cmap[32]=cmap[160]='space'
gl={}
for n in order:
    pen=TTGlyphPen(None)
    if n in shapes: shapes[n].draw(Cu2QuPen(pen,.6,reverse_direction=False))
    gl[n]=pen.glyph()
fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(gl)
g=fb.font['glyf']; fb.setupHorizontalMetrics({n:(adv[n],getattr(g[n],'xMin',0) or 0) for n in order})
fb.setupHorizontalHeader(ascent=900,descent=-200)
fb.setupNameTable(dict(familyName='Super Excited Hand',styleName='Regular',uniqueFontIdentifier='SuperExcitedHand-1.0',fullName='Super Excited Hand',psName='SuperExcitedHand-Regular',version='Version 1.000',
 copyright='Capitals: Super Excited. Numbers and punctuation: Copyright 2020 The League Spartan Project Authors (https://github.com/theleagueof/league-spartan)',
 licenseDescription='This Font Software is licensed under the SIL Open Font License, Version 1.1.',licenseInfoURL='https://scripts.sil.org/OFL'))
fb.setupOS2(version=4,sTypoAscender=900,sTypoDescender=-200,sTypoLineGap=0,usWinAscent=950,usWinDescent=250,sCapHeight=CAP,sxHeight=CAP,usWeightClass=400,fsSelection=0x40|0x80,fsType=0)
fb.setupPost(italicAngle=-4.3)
kern="feature kern { pos [A] [T V W Y] -55; pos [T V W Y] [A] -55; pos [T V Y] [O C G Q S] -8; pos [T V Y P F] [J] -40; pos [P F] [A] -45; pos [L] [T V W Y] -60; pos [R K] [T V W Y] -12; pos [K X A R] [O C G Q] -18; pos [O D Q] [A] -14; pos [A] [O C G Q U] -14; pos [O D] [T V W Y] -8; } kern;"
addOpenTypeFeaturesFromString(fb.font,kern)
fb.save(out+'/SuperExcitedHand.ttf'); f=TTFont(out+'/SuperExcitedHand.ttf'); f.flavor='woff2'; f.save(out+'/super-excited-hand.woff2'); print(len(order),'glyphs')
