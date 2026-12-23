# Dibuja la luna de la portada. Ver README.md
# luna con cráteres: relieve por sumas de cráteres + mares, iluminada de costado
import os, numpy as np
from PIL import Image
T=768; r=np.random.default_rng(4); y,x=np.mgrid[0:T,0:T]/T*2-1; y=-y; R=np.hypot(x,y); z=np.sqrt(np.maximum(0,1-R**2)); P=np.stack([x,y,z],-1)
def ruido(esc,s):
    q=np.random.default_rng(s); out=np.zeros((T,T)); a=1; t=0
    for o in range(6):
        k=q.normal(size=(7,3)); k/=np.linalg.norm(k,axis=1)[:,None]; f=esc*2**o; v=sum(np.sin(P@kk*f*(0.8+.4*q.random())+q.random()*6.28) for kk in k)/7**.5; out+=v*a; t+=a; a*=.55
    return out/t
h=ruido(5,1)*.010; alb=.80+ruido(3,2)*.10
mar=1/(1+np.exp(-(ruido(1.7,8)+.35*ruido(7,9)-.12)*9)); alb-=mar*.30; h-=mar*.006
for i in range(900):
    c=r.normal(size=3); c/=np.linalg.norm(c)
    if c[2]<-.1: continue
    a=min(.17,.010/(r.random()**.62+.012)); 
    if a>.09 and r.random()<.5: a*=.5
    d=np.arccos(np.clip(P@c,-1,1))/a; k=np.where(d<1,(d**2-1)*.9+.25,.25*np.exp(-(d-1)*3.2)); h+=k*a*.085*(d<4); alb+=np.where(d<1,-.035,.05*np.exp(-(d-1)*1.6))*(d<4)*min(1,a*18)
    if a>.045 and r.random()<.3:   # rayos claros
        u=np.cross(c,[0,1,.1]); u/=np.linalg.norm(u); w=np.cross(c,u); an=np.arctan2(P@w,P@u); alb+=.10*np.exp(-d*.45)*np.maximum(0,np.sin(an*7+i))**3*(d>1)
gy,gx=np.gradient(h,2/T); n=np.stack([-gx*1.0,gy*1.0,np.zeros_like(h)],-1)*1.0+P; n/=np.linalg.norm(n,axis=-1,keepdims=True)
L=np.array([-.55,.42,.72]); L/=np.linalg.norm(L); l=np.clip(n@L,0,1)**.8; c=np.clip(alb,0.1,1.1)*(.06+1.0*l)
col=c[...,None]*np.array([1.,.965,.90]); a=np.clip((1-R)*T/2/1.5,0,1); im=np.dstack([np.clip(col,0,1),a]); im=(im*255).astype(np.uint8); s=Image.fromarray(im).resize((384,384),Image.LANCZOS); s.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../imagenes/islas/luna.webp'),quality=90,method=6)
