"""Measure the smear colour on every pack shot and the lip colour on every lip photo (CIE Lab)."""
import cv2, numpy as np
cv2.setNumThreads(1); R='D:/moneshrey-inloop-main/project/repo/images-hd/'
S=['nude-eclipse','pink-whisper','bronze-flame','brown-theory','miss-mauve','dusky-petal','chocolate-obsessed','shocking-pink']
def lab(b): return cv2.cvtColor((b.astype(np.float32)/255),cv2.COLOR_BGR2LAB)
def hx(l):
    b=cv2.cvtColor(np.float32([[l]]),cv2.COLOR_LAB2BGR)[0,0]*255; return '#%02X%02X%02X'%tuple(int(round(float(x))) for x in np.clip(b,0,255)[::-1])
def smear(s):
    a=cv2.imread(R+f'products/{s}-800.webp'); L=lab(a); c=np.hypot(L[...,1],L[...,2]); m=((c>14)&(L[...,0]>22)&(L[...,0]<78)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); n,lb,st,ce=cv2.connectedComponentsWithStats(m)
    k=1+int(np.argmax(st[1:,4])); r=cv2.erode((lb==k).astype(np.uint8),np.ones((15,15),np.uint8)).astype(bool)
    return np.median(L[r],0),int(r.sum()),st[k][:4]
def lipmed(p):
    a=cv2.imread(p); L=lab(a); h,w=L.shape[:2]; y0,y1,x0,x1=int(.3*h),int(.62*h),int(.25*w),int(.75*w); q=L[y0:y1,x0:x1]; r=q[...,1]-.45*q[...,2]
    return np.median(q[r>np.percentile(r,82)],0)
if __name__=='__main__':
    for s in S:
        a,n,b=smear(s); l=lipmed(R+f'lips/{s}-900.webp'); print(f'{s:19} smear {hx(a)} {np.round(a,0)} n={n} box={list(b)} | lips now {hx(l)} {np.round(l,0)} | gap {np.linalg.norm(a-l):.0f}')
