'use client'

import { useEffect, useRef } from 'react'

/*
 * Hero "product universe": raw WebGL2 (no dependencies). A GPU-morphed particle
 * hologram at the centre, four service planets around it, cursor magnetism,
 * curved energy links, and a wormhole transformation between services.
 * All rendering lives in initUniverse(); the component just provides the DOM.
 */

const SERVICES = [
  { name: 'Mobile Apps', color: '#8d6cff' },
  { name: 'Websites', color: '#33c7ff' },
  { name: 'Automation', color: '#ffb845' },
  { name: 'AI Chatbots', color: '#ff6ed0' },
]

export default function HeroUniverse() {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    return initUniverse(ref.current)
  }, [])

  return (
    <div ref={ref} className="hu-stage" aria-label="Interactive service universe" role="region">
      <div className="hu-scene">
        <div className="hu-nebula" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <canvas className="hu-gl" aria-hidden="true" />
        <div role="group" aria-label="Choose a service to preview">
          {SERVICES.map((s, i) => (
            <button
              key={s.name}
              type="button"
              className="hu-planet"
              style={{ '--c': s.color }}
              aria-pressed={i === 0 ? 'true' : 'false'}
              aria-label={s.name}
            >
              <span className="hu-lbl">{s.name}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="hu-sr hu-live" aria-live="polite" />
      <button type="button" className="hu-motion" aria-label="Pause animation" data-paused="false">
        <svg className="hu-pause" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M7 5v10m6-10v10" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" fill="none" />
        </svg>
        <svg className="hu-play" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
          <path d="m6 4 10 6-10 6Z" fill="currentColor" />
        </svg>
      </button>
    </div>
  )
}

function initUniverse(stage) {
'use strict';
const TAU=Math.PI*2, clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const easeOut=t=>1-Math.pow(1-clamp(t,0,1),3), easeIn=t=>{t=clamp(t,0,1);return t*t*t};
const reduceMQ=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=reduceMQ.matches;
const coarse=matchMedia('(pointer: coarse)').matches;
const lowEnd=()=>innerWidth<760||coarse||(navigator.hardwareConcurrency||8)<=4;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

const sceneEl=stage.querySelector('.hu-scene'),canvas=stage.querySelector('.hu-gl');
const planetEls=[...stage.querySelectorAll('.hu-planet')],liveEl=stage.querySelector('.hu-live'),motionBtn=stage.querySelector('.hu-motion');
const off=[];const on=(t,e,f,o)=>{t.addEventListener(e,f,o);off.push(()=>t.removeEventListener(e,f,o))};

/* ---------------- services ---------------- */
const SV=[
 {name:'Mobile Apps', col:[.56,.42,1.0],  base:[-2.5, 2.05, .6], fl:[.9,.7,.5],  hs:1.3},
 {name:'Websites',    col:[.20,.78,1.0],  base:[ 2.55, 2.45,-.9], fl:[.7,1.0,.9], hs:1.4},
 {name:'Automation',  col:[1.0,.72,.27],  base:[ 2.55,-1.1, .8], fl:[1.0,.8,.2], hs:.8},
 {name:'AI Chatbots', col:[1.0,.42,.82],  base:[-2.45,-1.25,-.4], fl:[.8,.9,.7],  hs:1.2},
];
const PR=.5; // planet radius (world)
const FLOOR=-1.95;

/* ---------------- point builder ---------------- */
const STRIDE=14;
function Builder(seed){this.r=rng(seed);this.a=[];this.rx=0;this.tx=0;this.ty=0;this.tz=0}
Builder.prototype.T=function(x,y,z){if(this.rx){const c=Math.cos(this.rx),s=Math.sin(this.rx),yy=y*c-z*s;z=y*s+z*c;y=yy}return[x+this.tx,y+this.ty,z+this.tz]};
const POSPIV={1:1,3:1,4:1,7:1,9:1,12:1};
Builder.prototype.e=function(x,y,z,c,s,m,pv){
  const p=this.T(x,y,z);let mt=0,ms=0,mp=0,q=[0,0,0];
  if(m){mt=m[0];ms=m[1];mp=m[2];q=pv||[0,0,0];if(POSPIV[mt])q=this.T(q[0],q[1],q[2])}
  this.a.push([p[0],p[1],p[2],q[0],q[1],q[2],mt,ms,mp,c[0],c[1],c[2],this.r(),s]);
};
const M=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
function rrPt(w,h,rad,s){rad=Math.max(rad,1e-4);const sx=w-2*rad,sy=h-2*rad,arc=Math.PI/2*rad,L=2*sx+2*sy+4*arc;let d=(s%1)*L,seg=sx;
  if(d<seg)return[-sx/2+d,h/2];d-=seg;seg=arc;if(d<seg){const a=d/rad;return[sx/2+rad*Math.sin(a),sy/2+rad*Math.cos(a)]}
  d-=seg;seg=sy;if(d<seg)return[w/2,sy/2-d];d-=seg;seg=arc;if(d<seg){const a=d/rad;return[sx/2+rad*Math.cos(a),-sy/2-rad*Math.sin(a)]}
  d-=seg;seg=sx;if(d<seg)return[sx/2-d,-h/2];d-=seg;seg=arc;if(d<seg){const a=d/rad;return[-sx/2-rad*Math.sin(a),-sy/2-rad*Math.cos(a)]}
  d-=seg;seg=sy;if(d<seg)return[-w/2,-sy/2+d];d-=seg;const a=d/rad;return[-sx/2-rad*Math.cos(a),sy/2+rad*Math.sin(a)]}
function rrIn(r,w,h,rad){const sx=w/2-rad,sy=h/2-rad;for(;;){const x=(r()-.5)*w,y=(r()-.5)*h;if(Math.abs(x)>sx&&Math.abs(y)>sy){const dx=Math.abs(x)-sx,dy=Math.abs(y)-sy;if(dx*dx+dy*dy>rad*rad)continue}return[x,y]}}
// shape helpers (all emit exactly n points)
function perim(b,n,cx,cy,w,h,rad,z,c,s,m,pv,zz){for(let i=0;i<n;i++){const p=rrPt(w,h,rad,(i+b.r()*.6)/n);b.e(cx+p[0],cy+p[1],zz?(i&1?z:-z):z,c,s,m,pv)}}
function wall(b,n,cx,cy,w,h,rad,z,c,s){for(let i=0;i<n;i++){const p=rrPt(w,h,rad,b.r());b.e(cx+p[0],cy+p[1],(b.r()*2-1)*z,c,s)}}
function fillRR(b,n,cx,cy,w,h,rad,z,fc,s,m){for(let i=0;i<n;i++){const p=rrIn(b.r,w,h,rad);b.e(cx+p[0],cy+p[1],z,fc?fc(cx+p[0],cy+p[1]):[.3,.3,.3],s,m)}}
function ring(b,n,cx,cy,r,z,c,s,m,pv){for(let i=0;i<n;i++){const a=(i+b.r()*.5)/n*TAU;b.e(cx+Math.cos(a)*r,cy+Math.sin(a)*r,z,c,s,m,pv)}}
function disc(b,n,cx,cy,r,z,c,s,m,pv){for(let i=0;i<n;i++){const a=b.r()*TAU,d=Math.sqrt(b.r())*r;b.e(cx+Math.cos(a)*d,cy+Math.sin(a)*d,z,c,s,m,pv)}}
function line(b,n,x0,y0,x1,y1,z,c,s,m,pv,jit){for(let i=0;i<n;i++){const u=(i+b.r()*.5)/n;b.e(mix(x0,x1,u),mix(y0,y1,u)+(b.r()-.5)*(jit||0),z,c,s,m,pv)}}
function poly(b,n,pts,z,c,s,m){const segs=pts.length-1;for(let i=0;i<n;i++){const u=(i+b.r()*.5)/n*segs,k=Math.min(segs-1,Math.floor(u)),f=u-k;b.e(mix(pts[k][0],pts[k+1][0],f),mix(pts[k][1],pts[k+1][1],f),z,c,s,m)}}
function box(b,n,cx,cy,cz,w,h,d,c,s,m){for(let i=0;i<n;i++)b.e(cx+(b.r()-.5)*w,cy+(b.r()-.5)*h,cz+(b.r()-.5)*d,c,s,m)}
function sphere(b,n,cx,cy,cz,r,c,s,m,pv){for(let i=0;i<n;i++){const u=b.r()*2-1,a=b.r()*TAU,q=Math.sqrt(1-u*u);b.e(cx+q*Math.cos(a)*r,cy+u*r,cz+q*Math.sin(a)*r,c,s,m,pv)}}
function distribute(b,N,parts){let tot=0;for(const p of parts)tot+=p[0];let used=0;
  parts.forEach((p,i)=>{const n=i===parts.length-1?N-used:Math.round(N*p[0]/tot);used+=n;if(n>0)p[1](n)});}
function finish(b,N){const a=b.a;while(a.length<N)a.push(a[(b.r()*a.length)|0].slice());a.length=N;
  for(let i=N-1;i>0;i--){const j=(b.r()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}
  const f=new Float32Array(N*STRIDE);for(let i=0;i<N;i++)f.set(a[i],i*STRIDE);return f}

// palette
const E=[.82,.78,1],V=[.5,.4,1],CY=[.3,.82,1],PK=[1,.5,.9],AM=[1,.74,.32],WH=[1,1,1],AMH=[1,.88,.58],CYW=[.7,.92,1];
const rnd=Math.random;

/* ---- gears ---- */
function gearPts(b,n,g,c1,c2,spin){
  const D=TAU/g.Z,piv=[g.cx,g.cy,0],mo=[1,g.w,0];const hh=g.h,t2=g.t/2;
  const R=(th)=>{const d=Math.abs((((th-g.a0)/D+.5)%1+1)%1-.5);return g.rp-hh/2+hh*clamp((.27-d)/.12,0,1)};
  distribute(b,n,[
   [30,k=>{for(let i=0;i<k;i++){const th=(i+b.r()*.5)/k*TAU,r=R(th);b.e(g.cx+Math.cos(th)*r,g.cy+Math.sin(th)*r,i&1?t2:-t2,c1,.03,mo,piv)}}],
   [10,k=>{for(let i=0;i<k;i++){const th=b.r()*TAU,r=R(th);b.e(g.cx+Math.cos(th)*r,g.cy+Math.sin(th)*r,(b.r()*2-1)*t2,M(c1,.75),.024,mo,piv)}}],
   [9,k=>{for(let i=0;i<k;i++){const th=(i+b.r()*.5)/k*TAU,r=g.rp*.62;b.e(g.cx+Math.cos(th)*r,g.cy+Math.sin(th)*r,i&1?t2:-t2,c2,.024,mo,piv)}}],
   [6,k=>{for(let i=0;i<k;i++){const th=(i+b.r()*.5)/k*TAU,r=g.rp*.3;b.e(g.cx+Math.cos(th)*r,g.cy+Math.sin(th)*r,i&1?t2:-t2,c1,.028,mo,piv)}}],
   [13,k=>{const sp=g.spokes||6;for(let i=0;i<k;i++){const th=((i%sp)/sp)*TAU+g.a0*0,r=g.rp*.3+b.r()*g.rp*.32;b.e(g.cx+Math.cos(th)*r,g.cy+Math.sin(th)*r,(i&1?1:-1)*t2*.9,M(c2,.8),.022,mo,piv)}}],
   [8,k=>{for(let i=0;i<k;i++){const a=b.r()*TAU,d=Math.sqrt(b.r())*g.rp*.17;b.e(g.cx+Math.cos(a)*d,g.cy+Math.sin(a)*d,(b.r()*2-1)*t2,AMH,.03,mo,piv)}}],
   [10,k=>{for(let i=0;i<k;i++){const a=b.r()*TAU,d=g.rp*(.3+b.r()*.5);b.e(g.cx+Math.cos(a)*d,g.cy+Math.sin(a)*d,(b.r()*2-1)*t2*.7,M(c1,.35),.02,[6,1+b.r()*2,b.r()],null)}}],
   [spin?5:0,k=>{for(let i=0;i<k;i++){const th=b.r()*TAU,r=g.rp+hh*.5+.12;b.e(g.cx+Math.cos(th)*r,g.cy+Math.sin(th)*r,(b.r()*2-1)*t2,CYW,.026,[1,g.w*-1.8,0],piv)}}]
  ]);
}
const meshA0=(X,Y,phi)=>{const D=TAU/Y.Z,DX=TAU/X.Z;return phi+Math.PI-D*(.5-((phi-X.a0)/DX))};
function buildGears(b,N,full){
  const m=full?.14:.1,k=full?1:.62;
  const A={Z:14,cx:0,cy:0,a0:0,w:.55,h:.17*(full?1:.7),t:full?.17:.1,spokes:6};
  A.rp=A.Z*m/2;
  const mk=(X,Z,phi,w)=>{const Y={Z,h:A.h,t:A.t,spokes:5};Y.rp=Z*m/2;const d=X.rp+Y.rp;Y.cx=X.cx+Math.cos(phi)*d;Y.cy=X.cy+Math.sin(phi)*d;Y.w=-X.w*(Y.Z===0?0:(TAU/Z)/(TAU/X.Z));Y.a0=meshA0(X,Y,phi);return Y};
  const phiB=-.35,phiC=-2.0;
  const B=mk(A,9,phiB),C=mk(A,11,phiC);
  const gs=full?[A,B,C]:[A,mk(A,8,-.5)];
  // centre
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;gs.forEach(g=>{x0=Math.min(x0,g.cx-g.rp);x1=Math.max(x1,g.cx+g.rp);y0=Math.min(y0,g.cy-g.rp);y1=Math.max(y1,g.cy+g.rp)});
  b.tx=-(x0+x1)/2;b.ty=-(y0+y1)/2;
  const wts=gs.map(g=>g.rp);const tw=wts.reduce((a,c)=>a+c,0);
  const flowN=full?.035:0;
  const parts=gs.map((g,i)=>[wts[i]/tw*(1-flowN)*100,n=>gearPts(b,n,g,i===1?AMH:AM,i===1?CYW:[.95,.55,.2],full)]);
  if(full){
    const segs=[[A,B],[A,C],[B,{cx:B.cx+1.0,cy:B.cy+.9}],[C,{cx:C.cx-.9,cy:C.cy-.7}]];
    parts.push([flowN*100,n=>{for(let i=0;i<n;i++){const s=segs[i%4],r=b.r();const col=M(r<.5?CYW:AMH,.7);
      b.e(s[1].cx,s[1].cy,.17,col,.034,[9,.32+b.r()*.18,b.r()],[s[0].cx,s[0].cy,.17])}}]);
  }
  distribute(b,N,parts);
  return gs;
}

/* ---- hologram shapes ---- */
function shapePhone(b,N){
  const W=1.2,H=2.35,D=.16,R=.22,z=D/2,sw=W-.14,sh=H-.14,y0=-.78,HL=1.62,pitch=HL/3;
  const sc=(x,y)=>{const t=clamp(y/H+.5,0,1);return[mix(.14,.2,t),mix(.18,.45,t),mix(.55,.95,t)].map(v=>v*.7)};
  distribute(b,N,[
   [18,n=>perim(b,n,0,0,W,H,R,z,E,.034,null,null,true)],
   [8,n=>wall(b,n,0,0,W,H,R,z,M(V,.9),.026)],
   [5,n=>perim(b,n,0,0,sw,sh,R-.07,z+.004,V,.024)],
   [12,n=>fillRR(b,n,0,0,sw-.04,sh-.04,R-.08,z+.002,sc,.022,[6,1.2+rnd()*2,rnd()])],
   [3,n=>fillRR(b,n,0,H/2-.2,.34,.085,.04,z+.012,()=>M(E,.8),.02)],
   [28,n=>{const cw=.9,ch=.42;for(let i=0;i<n;i++){const k=i%3,cy=y0+.27+k*pitch,q=b.r(),mo=[2,.2,0],pv=[y0,HL,0],zz=z+.012;
      if(q<.45){const p=rrPt(cw,ch,.08,b.r());b.e(p[0],cy+p[1],zz,M(V,.95),.022,mo,pv)}
      else if(q<.55){const a=b.r()*TAU;b.e(-.33+Math.cos(a)*.075,cy+.09+Math.sin(a)*.075,zz,PK,.022,mo,pv)}
      else if(q<.69){b.e(-.2+b.r()*.54,cy+.12,zz,CYW,.02,mo,pv)}
      else if(q<.83){b.e(-.2+b.r()*.35,cy+.03,zz,M(CY,.8),.02,mo,pv)}
      else{const p=rrPt(.78,.17,.04,b.r());b.e(p[0],cy-.12+p[1],zz,M(PK,.8),.02,mo,pv)}}}],
   [4,n=>{for(let i=0;i<n;i++){const j=i%4,p=rrPt(.17,.17,.05,b.r());b.e(-.39+j*.26+p[0],-.98+p[1],z+.012,[CY,V,PK,AM][j],.022)}}],
   [3,n=>line(b,n,-.2,-1.075,.2,-1.075,z+.01,M(E,.8),.022)],
   [4,n=>ring(b,n,.62,.95,.11,.3,CYW,.03,[4,.45,rnd()],[.62,.95,.3])],
   [2,n=>disc(b,n,.62,.95,.035,.3,PK,.05,[7,2.2,0],[.62,.95,.3])],
   [4,n=>fillRR(b,n,0,0,sw-.1,sh-.1,.1,-z,()=>M(V,.35),.022)],
   [4,n=>box(b,n,0,0,0,sw-.3,sh-.3,D*.8,M(V,.3),.02,[6,.8+rnd()*2,rnd()])]
  ]);
}
function shapeLaptop(b,N){
  const tilt=-.21,SW=2.7,SH=1.7,cy=.85,t=.03;
  const scr=()=>{b.rx=tilt};const deck=()=>{b.rx=0};
  b.tx=0;b.ty=-.8;b.tz=-.7;
  const bx=(x,y)=>[mix(.05,.12,y/SH),mix(.25,.5,y/SH),mix(.5,.85,y/SH)].map(v=>v*.62);
  distribute(b,N,[
   [14,n=>{scr();perim(b,n,0,cy,SW,SH,.08,t,CYW,.03,null,null,true)}],
   [6,n=>{scr();wall(b,n,0,cy,SW,SH,.08,t,M(CY,.9),.026)}],
   [4,n=>{scr();perim(b,n,0,cy,SW-.16,SH-.16,.05,t+.004,CY,.024)}],
   [9,n=>{scr();fillRR(b,n,0,cy,SW-.2,SH-.2,.05,t+.002,(x,y)=>bx(x,y),.022,[6,1+rnd()*2,rnd()])}],
   [2,n=>{scr();for(let i=0;i<n;i++){const j=i%3,a=b.r()*TAU,d=Math.sqrt(b.r())*.035;b.e(-1.05+j*.12+Math.cos(a)*d,1.38+Math.sin(a)*d,t+.012,[PK,AM,CY][j],.025)}}],
   [3,n=>{scr();perim(b,n,-.1,1.38,1.3,.13,.065,t+.01,CY,.022)}],
   [2,n=>{scr();for(let i=0;i<n;i++){const j=i%3,x=[.7,.9,1.05][j];b.e(x+b.r()*[.15,.1,.15][j],1.38,t+.01,M(E,.8),.022)}}],
   [7,n=>{scr();line(b,n,-1.1,1.05,.1,1.05,t+.012,WH,.03,[5,.22,0],[-1.1,1.2,0],.03)}],
   [5,n=>{scr();line(b,n,-1.1,.9,-.25,.9,t+.012,AMH,.03,[5,.22,.78],[-1.1,.85,0],.03)}],
   [6,n=>{scr();for(let i=0;i<n;i++){const j=i%3,w=[.9,.75,.6][j];b.e(-1.1+b.r()*w,.7-j*.1,t+.012,M(CY,.8),.022,[5,.22,.3+j*.05],[-1.1,w,0])}}],
   [4,n=>{scr();perim(b,n,-.85,.28,.6,.17,.08,t+.012,AM,.026,[7,2,0],[-.85,.28,t])}],
   [8,n=>{scr();perim(b,Math.ceil(n*.55),.72,.8,.95,.6,.08,t+.012,V,.026);
      ring(b,Math.floor(n*.15),.95,.97,.09,t+.012,AMH,.026);
      poly(b,n-Math.ceil(n*.55)-Math.floor(n*.15),[[.3,.58],[.55,.86],[.7,.7],[.85,.84],[1.1,.58]],t+.012,PK,.022,[6,1.5,rnd()])}],
   [5,n=>{scr();for(let i=0;i<n;i++){const p=rrPt(.55,.22,.05,b.r());b.e((i&1?.95:.35)+p[0],.28+p[1],t+.012,i&1?M(PK,.8):M(CY,.8),.022)}}],
   [8,n=>{deck();perim(b,Math.ceil(n*.75),0,.875,SW,1.75,.1,0,CYW,.03,null,null,false);}],
   [0,()=>{}],
   [4,n=>{deck();for(let i=0;i<n;i++){const p=rrPt(SW,1.75,.1,b.r());b.e(p[0],-.07,.875+p[1],M(CY,.8),.026)}}],
   [4,n=>{deck();for(let i=0;i<n;i++){const p=rrPt(SW,1.75,.1,b.r());b.e(p[0],-b.r()*.07,.875+p[1],M(CY,.7),.024)}}],
   [14,n=>{deck();for(let i=0;i<n;i++){const k=i%48,row=(k/12)|0,col=k%12,p=rrPt(.16,.12,.03,b.r());b.e(-1.1+col*.2+p[0],.004,.3+row*.19+p[1],CYW,.022,[6,1.5+rnd()*3,rnd()])}}],
   [3,n=>{deck();for(let i=0;i<n;i++){const p=rrPt(1.2,.12,.04,b.r());b.e(p[0],.004,1.0+p[1],CY,.022)}}],
   [3,n=>{deck();for(let i=0;i<n;i++){const p=rrPt(.8,.38,.06,b.r());b.e(p[0],.004,1.36+p[1],M(V,1.1),.022)}}],
   [2,n=>{deck();for(let i=0;i<n;i++)b.e((b.r()-.5)*SW*.9,-.02+b.r()*.03,.02+b.r()*.03,E,.026)}],
   [3,n=>{scr();box(b,n,0,cy,0,SW-.4,SH-.4,.05,M(CY,.35),.02,[6,.8+rnd()*2,rnd()])}]
  ]);
}
function shapeGears(b,N){buildGears(b,N,true)}
function shapeRobot(b,N){
  const HC=.75,BC=-.52;
  distribute(b,N,[
   [14,n=>perim(b,n,0,HC,1.5,1.1,.36,.5,PK,.032,null,null,true)],
   [7,n=>wall(b,n,0,HC,1.5,1.1,.36,.5,M(PK,.85),.026)],
   [6,n=>perim(b,n,0,HC,1.2,.72,.26,.512,[.8,.7,1],.024)],
   [8,n=>fillRR(b,n,0,HC,1.18,.7,.26,.508,(x,y)=>M([.25,.2,.6],.75+.25*Math.sin(y*60)),.021,[6,1+rnd()*2,rnd()])],
   [4,n=>{for(let i=0;i<n;i++){const s=i&1?1:-1,a=b.r()*TAU,d=Math.sqrt(b.r());b.e(s*.3+Math.cos(a)*d*.12,.82+Math.sin(a)*d*.15,.52,CYW,.034,[3,0,s>0?0:0],[0,.82,0])}}],
   [3,n=>{for(let i=0;i<n;i++){const s=i&1?1:-1,a=(i+b.r())/n*TAU;b.e(s*.3+Math.cos(a)*.17,.82+Math.sin(a)*.21,.52,M(CY,.8),.022,[3,0,0],[0,.82,0])}}],
   [4,n=>{for(let i=0;i<n;i++){const a=mix(-2.55,-.6,(i+b.r()*.5)/n);b.e(Math.cos(a)*.28,.52+Math.sin(a)*.2+.14,.52,AMH,.03)}}],
   [4,n=>{for(let i=0;i<n;i++){const s=i&1?1:-1,a=(i+b.r())/n*TAU;b.e(s*.88,HC-.05+Math.sin(a)*.26,Math.cos(a)*.26,PK,.026,[7,1.6,.2],[s*.88,HC-.05,0])}}],
   [2,n=>{for(let i=0;i<n;i++){const s=i&1?1:-1,a=b.r()*TAU,d=Math.sqrt(b.r())*.18;b.e(s*.92,HC-.05+Math.sin(a)*d,Math.cos(a)*d,CYW,.026,[7,1.6,.2],[s*.92,HC-.05,0])}}],
   [2,n=>line(b,n,0,1.3,0,1.68,0,E,.026)],
   [2,n=>sphere(b,n,0,1.78,0,.09,AMH,.04,[7,3,0],[0,1.78,0])],
   [5,n=>ring(b,n,0,1.78,.45,0,M(CYW,.9),.026,[4,.4,rnd()],[0,1.78,0])],
   [3,n=>ring(b,n,0,1.78,.45,0,M(PK,.9),.026,[4,.4,rnd()+.33],[0,1.78,0])],
   [3,n=>ring(b,n,0,1.78,.45,0,M(V,1.2),.026,[4,.4,rnd()+.66],[0,1.78,0])],
   [3,n=>{for(let i=0;i<n;i++){const a=(i+b.r())/n*TAU;b.e(Math.cos(a)*.22,.08,Math.sin(a)*.22,M(E,.8),.024)}}],
   [10,n=>perim(b,n,0,BC,1.15,.85,.3,.37,PK,.03,null,null,true)],
   [5,n=>wall(b,n,0,BC,1.15,.85,.3,.37,M(PK,.8),.026)],
   [5,n=>perim(b,n,0,BC+.05,.62,.42,.1,.375,CYW,.024)],
   [3,n=>{for(let i=0;i<n;i++){const a=b.r()*TAU,d=Math.sqrt(b.r())*.13;b.e(Math.cos(a)*d,BC+.05+Math.sin(a)*d,.378,WH,.04,[7,2.6,0],[0,BC+.05,0])}}],
   [2,n=>line(b,n,-.4,BC-.28,.4,BC-.28,.378,M(V,1.2),.022)],
   [3,n=>fillRR(b,n,0,BC,1.1,.8,.28,.34,(x,y)=>M([.3,.2,.6],.8),.02,[6,1+rnd()*2,rnd()])],
   [3,n=>sphere(b,n,-.95,BC+.15,.15,.18,M(PK,.9),.026,[11,1.4,rnd()])],
   [4,n=>{ // waving arm + hand
      for(let i=0;i<n;i++){const u=b.r(),hand=u>.55;const pv=[.62,BC+.22,.1];
        if(hand){const a=b.r()*TAU,q=b.r()*2-1,s=Math.sqrt(1-q*q);b.e(.98+s*Math.cos(a)*.17,BC+.02+q*.17,.15+s*Math.sin(a)*.17,CYW,.028,[12,1.5,0],pv)}
        else b.e(mix(.62,.9,b.r()),mix(BC+.22,BC+.06,b.r()),.12,M(PK,.9),.024,[12,1.5,0],pv)}}],
   [3,n=>box(b,n,0,HC,0,1.2,.9,.7,M(PK,.28),.02,[6,.8+rnd()*2,rnd()])]
  ]);
  b.ty+=0;
}
const SHAPES=[shapePhone,shapeLaptop,shapeGears,shapeRobot];
/* ---- planet icons ---- */
function iconPhone(b,N){const z=.05;distribute(b,N,[
  [26,n=>perim(b,n,0,0,.5,.96,.12,z,E,.034,null,null,true)],[10,n=>wall(b,n,0,0,.5,.96,.12,z,V,.03)],
  [10,n=>perim(b,n,0,0,.42,.86,.08,z+.004,V,.028)],
  [34,n=>{for(let i=0;i<n;i++){const k=i%6,c=k%2,r=(k/2)|0,p=rrPt(.15,.15,.04,b.r());b.e(-.1+c*.2+p[0],.22-r*.22+p[1],z+.006,[CYW,AMH,PK][r],.026)}}],
  [4,n=>fillRR(b,n,0,.4,.16,.04,.02,z+.006,()=>E,.026)],[16,n=>fillRR(b,n,0,0,.42,.86,.08,z+.002,()=>M(V,.6),.024,[6,1+rnd()*2,rnd()])]])}
function iconWeb(b,N){const z=.045;distribute(b,N,[
  [24,n=>perim(b,n,0,0,1.0,.76,.1,z,E,.034,null,null,true)],[8,n=>wall(b,n,0,0,1,.76,.1,z,CY,.03)],
  [6,n=>line(b,n,-.5,.24,.5,.24,z+.004,CY,.026)],
  [4,n=>{for(let i=0;i<n;i++){const j=i%3,a=b.r()*TAU,d=Math.sqrt(b.r())*.03;b.e(-.38+j*.1+Math.cos(a)*d,.31+Math.sin(a)*d,z+.006,[PK,AMH,CYW][j],.028)}}],
  [8,n=>line(b,n,-.36,.1,.1,.1,z+.006,WH,.03,[5,.25,0],[-.36,.46,0])],[6,n=>line(b,n,-.36,-.02,-.12,-.02,z+.006,M(CYW,.8),.026)],
  [10,n=>perim(b,n,.27,-.1,.36,.32,.05,z+.006,V,.028)],[6,n=>ring(b,n,.37,-.02,.05,z+.006,AMH,.026)],
  [8,n=>perim(b,n,-.2,-.22,.5,.14,.07,z+.006,AM,.026,[7,2,0],[-.2,-.22,0])],[16,n=>fillRR(b,n,0,0,.92,.68,.08,z+.002,()=>M(CY,.4),.024,[6,1+rnd()*2,rnd()])]])}
function iconGear(b,N){buildGears(b,N,false)}
function iconChat(b,N){const z=.05;distribute(b,N,[
  [30,n=>perim(b,n,0,.1,.98,.64,.22,z,E,.034,null,null,true)],[10,n=>wall(b,n,0,.1,.98,.64,.22,z,PK,.03)],
  [8,n=>poly(b,n,[[-.34,-.22],[-.42,-.46],[-.12,-.24]],z,E,.03)],
  [9,n=>{for(let i=0;i<n;i++){const j=i%3,a=b.r()*TAU,d=Math.sqrt(b.r())*.055;b.e(-.25+j*.25+Math.cos(a)*d,.1+Math.sin(a)*d,z+.006,WH,.04,[6,4.2,j/3])}}],
  [14,n=>fillRR(b,n,0,.1,.9,.56,.2,z+.002,()=>M(PK,.55),.024,[6,1+rnd()*2,rnd()])]])}
const ICONS=[iconPhone,iconWeb,iconGear,iconChat];

/* ---------------- WebGL setup ---------------- */
let gl=null,P={},R={},raf=0,running=false,visibleOnScreen=true,docVisible=!document.hidden;
const state={N:0,qual:1,scale:1,w:1,h:1,cssW:1,cssH:1};
const FOV=40*Math.PI/180,TANH=Math.tan(FOV/2);

const GLSL_H='#version 300 es\nprecision highp float;\n';
const VS_HOLO=GLSL_H+`
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aPiv;layout(location=2) in vec3 aMot;layout(location=3) in vec3 aCol;layout(location=4) in vec2 aSS;
uniform mat4 uVP;uniform vec3 uCenter,uCam;uniform float uScale,uRotY,uTime,uK,uMat,uVT,uProj,uBright,uEnergy,uAlpha,uScan,uVort,uSize;
out vec4 vCol;
float h11(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){
  vec3 p=aPos;float al=1.,t=uTime;int ty=int(aMot.x+.5);float sp=aMot.y,ph=aMot.z;
  if(ty==1){p.xy=aPiv.xy+rot(sp*t+ph)*(p.xy-aPiv.xy);}
  else if(ty==2){float y0=aPiv.x,H=aPiv.y;float ny=y0+mod(p.y-y0+sp*t,H);float u=(ny-y0)/H;al*=smoothstep(0.,.12,u)*smoothstep(1.,.88,u);p.y=ny;}
  else if(ty==3){float c=fract(t*.27+ph+.37);float b=smoothstep(.93,.955,c)*(1.-smoothstep(.965,.99,c));p.y=aPiv.y+(p.y-aPiv.y)*(1.-.93*b);}
  else if(ty==4){float s=fract(ph+t*sp);p=aPiv+(p-aPiv)*(.22+1.15*s);al*=(1.-s)*smoothstep(0.,.08,s);}
  else if(ty==5){float c=fract(ph+t*sp);float u=(p.x-aPiv.x)/aPiv.y;al*=step(u,c*1.3)*(1.-smoothstep(.95,1.,c));}
  else if(ty==6){float w=.5+.5*sin(t*sp+ph*6.2831);al*=.3+.7*w*w;}
  else if(ty==7){float w=sin(t*sp+ph*6.2831);p=aPiv+(p-aPiv)*(1.+.14*w);al*=.8+.2*w;}
  else if(ty==9){float f=fract(ph+t*sp);p=mix(aPiv,aPos,f);al*=sin(3.14159*f);}
  else if(ty==11){p.y+=sin(t*sp+ph*6.2831)*.05;}
  else if(ty==12){float a=.45*sin(t*sp+ph*6.2831);p.xy=aPiv.xy+rot(a)*(p.xy-aPiv.xy);}
  float cy=cos(uRotY),sy=sin(uRotY);vec3 q=p*uScale;q=vec3(cy*q.x+sy*q.z,q.y,-sy*q.x+cy*q.z);
  vec3 W=q+uCenter;float seed=aSS.x;
  float hs=h11(seed*91.);
  float h2=uMat>.5?(1.-clamp((aPos.y*uScale+1.8)/3.6,0.,1.))*.75+hs*.25:hs;
  float kk=clamp(uK*1.75-h2*.75,0.,1.);float e=kk*kk*(3.-2.*kk);
  float u=h11(seed*13.7),v=h11(seed*5.3);
  float yv=(v-.5)*3.4;float rr=.2+1.9*pow(abs(yv)/1.7,1.6)*(.6+.8*u)+.16*u;
  float ang=u*31.4+uVT*(2.4/(rr+.25))+yv*1.4;
  vec3 V=uCenter+vec3(rr*cos(ang),yv*.9,rr*sin(ang));
  vec3 Pp=mix(W,V,e);float sw=sin(3.14159*e);
  vec3 o=Pp-uCenter;o.xz=rot(sw*(1.2+3.*h11(seed*7.7)))*o.xz;
  Pp=uCenter+o+(vec3(h11(seed*3.1),h11(seed*4.1),h11(seed*6.1))-.5)*sw*.9;
  float dist=length(uCam-Pp);
  float depthB=smoothstep(16.,8.,dist)*.65+.55;
  vec3 col=aCol*uBright*depthB;
  if(uScan>0.){float beam=exp(-pow((fract(t*.2)*4.8-2.4-(W.y-uCenter.y))*4.2,2.));col*=1.+beam*1.6*uScan;
    col*=.9+.1*sin(W.y*90.-t*4.);}
  col=mix(col,vec3(1.,.8,.5)*1.15,e*.6*uVort);
  vCol=vec4(col*(.93+.07*sin(t*40.+seed*100.)),al*uAlpha);
  gl_Position=uVP*vec4(Pp,1.);
  gl_PointSize=clamp(aSS.y*uSize*uProj/dist*(1.+e*.5)*(1.+uEnergy*.12),1.2,48.);
}`;
const FS_POINT=GLSL_H+`in vec4 vCol;out vec4 o;
void main(){vec2 c=gl_PointCoord-.5;float d=dot(c,c)*4.;if(d>1.)discard;float a=exp(-d*3.4)+exp(-d*16.)*.9;o=vec4(vCol.rgb*a*vCol.a,1.);}`;

const VS_DYN=GLSL_H+`
layout(location=0) in vec3 aPos;layout(location=1) in float aSz;layout(location=2) in vec4 aCol;
uniform mat4 uVP;uniform vec3 uCam;uniform float uProj;out vec4 vCol;
void main(){vCol=aCol;float d=length(uCam-aPos);gl_Position=uVP*vec4(aPos,1.);gl_PointSize=clamp(aSz*uProj/d,1.,300.);}`;
const FS_DYN=GLSL_H+`in vec4 vCol;out vec4 o;
void main(){vec2 c=gl_PointCoord-.5;float d=dot(c,c)*4.;if(d>1.)discard;float a=exp(-d*3.)*(1.-d*d);o=vec4(vCol.rgb*a*vCol.a,1.);}`;

const VS_STATIC=GLSL_H+`
layout(location=0) in vec3 aPos;layout(location=1) in vec4 aCol;layout(location=2) in vec2 aM;
uniform mat4 uVP;uniform vec3 uCam,uAccent;uniform float uProj,uTime,uMode,uSpin,uShockR,uShockI,uAmp;out vec4 vCol;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){
  vec3 p=aPos;vec4 c=aCol;float s=aM.x,seed=aM.y;
  if(uMode<.5){float tw=.55+.45*sin(uTime*(.6+seed*2.)+seed*60.);c.a*=tw;}
  else if(uMode<1.5){float id=floor(seed);float dir=mod(id,2.)<.5?1.:-1.;float r=length(p.xz);
    p.xz=rot(uSpin*(.25+.1*id)*dir)*p.xz;
    float sh=exp(-pow((r-uShockR)*2.6,2.))*uShockI;c.rgb*=1.+sh*3.;c.rgb=mix(c.rgb,c.rgb*.5+uAccent*.7,.45);s*=1.+sh*1.2;
    p.y+=sh*.05;}
  else if(uMode<2.5){p.y+=sin(p.x*.9+uTime*.9+p.z*.5)*.2*uAmp+sin(p.z*1.4-uTime*.7+p.x*.3)*.12*uAmp;
    float sh=exp(-pow((length(p.xz)-uShockR*1.4)*1.6,2.))*uShockI;c.rgb*=1.+sh*2.;c.rgb=mix(c.rgb,c.rgb*.4+uAccent*.5,.3);}
  else{float comet=pow(.5+.5*cos((seed-uTime*.045)*6.2831*1.),10.);c.rgb*=.4+comet*2.2;c.a*=.5+.5*comet;s*=1.+comet;}
  float d=length(uCam-p);gl_Position=uVP*vec4(p,1.);gl_PointSize=clamp(s*uProj/d,1.,30.);vCol=c;
}`;

const VS_ORBIT=GLSL_H+`
layout(location=0) in vec4 aO;layout(location=1) in vec3 aS;
uniform mat4 uVP;uniform vec3 uCam,uCenter,uCol,uCol2,uPtr;uniform float uProj,uTime,uScale,uEnergy,uCharge,uPtrK,uAlpha;out vec4 vCol;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){
  float t=uTime;float r=aO.x*(1.+.07*sin(t*1.7+aO.z*9.))*(1.-uCharge*.6)*(1.+uEnergy*.1);
  float a=aO.z+t*aO.w*(1.+uEnergy*1.4+uCharge*3.5);
  vec3 l=vec3(cos(a)*r,0.,sin(a)*r);l.yz=rot(aO.y)*l.yz;l.xy=rot(aS.y)*l.xy;
  vec3 P=uCenter+l*uScale;
  vec3 dd=uPtr-P;float dl=length(dd);float f=smoothstep(1.7,0.,dl)*uPtrK;
  P+=dd/(dl+.001)*f*.3*(1.+sin(aO.z*5.+t*3.)*.3);
  vec3 col=mix(uCol,uCol2,fract(aO.z*3.17))*(1.+uEnergy*1.1+f*.9+uCharge*1.5);
  float d=length(uCam-P);gl_Position=uVP*vec4(P,1.);
  gl_PointSize=clamp(aS.x*(1.+uEnergy*.4+f*.6)*uProj/d,1.,24.);vCol=vec4(col,aS.z*uAlpha);
}`;
const VS_SHELL=GLSL_H+`
layout(location=0) in vec3 aPos;uniform mat4 uVP;uniform vec3 uCenter;uniform float uR,uTime,uEnergy;out vec3 vN,vP;
void main(){vN=aPos;vec3 P=uCenter+aPos*uR*(1.+.012*uEnergy*sin(uTime*3.+aPos.y*6.+aPos.x*4.));vP=P;gl_Position=uVP*vec4(P,1.);}`;
const FS_SHELL=GLSL_H+`in vec3 vN,vP;uniform vec3 uCam,uCol;uniform float uTime,uEnergy,uAlpha;out vec4 o;
void main(){vec3 n=normalize(vN),V=normalize(uCam-vP);float ndv=abs(dot(n,V));float f=pow(1.-ndv,2.3);
  float band=.5+.5*sin(n.y*10.+uTime*.9+n.x*3.);
  vec3 L=normalize(vec3(-.5,.8,.6)),Hh=normalize(L+V);float sp=pow(max(dot(n,Hh),0.),70.);
  float rim2=pow(1.-ndv,6.);
  vec3 c=uCol*(f*(.95+uEnergy*1.3)+.03+.06*band*f)+uCol*rim2*(.6+uEnergy)+vec3(1.)*sp*.5;
  o=vec4(c*uAlpha,1.);}`;

const VS_FS=GLSL_H+`out vec2 vUv;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);vUv=p;}`;
const FS_BRIGHT=GLSL_H+`in vec2 vUv;uniform sampler2D uT;uniform vec2 uTexel;out vec4 o;
void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 off=vec2(float(i&1)-.5,float(i>>1)-.5)*uTexel*2.;c+=texture(uT,vUv+off).rgb;}
  c*=.25;o=vec4(max(c-.38,0.)*1.9,1.);}`;
const FS_BLUR=GLSL_H+`in vec2 vUv;uniform sampler2D uT;uniform vec2 uDir;out vec4 o;
void main(){vec3 c=texture(uT,vUv).rgb*.227;c+=(texture(uT,vUv+uDir*1.385).rgb+texture(uT,vUv-uDir*1.385).rgb)*.316;
  c+=(texture(uT,vUv+uDir*3.23).rgb+texture(uT,vUv-uDir*3.23).rgb)*.07;o=vec4(c,1.);}`;
const FS_COMP=GLSL_H+`in vec2 vUv;uniform sampler2D uS,uB;uniform float uBloom;out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture(uS,vUv).rgb+texture(uB,vUv).rgb*uBloom;c+=(hash(gl_FragCoord.xy)-.5)/255.;c=clamp(c,0.,1.);
  o=vec4(c,max(c.r,max(c.g,c.b)));}`;

function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(s),src.split('\n').map((l,i)=>(i+1)+': '+l).join('\n'));throw new Error('shader')}return s}
function prog(vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));p._u={};return p}
const L=(p,n)=>{let l=p._u[n];if(l===undefined)l=p._u[n]=gl.getUniformLocation(p,n);return l};
const U1=(p,n,v)=>gl.uniform1f(L(p,n),v),U3=(p,n,v)=>gl.uniform3f(L(p,n),v[0],v[1],v[2]);

function mkRT(w,h){const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  return{tex,fbo,w,h}}
function freeRT(r){if(!r)return;gl.deleteTexture(r.tex);gl.deleteFramebuffer(r.fbo)}
function mkBuf(data,usage){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,usage||gl.STATIC_DRAW);return b}
function attrib(i,size,stride,off){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,stride*4,off*4)}

/* ---- scene data ---- */
let shapeData=[],iconData=[],holoBuf,holoVAO,iconVAO=[],iconCount=0,orbitVAO,orbitCount=0,shellVAO,shellCount=0,dynVAO,dynBuf;
let starVAO,starN=0,waveVAO,waveN=0,platVAO,platN=0,ellVAO,ellN=0,emptyVAO;
const DMAX=3600,dyn=new Float32Array(DMAX*8);let dn=0;
const dp=(x,y,z,s,r,g,b,a)=>{if(dn>=DMAX)return;const o=dn*8;dyn[o]=x;dyn[o+1]=y;dyn[o+2]=z;dyn[o+3]=s;dyn[o+4]=r;dyn[o+5]=g;dyn[o+6]=b;dyn[o+7]=a;dn++};
const shapeBuilt=[];
function getShape(i){if(!shapeData[i]){const b=new Builder(1000+i*77);SHAPES[i](b,state.N);shapeData[i]=finish(b,state.N)}return shapeData[i]}

function buildStatic(low){
  const r=rng(42);
  // stars
  starN=low?520:1300;let st=new Float32Array(starN*9);
  for(let i=0;i<starN;i++){const z=-2-r()*26,dist=11-z,hh=dist*TANH*1.25,x=(r()*2-1)*hh*1.15,y=(r()*2-1)*hh,big=r()<.07;
    const hue=r(),c=hue<.15?[1,.85,.6]:hue<.5?[.75,.8,1]:[.9,.85,1],a=(big?.9:.35+r()*.4);
    st.set([x,y,z,c[0],c[1],c[2],a,(big?.07:.025+r()*.03)*(1+(-z)*.012),r()],i*9)}
  starVAO=vao(mkBuf(st),9,[[0,3,0],[1,4,3],[2,2,7]]);
  // waves
  const gx=low?56:96,gz=low?18:30;waveN=gx*gz;const wv=new Float32Array(waveN*9);let k=0;
  for(let i=0;i<gx;i++)for(let j=0;j<gz;j++){const x=(i/(gx-1)-.5)*15+(r()-.5)*.1,z=-4+(j/(gz-1))*9.5+(r()-.5)*.1;
    const fade=clamp(1-Math.abs(x)/8,0,1)*clamp(.4+(z+4)/9.5*.8,0,1),mixv=j/gz;
    wv.set([x,-2.55,z,mix(.4,.25,mixv),mix(.3,.55,mixv),mix(.9,1,mixv),.5*fade,.035,r()],k++*9)}
  waveVAO=vao(mkBuf(wv),9,[[0,3,0],[1,4,3],[2,2,7]]);
  // platform
  const pl=[];const add=(x,y,z,c,a,s,id)=>pl.push(x,y,z,c[0],c[1],c[2],a,s,id);
  const rings=[[1.2,150,.8,.035,0],[1.45,200,.4,.025,1],[2.0,260,.45,.026,2],[2.55,300,.3,.024,3],[3.15,340,.18,.022,4]];
  rings.forEach(([rad,n,a,s,id])=>{n=low?n*.6|0:n;for(let i=0;i<n;i++){const th=i/n*TAU;add(Math.cos(th)*rad,FLOOR,Math.sin(th)*rad,[.7,.62,1],a*(id===2&&i%6<3?.35:1),s,id+(id===0?.0:0))}});
  for(let i=0;i<72;i++){const th=i/72*TAU,c=Math.cos(th),s=Math.sin(th);for(let j=0;j<4;j++){const rr=1.55+j*.07;add(c*rr,FLOOR,s*rr,[.9,.8,1],.55,.026,1)}}
  for(let i=0;i<(low?240:520);i++){const th=r()*TAU,d=Math.sqrt(r())*1.15;add(Math.cos(th)*d,FLOOR,Math.sin(th)*d,[.6,.5,1],.25*(1-d/1.4)+.05,.03,0)}
  for(let i=0;i<(low?160:340);i++){const th=r()*TAU,d=1.1*Math.sqrt(r()),h=r();add(Math.cos(th)*d,FLOOR+h*3.6,Math.sin(th)*d,[.55,.5,1],.2*(1-h)*(1-h*.6),.03,5)}
  platN=pl.length/9;platVAO=vao(mkBuf(new Float32Array(pl)),9,[[0,3,0],[1,4,3],[2,2,7]]);
  // orbit ellipses
  const el=[];const ellipse=(a,b,tilt,roll,n,col,al,seed0)=>{for(let i=0;i<n;i++){const th=i/n*TAU;let x=Math.cos(th)*a,y=0,z=Math.sin(th)*b;
    let y2=y*Math.cos(tilt)-z*Math.sin(tilt),z2=y*Math.sin(tilt)+z*Math.cos(tilt);let x3=x*Math.cos(roll)-y2*Math.sin(roll),y3=x*Math.sin(roll)+y2*Math.cos(roll);
    el.push(x3,y3+.1,z2-.8,col[0],col[1],col[2],al,.03,i/n)}};
  ellipse(4.6,3.0,.95,.28,low?160:320,[.55,.48,1],.5);ellipse(5.1,3.6,1.15,-.38,low?160:340,[.95,.7,.5],.42);
  ellN=el.length/9;ellVAO=vao(mkBuf(new Float32Array(el)),9,[[0,3,0],[1,4,3],[2,2,7]]);
}
function vao(buf,stride,attrs){const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,buf);attrs.forEach(([i,s,o])=>attrib(i,s,stride,o));v._b=buf;return v}

function buildOrbit(low){
  const r=rng(7),per=[];const add=(a,b,c,d,e,f,g)=>per.push(a,b,c,d,e,f,g);
  // free-floating orbit dust
  const nd=low?60:130;for(let i=0;i<nd;i++){const rad=.8+r()*.75;add(rad,(r()-.5)*1.5,r()*TAU,(r()<.5?-1:1)*(.35+r()*.6)*(1.3/rad),.02+r()*.03,(r()-.5)*1.2,.5+r()*.5)}
  // dotted orbit trails + comets
  const trails=[[1.0,.5,.3,.45],[1.2,-.6,-.9,-.38],[.88,1.1,.7,.55]];
  trails.forEach(([rad,inc,tl,sp])=>{const n=low?20:34;for(let i=0;i<n;i++)add(rad,inc,i/n*TAU,sp,.014,tl,.26);
    for(let j=0;j<9;j++)add(rad,inc,2.1-j*.075,sp,.05*(1-j/11),tl,1-j/10)});
  orbitCount=per.length/7;orbitVAO=vao(mkBuf(new Float32Array(per)),7,[[0,4,0],[1,3,4]]);
  // glass shell
  const lat=18,lon=28,vs=[],ix=[];for(let i=0;i<=lat;i++){const th=i/lat*Math.PI;for(let j=0;j<=lon;j++){const ph=j/lon*TAU;vs.push(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph))}}
  for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){const a=i*(lon+1)+j,b=a+lon+1;ix.push(a,b,a+1,b,b+1,a+1)}
  shellCount=ix.length;shellVAO=gl.createVertexArray();gl.bindVertexArray(shellVAO);const vb=mkBuf(new Float32Array(vs));attrib(0,3,3,0);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);shellVAO._b=[vb,ib];
}

function holoVAOmake(buf){return vao(buf,STRIDE,[[0,3,0],[1,3,3],[2,3,6],[3,3,9],[4,2,12]])}

function setup(){
  gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
  if(!gl)return false;
  const low=lowEnd();state.low=low;state.N=low?6500:13000;iconCount=low?420:760;
  P.holo=prog(VS_HOLO,FS_POINT);P.dyn=prog(VS_DYN,FS_DYN);P.stat=prog(VS_STATIC,FS_DYN);P.orb=prog(VS_ORBIT,FS_POINT);P.shell=prog(VS_SHELL,FS_SHELL);
  P.bright=prog(VS_FS,FS_BRIGHT);P.blur=prog(VS_FS,FS_BLUR);P.comp=prog(VS_FS,FS_COMP);
  emptyVAO=gl.createVertexArray();
  holoBuf=mkBuf(getShape(0),gl.DYNAMIC_DRAW);holoVAO=holoVAOmake(holoBuf);
  iconData=ICONS.map((fn,i)=>{const b=new Builder(500+i*13);fn(b,iconCount);const f=finish(b,iconCount);iconVAO[i]=holoVAOmake(mkBuf(f));return f});
  buildOrbit(low);buildStatic(low);
  dynBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,dynBuf);gl.bufferData(gl.ARRAY_BUFFER,dyn.byteLength,gl.DYNAMIC_DRAW);
  dynVAO=gl.createVertexArray();gl.bindVertexArray(dynVAO);attrib(0,3,8,0);attrib(1,1,8,3);attrib(2,4,8,4);
  gl.bindVertexArray(null);
  state.scale=Math.min(devicePixelRatio||1,low?1.5:2);
  resize(true);
  // build the other shapes off the critical path
  [1,2,3].forEach((i,k)=>setTimeout(()=>{if(gl)getShape(i)},400+k*250));
  return true;
}
function dispose(){
  if(!gl)return;cancelAnimationFrame(raf);raf=0;
  try{const ext=gl.getExtension('WEBGL_lose_context');
    [holoBuf,dynBuf].forEach(b=>gl.deleteBuffer(b));
    [holoVAO,dynVAO,orbitVAO,shellVAO,starVAO,waveVAO,platVAO,ellVAO,emptyVAO,...iconVAO].forEach(v=>{if(v){[].concat(v._b||[]).forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(v)}});
    Object.values(P).forEach(p=>gl.deleteProgram(p));freeRT(R.scene);freeRT(R.a);freeRT(R.b);void ext}catch(e){}
  gl=null;
}

/* ---------------- sizing ---------------- */
function resize(force){
  if(!gl)return;const r=sceneEl.getBoundingClientRect();if(!r.width)return;
  const w=Math.max(2,Math.round(r.width*state.scale)),h=Math.max(2,Math.round(r.height*state.scale));
  state.cssW=r.width;state.cssH=r.height;
  if(!force&&w===state.w&&h===state.h)return;
  state.w=w;state.h=h;canvas.width=w;canvas.height=h;
  freeRT(R.scene);freeRT(R.a);freeRT(R.b);
  R.scene=mkRT(w,h);const bw=Math.max(2,w>>2),bh=Math.max(2,h>>2);R.a=mkRT(bw,bh);R.b=mkRT(bw,bh);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  invalidate();
}
let needsFrame=true;const invalidate=()=>{needsFrame=true};

/* ---------------- math ---------------- */
function persp(f,a,n,fa){const t=1/Math.tan(f/2),nf=1/(n-fa);return[t/a,0,0,0,0,t,0,0,0,0,(fa+n)*nf,-1,0,0,2*fa*n*nf,0]}
const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function look(e,c){const z=nrm([e[0]-c[0],e[1]-c[1],e[2]-c[2]]),x=nrm(cross([0,1,0],z)),y=cross(z,x);
  return{m:[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1],x,y,z}}
function mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
let cam={eye:[0,1.2,11],vp:null,basis:null,aspect:1};
function project(p){const m=cam.vp,x=p[0],y=p[1],z=p[2];const cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cw=m[3]*x+m[7]*y+m[11]*z+m[15];
  return[(cx/cw*.5+.5)*state.cssW,(1-(cy/cw*.5+.5))*state.cssH,cw]}
function rayAtZ(sx,sy,zp){const nx=sx/state.cssW*2-1,ny=1-sy/state.cssH*2,b=cam.basis;
  const d=[-b.z[0]+b.x[0]*nx*TANH*cam.aspect+b.y[0]*ny*TANH,-b.z[1]+b.x[1]*nx*TANH*cam.aspect+b.y[1]*ny*TANH,-b.z[2]+b.x[2]*nx*TANH*cam.aspect+b.y[2]*ny*TANH];
  const t=(zp-cam.eye[2])/d[2];return[cam.eye[0]+d[0]*t,cam.eye[1]+d[1]*t,zp]}

/* ---------------- springs & state ---------------- */
function Spring(v,k,c){this.x=v;this.v=0;this.t=v;this.k=k||120;this.c=c||12}
Spring.prototype.step=function(dt){const n=Math.ceil(dt/.008)||1,h=dt/n;for(let i=0;i<n;i++){this.v+=(this.k*(this.t-this.x)-this.c*this.v)*h;this.x+=this.v*h}};
const planets=SV.map((s,i)=>({i,ox:new Spring(0,90,10),oy:new Spring(0,90,10),oz:new Spring(0,90,10),sc:new Spring(1,150,11),
  prox:0,e:.15,link:0,dim:1,pin:0,charge:0,pos:[0,0,0],rest:[0,0,0],px:[0,0]}));
const holo={y:new Spring(0,70,7),s:new Spring(1,90,9),rot:0,k:0,mat:0,vt:0,vort:0,bright:1,flash:0};
let cur=0,tr=null,pending=-1,T=0,last=0,realT=0,paused=false,lastAct=-99,nextAuto=8,introT=0,focusIdx=-1;
const ptr={x:0,y:0,on:false,nx:0,ny:0,sx:0,sy:0};
const accent=[.55,.43,1],shock={r:99,i:0,t:0};
const bursts=[],stars=[];let nextShoot=4;
const sparksN=56,sparks=Array.from({length:sparksN},(_,i)=>{const r=rng(99+i);return{a:r()*TAU,d:.2+Math.sqrt(r())*1.7,sp:.08+r()*.14,ph:r(),sw:r()*TAU}});
const act=()=>{lastAct=realT};

function swapShape(i){if(!gl)return;gl.bindBuffer(gl.ARRAY_BUFFER,holoBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,getShape(i));holo.mat=1}
function startShock(){shock.t=0;shock.i=1;shock.r=0}
function setCurrent(i){cur=i;planetEls.forEach((el,k)=>el.setAttribute('aria-pressed',k===i?'true':'false'));liveEl.textContent=SV[i].name+' hologram';}
function select(i,auto){
  if(i===cur&&!tr){holo.s.v+=1.6;holo.y.v-=.8;startShock();return}
  if(tr){if(i!==tr.to)pending=i;return}
  if(reduced||!gl){if(gl){swapShape(i);holo.mat=0}setCurrent(i);accentT=SV[i].col;startShock();nextAuto=T+rnd()*2+7;invalidate();return}
  tr={to:i,t:0,swapped:false,shocked:false,auto:!!auto};
}
let accentT=SV[0].col;

/* ---------------- transition timeline ---------------- */
const TL={charge:.3,xferEnd:.8,impEnd:1.2,vortEnd:1.5,matEnd:2.15,shock:1.98,end:2.3};
const bz=(p0,p1,p2,u)=>{const a=1-u;return[a*a*p0[0]+2*a*u*p1[0]+u*u*p2[0],a*a*p0[1]+2*a*u*p1[1]+u*u*p2[1],a*a*p0[2]+2*a*u*p1[2]+u*u*p2[2]]};
const coreP=()=>[0,holo.y.x+.1,0];
const ctrl=(p)=>{const c=coreP();return[(p[0]+c[0])/2,(p[1]+c[1])/2+.85,(p[2]+c[2])/2+.9]};
let punch=0;
function stepTransition(dt){
  holo.k=0;holo.vort=0;punch=0;let chargeI=-1;
  if(!tr){holo.k=holo.mat?holo.k:0;return}
  tr.t+=dt;const t=tr.t,p=planets[tr.to];
  if(t<TL.xferEnd)p.charge=easeOut(t/TL.charge);else p.charge=Math.max(0,1-(t-TL.xferEnd)/.4);
  if(t>TL.charge&&t<TL.xferEnd+.02){const u=easeIn((t-TL.charge)/(TL.xferEnd-TL.charge))*.35+.65*clamp((t-TL.charge)/(TL.xferEnd-TL.charge),0,1);
    const from=p.pos,mid=ctrl(from),c=coreP();
    for(let j=0;j<30;j++){const uu=clamp(u-j*.022,0,1),q=bz(from,mid,c,uu),f=1-j/30;
      const col=SV[tr.to].col;dp(q[0],q[1],q[2],(.2+.16*(j===0))*f+.04,mix(col[0],1,.6*f),mix(col[1],1,.6*f),mix(col[2],1,.6*f),f*f*1.4)}
  }
  if(t>=TL.xferEnd&&t<TL.xferEnd+.5){holo.flash=1-(t-TL.xferEnd)/.5}else if(t<TL.xferEnd)holo.flash=0;
  if(t>=TL.xferEnd&&t<TL.impEnd){holo.k=easeIn((t-TL.xferEnd)/(TL.impEnd-TL.xferEnd));holo.mat=0}
  if(t>=TL.impEnd&&!tr.swapped){tr.swapped=true;swapShape(tr.to)}
  if(t>=TL.impEnd&&t<TL.vortEnd)holo.k=1;
  if(t>=TL.vortEnd){holo.k=1-easeOut((t-TL.vortEnd)/(TL.matEnd-TL.vortEnd));}
  if(t>=TL.matEnd)holo.k=0;
  holo.vort=t>=TL.xferEnd?1:0;
  if(t>=TL.xferEnd&&t<TL.matEnd+.1)punch=Math.sin(clamp((t-TL.xferEnd)/(TL.matEnd-TL.xferEnd),0,1)*Math.PI);
  if(t>=TL.shock&&!tr.shocked){tr.shocked=true;startShock();holo.y.v-=1.6;holo.s.v-=.9;setCurrent(tr.to);accentT=SV[tr.to].col;
    for(let i=0;i<34;i++){const a=rnd()*TAU,s=1+rnd()*1.6;bursts.push({x:0,y:FLOOR+.05,z:0,vx:Math.cos(a)*s*.7,vy:1.2+rnd()*1.8,vz:Math.sin(a)*s*.7,l:0,ml:.8+rnd()*.7})}}
  if(t>=TL.end){tr=null;holo.k=0;holo.vort=0;nextAuto=T+7+rnd()*2;if(pending>=0){const n=pending;pending=-1;select(n)}}
  if(tr){const wormhole=t>=TL.impEnd&&t<TL.vortEnd+.2;holo.vt+=dt*(wormhole?9:3)}
}

/* ---------------- per-frame ---------------- */
let hoverIdx=-1,qEMA=16,slow=0,fastc=0;
function frame(now){
  raf=0;if(!gl||!running)return;
  let dt=Math.min((now-last)/1000,.05);if(!isFinite(dt)||dt<0)dt=.016;last=now;
  realT+=dt;const dtA=paused?0:dt*(reduced?.25:1);T+=dtA;
  // adaptive quality
  qEMA=qEMA*.95+dt*1000*.05;
  if(qEMA>21&&state.qual>.5){slow++;if(slow>50){state.qual=Math.max(.5,state.qual-.12);state.scale=Math.max(.75,state.scale-.15);slow=0;qEMA=16;resize(true)}}else slow=0;
  if(qEMA<12.5&&state.qual<1&&!state.low){fastc++;if(fastc>240){state.qual=Math.min(1,state.qual+.1);fastc=0}}else fastc=0;

  const r=sceneEl.getBoundingClientRect();
  if(Math.abs(r.width-state.cssW)>.5||Math.abs(r.height-state.cssH)>.5)resize();
  state.rx=r.left;state.ry=r.top;
  // pointer smoothing → parallax
  const hasP=ptr.on;
  const tx=hasP?clamp(((ptr.x-r.left)/r.width-.5)*2,-1.2,1.2):0,ty=hasP?clamp(((ptr.y-r.top)/r.height-.5)*2,-1.2,1.2):0;
  const sm=1-Math.pow(.001,dt);ptr.sx+=(tx-ptr.sx)*sm*.9;ptr.sy+=(ty-ptr.sy)*sm*.9;
  scene_parallax();
  // camera
  dn=0;stepTransition(tr?dt:0);
  const ex=ptr.sx*.55,ey=1.2-ptr.sy*.3;
  const lk=look([ex,ey,11-punch*.55],[0,-.1,0]);cam.basis=lk;cam.eye=[ex,ey,11-punch*.55];cam.aspect=state.w/state.h;
  cam.vp=mul(persp(FOV,cam.aspect,.5,80),lk.m);
  // intro
  introT=Math.min(introT+dt,6);
  if(!reduced&&introT<1.4&&!tr){holo.k=1-easeOut(introT/1.3);holo.mat=1;holo.vort=1;holo.vt+=dt*4}
  // planets
  const ptrOn=ptr.on||focusIdx>=0;let best=-1,bestRaw=0;const raws=[];
  planets.forEach((p,i)=>{const s=SV[i],base=s.base;
    const fx=Math.sin(T*s.fl[0]*.6+i*1.7)*.14,fy=Math.sin(T*s.fl[1]*.55+i*2.3)*.2,fz=Math.cos(T*s.fl[2]*.5+i)*.12;
    p.rest=[base[0]+fx,base[1]+fy,base[2]+fz];
    const bp=project(base);p.bp=bp;const dist=bp[2],Rpx=PR*(state.cssH/(2*TANH))/dist;p.Rpx=Rpx;
    let raw=0;
    if(hasP){const dx=ptr.x-r.left-bp[0],dy=ptr.y-r.top-bp[1],d=Math.hypot(dx,dy);raw=sstep(Rpx*3.6,Rpx*1.15,d)}
    if(focusIdx===i)raw=1;
    raws.push(raw);if(raw>bestRaw){bestRaw=raw;best=i}});
  hoverIdx=bestRaw>.55?best:-1;
  planets.forEach((p,i)=>{
    const tgt=(i===best&&!tr)?raws[i]:0;p.prox+=(tgt-p.prox)*(1-Math.pow(.0005,dt));
    const dimT=(best>=0&&best!==i&&!tr)?1-.55*bestRaw:(tr&&tr.to!==i?.7:1);p.dim+=(dimT-p.dim)*(1-Math.pow(.003,dt));
    p.pin=clamp((introT-.25-i*.18)/.7,0,1);
    // magnet
    let tox=0,toy=0,toz=0;
    if(hasP&&p.prox>.02){const w=rayAtZ(ptr.x-r.left,ptr.y-r.top,p.rest[2]);const dx=w[0]-p.rest[0],dy=w[1]-p.rest[1];const l=Math.hypot(dx,dy)||1,m=Math.min(.55,l*.4)*p.prox;tox=dx/l*m;toy=dy/l*m;toz=.35*p.prox}
    p.ox.t=tox;p.oy.t=toy;p.oz.t=toz;p.ox.step(dt);p.oy.step(dt);p.oz.step(dt);
    p.sc.t=1+.34*p.prox+(cur===i?.08:0)+p.charge*.22;p.sc.step(dt);
    const et=Math.max(p.prox*1.05,cur===i?.5:.14,p.charge*2);p.e+=(et-p.e)*(1-Math.pow(.01,dt));
    p.link+=((i===best&&!tr?raws[i]:0)-p.link)*(1-Math.pow(.004,dt));
    p.pos=[p.rest[0]+p.ox.x,p.rest[1]+p.oy.x,p.rest[2]+p.oz.x];
    // DOM button (stable at base position, size ~ planet)
    const Rpx=p.Rpx,el=planetEls[i],D=Math.max(Rpx*2.6,48);
    el.style.width=el.style.height=D+'px';
    el.style.transform=`translate3d(${p.bp[0]-D/2}px,${p.bp[1]-D/2}px,0)`;
    el.style.setProperty('--dim',p.dim.toFixed(3));el.style.setProperty('--on',(p.prox).toFixed(3));
    el.classList.toggle('hu-in',p.pin>.3);
    el.querySelector('.hu-lbl').style.top=`calc(50% + ${Rpx*(1.12+.4*(p.sc.x-1)+.06)}px)`;
  });
  // hologram springs
  holo.y.step(dt);holo.s.step(dt);holo.y.t=0;holo.s.t=1;
  holo.rot=Math.sin(T*.35)*.35+ptr.sx*.4;
  // accent
  for(let k=0;k<3;k++)accent[k]+=(accentT[k]-accent[k])*(1-Math.pow(.05,dt));
  shock.t+=dt;shock.r=shock.t*3.6;shock.i=Math.max(0,1-shock.t/1.5)*1;
  needsFrame=false;
  // idle auto-demo
  const idleFor=realT-lastAct;
  if(!reduced&&!paused&&!tr&&hoverIdx<0&&focusIdx<0&&idleFor>2.5&&T>nextAuto&&introT>2){select((cur+1)%4,true)}
  draw(dtA);
  raf=requestAnimationFrame(frame);
}
function scene_parallax(){sceneEl.style.setProperty('--px',ptr.sx.toFixed(3));sceneEl.style.setProperty('--py',ptr.sy.toFixed(3))}

/* ---------------- draw ---------------- */
function drawHolo(vaoH,count,o){
  const p=P.holo;gl.useProgram(p);gl.bindVertexArray(vaoH);
  gl.uniformMatrix4fv(L(p,'uVP'),false,cam.vp);U3(p,'uCam',cam.eye);U3(p,'uCenter',o.c);
  U1(p,'uScale',o.s);U1(p,'uRotY',o.ry);U1(p,'uTime',T);U1(p,'uK',o.k||0);U1(p,'uMat',o.mat||0);U1(p,'uVT',holo.vt);
  U1(p,'uProj',state.h/(2*TANH));U1(p,'uBright',o.b);U1(p,'uEnergy',o.e||0);U1(p,'uAlpha',o.a);U1(p,'uScan',o.scan||0);U1(p,'uVort',o.vort||0);U1(p,'uSize',o.size||state.scale*.8+.2);
  gl.drawArrays(gl.POINTS,0,count);
}
function draw(dtA){
  const proj=state.h/(2*TANH);
  // ---- CPU dynamic sprites ----
  const core=[0,holo.y.x+.1,0];
  // halos + connections
  planets.forEach((p,i)=>{const c=SV[i].col,sc=p.sc.x;
    dp(p.pos[0],p.pos[1],p.pos[2]-.1,PR*sc*(4.4+p.e*1.6),c[0],c[1],c[2],(.09+.09*p.e)*p.dim*p.pin);
    if(p.link>.02){const mid=ctrl(p.pos);const n=72;
      for(let k=0;k<n;k++){const u=k/(n-1),q=bz(p.pos,mid,core,u),fl=.5+.5*Math.sin(u*16-T*7);
        dp(q[0],q[1],q[2],.075+.05*fl,mix(c[0],1,.3),mix(c[1],1,.3),mix(c[2],1,.3),p.link*(.45+1.1*fl)*sstep(0,.14,u)*(1-.5*sstep(.85,1,u)))}
      dp(core[0],core[1],core[2],1.2*p.link,c[0],c[1],c[2],.12*p.link)}
  });
  // transition sprites
  if(tr||holo.flash>0){const c=SV[tr?tr.to:cur].col;
    if(holo.flash>0)dp(core[0],core[1],core[2],3.4*holo.flash+.8,mix(c[0],1,.5),mix(c[1],1,.5),mix(c[2],1,.5),.7*holo.flash);
    if(tr&&tr.t>TL.xferEnd&&tr.t<TL.matEnd+.1){const w=Math.sin(clamp((tr.t-TL.xferEnd)/(TL.matEnd-TL.xferEnd),0,1)*Math.PI);
      dp(core[0],core[1],core[2],4.6*w,1,.74,.42,.18*w);dp(core[0],core[1],core[2],2.2*w,1,.9,.7,.22*w)}}
  // golden sparks
  for(let i=0;i<sparksN;i++){const s=sparks[i],f=(s.ph+T*s.sp)%1,x=Math.cos(s.a+T*.05)*s.d+Math.sin(T*.7+s.sw)*.06,z=Math.sin(s.a+T*.05)*s.d;
    dp(x,FLOOR+f*3.3,z,.045,1,.74,.35,Math.sin(Math.PI*f)*.85)}
  for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.l+=dtA||.016;if(b.l>b.ml){bursts.splice(i,1);continue}
    b.x+=b.vx*.016;b.y+=b.vy*.016;b.z+=b.vz*.016;b.vy-=.03;const f=1-b.l/b.ml;dp(b.x,b.y,b.z,.06*f+.02,1,.82,.5,f)}
  // shockwave ring
  if(shock.i>.01&&shock.r<8){const c=accent,n=state.low?120:200;for(let k=0;k<n;k++){const a=k/n*TAU;
    dp(Math.cos(a)*shock.r,FLOOR+.03,Math.sin(a)*shock.r,.12,mix(c[0],1,.55),mix(c[1],1,.55),mix(c[2],1,.55),shock.i*.55)}}
  // shooting stars
  if(!reduced&&!paused){nextShoot-=dtA;if(nextShoot<=0){nextShoot=5+rnd()*6;stars.push({x:-6+rnd()*5,y:3.4+rnd()*2.6,z:-7-rnd()*3,vx:7+rnd()*3,vy:-3-rnd()*2,l:0})}}
  for(let i=stars.length-1;i>=0;i--){const s=stars[i];s.l+=dtA||.016;if(s.l>1.1){stars.splice(i,1);continue}
    const hx=s.x+s.vx*s.l,hy=s.y+s.vy*s.l,f=Math.sin(Math.PI*clamp(s.l/1.1,0,1));
    for(let j=0;j<16;j++){const q=j/16;dp(hx-s.vx*q*.14,hy-s.vy*q*.14,s.z,.1*(1-q)+.02,.85,.9,1,f*(1-q)*(1-q))}}
  // upload dyn
  gl.bindBuffer(gl.ARRAY_BUFFER,dynBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,dyn,0,dn*8);

  // ---- scene pass ----
  gl.bindFramebuffer(gl.FRAMEBUFFER,R.scene.fbo);gl.viewport(0,0,state.w,state.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
  const S=P.stat;gl.useProgram(S);gl.uniformMatrix4fv(L(S,'uVP'),false,cam.vp);U3(S,'uCam',cam.eye);U1(S,'uProj',proj);U1(S,'uTime',T);U3(S,'uAccent',accent);
  U1(S,'uSpin',T);U1(S,'uShockR',shock.r);U1(S,'uShockI',shock.i);U1(S,'uAmp',reduced?.3:1);
  U1(S,'uMode',0);gl.bindVertexArray(starVAO);gl.drawArrays(gl.POINTS,0,starN*(state.qual>.7?1:.7)|0);
  U1(S,'uMode',2);gl.bindVertexArray(waveVAO);gl.drawArrays(gl.POINTS,0,waveN);
  U1(S,'uMode',3);gl.bindVertexArray(ellVAO);gl.drawArrays(gl.POINTS,0,ellN);
  U1(S,'uMode',1);gl.bindVertexArray(platVAO);gl.drawArrays(gl.POINTS,0,platN);
  // hologram
  const hs=SV[cur].hs*(tr&&tr.to!==cur&&tr.t>TL.impEnd?SV[tr.to].hs/SV[cur].hs:1);
  const hsc=(tr&&tr.swapped?SV[tr.to].hs:SV[cur].hs)*holo.s.x;
  let linkMax=0;planets.forEach(p=>linkMax=Math.max(linkMax,p.link));
  drawHolo(holoVAO,(state.N*state.qual)|0,{c:[0,.2+holo.y.x+Math.sin(T*.9)*.06,0],s:hsc,ry:holo.rot,k:holo.k,mat:holo.mat,b:1.05+holo.flash*.5+linkMax*.18,a:.85,scan:1,vort:holo.vort,e:0});
  // planets
  planets.forEach((p,i)=>{const c=SV[i].col,sc=p.sc.x,al=p.dim*p.pin;if(al<.01)return;
    const wc=[Math.min(1,c[0]+.35),Math.min(1,c[1]+.35),Math.min(1,c[2]+.35)];
    // glass shell
    const sh=P.shell;gl.useProgram(sh);gl.bindVertexArray(shellVAO);gl.uniformMatrix4fv(L(sh,'uVP'),false,cam.vp);U3(sh,'uCam',cam.eye);U3(sh,'uCenter',p.pos);
    U1(sh,'uR',PR*sc);U1(sh,'uTime',T);U1(sh,'uEnergy',p.e);U1(sh,'uAlpha',al);U3(sh,'uCol',c);gl.drawElements(gl.TRIANGLES,shellCount,gl.UNSIGNED_SHORT,0);
    // icon
    drawHolo(iconVAO[i],iconCount,{c:p.pos,s:.62*sc*(1+p.charge*.1),ry:T*.7+i*1.3+ptr.sx*.4,k:0,mat:0,b:(.85+p.e*.9)*al,a:1,vort:0,e:p.e,size:1.05});
    // orbiting particles
    const o=P.orb;gl.useProgram(o);gl.bindVertexArray(orbitVAO);gl.uniformMatrix4fv(L(o,'uVP'),false,cam.vp);U3(o,'uCam',cam.eye);U3(o,'uCenter',p.pos);
    U3(o,'uCol',c);U3(o,'uCol2',wc);U1(o,'uProj',proj);U1(o,'uTime',T+i*3.1);U1(o,'uScale',PR*sc*1.05);U1(o,'uEnergy',p.e);U1(o,'uCharge',p.charge);
    let pw=ptr.on?rayAtZ(ptr.x-state.rx,ptr.y-state.ry,p.pos[2]):[0,0,0];U3(o,'uPtr',pw);U1(o,'uPtrK',ptr.on?1:0);U1(o,'uAlpha',al*.9);
    gl.drawArrays(gl.POINTS,0,(orbitCount*Math.max(.5,state.qual))|0);
  });
  // dynamic sprites
  const D=P.dyn;gl.useProgram(D);gl.bindVertexArray(dynVAO);gl.uniformMatrix4fv(L(D,'uVP'),false,cam.vp);U3(D,'uCam',cam.eye);U1(D,'uProj',proj);gl.drawArrays(gl.POINTS,0,dn);

  // ---- bloom ----
  gl.disable(gl.BLEND);gl.bindVertexArray(emptyVAO);
  gl.bindFramebuffer(gl.FRAMEBUFFER,R.a.fbo);gl.viewport(0,0,R.a.w,R.a.h);gl.useProgram(P.bright);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.scene.tex);
  gl.uniform1i(L(P.bright,'uT'),0);gl.uniform2f(L(P.bright,'uTexel'),1/state.w,1/state.h);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(P.blur);gl.uniform1i(L(P.blur,'uT'),0);
  for(let pass=0;pass<2;pass++){
    const sp=pass?1.6:1;
    gl.bindFramebuffer(gl.FRAMEBUFFER,R.b.fbo);gl.bindTexture(gl.TEXTURE_2D,R.a.tex);gl.uniform2f(L(P.blur,'uDir'),sp/R.a.w,0);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,R.a.fbo);gl.bindTexture(gl.TEXTURE_2D,R.b.tex);gl.uniform2f(L(P.blur,'uDir'),0,sp/R.a.h);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,state.w,state.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(P.comp);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.scene.tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,R.a.tex);
  gl.uniform1i(L(P.comp,'uS'),0);gl.uniform1i(L(P.comp,'uB'),1);U1(P.comp,'uBloom',.95);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.activeTexture(gl.TEXTURE0);
}

/* ---------------- run control ---------------- */
function shouldRun(){return gl&&docVisible&&visibleOnScreen}
function start(){if(running||!shouldRun())return;running=true;last=performance.now();raf=requestAnimationFrame(frame)}
function stop(){running=false;cancelAnimationFrame(raf);raf=0}
function sync(){shouldRun()?start():stop()}
on(document,'visibilitychange',()=>{docVisible=!document.hidden;sync()});
const io=new IntersectionObserver(es=>{visibleOnScreen=es[0].isIntersecting;sync()},{threshold:0});io.observe(stage);off.push(()=>io.disconnect());
const ro=new ResizeObserver(()=>resize());ro.observe(sceneEl);off.push(()=>ro.disconnect());
on(reduceMQ,'change',e=>{reduced=e.matches});

/* ---------------- input ---------------- */
on(window,'pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;ptr.on=true;const r=sceneEl.getBoundingClientRect();
  if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom)act()},{passive:true});
on(document.documentElement,'mouseleave',()=>{ptr.on=false});
on(window,'pointerdown',e=>{if(stage.contains(e.target)||sceneEl.contains(e.target)){act();ptr.x=e.clientX;ptr.y=e.clientY;ptr.on=true}},{passive:true});
on(window,'pointerup',e=>{if(e.pointerType==='touch')setTimeout(()=>{ptr.on=false},500)},{passive:true});
on(window,'keydown',()=>act());
planetEls.forEach((el,i)=>{
  el.addEventListener('click',()=>{act();select(i)});
  el.addEventListener('focus',()=>{focusIdx=i;act()});el.addEventListener('blur',()=>{if(focusIdx===i)focusIdx=-1});
  el.addEventListener('keydown',e=>{const k=e.key;let n=-1;
    if(k==='ArrowRight'||k==='ArrowDown')n=(i+1)%4;else if(k==='ArrowLeft'||k==='ArrowUp')n=(i+3)%4;else if(k==='Home')n=0;else if(k==='End')n=3;
    if(n>=0){e.preventDefault();planetEls[n].focus()}});
});
motionBtn.addEventListener('click',()=>{paused=!paused;motionBtn.dataset.paused=String(paused);motionBtn.setAttribute('aria-label',paused?'Play animation':'Pause animation')});
on(window,'pagehide',()=>{stop();dispose()});

/* ---------------- boot ---------------- */
let ok=false;try{ok=setup()}catch(err){console.error(err);ok=false;dispose()}
if(!ok){sceneEl.classList.add('hu-nogl');planetEls.forEach((el,i)=>{const b=SV[i].base,w=130;el.style.width=el.style.height='64px';el.classList.add('in');
  el.style.left=`${(.5+b[0]/9)*100}%`;el.style.top=`${(.5-b[1]/9)*100}%`});}
else{
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop()});
  canvas.addEventListener('webglcontextrestored',()=>{shapeData=[];dispose();if(setup())sync()});

  if(reduced){introT=6}
  sync();
}

return ()=>{off.forEach(f=>f());stop();dispose()}
}
