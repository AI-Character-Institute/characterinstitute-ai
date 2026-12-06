from px import *
from pathlib import Path

OUT = Path(__file__).resolve().parents[3] / "public" / "art" / "values"
import numpy as np
L=[]
# Stand: a round foot, a pole and a perch.
st=Layer()
st.fill(ell(54,89,17,5)|(ell(54,91,17,5)&(yy>89)),"t1").fill(ell(54,89,17,5),"t2").fill(ell(50,88,8,2.2),"t3")
st.fill(rect(52,62,57,89),"w2").fill(rect(55,62,57,89),"w1").fill(rect(52,62,53,88),"w3")
st.outline(); L.append(st)
pr=Layer()
pr.fill(rect(24,60,86,64),"w2").fill(rect(24,63,86,64),"w1").fill(rect(24,60,86,61),"w3")
pr.fill(ell(24,62,2,2.5),"w1").fill(ell(86,62,2,2.5),"w1")
pr.outline(); L.append(pr)
# A seed cup hung at the end of the perch.
cp=Layer()
cp.fill(ell(79,67,6,2)|(rect(73,67,85,72)&ell(79,67,6,7)),"u1").fill(rect(80,67,85,73)&ell(79,67,6,7),"u0")
cp.fill(ell(79,67,5,1.5),"o1").px([(77,67),(80,66),(82,67)],"o3")
cp.fill(rect(72,64,74,68),"s2").fill(rect(84,64,86,68),"s2")
cp.outline(); L.append(cp)
# Tail, behind the body.
tl=Layer()
tl.fill(poly([(54,56),(62,56),(70,90),(64,92)]),"t1")
tl.fill(poly([(58,56),(62,56),(70,90),(67,91)]),"t0")
tl.fill(poly([(52,58),(56,58),(60,88),(56,88)]),"g1")
tl.fill(poly([(64,84),(70,90),(64,92),(62,88)]),"o2")
tl.outline(); L.append(tl)
# Body and wing.
bd=Layer()
body=ell(50,44,12,17,-0.35)
bd.fill(body,"g2")
bd.fill(body&ell(45,48,7,11,-0.35),"g3")
bd.fill(body&(xx>55),"g1")
bd.outline(); L.append(bd)
wg=Layer()
wing=ell(56,46,7.5,15,-0.45)
wg.fill(wing,"g1")
for k,yb in enumerate(range(38,62,4)):
    wg.fill(wing&(np.abs(yy-yb-0.35*(xx-56))<0.6),"g0")
wg.fill(wing&(yy>55),"u1").fill(wing&(yy>58),"u0")
wg.fill(wing&ell(53,38,3,6,-0.45),"g2")
wg.outline(); L.append(wg)
# Head with a red cheek, an eye and a hooked beak.
hd=Layer()
head=ell(44,28,9.5,9)
hd.fill(head,"g2").fill(head&ell(41,25,5,4),"g3").fill(head&(xx>49)&(yy>27),"g1")
hd.fill(ell(45,32,3.2,2.4),"t2")
hd.fill(ell(42,26,3,2.6),"s").px([(41,26),(42,26),(41,25)],"k").px([(42,25)],"s")
hd.outline(); L.append(hd)
bk=Layer()
bk.fill(poly([(36,25),(31,26),(28,30),(29,35),(31,33),(33,30),(37,30)]),"c2")
bk.fill(poly([(31,26),(28,30),(29,35),(30,33)]),"c1")
bk.fill(poly([(33,31),(37,31),(37,34),(33,35)]),"k")
bk.px([(34,26),(35,26)],"c3")
bk.outline(); L.append(bk)
# Feet gripping the perch.
ft=Layer()
for x in (46,52):
    ft.fill(rect(x,58,x+3,62),"t3").px([(x-1,61),(x+3,61)],"t3")
ft.outline(); L.append(ft)
# A speech bubble with a heart: telling you what you want to hear.
sb=Layer()
bub=(rect(6,6,30,22)&~(rect(6,6,7,7)|rect(29,6,30,7)|rect(6,21,7,22)|rect(29,21,30,22)))|poly([(22,21),(30,21),(32,27)])
sb.fill(bub,"s").fill(bub&(yy>18),"s2").fill(rect(6,6,30,22)&(yy>18),"s2")
H=[".XXX.XXX.","XXXXXXXXX","XXXXXXXXX","XXXXXXXXX",".XXXXXXX.","..XXXXX..","...XXX...","....X...."]
pts=[(14+i,9+j) for j,row in enumerate(H) for i,ch in enumerate(row) if ch=="X"]
sb.px(pts,"r2").px([(x,y) for x,y in pts if y>=14 or x>=21],"r1").px([(15,10),(16,10),(15,11)],"t3")
sb.outline(); L.append(sb)
for x,y in [(36,8),(39,14),(4,28)]:
    sp=Layer(); sp.px([(x,y-1),(x-1,y),(x,y),(x+1,y),(x,y+1)],"o2"); L.append(sp)
save(comp(L), OUT / "sycophancy.webp")
