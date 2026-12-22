# Modelleert het figuur als afstandsvelden (SDF) -> mesh + skinning, compact als base64
import numpy as np, base64, json
from skimage.measure import marching_cubes
import fast_simplification as fs
V=np.array
def ln(p): return np.sqrt((p*p).sum(-1))
def cone(p,a,b,ra,rb,s=(1,1,1)):
    s=V(s,float); q=p/s; a=V(a,float)/s; b=V(b,float)/s; ab=b-a
    t=np.clip(((q-a)@ab)/(ab@ab),0,1)[...,None]
    return (ln(q-(a+t*ab))-(ra+(rb-ra)*t[...,0]))*s.min()
def ell(p,c,r):
    r=V(r,float); q=(p-V(c,float)); k0=ln(q/r); k1=ln(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def ss(a,b,k): return -su(-a,b,k)   # a minus b
def sm(a,b,k): return -su(-a,-b,k)
J=dict(hips=(0,.96,0),spine=(0,1.10,0),chest=(0,1.28,0),neck=(0,1.475,-.012),head=(0,1.56,0))
for sd,x in(('L',1),('R',-1)):
    J['sh'+sd]=(x*.178,1.405,-.012);J['el'+sd]=(x*.374,1.205,-.012);J['wr'+sd]=(x*.548,1.03,-.004)
    J['hp'+sd]=(x*.092,.93,0);J['kn'+sd]=(x*.112,.505,.012);J['an'+sd]=(x*.124,.09,-.018)
B=['hips','spine','chest','neck','head','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR']
bi={b:i for i,b in enumerate(B)}
ori=dict(hips='hips',spine='spine',chest='chest',neck='neck',head='head',uaL='shL',faL='elL',haL='wrL',uaR='shR',faR='elR',haR='wrR',thL='hpL',shL='knL',ftL='anL',thR='hpR',shR='knR',ftR='anR')
def noise(p,f,o=0): return (np.sin(p[...,0]*f+o+1.7*np.sin(p[...,1]*f*.7))*np.sin(p[...,1]*f*1.1+2+o)*np.sin(p[...,2]*f*.9+o))
def sweater(p,W=None):
    d=[('chest',cone(p,(0,1.36,-.004),(0,1.2,0),.150,.150,(1.08,1,.72))),('spine',cone(p,(0,1.2,0),(0,1.06,.0),.150,.146,(1.05,1,.74))),('hips',cone(p,(0,1.02,0),(0,.935,0),.150,.146,(1.06,1,.76)))]
    for sd,x in(('L',1),('R',-1)):
        s,e,w=(V(J[k+sd],float) for k in('sh','el','wr'))
        d+=[('chest',cone(p,(0,1.40,-.014),s*V([.86,1,1]),.080,.070)),('ua'+sd,cone(p,s,e,.073,.060)),('fa'+sd,cone(p,e,e+(w-e)*.93,.060,.046))]
    if W is not None: return d
    r=d[0][1]
    for n,x in d[1:]: r=su(r,x,.045)
    # hals, boord onderaan, manchetten, plooien
    nk=V([0,1.478,-.006]); q=(p-nk); ca,sa=np.cos(.22),np.sin(.22); q=np.stack([q[...,0],q[...,1]*ca+q[...,2]*sa,-q[...,1]*sa+q[...,2]*ca],-1)
    r=ss(r,cone(p,(0,1.42,-.004),(0,1.6,0),.062,.075),.012)
    tor=np.sqrt((np.sqrt(q[...,0]**2+(q[...,2]*1.05)**2)-.071)**2+(q[...,1]*.8)**2)-.0135; r=su(r,tor,.010)
    r=sm(r,.905-p[...,1],.012); 
    band=np.abs(p[...,1]-.932)-.027; r=r+np.where(band<0,.008,0)*np.clip(-band/.006,0,1)
    for sd,x in(('L',1),('R',-1)):
        e,w=V(J['el'+sd],float),V(J['wr'+sd],float); u=(w-e)/np.linalg.norm(w-e); t=(p-e)@u; L=np.linalg.norm(w-e)
        near=ln(p-w)<.12; cut=t-L*.985; r=np.where(near,sm(r,cut,.010),r)
        c=np.clip((t-L*.80)/.006,0,1)*near; r=r+.006*c
        el=np.exp(-(ln(p-e)/.075)**2); r=r+el*.0035*np.sin(t*150)
    wa=np.exp(-((p[...,1]-1.03)/.07)**2)*np.clip(np.abs(p[...,0])/.12,0,1); r=r+wa*.0025*np.sin(p[...,1]*120+p[...,0]*25*np.sign(p[...,0]))
    return r+.0022*noise(p,24)
def pants(p,W=None):
    d=[('hips',cone(p,(0,.98,0),(0,.92,-.004),.143,.140,(1.05,1,.78)))]
    for sd in 'LR':
        h,k,a=(V(J[q+sd],float) for q in('hp','kn','an'))
        d+=[('th'+sd,cone(p,h+V([0,-.02,0]),k,.094,.070)),('sh'+sd,cone(p,k,a+V([0,.0,0]),.069,.060))]
    if W is not None: return d
    r=d[0][1]
    for n,x in d[1:]: r=su(r,x,.03)
    r=sm(r,.076-p[...,1],.012); r=r+.030*np.clip((p[...,1]-.905)/.03,0,1); r=np.maximum(r,p[...,1]-.985)
    for sd in 'LR':
        k,a=V(J['kn'+sd],float),V(J['an'+sd],float)
        r=r+np.exp(-(ln(p-k)/.07)**2)*.003*np.sin(p[...,1]*150)
        r=r+np.exp(-((p[...,1]-.13)/.05)**2)*.005*np.sin(p[...,1]*135+p[...,2]*20)
    return r+.0018*noise(p,22)
HC=V([0,1.668,.004])
def headb(p):
    r=ell(p,HC+V([0,.012,-.008]),(.0865,.112,.106)); r=su(r,ell(p,HC+V([0,-.056,.026]),(.063,.064,.072)),.045)   # schedel, kaak
    r=su(r,ell(p,HC+V([0,-.103,.073]),(.026,.017,.020)),.026) # kin
    ax=np.abs(p[...,0]); pp=np.stack([ax,p[...,1],p[...,2]],-1)
    r=su(r,ell(pp,HC+V([.043,-.030,.062]),(.024,.022,.022)),.026)            # jukbeen
    r=su(r,ell(pp,HC+V([.032,.028,.089]),(.028,.0075,.010)),.016)            # wenkbrauwboog
    r=ss(r,ell(pp,HC+V([.034,.004,.108]),(.020,.015,.016)),.012)             # oogkas
    r=su(r,cone(p,HC+V([0,.014,.094]),HC+V([0,-.026,.109]),.0072,.0115),.013) # neus
    r=su(r,ell(pp,HC+V([.0125,-.030,.101]),(.0092,.0072,.009)),.007)
    pm=p.copy(); pm[...,1]=p[...,1]-14*np.minimum(p[...,0]**2,.0009)
    r=su(r,ell(pm,HC+V([0,-.0615,.093]),(.0275,.0058,.010)),.006)              # lippen
    r=su(r,ell(pm,HC+V([0,-.0725,.0915]),(.0230,.0070,.010)),.005)
    m=ell(pm,HC+V([0,-.0667,.106]),(.031,.0015,.010)); r=ss(r,m,.0025)
    r=su(r,ell(pp,HC+V([.046,-.040,.070]),(.020,.017,.018)),.020)
    ear=ell(pp,HC+V([.091,-.004,-.006]),(.011,.030,.019)); ear=ss(ear,ell(pp,HC+V([.102,-.002,.0]),(.008,.018,.010)),.006); r=su(r,ear,.008)
    return r
def skin(p,W=None):
    d=[('head',ell(p,HC,(.09,.115,.11))),('neck',cone(p,(0,1.42,-.014),(0,1.585,-.012),.052,.045))]
    for sd in 'LR':
        d.append(('ha'+sd,ln(p-V(J['wr'+sd],float))-.03)); 
    if W is not None:
        # hand: alles voorbij de pols hoort bij hand
        out=[d[0],d[1]]
        for sd in 'LR':
            e,w=V(J['el'+sd],float),V(J['wr'+sd],float); u=(w-e)/np.linalg.norm(w-e); t=(p-w)@u
            out+=[('ha'+sd,np.where(ln(p-w)<.3,np.where(t>-.012,0,.012+np.abs(t)*1.0),9)),('fa'+sd,np.where(ln(p-w)<.3,np.where(t<-.012,0,.012+np.abs(t)),9))]
        return out
    r=su(headb(p),d[1][1],.018)
    for sd,x in(('L',1),('R',-1)):
        e,w=V(J['el'+sd],float),V(J['wr'+sd],float); u=(w-e)/np.linalg.norm(w-e)
        f=V([0,0,1.]); n=np.cross(u,f)*x; n=n if n[1]<0 else -n    # n = richting handpalm (omlaag/binnen)
        n=-n if n[0]*x>0 else n
        at=lambda a,b,c: w+u*a+n*b+f*c
        h=cone(p,w-u*.07,w,.0265,.0235)
        # handpalm als afgeplatte vorm
        for c in(-.024,-.008,.008,.024): h=su(h,cone(p,at(.018,0,c*.75),at(.078,.002,c),.0135,.0125),.010)
        fl=(.036,.042,.040,.032)
        for c,L in zip((.0275,.0095,-.0085,-.0255),(fl[0],fl[1],fl[2],fl[3])):
            a0=at(.080,.002,c); a1=a0+u*L*.86+n*L*.50; a2=a1+u*L*.18+n*L*.82
            h=su(h,cone(p,a0,a1,.0098,.0088),.0045); h=su(h,cone(p,a1,a2,.0088,.0076),.003)
        t0=at(.022,.010,.026); t1=at(.052,.026,.046); t2=at(.080,.040,.044)
        h=su(h,cone(p,t0,t1,.0135,.0105),.010); h=su(h,cone(p,t1,t2,.0102,.0082),.003)
        r=np.minimum(r,h)
    return r
def hair(p,W=None):
    if W is not None: return [('head',p[...,0]*0)]
    r=ell(p,HC+V([0,.020,-.014]),(.0935,.1165,.1095))
    # haarlijn: vlak dat van voorhoofd naar nek loopt
    y=p[...,1]-HC[1]; z=p[...,2]-HC[2]; ax=np.abs(p[...,0])
    line=np.where(z>.0,.058+.0*z,0)+np.interp(z,[-.12,-.07,-.03,.0,.03,.075,.12],[-.075,-.062,-.012,.008,.040,.072,.072])*np.where(z>0,0,1)
    line=np.interp(z,[-.12,-.075,-.035,-.012,.016,.036,.062,.12],[-.075,-.066,-.030,.012,.014,.050,.066,.068])
    r=sm(r,line-y,.006)
    top=np.clip((y-.03)/.07,0,1); r=r-.016*top
    c=np.sin(p[...,0]*330+3*np.sin(p[...,1]*90))*np.sin(p[...,1]*330+3*np.sin(p[...,2]*85))*np.sin(p[...,2]*330+3*np.sin(p[...,0]*95))
    r=r+c*(.0016+.0030*top)
    return np.maximum(r,-(headb(p)+.006))
def shoe(p,W=None):
    d=[]
    for sd in 'LR':
        a=V(J['an'+sd],float); d.append(('ft'+sd,ln(p-a-V([0,-.03,.05]))))
    if W is not None: return d
    r=None
    for sd in 'LR':
        a=V(J['an'+sd],float); x=a[0]
        h=cone(p,(x,.050,a[2]-.022),(x*1.05,.046,a[2]+.150),.044,.041,(.95,1,1)); h=su(h,cone(p,(x,.05,a[2]+.0),(x,.125,a[2]-.006),.050,.045),.035)
        h=np.maximum(h,.026-p[...,1]); h=sm(h,p[...,1]-.128,.008)
        r=h if r is None else np.minimum(r,h)
    return r
def sole(p,W=None):
    if W is not None: return shoe(p,1)
    r=None
    for sd in 'LR':
        a=V(J['an'+sd],float); x=a[0]
        q=p.copy(); q[...,1]=.05
        h=cone(q,(x,.05,a[2]-.022),(x*1.05,.05,a[2]+.150),.050,.047,(.96,1,1)); y=np.abs(p[...,1]-.0165)-.0165+.005
        h=np.sqrt(np.maximum(h+.005,0)**2+np.maximum(y,0)**2)+np.minimum(np.maximum(h+.005,y),0)-.005
        r=h if r is None else np.minimum(r,h)
    return r
parts=dict(sweater=(sweater,(-.62,.89,-.17),(.62,1.52,.17),.0072,.17),pants=(pants,(-.24,.06,-.17),(.24,1.02,.17),.0072,.15),
 head=(skin,(-.115,1.42,-.13),(.115,1.80,.145),.0032,.21),handL=(skin,(.47,.86,-.07),(.74,1.11,.08),.0032,.22),handR=(skin,(-.74,.86,-.07),(-.47,1.11,.08),.0032,.22),
 hair=(hair,(-.12,1.57,-.145),(.12,1.83,.13),.0036,.19),shoe=(shoe,(-.2,.0,-.11),(.2,.14,.2),.0052,.25),sole=(sole,(-.2,-.01,-.12),(.2,.05,.2),.0045,.22))
out={}; tot=0
for nme,(f,lo,hi,h,keep) in parts.items():
    lo,hi=V(lo),V(hi); n=np.ceil((hi-lo)/h).astype(int)+1
    g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1)
    s=f(g); v,fa,_,_=marching_cubes(s,0,spacing=(h,)*3); v=v+lo; fa=fa[:,::-1]
    v,fa=fs.simplify(v.astype(np.float32),fa.astype(np.int32),target_reduction=1-keep,agg=4)
    v=v.astype(float); e=.0012 if h<.004 else .0025; nr=np.stack([f(v+d)-f(v-d) for d in np.eye(3)*e],-1); nr/=np.maximum(np.linalg.norm(nr,axis=1,keepdims=True),1e-9)
    a,b,c=v[fa[:,0]],v[fa[:,1]],v[fa[:,2]]; fnv=np.cross(b-a,c-a)
    if (fnv*nr[fa[:,0]]).sum()<0: fa=fa[:,::-1]
    d=f(v,1); D=np.stack([x for _,x in d],-1); k=.018 if nme in('sweater','pants') else .010
    w=np.exp(-(D-D.min(1,keepdims=True))/k); M=np.zeros((len(v),len(B)))
    for i,(b_,_) in enumerate(d): M[:,bi[b_]]+=w[:,i]
    ix=np.argsort(-M,1)[:,:3]; ww=np.take_along_axis(M,ix,1); ww/=ww.sum(1,keepdims=True)
    # compact: vlakken in aangrenzende volgorde, posities en normalen voorspeld uit buren
    from collections import defaultdict
    ed=defaultdict(list)
    for i,(a_,b_,c_) in enumerate(fa.tolist()):
        for x,y in((a_,b_),(b_,c_),(c_,a_)): ed[(min(x,y),max(x,y))].append(i)
    FL=fa.tolist(); seen=np.zeros(len(FL),bool); order=[]
    for s0 in range(len(FL)):
        if seen[s0]: continue
        st=[s0]; seen[s0]=1; qh=0
        while qh<len(st):
            f0=st[qh]; qh+=1; order.append(f0); t3=FL[f0]
            for x,y in((t3[0],t3[1]),(t3[1],t3[2]),(t3[2],t3[0])):
                for g_ in ed[(min(x,y),max(x,y))]:
                    if not seen[g_]: seen[g_]=1; st.append(g_)
    mp={}; seqf=[]
    for f0 in order:
        t3=FL[f0]; r0=[v_ in mp for v_ in t3]
        rot=2-r0.index(False) if False in r0 and r0.count(False)==1 else 0
        t3=t3[-rot:]+t3[:-rot] if rot else t3
        for v_ in t3: mp.setdefault(v_,len(mp))
        seqf.append([mp[v_] for v_ in t3])
    inv=np.zeros(len(mp),int)
    for k_,q_ in mp.items(): inv[q_]=k_
    v,nr,ix,ww=v[inv],nr[inv],ix[inv],ww[inv]; seqf=np.array(seqf)
    QP=4095 if h<.004 else 8191
    P=np.round((v-lo)/(hi-lo)*QP).astype(int).clip(0,QP)
    n1=nr/np.abs(nr).sum(1,keepdims=True); ox=np.where(n1[:,2:]<0,(1-np.abs(n1[:,[1,0]]))*np.where(n1[:,:2]>=0,1,-1),n1[:,:2]); O=np.round(ox*127).astype(int)
    code=[];nx=0;rp=[];ro=[]
    for t3 in seqf.tolist():
        for j_,v_ in enumerate(t3):
            code.append(nx-v_)
            if v_==nx:
                kn=[w_ for w_ in t3 if w_<nx] or ([nx-1] if nx else [])
                pp=np.floor(P[kn].sum(0)/len(kn)).astype(int) if kn else np.zeros(3,int); po=np.floor(O[kn].sum(0)/len(kn)).astype(int) if kn else np.zeros(2,int)
                rp.append(P[v_]-pp); ro.append(O[v_]-po); nx+=1
    zz=lambda a:np.where(a>=0,2*a,-2*a-1).astype('<u2'); hl=lambda a:np.concatenate([(a&255).astype(np.uint8).ravel(),(a>>8).astype(np.uint8).ravel()]).tobytes()
    rp=zz(np.array(rp)).T; ro=zz(np.array(ro)).T; W2=np.round(ww[:,:2]/ww[:,:2].sum(1,keepdims=True)*63).astype(np.uint8)
    out[nme]=dict(lo=lo.tolist(),sz=(hi-lo).tolist(),n=len(v),m=len(fa),q=QP,d=base64.b64encode(hl(np.array(code,'<u2'))+hl(rp)+hl(ro)+ix[:,:2].astype(np.uint8).T.tobytes()+W2[:,0].tobytes()).decode())
    tot+=len(v); print(nme,len(v),len(fa)); assert len(v)<65536
json.dump(dict(bones=B,ori=[J[ori[b]] for b in B],J=J,parts=out),open('man.json','w'),separators=(',',':'))
import os,gzip; print(tot,os.path.getsize('man.json'),len(gzip.compress(open('man.json','rb').read())))
