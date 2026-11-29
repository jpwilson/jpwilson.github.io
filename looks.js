/* Detail-view looks. Register JPX.looks.<name>={...}; chosen with ?look=<name>, else the look with def:1 (contract in the hook reference).
   molecule (default): ball-and-stick. A black pool-ball hub, glossy two-tone tubes, capped stubs where there is more, chevrons along time order, bead chains for cross edges.
   sticker: matches the white cards. Flat colour, 3px ink outlines, hard offset shadows, "+n" pills, numbered badges on a dashed track.
   goo: everything is one glossy liquid. A wobbling white hub, pinched goo bridges, buds where there is more, droplets along time order.
   classic: the drawing from before the looks (every hook missing). */
(()=>{const X=window.JPX=window.JPX||{fx:{},glue:{},ant:{},shapes:[],looks:{}},L=X.looks;
const{sin,cos,hypot,PI,max,min,floor,abs,atan2}=Math,TAU=PI*2;
// page globals (ctx, t, reduce, col, hueOf, mix, rgba, paper, inkCss, dpr, focus, active, ...) are read only inside these functions, at draw time
const T=()=>reduce?0:t;
const hexOf=n=>col[hueOf(n)]||'#888888';
const SERIF='"Gloock","Iowan Old Style",Georgia,serif',SANS='"Familjen Grotesk","Helvetica Neue",Arial,sans-serif';
// unit vector from a to b and the normal that faces the light (upper left); written into a shared scratch object, no allocation
const V={l:0,ux:0,uy:0,nx:0,ny:0};
function dir(ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=hypot(dx,dy)||1e-6;V.l=l;V.ux=dx/l;V.uy=dy/l;V.nx=-V.uy;V.ny=V.ux;if(V.nx*-.6+V.ny*-.8<0){V.nx=-V.nx;V.ny=-V.ny}return V}
const seg=(ax,ay,bx,by)=>{ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by)};
// how far a node sits into the distance: 0 in front, 1 far back (the page fades balls the same way with n.f)
const mix2=(a,b,k)=>{const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16),c=i=>Math.round((x>>i&255)*(1-k)+(y>>i&255)*k);return'#'+((1<<24)|(c(16)<<16)|(c(8)<<8)|c(0)).toString(16).slice(1)};
const far=n=>1-((n.f||1)-.55)/.45;

/* ============================== molecule ============================== */
const HUB='#16161a';
// one glossy tube from a to b, the first half in colour cA and the second in cB (a ball-and-stick bond); fade blends it into the paper
function tube(ax,ay,bx,by,w,cA,cB,fade,al,glow){
  const v=dir(ax,ay,bx,by);if(v.l<2)return;const nx=v.nx,ny=v.ny,mx=(ax+bx)/2,my=(ay+by)/2;
  ctx.save();ctx.lineCap='round';
  ctx.shadowColor=`rgba(0,0,0,${.24*al})`;ctx.shadowBlur=w*1.3*dpr;ctx.shadowOffsetY=w*.6*dpr;
  seg(ax,ay,bx,by);ctx.strokeStyle=mix(cB,'#000000',.4,al);ctx.lineWidth=w;ctx.stroke();ctx.restore();
  ctx.save();ctx.lineCap='butt';
  for(let h=0;h<2;h++){const c=h?cB:cA,x0=h?mx:ax,y0=h?my:ay,x1=h?bx:mx,y1=h?by:my,dark=c===HUB;
    const fd=dark?fade*.45:fade;seg(x0,y0,x1,y1);ctx.strokeStyle=mix(mix2(c,'#000000',dark?.5:.42),paper,fd,al);ctx.lineWidth=w;ctx.stroke();
    const o1=w*.1,o2=w*.22;
    seg(x0+nx*o1,y0+ny*o1,x1+nx*o1,y1+ny*o1);ctx.strokeStyle=mix(dark?'#3a3a42':c,paper,fd,al);ctx.lineWidth=w*.62;ctx.stroke();
    seg(x0+nx*o2,y0+ny*o2,x1+nx*o2,y1+ny*o2);ctx.strokeStyle=`rgba(255,255,255,${(dark?.45:.72)*al*(1-fd*.6)})`;ctx.lineWidth=max(1,w*.2);ctx.stroke()}
  if(glow>0){seg(ax,ay,bx,by);ctx.lineCap='round';ctx.strokeStyle=`rgba(255,255,255,${.85*glow})`;ctx.lineWidth=w*(1+1.4*glow);ctx.stroke()}
  ctx.restore()}
// a four-point twinkle
function star(x,y,s,a,al,c){if(s<=.3||al<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();
  for(let i=0;i<8;i++){const q=i%2?s*.26:s,g=i*PI/4;i?ctx.lineTo(cos(g)*q,sin(g)*q):ctx.moveTo(q,0)}ctx.closePath();
  ctx.fillStyle=c||`rgba(255,255,255,${al})`;ctx.globalAlpha=c?al:1;ctx.fill();ctx.restore()}
// a small glossy bead without a gradient (cheap enough for chains of them)
function bead(x,y,r,c,al){ctx.beginPath();ctx.arc(x,y+r*.25,r,0,TAU);ctx.fillStyle=`rgba(0,0,0,${.18*al})`;ctx.fill();
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=mix(c,'#000000',.38,al);ctx.fill();
  ctx.beginPath();ctx.arc(x-r*.12,y-r*.14,r*.78,0,TAU);ctx.fillStyle=mix(c,'#ffffff',.08,al);ctx.fill();
  ctx.beginPath();ctx.arc(x-r*.34,y-r*.38,r*.3,0,TAU);ctx.fillStyle=`rgba(255,255,255,${.9*al})`;ctx.fill()}
const tubeW=(n,sc)=>max(2.6,(n.depth<=2?8:n.depth===3?6:4.6)*sc);
// the endpoints of a connector, pulled in to sit under each ball's rim
const E=[0,0,0,0];
function trim(a,b,ra,rb,ka,kb){const v=dir(a[0],a[1],b[0],b[1]);if(v.l<=ra*ka+rb*kb+2)return null;E[0]=a[0]+v.ux*ra*ka;E[1]=a[1]+v.uy*ra*ka;E[2]=b[0]-v.ux*rb*kb;E[3]=b[1]-v.uy*rb*kb;return E}
L.molecule={def:1,
  link(n,a,b,trail,front,lk){const p=n.parent,e=trim(a,b,p.r||10,n.r||8,.8,.8);if(!e)return;
    const sc=(a[3]+b[3])/2,w=tubeW(n,sc)*(trail?1.18:1),fade=trail?0:min(.3,far(n)*.34),cA=p===focus?HUB:hexOf(p),cB=hexOf(n);
    const[x0,y0,x1,y1]=e;tube(x0,y0,x1,y1,w,cA,cB,fade,n.a,lk);
    // the active path: a sparkle runs out along it, hub to leaf, over and over
    if(trail&&n.a>.5){const T_=T(),u=((T_*.012+p.depth*.33)%1+1)%1,g=sin(PI*u);star(x0+(x1-x0)*u,y0+(y1-y0)*u-w*.15,w*(.9+.5*g),T_*.05,g)}},
  seq(n,front){const m=n.prev,al=min(n.a,m.a),e=trim(m.s,n.s,m.r||8,n.r||8,1,1);if(!e)return;const[x0,y0,x1,y1]=e,sc=(m.s[3]+n.s[3])/2,w=max(3.2,4.8*sc);
    tube(x0,y0,x1,y1,w,HUB,HUB,min(.4,far(n)*.4),al,0);
    // white chevrons drift along it in list order
    const v=dir(x0,y0,x1,y1),gap=15,s=w*.55,off=(T()*.45)%gap;ctx.save();ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=max(1.4,w*.32);ctx.strokeStyle=`rgba(255,255,255,${.92*al})`;ctx.beginPath();
    for(let d=off+6;d<v.l-6;d+=gap){const cx_=x0+v.ux*d,cy_=y0+v.uy*d,k=min(1,(d-6)/8,(v.l-6-d)/8);if(k<=0)continue;const q=s*k;
      ctx.moveTo(cx_-v.ux*q+v.uy*q,cy_-v.uy*q-v.ux*q);ctx.lineTo(cx_,cy_);ctx.lineTo(cx_-v.ux*q-v.uy*q,cy_-v.uy*q+v.ux*q)}
    ctx.stroke();ctx.restore()},
  cross(n,m,c,front){const ca=hexOf(n),cb=hexOf(m),sc=(n.s[3]+m.s[3])/2,r=max(2.4,3.4*sc),ax=n.s[0],ay=n.s[1],bx=m.s[0],by=m.s[1];
    // bead positions every ~2.6 radii along the curve n -> c -> m, sliding slowly from n to m
    let L_=0,px=ax,py=ay;for(let i=1;i<=24;i++){const u=i/24,x=(1-u)*(1-u)*ax+2*u*(1-u)*c[0]+u*u*bx,y=(1-u)*(1-u)*ay+2*u*(1-u)*c[1]+u*u*by;L_+=hypot(x-px,y-py);px=x;py=y}
    const step=r*2.7,k=max(1,floor(L_/step)),off=(T()*.02)%1,ra=(n.r||8)+r,rb=(m.r||8)+r;
    for(let i=0;i<k;i++){const u=(i+off)/k,x=(1-u)*(1-u)*ax+2*u*(1-u)*c[0]+u*u*bx,y=(1-u)*(1-u)*ay+2*u*(1-u)*c[1]+u*u*by;
      if(hypot(x-ax,y-ay)<ra||hypot(x-bx,y-by)<rb)continue;bead(x,y,r,u<.5?ca:cb,1)}},
  // the hub: a black pool ball with a white disc carrying the branch's initial
  hub(n,x,y,r,al){ball(x,y,r,HUB,al);
    const g=ctx.createRadialGradient(x-r*.4,y-r*.45,r*.05,x-r*.1,y-r*.1,r*1.1);g.addColorStop(0,`rgba(120,120,130,${.55*al})`);g.addColorStop(.45,`rgba(30,30,36,${.15*al})`);g.addColorStop(1,`rgba(0,0,0,${.35*al})`);
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=g;ctx.fill();
    const dx=x-r*.06,dy=y-r*.02,dr=r*.5;ctx.beginPath();ctx.arc(dx,dy,dr,0,TAU);ctx.fillStyle=`rgba(255,255,255,${al})`;ctx.fill();
    ctx.save();ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font=`400 ${(dr*1.25).toFixed(1)}px ${SERIF}`;ctx.fillStyle=rgba(HUB,al);
    const s=(n.label||'?').charAt(0).toUpperCase(),m=ctx.measureText(s);ctx.fillText(s,dx,dy+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);ctx.restore();
    ctx.beginPath();ctx.ellipse(x-r*.36,y-r*.48,r*.28,r*.13,-.6,0,TAU);ctx.fillStyle=`rgba(255,255,255,${.8*al})`;ctx.fill()},
  // unopened children: two or three short capped stubs, pointing away from the parent, swaying a little
  more(n,x,y,r,fill,al,top){if(top)return;const p=n.parent.s,k=min(3,n.kids.length),base=atan2(y-p[1],x-p[0]),w=max(2.8,r*.42),len=r+max(6,r*.7);
    for(let i=0;i<k;i++){const a=base+(i-(k-1)/2)*.75+sin(T()*.04+n.ph+i*1.7)*.1,ex=x+cos(a)*len,ey=y+sin(a)*len;
      tube(x,y,ex,ey,w,fill,fill,0,al,0);bead(ex,ey,max(2.4,w*.85),'#ffffff',al)}},
  // the active ball: a soft white glow under it and a twinkle on top (no rings)
  mark(n,x,y,r,top){const T_=T();
    if(!top){const g=ctx.createRadialGradient(x,y,r*.6,x,y,r*2.3);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.45,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.beginPath();ctx.arc(x,y,r*2.3,0,TAU);ctx.fillStyle=g;ctx.fill();return}
    const p=.75+.25*sin(T_*.09);star(x+r*.72,y-r*.78,max(5,r*.5)*p,T_*.02,1);star(x-r*.95,y+r*.55,max(3,r*.28)*(1.6-p),-T_*.03,.85)},
  arrive(n){const f=X.fx;if(f.sparkle)f.sparkle(n.s[0],n.s[1],(n.r||12)*2.2);if(f.puff)f.puff(n.s[0],n.s[1],(n.r||12)*.9)}};

/* ============================== sticker ============================== */
// flat colour, 3px ink outlines and hard offset shadows, like the white card
const lw=sc=>max(2.2,min(3.4,3*sc));
// a point on the quadratic a -> c -> b
const Q=[0,0];function qpt(ax,ay,cx_,cy_,bx,by,u){const v=1-u;Q[0]=v*v*ax+2*u*v*cx_+u*u*bx;Q[1]=v*v*ay+2*u*v*cy_+u*u*by;return Q}
// the gentle bend every sticker connector has (always the same way round, so the graph looks drawn by one hand)
const C=[0,0];function bend(ax,ay,bx,by,k){C[0]=(ax+bx)/2-(by-ay)*k;C[1]=(ay+by)/2+(bx-ax)*k;return C}
function pill(x,y,w,h){const r=h/2;ctx.beginPath();ctx.moveTo(x-w/2+r,y-r);ctx.lineTo(x+w/2-r,y-r);ctx.arc(x+w/2-r,y,r,-PI/2,PI/2);ctx.lineTo(x-w/2+r,y+r);ctx.arc(x-w/2+r,y,r,PI/2,PI*1.5);ctx.closePath()}
function hubBox(n,r){const s=n.title||n.label||'',px=max(15,min(24,r*.72));ctx.font=`400 ${px.toFixed(1)}px ${SERIF}`;const tw=ctx.measureText(s).width,h=max(r*1.7,px*2.1);HB.s=s;HB.px=px;HB.h=h;HB.w=max(h,tw+px*1.5);return HB}
const HB={s:'',px:0,w:0,h:0};
L.sticker={hubLabel:false,
  link(n,a,b,trail,front,lk){const p=n.parent,ra=(p.r||10)+(p===focus?4:1),rb=(n.r||8)+1,sc=(a[3]+b[3])/2;
    const v=dir(a[0],a[1],b[0],b[1]);if(v.l<ra+rb+4)return;const c=bend(a[0],a[1],b[0],b[1],.09);
    // start and end just outside each ball, along the bent curve
    const u0=min(.45,ra/v.l),u1=max(.55,1-rb/v.l),al=n.a*(trail?1:1-far(n)*.5),ink=inkCss;
    ctx.save();ctx.lineCap='round';ctx.beginPath();qpt(a[0],a[1],c[0],c[1],b[0],b[1],u0);ctx.moveTo(Q[0],Q[1]);
    for(let i=1;i<=14;i++){qpt(a[0],a[1],c[0],c[1],b[0],b[1],u0+(u1-u0)*i/14);ctx.lineTo(Q[0],Q[1])}
    const w=lw(sc)*(trail?1.8:1);ctx.strokeStyle=rgba(ink,al);ctx.lineWidth=w;ctx.lineJoin='round';ctx.stroke();
    // the active path: marching white dashes inside a thick ink line
    if(trail){ctx.setLineDash([w*.9,w*1.6]);ctx.lineDashOffset=-T()*.5;ctx.strokeStyle=`rgba(255,255,255,${al})`;ctx.lineWidth=w*.36;ctx.stroke();ctx.setLineDash([])}
    if(lk>0){ctx.strokeStyle=`rgba(255,255,255,${.9*lk})`;ctx.lineWidth=w*(1+2*lk);ctx.globalCompositeOperation='source-over';ctx.stroke()}
    ctx.restore()},
  // time order: a dashed track, and a numbered badge on each ball (drawn with the ball)
  seq(n,front){const m=n.prev,al=min(n.a,m.a)*(1-far(n)*.4),v=dir(m.s[0],m.s[1],n.s[0],n.s[1]),ra=(m.r||8)+5,rb=(n.r||8)+5;if(v.l<ra+rb+4)return;
    ctx.save();ctx.lineCap='round';ctx.setLineDash([.1,7.5]);ctx.lineDashOffset=-T()*.25;seg(m.s[0]+v.ux*ra,m.s[1]+v.uy*ra,n.s[0]-v.ux*rb,n.s[1]-v.uy*rb);
    ctx.strokeStyle=rgba(inkCss,al);ctx.lineWidth=max(3.2,4.4*(n.s[3]+m.s[3])/2);ctx.stroke();ctx.restore()},
  cross(n,m,c,front){const ax=n.s[0],ay=n.s[1],bx=m.s[0],by=m.s[1],ra=(n.r||8)+4,rb=(m.r||8)+4;
    // ink dashes with a white core, stopping short of both balls
    ctx.save();ctx.beginPath();let on=0;for(let i=0;i<=40;i++){qpt(ax,ay,c[0],c[1],bx,by,i/40);const x=Q[0],y=Q[1];if(hypot(x-ax,y-ay)<ra||hypot(x-bx,y-by)<rb)continue;on++?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash([9,7]);ctx.lineDashOffset=-T()*.3;ctx.strokeStyle=inkCss;ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.6;ctx.stroke();ctx.restore()},
  // the hub: a white pill sticker with the branch's name on it, a hard shadow and a slight tilt
  hub(n,x,y,r,al){ctx.save();const{s,px,w,h}=hubBox(n,r),sh=max(4,r*.17),ink=inkCss;
    ctx.translate(x,y);ctx.rotate(-.06+sin(T()*.018)*.025);ctx.globalAlpha=al;
    pill(sh,sh,w,h);ctx.fillStyle=ink;ctx.fill();
    pill(0,0,w,h);ctx.fillStyle='#ffffff';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=ink;ctx.stroke();
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,0,px*.06);ctx.restore()},
  // every other ball: flat colour, a cartoon glint, an ink outline and a hard shadow; a time-ordered ball wears its number
  ball(n,x,y,r,fill,al){const ink=inkCss,o=max(1.5,r*.2),w=lw(n.s[3]);ctx.save();ctx.globalAlpha=al;
    ctx.beginPath();ctx.arc(x+o,y+o,r,0,TAU);ctx.fillStyle=ink;ctx.fill();
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=fill;ctx.fill();
    ctx.beginPath();ctx.arc(x,y,r*.62,PI*1.08,PI*1.42);ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=max(1.6,r*.2);ctx.lineCap='round';ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.stroke();
    const P=n.parent;if(P&&P.seq&&r>4){const k=P.kids.indexOf(n)+1,b=max(8,r*.6),bx=x-r*.78,by=y-r*.82;
      ctx.beginPath();ctx.arc(bx,by,b,0,TAU);ctx.fillStyle=ink;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='#ffffff';ctx.stroke();
      ctx.fillStyle='#ffffff';ctx.font=`700 ${(b*1.15).toFixed(1)}px ${SANS}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(k),bx,by+b*.06)}
    ctx.restore()},
  // unopened children: a "+n" pill on the ball's shoulder
  more(n,x,y,r,fill,al,top){if(!top)return;const s='+'+n.kids.length,px=max(11.5,min(14,r*.85)),ink=inkCss;ctx.save();ctx.globalAlpha=al;ctx.font=`700 ${px}px ${SANS}`;
    const w=ctx.measureText(s).width+px*.9,h=px*1.55,p=n.parent.s,a0=atan2(p[1]-y,p[0]-x),a=sin(a0+1.1)<sin(a0-1.1)?a0+1.1:a0-1.1,d=r+h*.35,cx_=x+cos(a)*(d+w*.25),cy_=y+sin(a)*d;
    pill(cx_+1.5,cy_+1.5,w,h);ctx.fillStyle=ink;ctx.fill();pill(cx_,cy_,w,h);ctx.fillStyle='#ffffff';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=ink;ctx.stroke();
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,cx_,cy_+px*.05);ctx.restore()},
  // the active ball: a comic burst behind it, slowly turning
  mark(n,x,y,r,top){if(top)return;ctx.save();const ink=inkCss,R=n===focus?hubBox(n,r).w*.5+9:r*1.75+4,k=n===focus?18:12,a0=reduce?0:T()*.006;ctx.lineJoin='round';
    const burst=(ox,oy)=>{ctx.beginPath();for(let i=0;i<k*2;i++){const q=i%2?R*.72:R,a=a0+i*PI/k;i?ctx.lineTo(x+ox+cos(a)*q,y+oy+sin(a)*q):ctx.moveTo(x+ox+cos(a)*q,y+oy+sin(a)*q)}ctx.closePath()};
    burst(3,3);ctx.fillStyle=ink;ctx.fill();burst(0,0);ctx.fillStyle='#ffffff';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=ink;ctx.stroke();ctx.restore()},
  arrive(n){const f=X.fx;if(f.sparkle)f.sparkle(n.s[0],n.s[1],(n.r||12)*2)}};

/* ============================== goo ============================== */
// one liquid: the hub wobbles, bridges pinch, buds grow; the balls keep the page's glossy finish
const G0='#ffffff';
// a closed wobbly blob path around (x,y)
function blob(x,y,r,amp,ph){ctx.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,q=r*(1+amp*(sin(3*a+ph)*.6+sin(5*a-ph*1.37+1)*.4));i?ctx.lineTo(x+cos(a)*q,y+sin(a)*q):ctx.moveTo(x+q,y)}ctx.closePath()}
function glossFill(x,y,r,hex,al){const g=ctx.createRadialGradient(x-r*.38,y-r*.42,r*.06,x-r*.1,y-r*.1,r*1.2);
  g.addColorStop(0,mix(hex,'#ffffff',.85,al));g.addColorStop(.45,mix(hex,'#ffffff',.05,al));g.addColorStop(.85,mix(hex,'#000000',.16,al));g.addColorStop(1,mix(hex,'#000000',.36,al));return g}
// a goo bridge from a circle (a, ra) to a circle (b, rb): wide where it meets each ball, pinched in the middle, thinner the further it stretches
function bridge(ax,ay,ra,bx,by,rb,ca,cb,al,wob){const v=dir(ax,ay,bx,by),l=v.l;if(l<ra+rb+2)return;const ux=v.ux,uy=v.uy,px=-uy,py=ux;
  const wa=ra*.62,wb=rb*.66,neck=max(1.3,min(wa,wb)*min(.62,(ra+rb)*3.2/l))*(1+wob),sa=ra*.72,sb=rb*.72;
  const x0=ax+ux*sa,y0=ay+uy*sa,x1=bx-ux*sb,y1=by-uy*sb,mx=(x0+x1)/2,my=(y0+y1)/2,k=(l-sa-sb)*.42;
  const path=()=>{ctx.beginPath();ctx.moveTo(x0+px*wa,y0+py*wa);
    ctx.bezierCurveTo(x0+ux*k+px*neck,y0+uy*k+py*neck,x1-ux*k+px*neck,y1-uy*k+py*neck,x1+px*wb,y1+py*wb);
    ctx.lineTo(x1-px*wb,y1-py*wb);
    ctx.bezierCurveTo(x1-ux*k-px*neck,y1-uy*k-py*neck,x0+ux*k-px*neck,y0+uy*k-py*neck,x0-px*wa,y0-py*wa);ctx.closePath()};
  const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,mix(ca,'#000000',.05,al));g.addColorStop(.5,mix(mix2(ca,cb,.5),'#000000',.05,al));g.addColorStop(1,mix(cb,'#000000',.05,al));
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.moveTo(ax+ra*.97,ay);ctx.arc(ax,ay,ra*.97,0,TAU);ctx.moveTo(bx+rb*.97,by);ctx.arc(bx,by,rb*.97,0,TAU);ctx.clip('evenodd');
  ctx.save();ctx.shadowColor=`rgba(0,0,0,${.2*al})`;ctx.shadowBlur=6*dpr;ctx.shadowOffsetY=4*dpr;path();ctx.fillStyle=g;ctx.fill();ctx.restore();
  // a darker edge on the shadow side and a white streak on the lit side make it read as a glossy tube of liquid
  const s=(px*-.6+py*-.8)>0?1:-1;ctx.save();ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x0-px*s*wa*.8,y0-py*s*wa*.8);ctx.bezierCurveTo(x0+ux*k-px*s*neck*.8,y0+uy*k-py*s*neck*.8,x1-ux*k-px*s*neck*.8,y1-uy*k-py*s*neck*.8,x1-px*s*wb*.8,y1-py*s*wb*.8);
  ctx.strokeStyle=`rgba(0,0,0,${.16*al})`;ctx.lineWidth=max(1,neck*.55);ctx.stroke();
  const h=.45;ctx.beginPath();ctx.moveTo(x0+ux*(k*.5)+px*s*wa*h,y0+uy*(k*.5)+py*s*wa*h);ctx.bezierCurveTo(x0+ux*k+px*s*neck*h,y0+uy*k+py*s*neck*h,x1-ux*k+px*s*neck*h,y1-uy*k+py*s*neck*h,x1-ux*(k*.5)+px*s*wb*h,y1-uy*(k*.5)+py*s*wb*h);
  ctx.strokeStyle=`rgba(255,255,255,${.7*al})`;ctx.lineWidth=max(1,neck*.42);ctx.stroke();ctx.restore();ctx.restore()}
// a glossy droplet pointing along (ux,uy)
function drop(x,y,r,ux,uy,c,al){const px=-uy,py=ux;ctx.beginPath();ctx.moveTo(x+ux*r*1.9,y+uy*r*1.9);
  ctx.bezierCurveTo(x+ux*r*.9+px*r*.9,y+uy*r*.9+py*r*.9,x-ux*r*1.05+px*r*1.05,y-uy*r*1.05+py*r*1.05,x-ux*r,y-uy*r);
  ctx.bezierCurveTo(x-ux*r*1.05-px*r*1.05,y-uy*r*1.05-py*r*1.05,x+ux*r*.9-px*r*.9,y+uy*r*.9-py*r*.9,x+ux*r*1.9,y+uy*r*1.9);ctx.closePath();
  ctx.save();ctx.shadowColor=`rgba(0,0,0,${.22*al})`;ctx.shadowBlur=3*dpr;ctx.shadowOffsetY=2*dpr;ctx.fillStyle=glossFill(x,y,r*1.2,c,al);ctx.fill();ctx.restore();
  ctx.beginPath();ctx.ellipse(x-r*.35,y-r*.4,r*.32,r*.18,-.65,0,TAU);ctx.fillStyle=`rgba(255,255,255,${.9*al})`;ctx.fill()}
const gooC=n=>n===focus?G0:hexOf(n);
L.goo={
  link(n,a,b,trail,front,lk){const p=n.parent,al=n.a*(trail?1:1-far(n)*.35),wob=reduce?0:sin(T()*.07+n.ph*3)*.18;
    bridge(a[0],a[1],(p.r||10)*(p===focus?.95:1),b[0],b[1],n.r||8,gooC(p),gooC(n),al,wob+(trail?.35:0)+lk*.8);
    if(lk>0){ctx.save();ctx.globalAlpha=lk;star(b[0],b[1],(n.r||8)*1.6,T()*.05,1);ctx.restore()}},
  // time order: a line of droplets running from one ball to the next
  seq(n,front){const m=n.prev,al=min(n.a,m.a)*(1-far(n)*.35),ra=(m.r||8)+5,rb=(n.r||8)+5,v=dir(m.s[0],m.s[1],n.s[0],n.s[1]);if(v.l<ra+rb+6)return;
    const ux=v.ux,uy=v.uy,L_=v.l-ra-rb,gap=17,sc=(m.s[3]+n.s[3])/2,r=max(3,4*sc),off=(T()*.35)%gap;
    for(let d=off;d<L_;d+=gap){const e=min(1,d/10,(L_-d)/10);if(e<=.05)continue;drop(m.s[0]+ux*(ra+d),m.s[1]+uy*(ra+d),r*e,ux,uy,'#ffffff',al)}},
  cross(n,m,c,front){const ax=n.s[0],ay=n.s[1],bx=m.s[0],by=m.s[1],ra=(n.r||8)+4,rb=(m.r||8)+4,k=22,ph=T()*.06;
    for(let i=1;i<k;i++){const u=i/k;qpt(ax,ay,c[0],c[1],bx,by,u);const x=Q[0],y=Q[1];if(hypot(x-ax,y-ay)<ra||hypot(x-bx,y-by)<rb)continue;
      const r=2.6+sin(i*1.3+ph)*.8;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=glossFill(x,y,r,u<.5?hexOf(n):hexOf(m),.95);ctx.fill()}},
  // the hub: a white glossy blob whose outline never quite sits still
  hub(n,x,y,r,al){const ph=T()*.05;ctx.save();ctx.shadowColor=`rgba(0,0,0,${.26*al})`;ctx.shadowBlur=r*.9*dpr;ctx.shadowOffsetY=r*.38*dpr;
    blob(x,y,r*1.04,reduce?0:.07,ph);ctx.fillStyle=glossFill(x,y,r,G0,al);ctx.fill();ctx.restore();
    ctx.beginPath();ctx.ellipse(x-r*.34,y-r*.44,r*.32,r*.17,-.65,0,TAU);ctx.fillStyle=`rgba(255,255,255,${.95*al})`;ctx.fill()},
  // unopened children: little buds pushing out of the far side of the ball
  more(n,x,y,r,fill,al,top){if(top)return;const p=n.parent.s,k=min(3,n.kids.length),base=atan2(y-p[1],x-p[0]);
    for(let i=0;i<k;i++){const a=base+(i-(k-1)/2)*.85,g=1+(reduce?0:sin(T()*.06+n.ph+i*2.1)*.12),br=max(3.2,r*.5)*g,d=r*.95+br*.3,bx=x+cos(a)*d,by=y+sin(a)*d;
      bridge(x,y,r,bx,by,br,fill,fill,al,0);ctx.save();ctx.shadowColor=`rgba(0,0,0,${.2*al})`;ctx.shadowBlur=3*dpr;ctx.shadowOffsetY=2*dpr;
      ctx.beginPath();ctx.arc(bx,by,br,0,TAU);ctx.fillStyle=glossFill(bx,by,br,fill,al);ctx.fill();ctx.restore();
      ctx.beginPath();ctx.ellipse(bx-br*.34,by-br*.42,br*.3,br*.16,-.65,0,TAU);ctx.fillStyle=`rgba(255,255,255,${.85*al})`;ctx.fill()}},
  // the active ball sits in a pool of white goo that keeps moving
  mark(n,x,y,r,top){if(top)return;const ph=T()*.07+n.ph;ctx.save();ctx.shadowColor='rgba(0,0,0,.18)';ctx.shadowBlur=r*.6*dpr;ctx.shadowOffsetY=r*.25*dpr;
    blob(x,y,r*1.6+3,reduce?0:.08,ph);ctx.fillStyle=glossFill(x,y,r*1.6+3,G0,.92);ctx.fill();ctx.restore()},
  arrive(n){const f=X.fx;if(f.puff)f.puff(n.s[0],n.s[1],(n.r||12)*1.1);if(f.sparkle)f.sparkle(n.s[0],n.s[1],(n.r||12)*1.6)}};

/* while a running antic has a ball away from its spot (run.js sets X.loose and X.looseK 0..1), its connectors fade out instead of stretching after it */
const lz=n=>X.loose===n?X.looseK||0:0;
for(const k of['molecule','sticker','goo']){const o=L[k],lk=o.link,sq=o.seq;
  o.link=(n,a,b,trail,front,f)=>{const z=lz(n);if(z>=.99)return;if(!z)return lk(n,a,b,trail,front,f);ctx.save();ctx.globalAlpha=1-z;lk(n,a,b,trail,front,f);ctx.restore()};
  o.seq=(n,front)=>{const z=max(lz(n),lz(n.prev));if(z>=.99)return;if(!z)return sq(n,front);ctx.save();ctx.globalAlpha=1-z;sq(n,front);ctx.restore()}}

/* ============================== classic ============================== */
L.classic={};
})();
