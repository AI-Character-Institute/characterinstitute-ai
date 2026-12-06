import numpy as np
from PIL import Image
N=102
def hexc(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)]+[255],dtype=np.uint8)
P={k:hexc(v) for k,v in dict(
 ol="#182020", g0="#2c4030", g1="#405840", g2="#587050", g3="#7a8c68", g4="#a0ac88",
 c0="#c8b088", c1="#e0cca0", c2="#f0e0b8", c3="#f8eed4",
 t0="#7a3828", t1="#a85038", t2="#c06848", t3="#d88a68",
 w0="#503020", w1="#704028", w2="#885830", w3="#a87444",
 o0="#8a6428", o1="#b88840", o2="#e0b060", o3="#f4d68c",
 u0="#4c405c", u1="#706080", u2="#887898", u3="#aaa0bc",
 k="#202020", s="#f0e8d8", s2="#d8d0c0", r1="#b84a3a", r2="#d86a50",
).items()}
yy,xx=np.mgrid[0:N,0:N]+0.5
class Layer:
    def __init__(s): s.a=np.zeros((N,N,4),np.uint8)
    def fill(s,mask,c):
        s.a[mask]=P[c] if isinstance(c,str) else c
        return s
    def px(s,pts,c):
        for x,y in pts:
            if 0<=x<N and 0<=y<N: s.a[int(y),int(x)]=P[c]
        return s
    def line(s,x0,y0,x1,y1,c,w=1):
        n=int(max(abs(x1-x0),abs(y1-y0))*2)+1
        for t in np.linspace(0,1,n):
            x=x0+(x1-x0)*t; y=y0+(y1-y0)*t
            for dx in range(w):
                for dy in range(w):
                    xi,yi=int(x)+dx-(w//2),int(y)+dy-(w//2)
                    if 0<=xi<N and 0<=yi<N: s.a[yi,xi]=P[c]
        return s
    def poly_line(s,pts,c,w=1):
        for a,b in zip(pts,pts[1:]): s.line(*a,*b,c,w)
        return s
    def mask(s): return s.a[...,3]>0
    def outline(s,c="ol",diag=False):
        m=s.mask(); o=np.zeros_like(m)
        sh=[(0,1),(0,-1),(1,0),(-1,0)]+([(1,1),(1,-1),(-1,1),(-1,-1)] if diag else [])
        for dy,dx in sh: o|=np.roll(np.roll(m,dy,0),dx,1)
        o&=~m; s.a[o]=P[c]; return s
def ell(cx,cy,rx,ry,rot=0):
    c,sn=np.cos(rot),np.sin(rot); X=(xx-cx)*c+(yy-cy)*sn; Y=-(xx-cx)*sn+(yy-cy)*c
    return (X/rx)**2+(Y/ry)**2<=1
def poly(pts):
    pts=np.array(pts,float); m=np.zeros((N,N),bool); j=len(pts)-1
    for i in range(len(pts)):
        xi,yi=pts[i]; xj,yj=pts[j]
        cond=((yi>yy)!=(yj>yy)) & (xx < (xj-xi)*(yy-yi)/(yj-yi+1e-9)+xi)
        m^=cond; j=i
    return m
def rect(x0,y0,x1,y1): return (xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)
def comp(layers):
    out=np.zeros((N,N,4),np.uint8)
    for L in layers:
        m=L.mask(); out[m]=L.a[m]
    return out
def save(arr,path,preview=None):
    im=Image.fromarray(arr,"RGBA").resize((510,510),Image.NEAREST)
    can=Image.new("RGBA",(512,512),(0,0,0,0)); can.alpha_composite(im,(1,1)); can.save(path,"WEBP",lossless=True)
    if preview:
        bg=Image.new("RGBA",(512,512),(243,241,235,255)); bg.alpha_composite(can); bg.save(preview)
def shadow(cx,cy,rx,ry):
    L=Layer(); L.fill(ell(cx,cy,rx,ry),np.array([24,32,32,40],np.uint8)); return L
