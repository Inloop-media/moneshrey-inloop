"""Use the store's own on-lip photos for 4 shades: remove the printed old name, export 900/1600/2400 webp."""
import cv2, numpy as np
P={'brown-theory':'NoorPost_jpg','bronze-flame':'KohinoorPost_jpg','dusky-petal':'MeherPost_jpg','chocolate-obsessed':'SaanjhPost_jpg'}
CROP={'brown-theory':(20,20,1040),'bronze-flame':(20,50,1030),'dusky-petal':(10,35,1040),'chocolate-obsessed':(80,85,995)}
for s,f in P.items():
    a=cv2.imread(f'gen/store-lips/{f}.jpg')
    # the name is thin near-white text in the bottom-left corner
    box=(slice(955,1012),slice(40,225)); g=a[box]; blur=cv2.medianBlur(g,41)
    m=((g.astype(int)-blur.astype(int)).min(2)>14).astype(np.uint8)*255
    m=cv2.dilate(m,np.ones((7,7),np.uint8)); a[box]=cv2.inpaint(g,m,7,cv2.INPAINT_TELEA)
    lab=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype(int); red=((lab[...,1]-128)-.35*(lab[...,2]-128)); red[:380]=-99; red[760:]=-99; red[:,:200]=-99; red[:,880:]=-99
    ys,xs=np.where(red>np.percentile(red[380:760,200:880],80)); low=a[int(ys.mean())+25:int(ys.mean())+75,480:600].reshape(-1,3)
    c=np.median(low,0)[::-1].astype(int); print(s,'lip centre',round(xs.mean()/1080,2),round(ys.mean()/1080,2),'lower-lip colour #%02X%02X%02X'%tuple(c),'text px',int((m>0).sum()))
    # crop so the lips sit at the same height as the other shades' photos
    x0,y0,S=CROP[s]; a=a[y0:y0+S,x0:x0+S]
    for w in (900,1600,2400):
        b=cv2.resize(a,(w,w),interpolation=cv2.INTER_AREA if w<1080 else cv2.INTER_LANCZOS4)
        if w>1080: b=cv2.addWeighted(b,1.35,cv2.GaussianBlur(b,(0,0),w/900),-.35,0)
        cv2.imwrite(f'repo/images-hd/lips/{s}-{w}.webp',b,[cv2.IMWRITE_WEBP_QUALITY,86 if w<2400 else 80])
