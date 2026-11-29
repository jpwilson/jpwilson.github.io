/* Attachments: how each home ball is held to its spot on the string. Never a plain line; five kinds:
   tent  the string itself is pulled out to the ball's rim (and, on the web, the nearby spokes): a fly caught in the web
   cell  the ball's own hexagon (honey) stretches toward it into a teardrop that holds it; the neighbours' shared walls follow a little
   goo   a glossy neck in the ball's colour, a blob at the anchor, pinching thinner as it stretches
   gum   three strands that thin, snap one by one as the strain grows, and curl back
   coil  a shaded spring whose turns open as it stretches
   step() runs once per frame on the home view and writes the draw-only offsets sk[j] (model space, same indexing as str) for tent and cell.
   draw(b,ax,ay,ink,al) draws bead b's attachment: (ax,ay) its raw anchor on screen, b.s/b.r the ball, al the string's fade.
   Kinds are picked per shape visit for resting balls (SHAPES[shape].glue, repeats are weight) and per escape by pick(i); escape() in antics.js uses pick/free. */
(()=>{const X=window.JPX=window.JPX||{fx:{},glue:{},ant:{},shapes:[],looks:{}},G=X.glue;
const{sin,cos,hypot,atan2,exp,min,max,abs,random,floor,PI}=Math;
const DEF=['goo','gum','coil','tent'],KIND=['goo','goo','goo','goo','goo','goo','goo'];
let seen=-1,escI=-1,escK='',lastEsc='',nEsc=0;
const fav=L=>{let b=L[0],bn=0;for(const k of L){let c=0;for(const m of L)if(m===k)c++;if(c>bn){bn=c;b=k}}return b};
const NAMES=['tent','cell','goo','gum','coil'],prefs=()=>{const g=SHAPES[shape].glue,L=Array.isArray(g)?g.filter(k=>NAMES.includes(k)):[];return L.length?L:DEF};
const roll=(L,not)=>{const ok=L.filter(k=>k!==not);const M=ok.length?ok:L;return M[floor(random()*M.length)]};
// gum strands: per bead, snapped flags and the frame each one went
const GS=Array.from({length:7},()=>({sn:[0,0,0],at:[0,0,0],ok:0}));
const TH=[3.4,5,99];
// model-space stretch of each bead from its raw anchor, in ball radii (gum snaps on it)
const DM=new Float64Array(7),FADE=new Float64Array(7).fill(1),REL=new Uint8Array(7);
// a resting ball that an antic sends far off lets go (the escaping ball never does), and is held again once it is back
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
// cell: up to two coincident points (the shared walls) for every string point; ACC/TOUCH accumulate the frame's sk
let NBR=null,ACC=null,TOUCH=null;
function visit(){nEsc=0;const L=prefs();let prev='';for(let i=0;i<7;i++){KIND[i]=roll(L,L.length>2?prev:'');prev=KIND[i]}
  for(const g of GS){g.sn[0]=g.sn[1]=g.sn[2]=0}
  const S=SHAPES[shape];NBR=null;if(S.brk&&L.includes('cell')){NBR=new Int16Array(NP*2).fill(-1);const k=S.brk;
    for(let j=0;j<NP;j++){let c=0;const a=strT[j];for(let m=0;m<NP&&c<2;m++){if(floor(m/k)===floor(j/k))continue;const b=strT[m];if(hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<4)NBR[j*2+c++]=m}}}}
G.kind=i=>i===escI?escK:KIND[i];
// the escaping bead gets a kind of its own, never the same as the last escape's (when the shape allows another)
G.pick=i=>{const L=prefs(),g=SHAPES[shape].glue;escK=!nEsc++&&Array.isArray(g)&&L.length>1?fav(L):roll(L,lastEsc);lastEsc=escK;escI=i;GS[i].sn[0]=GS[i].sn[1]=GS[i].sn[2]=0;return escK};
G.free=()=>{escI=-1};
const BA=[0,0,0];
G.step=()=>{if(seen!==shapeT){seen=shapeT;visit()}
  if(!ACC){ACC=new Float64Array(NT*3);TOUCH=new Uint8Array(NT)}
  ACC.fill(0);TOUCH.fill(0);let any=0;const S=SHAPES[shape];
  for(let i=0;i<B.length&&i<7;i++){const b=B[i],a=bpos(i,BA),dx=b.p[0]-a[0],dy=b.p[1]-a[1],dz=b.p[2]-a[2],dl=hypot(dx,dy,dz),rr=b.rr||25;DM[i]=dl/rr;
    if(i===escI){REL[i]=0;FADE[i]=1}else{if(DM[i]>4.6)REL[i]=1;else if(DM[i]<1.1)REL[i]=0;FADE[i]=REL[i]?0:1-sm((DM[i]-3.5)/1.1)}
    const g=GS[i];if(DM[i]<1.1){g.sn[0]=g.sn[1]=g.sn[2]=0}else for(let k=0;k<3;k++)if(!g.sn[k]&&DM[i]>TH[k]){g.sn[k]=1;g.at[k]=t}
    if(dl<1.5||FADE[i]<=0)continue;const kd=G.kind(i),fd=FADE[i],ux=dx/dl,uy=dy/dl,uz=dz/dl;
    if(kd==='tent'){any=1;const pk=max(0,dl-rr*.45)*fd,j0=AI[i],sg=2.2+dl/20,K=min(30,floor(sg*3));
      if(j0<NP&&!S.brk)for(let d=-K;d<=K;d++){let j=j0+d;if(S.closed)j=(j%NP+NP)%NP;else if(j<0||j>=NP)continue;const w=exp(-d*d/(2*sg*sg))*pk;
        ACC[j*3]+=ux*w;ACC[j*3+1]+=uy*w;ACC[j*3+2]+=uz*w;TOUCH[j]=1}
      // the spokes and other extras near the anchor (and the whole string, if the anchor floats free) follow by distance
      const ro=40+dl*.45;for(let j=j0<NP?XB:0;j<NT;j++){if(j>=NP&&j<XB)continue;const p=str[j],ex=p[0]-a[0],ey=p[1]-a[1],ez2=p[2]-a[2],q=(ex*ex+ey*ey+ez2*ez2)/(2*ro*ro);if(q>4)continue;
        const w=exp(-q)*pk*.9;ACC[j*3]+=ux*w;ACC[j*3+1]+=uy*w;ACC[j*3+2]+=uz*w;TOUCH[j]=1}}
    else if(kd==='cell'&&S.brk){any=1;const k=S.brk,s0=i*k;if(s0+k>NP)continue;let cx=0,cy=0,cz=0;
      for(let j=s0;j<s0+k-1;j++){const p=str[j];cx+=p[0];cy+=p[1];cz+=p[2]}cx/=k-1;cy/=k-1;cz/=k-1;
      // the side facing the ball wraps round it on a small circle (the teardrop's tip), the far side stays put
      const bx=b.p[0],by=b.p[1],bz=b.p[2],Rh=rr*1.3,on=min(1,max(0,(dl-6)/(rr*1.2)))*fd;
      for(let j=s0;j<s0+k;j++){const p=str[j],rx=p[0]-cx,ry=p[1]-cy,rz=p[2]-cz,rl=hypot(rx,ry,rz)||1,c=(rx*ux+ry*uy+rz*uz)/rl,w=on*((1+c)/2)**2.4,pc=on*1.9*w*(1-w)*(1-w),al=rx*ux+ry*uy+rz*uz,lx=rx-ux*al,ly=ry-uy*al,lz=rz-uz*al,
          tx=bx+rx/rl*Rh+ux*rr*.25,ty=by+ry/rl*Rh+uy*rr*.25,tz=bz+rz/rl*Rh+uz*rr*.25,ox=(tx-p[0])*w+dx*.08*fd*(1-w)-lx*pc,oy=(ty-p[1])*w+dy*.08*fd*(1-w)-ly*pc,oz=(tz-p[2])*w+dz*.08*fd*(1-w)-lz*pc;
        ACC[j*3]+=ox;ACC[j*3+1]+=oy;ACC[j*3+2]+=oz;TOUCH[j]=1;
        if(NBR)for(let c2=0;c2<2;c2++){const m=NBR[j*2+c2];if(m<0)break;ACC[m*3]+=ox*.3;ACC[m*3+1]+=oy*.3;ACC[m*3+2]+=oz*.3;TOUCH[m]=1}}}}
  if(any)for(let j=0;j<NT;j++)if(TOUCH[j]){const s=sk[j];s[0]=ACC[j*3];s[1]=ACC[j*3+1];s[2]=ACC[j*3+2]}};
/* ---------- drawing ---------- */
// a tapered neck along a quadratic midline from (ax,ay) to (bx,by): half widths wa, wm (middle), wb; the middle bowed sideways by bow
function neck(ax,ay,bx,by,wa,wm,wb,bow){const dx=bx-ax,dy=by-ay,l=hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy,ny=ux,a=atan2(uy,ux),mx=(ax+bx)/2+nx*bow*2,my=(ay+by)/2+ny*bow*2,e=2*wm-(wa+wb)/2;
  ctx.moveTo(ax+nx*wa,ay+ny*wa);ctx.quadraticCurveTo(mx+nx*e,my+ny*e,bx+nx*wb,by+ny*wb);ctx.arc(bx,by,wb,a+PI/2,a-PI/2,true);
  ctx.quadraticCurveTo(mx-nx*e,my-ny*e,ax-nx*wa,ay-ny*wa);ctx.arc(ax,ay,wa,a-PI/2,a+PI/2,true)}
// a point on that neck's midline at u (0..1), offset sideways by s
const QP=[0,0];function qp(ax,ay,bx,by,bow,u,s){const dx=bx-ax,dy=by-ay,l=hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,mx=(ax+bx)/2+nx*bow*2,my=(ay+by)/2+ny*bow*2,v=1-u;
  QP[0]=v*v*ax+2*u*v*mx+u*u*bx+nx*s;QP[1]=v*v*ay+2*u*v*my+u*u*by+ny*s;return QP}
function shine(ax,ay,bx,by,bow,u0,u1,s,w,al){ctx.beginPath();for(let k=0;k<=8;k++){const p=qp(ax,ay,bx,by,bow,u0+(u1-u0)*k/8,s);k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}
  ctx.strokeStyle=`rgba(255,255,255,${al})`;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()}
function goo(b,ax,ay,hex,ink,al){const bx=b.s[0],by=b.s[1],rb=b.r,L=hypot(bx-ax,by-ay);if(L<rb*.4)return;const ux=(bx-ax)/L,uy=(by-ay)/L,nx=-uy,ny=ux;
  const wa=rb*.32,wb=rb*.62,wm=max(1.4,rb*.62/(1+(L/rb)**1.5*.38)),ex=bx-ux*rb*.45,ey=by-uy*rb*.45,mx=(ax+ex)/2,my=(ay+ey)/2,W=max(wa,wm)*1.1;
  const g=ctx.createLinearGradient(mx+nx*W,my+ny*W,mx-nx*W,my-ny*W);g.addColorStop(0,mix(hex,'#ffffff',.35,al));g.addColorStop(.45,mix(hex,'#ffffff',0,al));g.addColorStop(1,mix(hex,'#000000',.32,al));
  ctx.beginPath();neck(ax,ay,ex,ey,wa,wm,wb,0);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=mix(hex,'#000000',.45,al);ctx.lineWidth=2;ctx.stroke();
  // the blob at the anchor, then the wet highlight down the lit side
  ctx.beginPath();ctx.ellipse(ax-wa*.35,ay-wa*.45,wa*.38,wa*.2,-.6,0,6.2832);ctx.fillStyle=`rgba(255,255,255,${.85*al})`;ctx.fill();
  const s=(nx*-.6+ny*-.8>0?1:-1);shine(ax,ay,ex,ey,0,.18,min(.8,1-rb*1.1/L),s*wm*.45,max(1.3,wm*.32),.8*al)}
function gum(b,ax,ay,hex,ink,al){const bx=b.s[0],by=b.s[1],rb=b.r,L=hypot(bx-ax,by-ay);if(L<rb*.45)return;const ux=(bx-ax)/L,uy=(by-ay)/L,nx=-uy,ny=ux,g=GS[b.i];
  const te=max(3,rb*.2),tm=max(1.7,te*(1.2-DM[b.i]*.14)),body=mix(hex,'#ffffff',.12,al),rim=mix(hex,'#000000',.5,al);ctx.lineWidth=2;ctx.strokeStyle=rim;ctx.lineJoin='round';
  // a pad of gum squashed onto the anchor, the strands come out of it
  ctx.beginPath();ctx.ellipse(ax,ay,rb*.34,rb*.62,atan2(uy,ux),0,6.2832);ctx.fillStyle=body;ctx.fill();ctx.stroke();
  for(let k=0;k<3;k++){const s=k-1,a0x=ax+nx*s*rb*.42,a0y=ay+ny*s*rb*.42,b0x=bx-ux*rb*.7+nx*s*rb*.55,b0y=by-uy*rb*.7+ny*s*rb*.55,bow=s*rb*.16;
    if(!g.sn[k]){ctx.beginPath();neck(a0x,a0y,b0x,b0y,te,tm,te*1.1,bow);ctx.fillStyle=body;ctx.fill();ctx.stroke();shine(a0x,a0y,b0x,b0y,bow,.15,.7,-te*.3,max(1.2,tm*.45),.8*al);continue}
    // snapped: two stubs recoil and curl, one on the anchor, one on the ball
    const u=min(1,(t-g.at[k])/18),e=1-(1-u)**3,half=hypot(b0x-a0x,b0y-a0y)/2,ln=max(rb*.45,half*(1-e*.8)),cu=(1.7*e+.25)*(s||1);
    for(let e2=0;e2<2;e2++){const px=e2?b0x:a0x,py=e2?b0y:a0y,ang=atan2(e2?-uy:uy,e2?-ux:ux),tx=px+cos(ang+cu)*ln,ty=py+sin(ang+cu)*ln,cx=px+cos(ang+cu*.35)*ln*.7,cy=py+sin(ang+cu*.35)*ln*.7;
      ctx.beginPath();F_taper2(px,py,cx,cy,tx,ty,te,max(2,te*.7));ctx.fillStyle=body;ctx.fill();ctx.stroke()}}}
// a two-piece tapered stub through a control point (for the curled gum ends)
function F_taper2(x0,y0,cx,cy,x1,y1,w0,w1){const a0=atan2(cy-y0,cx-x0),a1=atan2(y1-cy,x1-cx),wm=(w0+w1)/2;
  ctx.moveTo(x0-sin(a0)*w0,y0+cos(a0)*w0);ctx.quadraticCurveTo(cx-sin(a1)*wm,cy+cos(a1)*wm,x1-sin(a1)*w1,y1+cos(a1)*w1);ctx.arc(x1,y1,w1,a1+PI/2,a1-PI/2,true);
  ctx.quadraticCurveTo(cx+sin(a1)*wm,cy-cos(a1)*wm,x0+sin(a0)*w0,y0-cos(a0)*w0);ctx.arc(x0,y0,w0,a0-PI/2,a0+PI/2,true)}
const CP=new Float64Array(3*97);
function coil(b,ax,ay,hex,ink,al){const bx=b.s[0],by=b.s[1],rb=b.r,ex=bx-(bx-ax)*0,L0=hypot(bx-ax,by-ay);if(L0<rb*.55)return;
  const ux=(bx-ax)/L0,uy=(by-ay)/L0,nx=-uy,ny=ux,Lc=L0-rb*.55,N=6,M=96,amp=rb*.36*min(1,1.25-Lc/(rb*14)),tilt=min(rb*.22,Lc/(N*2.2)),w=max(2.4,rb*.13);
  for(let i=0;i<=M;i++){const s=i/M,f=s*N*2*PI,along=s*Lc+tilt*cos(f)*(s>0&&s<1?1:0),acr=amp*sin(f)*min(1,s*N*1.5,(1-s)*N*1.5+.3);
    CP[i*3]=ax+ux*along+nx*acr;CP[i*3+1]=ay+uy*along+ny*acr;CP[i*3+2]=cos(f)}
  ctx.lineCap=ctx.lineJoin='round';
  const run=(front,style,lw,dx,dy)=>{ctx.beginPath();let on=0;for(let i=0;i<=M;i++){const f=CP[i*3+2]>=0;if(f===front){const x=CP[i*3]+dx,y=CP[i*3+1]+dy;on?ctx.lineTo(x,y):ctx.moveTo(x,y);on=1}else on=0}ctx.strokeStyle=style;ctx.lineWidth=lw;ctx.stroke()};
  run(false,mix(hex,'#000000',.55,al),w+1.5,0,0);run(false,mix(hex,'#000000',.3,al),w-.6,0,0);
  run(true,mix(hex,'#000000',.5,al),w+2.2,0,0);run(true,mix(hex,'#ffffff',.05,al),w,0,0);run(true,`rgba(255,255,255,${.8*al})`,max(1,w*.33),-w*.18,-w*.25);
  // the foot it is screwed into
  ctx.beginPath();ctx.arc(ax,ay,rb*.3,0,6.2832);ctx.fillStyle=mix(hex,'#000000',.15,al);ctx.fill();ctx.strokeStyle=mix(hex,'#000000',.5,al);ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.arc(ax-rb*.09,ay-rb*.1,rb*.1,0,6.2832);ctx.fillStyle=`rgba(255,255,255,${.8*al})`;ctx.fill()}
// tent: the string is already pulled (sk); thicken the pulled stretch so it reads as caught, with a sticky dab where it meets the ball
function tent(b,ax,ay,hex,ink,al){const bx=b.s[0],by=b.s[1],rb=b.r,L=hypot(bx-ax,by-ay);if(L<rb*.5)return;const k=min(1,(L-rb*.5)/(rb*1.5)),j0=AI[b.i],S=SHAPES[shape];
  ctx.lineCap=ctx.lineJoin='round';
  if(j0<NP&&!S.brk){const K=min(30,floor((2.2+DM[b.i]*25/20)*3));
    for(let d=-K+1;d<=K;d++){let j=j0+d,i0=j-1;if(S.closed){j=(j%NP+NP)%NP;i0=(i0%NP+NP)%NP}else if(i0<0||j>=NP)continue;const w=exp(-d*d/(2*(2.2+DM[b.i]*1.25)**2));if(w<.06)continue;
      const p=SP[i0],q=SP[j];ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.strokeStyle=mix(ink,paper,.45-.4*w,al);ctx.lineWidth=1.6+2.6*w*k;ctx.stroke()}}
  for(let j=XB;j<NT;j+=2){const p=SP[j],q=SP[j+1],s=sk[j],s2=sk[j+1],m=max(hypot(s[0],s[1],s[2]),hypot(s2[0],s2[1],s2[2]));if(m<4||hypot(p[0]-q[0],p[1]-q[1])<2)continue;
    ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.strokeStyle=rgba(ink,.8*al);ctx.lineWidth=1.6+min(1.6,m/30)*k;ctx.stroke()}
  const ux=(bx-ax)/L,uy=(by-ay)/L,px=bx-ux*rb*.92,py=by-uy*rb*.92;
  ctx.beginPath();ctx.arc(px,py,max(2.5,rb*.17)*k,0,6.2832);ctx.fillStyle=rgba(ink,al);ctx.fill();
  ctx.beginPath();ctx.arc(px-rb*.05,py-rb*.06,max(1,rb*.06)*k,0,6.2832);ctx.fillStyle=`rgba(255,255,255,${.8*al})`;ctx.fill()}
// cell: the stretched hexagon (already pulled by sk) gets a glossy membrane in the ball's colour
function cell(b,ax,ay,hex,ink,al){const S=SHAPES[shape];if(!S.brk)return goo(b,ax,ay,hex,ink,al);const bx=b.s[0],by=b.s[1],rb=b.r,L=hypot(bx-ax,by-ay),k=min(1,max(0,(L-rb*.25)/(rb*1.3)));if(k<=0)return;
  const s0=b.i*S.brk,n=S.brk-1;let gx=0,gy=0;for(let j=s0;j<s0+n;j++){gx+=SP[j][0];gy+=SP[j][1]}gx/=n;gy/=n;
  ctx.lineJoin=ctx.lineCap='round';ctx.beginPath();for(let j=s0;j<s0+n;j++){const q=SP[j];j>s0?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.closePath();
  const g=ctx.createRadialGradient(bx,by,rb*.7,bx,by,L+rb*2.2);g.addColorStop(0,mix(hex,'#ffffff',0,.75*k*al));g.addColorStop(1,mix(hex,'#ffffff',.5,.12*k*al));
  ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=mix(hex,'#000000',.5,k*al);ctx.lineWidth=2+2.6*k;ctx.stroke();ctx.strokeStyle=mix(hex,'#ffffff',.1,k*al);ctx.lineWidth=1+1.4*k;ctx.stroke();
  // highlight on the walls that face the light (upper left)
  ctx.beginPath();for(let j=s0;j<s0+n;j++){const p=SP[j],q=SP[j+1<s0+n?j+1:s0],mx=(p[0]+q[0])/2-gx,my=(p[1]+q[1])/2-gy,ml=hypot(mx,my)||1;
    if((mx*-.6+my*-.8)/ml>.35){const ox=-mx/ml*2.2,oy=-my/ml*2.2;ctx.moveTo(p[0]+ox,p[1]+oy);ctx.lineTo(q[0]+ox,q[1]+oy)}}
  ctx.strokeStyle=`rgba(255,255,255,${.75*k*al})`;ctx.lineWidth=1.4;ctx.stroke()}
const DRAW={goo,gum,coil,tent,cell};
G.draw=(b,ax,ay,ink,al)=>{if(b.i>=7||!(b.r>0)||!isFinite(ax+ay+b.s[0]+b.s[1]))return;const kd=G.kind(b.i),fn=Object.hasOwn(DRAW,kd)?DRAW[kd]:goo,hex=col[hueOf(b)]||'#888888',fd=FADE[b.i];if(fd<=.02)return;ctx.save();fn(b,ax,ay,hex,ink,al*fd);ctx.restore()};
})();
