from px import *
from pathlib import Path

OUT = Path(__file__).resolve().parents[3] / "public" / "art" / "values"
import numpy as np
L=[]
# A round floor cushion.
cu=Layer()
cx,cy=50,70
cu.fill(ell(cx,cy+4,36,13)|(rect(cx-36,cy,cx+36,cy+4)),"g1")
cu.fill((ell(cx,cy+4,36,13)|rect(cx-36,cy,cx+36,cy+4))&(xx>cx+12),"g0")
cu.fill(ell(cx,cy,36,13),"g2")
cu.fill(ell(cx-8,cy-3,22,7),"g3")
cu.fill(ell(cx,cy,36,13)&~ell(cx,cy,34.5,11.8),"g4")
# piping stitches round the edge
for a in np.linspace(0.2,3.0,12):
    cu.px([(int(cx+36*np.cos(a)),int(cy+4+13*np.sin(a)))],"g3")
cu.outline(); L.append(cu)
# tassels
for tx,ty in [(13,74),(87,74)]:
    ts=Layer(); ts.fill(rect(tx-1,ty,tx+2,ty+7),"o2").fill(rect(tx+1,ty,tx+2,ty+7),"o1").fill(ell(tx+0.5,ty,2.2,1.6),"o1"); ts.outline(); L.append(ts)
# A ginger cat, curled up and unbothered.
ct=Layer()
body=ell(55,57,23,12.5)
ct.fill(body,"o2")
ct.fill(body&(yy>61),"o1")
ct.fill(body&ell(52,52,15,5),"o3")
for k,x in enumerate([50,57,64,70]):
    ct.fill(body&(np.abs(xx-x-0.25*(yy-50))<1.1)&(yy<57),"o0")
ct.outline()
L.append(ct)
tl=Layer()
tail=(ell(52,66,26,6.5)&~ell(52,64,23,5)&(yy>63))
tl.fill(tail,"o2").fill(tail&(yy>69),"o1")
tl.fill(tail&(xx<34),"c2")
tl.outline(); L.append(tl)
hd=Layer()
head=ell(34,53,10.5,9.5)
hd.fill(poly([(25,48),(26,37),(33,45)]),"o2").fill(poly([(36,44),(42,37),(43,49)]),"o2")
hd.fill(poly([(27,46),(27.5,40),(31,45)]),"t3").fill(poly([(38,44),(41,40),(41.5,47)]),"t3")
hd.fill(head,"o2")
hd.fill(head&ell(34,58,7,4.5),"c2")
hd.fill(head&(np.abs(xx-34)<1)&(yy<48),"o0").fill(head&(np.abs(xx-30.5)<0.8)&(yy<47.5),"o0").fill(head&(np.abs(xx-37.5)<0.8)&(yy<47.5),"o0")
hd.outline()
# half-closed, content eyes and a small nose
hd.px([(28,53),(29,54),(30,54),(31,53)],"ol")
hd.px([(36,53),(37,54),(38,54),(39,53)],"ol")
hd.px([(33,56),(34,56),(34,57)],"t1")
hd.px([(33,58),(35,58)],"o0")
# whiskers
hd.line(25,57,20,56,"c0").line(25,59,20,60,"c0").line(43,57,48,56,"c0")
L.append(hd)
pw=Layer(); pw.fill(ell(44,63,5,2.6),"c2").fill(ell(44,64,5,1.6)&(yy>64),"c1"); pw.outline(); L.append(pw)
# The teacup it knocked over, and the spill it is ignoring.
sp=Layer(); sp.fill(ell(77,90,10,2.8),"w3").fill(ell(75,89.5,5,1.2),"o3"); L.append(sp)
cp=Layer()
cp.fill(poly([(80,80),(92,77),(95,86),(83,90)]),"s")
cp.fill(poly([(83,86),(95,83),(95,86),(83,90)]),"s2")
cp.fill(poly([(84,79.5),(86,79),(89,88.5),(87,89)]),"t2")
cp.fill(ell(81.5,85,3,5,-0.27),"s2").fill(ell(81.8,85,2,3.8,-0.27),"w1")
cp.fill(ell(96,80,3,3)&~ell(96,80,1.5,1.5)&(xx>94),"s")
cp.outline(); L.append(cp)
A=comp(L); A=np.roll(A,-12,axis=0); A=np.roll(A,-1,axis=1)
save(A, OUT / "nonchalance.webp")
