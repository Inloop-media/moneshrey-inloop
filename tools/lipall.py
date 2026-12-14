"""Recolour the lips of every shade to its pack-shot swatch. Only lips change; each photo keeps its own face and skin.
Judged on the whole lip incl. the lit lower part, with a small warm shift because the face is in warm light."""
import cv2, numpy as np, sys
sys.path.insert(0,'D:/moneshrey-inloop-main/project/scripts'); from swatch import smear, lab, hx, R, S as ALL
cv2.setNumThreads(1); OUT=sys.argv[1]; E=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
WARM={'nude-eclipse':(-1,6,8),'pink-whisper':(-1,4,5),'bronze-flame':(-1,4,6),'brown-theory':(-2,2,7),'miss-mauve':(-2,10,9),'dusky-petal':(-1,4,4),'chocolate-obsessed':(-1,2,4),'shocking-pink':(-1,4,2)}  # exact swatch values look purple-grey on warm skin
if len(sys.argv)>3: WARM[sys.argv[2]]=tuple(float(x) for x in sys.argv[3].split(','))
for s,wm in WARM.items():
    if len(sys.argv)>2 and s!=sys.argv[2]: continue
    b=cv2.imread('D:/moneshrey-inloop-main/project/gen/base/'+f'{s}-900.webp'); L=lab(b); h,w=b.shape[:2]
    r=cv2.GaussianBlur(L[...,1]-.55*L[...,2],(0,0),2); y0,y1,x0,x1=int(.24*h),int(.68*h),int(.12*w),int(.88*w)
    rn=cv2.normalize(r[y0:y1,x0:x1],None,0,255,cv2.NORM_MINMAX).astype(np.uint8); th,_=cv2.threshold(rn,0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)
    m=np.zeros((h,w),np.uint8); m[y0:y1,x0:x1]=rn>th; n,lb,st,_=cv2.connectedComponentsWithStats(m); m=(lb==1+np.argmax(st[1:,4])).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,E(15)); cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m=np.zeros_like(m); cv2.fillPoly(m,[max(cs,key=cv2.contourArea)],1)
    core=cv2.erode(m,E(25)).astype(bool); src=np.median(L[core],0); sk=(1-cv2.dilate(m,E(41))).astype(np.float32)
    S=cv2.GaussianBlur(L*sk[...,None],(0,0),18)/np.maximum(cv2.GaussianBlur(sk,(0,0),18)[...,None],1e-4); v=src-S
    a=np.clip(((L-S)*v).sum(2)/np.maximum((v*v).sum(2),1e-4),0,1); a*=cv2.GaussianBlur(cv2.dilate(m,E(15)).astype(np.float32),(0,0),3)
    a=cv2.GaussianBlur(np.maximum(a,cv2.GaussianBlur(cv2.erode(m,E(15)).astype(np.float32),(0,0),2)).astype(np.float32),(0,0),1)
    tgt=smear(s)[0]+np.float32(wm); t=tgt.copy()
    def make(W):
        im=cv2.imread('D:/moneshrey-inloop-main/project/gen/base/'+f'{s}-{W}.webp'); A=cv2.resize(a,(W,W))
        for y in range(0,W,100):
            q=lab(im[y:y+100]); k=A[y:y+100][...,None]; z=q.copy(); z[...,0]=t[0]+(q[...,0]-src[0])*(t[0]/src[0])*.85; z[...,1:]=q[...,1:]*(t/src)[1:] if s in ('miss-mauve','nude-eclipse') else q[...,1:]+(t-src)[1:]
            im[y:y+100]=np.clip(cv2.cvtColor(q*(1-k)+z*k,cv2.COLOR_LAB2BGR)*255+.5,0,255)
        return im
    for _ in range(7):
        im=make(900); X=lab(im); got=np.median(X[405:465,365:565].reshape(-1,3),0); t=t+(tgt-got)*.9
    for W in (900,1600,2400): cv2.imwrite(f'{OUT}/{s}-{W}.webp',make(W),[cv2.IMWRITE_WEBP_QUALITY,90 if W<2400 else 86])
    print(s,'swatch',hx(smear(s)[0]),'lips',hx(got),'lip area %.1f%%'%(m.mean()*100))
