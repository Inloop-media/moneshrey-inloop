"""Lip photo for a shade = the site's own base render, lip colour moved to that shade's swatch on the pack shot."""
import cv2, numpy as np, sys
sys.path.insert(0,'D:/moneshrey-inloop-main/project/scripts'); from swatch import smear, lipmed, lab, hx, R
cv2.setNumThreads(1); G='D:/moneshrey-inloop-main/project/gen/lips-orig/miss-mauve'; OUT=sys.argv[1]
SKIN={'bronze-flame':.80,'brown-theory':.72,'dusky-petal':1.0,'chocolate-obsessed':.80}   # skin depth, as the other photos vary
# the pack shots are in neutral light, the face in warm light: the two shades that already look right
# (nude-eclipse, pink-whisper) sit about +7 red / +7 yellow from their swatch, so the same shift is used here
WARM={'bronze-flame':(0,4,7),'brown-theory':(-2,1,8),'dusky-petal':(0,4,5),'chocolate-obsessed':(-1,1,4)}
E=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
b=cv2.imread(G+'-900.webp'); l8=cv2.cvtColor(b,cv2.COLOR_BGR2LAB).astype(np.float32); h,w=b.shape[:2]
r=cv2.GaussianBlur((l8[...,1]-128)-.55*(l8[...,2]-128),(0,0),2); y0,y1,x0,x1=int(.24*h),int(.68*h),int(.12*w),int(.88*w)
rn=cv2.normalize(r[y0:y1,x0:x1],None,0,255,cv2.NORM_MINMAX).astype(np.uint8); th,_=cv2.threshold(rn,0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)
m=np.zeros((h,w),np.uint8); m[y0:y1,x0:x1]=rn>th; n,lb,st,_=cv2.connectedComponentsWithStats(m); m=(lb==1+np.argmax(st[1:,4])).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,E(15)); cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m=np.zeros_like(m); cv2.fillPoly(m,[max(cs,key=cv2.contourArea)],1)
L=lab(b); src=np.median(L[cv2.erode(m,E(25)).astype(bool)],0)
sk=(1-cv2.dilate(m,E(41))).astype(np.float32); S=cv2.GaussianBlur(L*sk[...,None],(0,0),18)/np.maximum(cv2.GaussianBlur(sk,(0,0),18)[...,None],1e-4)
v=src-S; a=np.clip(((L-S)*v).sum(2)/np.maximum((v*v).sum(2),1e-4),0,1)
a*=cv2.GaussianBlur(cv2.dilate(m,E(15)).astype(np.float32),(0,0),3); a=np.maximum(a,cv2.GaussianBlur(cv2.erode(m,E(15)).astype(np.float32),(0,0),2)); a=cv2.GaussianBlur(a.astype(np.float32),(0,0),1)
for s,g in SKIN.items():
    tgt=smear(s)[0]+np.float32(WARM[s]); t=tgt.copy()
    for it in range(5):                      # nudge until the finished photo itself measures as the swatch
        def make(W):
            im=cv2.imread(f'{G}-{W}.webp'); A=cv2.resize(a,(W,W),interpolation=cv2.INTER_LINEAR)
            for y in range(0,W,300):
                p=im[y:y+300]; q=lab(p); k=A[y:y+300][...,None]; z=q.copy(); z[...,0]=t[0]+(q[...,0]-src[0])*(t[0]/src[0])*.82; z[...,1:]=q[...,1:]+(t-src)[1:]
                o=cv2.cvtColor(q*(1-k)+z*k,cv2.COLOR_LAB2BGR).clip(0,1); u=o**2.2*np.float32([g**1.22,g**1.05,g**.9])
                im[y:y+300]=np.clip(((o**2.2*k+u*(1-k))**(1/2.2))*255+.5,0,255)
            return im
        im=make(900); cv2.imwrite(f'{OUT}/{s}-900.webp',im,[cv2.IMWRITE_WEBP_QUALITY,90]); LL=lab(im); got=(LL[cv2.erode(m,E(25)).astype(bool)].mean(0)+np.median(LL[405:465,365:565].reshape(-1,3),0))/2; t=t+(tgt-got)*.9
    for W in (1600,2400): cv2.imwrite(f'{OUT}/{s}-{W}.webp',make(W),[cv2.IMWRITE_WEBP_QUALITY,88])
    print(s,'target',hx(tgt),'lips',hx(got),'difference %.1f'%np.linalg.norm(tgt-got))
