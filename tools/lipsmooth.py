"""Soften the fine vertical lip lines (light shades show them too strongly). Colour, mouth line and lip edge stay.
usage: python lipsmooth.py <shade> <keep 0-1> <src dir> <out dir>"""
import cv2, numpy as np, sys
cv2.setNumThreads(1); s,keep,SRC,OUT=sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4]; E=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
b=cv2.imread(f'{SRC}/{s}-900.webp'); L=cv2.cvtColor(b,cv2.COLOR_BGR2LAB).astype(np.float32); h,w=b.shape[:2]
r=cv2.GaussianBlur((L[...,1]-128)-.55*(L[...,2]-128),(0,0),2); y0,y1,x0,x1=int(.24*h),int(.68*h),int(.12*w),int(.88*w)
rn=cv2.normalize(r[y0:y1,x0:x1],None,0,255,cv2.NORM_MINMAX).astype(np.uint8); th,_=cv2.threshold(rn,0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)
m=np.zeros((h,w),np.uint8); m[y0:y1,x0:x1]=rn>th; n,lb,st,_=cv2.connectedComponentsWithStats(m); m=(lb==1+np.argmax(st[1:,4])).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,E(15))
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m=np.zeros_like(m); cv2.fillPoly(m,[max(cs,key=cv2.contourArea)],1)
inn=cv2.GaussianBlur(cv2.erode(m,E(13)).astype(np.float32),(0,0),4)
X,Y,W2,H2=cv2.boundingRect(m)
for W in (900,1600,2400):
    im=cv2.imread(f'{SRC}/{s}-{W}.webp'); f=W/900; a,bq,c,d=[int(v*f) for v in (Y-30,Y+H2+30,X-30,X+W2+30)]
    q=cv2.cvtColor(im[a:bq,c:d],cv2.COLOR_BGR2LAB); l=q[...,0].astype(np.float32)
    base=cv2.bilateralFilter(l,0,26,11*f) if W==900 else cv2.resize(cv2.bilateralFilter(cv2.resize(l,(W2+60,H2+60),interpolation=cv2.INTER_AREA),0,26,11),(l.shape[1],l.shape[0]),interpolation=cv2.INTER_CUBIC)
    hf=l-base; k=np.clip((np.abs(hf)-26)/20,0,1); g=keep+(1-keep)*k      # strong edges (mouth line) are kept
    A=cv2.resize(inn[Y-30:Y+H2+30,X-30:X+W2+30],(l.shape[1],l.shape[0])); o=l*(1-A)+(base+hf*g)*A
    q[...,0]=np.clip(o+.5,0,255).astype(np.uint8); im[a:bq,c:d]=cv2.cvtColor(q,cv2.COLOR_LAB2BGR); cv2.imwrite(f'{OUT}/{s}-{W}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,91 if W<2400 else 87])
print(s,'ok')
