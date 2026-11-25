import sys, cv2, numpy as np
cap=cv2.VideoCapture(sys.argv[1]); fps=int(round(cap.get(cv2.CAP_PROP_FPS))) or 60; k=max(1,round(fps/20)); hist=[]; m=[]  # diferencia contra el frame de hace 1/20 s: mismo umbral a 20 y a 60 fps
while True:
    ok,f=cap.read()
    if not ok: break
    g=cv2.cvtColor(cv2.resize(f,(180,320)),cv2.COLOR_BGR2GRAY).astype(np.float32)
    m.append(0 if len(hist)<k else float(np.abs(g-hist[-k]).mean())); hist=(hist+[g])[-k:]
m=np.array(m)
# "cambio" = frame con movimiento visible (>0.6); hueco = tramo seguido sin cambio
still=m<0.6; run=best=0; gaps=[]
for i,s in enumerate(still):
    run=run+1 if s else 0; best=max(best,run)
    if run==int(.8*fps): gaps.append(round(i/fps,1))
print("frames",len(m),"hueco quieto más largo",round(best/fps,2),"s · tramos quietos >0,8 s en",gaps[:20])
print("movimiento medio por segundo:",[round(float(m[i*fps:(i+1)*fps].mean()),1) for i in range(len(m)//fps)])
