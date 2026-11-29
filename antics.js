/* Antics: now and then a ball gets up to something. Each entry of JPX.ant is copied into the page's ANT table before the antic list is built.
   Contract (see the hook reference): {w,len,at,ok(S),start(a),tg(a,n,tg,f),fr(a,f),under(a,f,ink),draw(a,f,ink),hide(a,f),end(a)}; everything but len is optional.
   Code here reads the page's globals (B, str, so, SP, AI, t, ctx, ring, gap, push, ez, ...) only inside functions that run later.
   Squash and stretch goes through JPX.fx.impact / JPX.fx.hold (fx owns n.sq); attachments are JPX.glue's. */
(()=>{const X=window.JPX=window.JPX||{fx:{},glue:{},ant:{},shapes:[],looks:{}},A=X.ant;
const{sin,cos,hypot,atan2,sqrt,exp,PI,max,min,abs,random,floor,round}=Math;
const fx=()=>X.fx,imp=(n,v,g)=>{const F=X.fx;if(F.impact)F.impact(n,v,g)},hold=(n,v,g)=>{const F=X.fx;if(F.hold)F.hold(n,v,g)};
// screen direction (unit) of a model-space vector
const SD=[0,0];function sdir(d){const x=Rm[0]*d[0]+Rm[1]*d[1]+Rm[2]*d[2],y=Rm[3]*d[0]+Rm[4]*d[1]+Rm[5]*d[2],l=hypot(x,y)||1;SD[0]=x/l;SD[1]=y/l;return SD}

/* ---------- escape ---------- */
// a ball tries to get away: dips, pulls out stretching and trembling, strains, then whatever holds it wins and yanks it back with a smack and a wobble.
// one time in four it nearly makes it (the gum loses two strands) before it is reeled in. At home the glue picks a fresh attachment for it.
A.escape={w:2,len:150,at:'any',ok:()=>1,
  start(a){const c=nodes.filter(n=>visible(n)&&n!==active&&n!==focus&&n!==hover&&!(n.open&&n.kids.length));if(!c.length)return false;const n=a.n=c[floor(random()*c.length)];
    // pull straight out from the middle of the screen, in the screen plane, so the stretch always reads
    let ex=n.s[0]-cx,ey=n.s[1]-cy;const l=hypot(ex,ey);if(l>30){ex/=l;ey/=l}else{const g=-PI/2+(random()-.5)*1.6;ex=cos(g);ey=sin(g)}
    a.sx=ex;a.sy=ey;a.ang=atan2(ey,ex);a.d=[Rm[0]*ex+Rm[3]*ey,Rm[1]*ex+Rm[4]*ey,Rm[2]*ex+Rm[5]*ey];a.p=[-Rm[0]*ey+Rm[3]*ex,-Rm[1]*ey+Rm[4]*ex,-Rm[2]*ey+Rm[5]*ex];
    a.near=random()<.25;a.K=focus?70:104;a.fy=a.near?96:74;a.x=0;a.home=!focus&&n.depth===1;if(a.home&&X.glue.pick)X.glue.pick(n.i)},
  // displacement along d, tremble across, spring stiffness
  mv(a,f){const K=a.K,y=a.fy;
    if(f<16)return[-14*ez(f/16),0,.2];
    if(f<50){const u=(f-16)/34;return[-14+(K+14)*(1-(1-u)**3),(1.5+5*u)*sin(f*1.7),.2]}
    if(f<y){const u=f-50;return a.near?[K+(K*.5)*ez(u/40)+4*sin(f*.7)+(u%11<3?3:0),8*sin(f*2.3),.24]:[K+6*ez(u/24)+1.5*sin(f*.9),7*sin(f*2.3),.24]}
    if(f<y+8){const u=(f-y)/8;return[a.x0+(-2-a.x0)*u*u,0,.5]}
    const u=f-y-8;return u<44?[-7*exp(-u/9)*cos(u*.45),0,.45]:[0,0,0]},
  tg(a,n,tg,f){if(n!==a.n)return;const[x,tr,k]=A.escape.mv(a,f);push(tg,a.d,x);push(tg,a.p,tr);if(k)n.kk=k},
  fr(a,f){const n=a.n,y=a.fy;if(f===y)a.x0=A.escape.mv(a,y-1)[0];
    // squash into the dip, stretch along the pull, then the smack home
    if(f<16)hold(n,-.16*ez(f/16),a.ang);else if(f<y)hold(n,.05+.08*min(1,(f-16)/30),a.ang);else if(f<y+8)hold(n,.16,a.ang);
    if(f===y+8){const F=fx();if(F.hit)F.hit(n.s[0],n.s[1],a.sx,a.sy,col[hueOf(n)]||'#888888',n.r||12,n);imp(n,-.34,a.ang)}},
  end(){if(X.glue.free)X.glue.free()}};

/* ---------- chain ---------- */
// one ball rolls into the next, which knocks the next, down the line; every hit squashes both; the last one flies off, leaving ghosts, and comes back
const CT=k=>44+k*14,GH=Array.from({length:10},()=>({x:0,y:0,r:0,t:-99}));let gi=0;
A.chain={w:1,len:190,ok:S=>!S.move,
  start(a){const n=B.length,s=SHAPES[shape].closed?floor(random()*n):0;a.o=B.map((_,k)=>(s+k)%n);a.d=[];a.g=[];
    for(let k=0;k<n-1;k++){const r=gap(a.o[k],a.o[k+1]);a.d.push(r.d);a.g.push(max(0,r.l-52))}a.d.push(a.d[n-2]);a.g.push(120);for(const g of GH)g.t=-99},
  tg(a,n,tg,f){if(n.depth!==1)return;const k=a.o.indexOf(n.i),g=a.g[k],L=B.length-1;let x=0;
    if(k===0)x=f<30?-70*ez(f/30):f<CT(0)?-70+(g+70)*((f-30)/14)**2:f<CT(0)+22?g:g*(1-ez((f-CT(0)-22)/28));
    else if(k<L){const u=f-CT(k-1);x=u<0?0:u<14?g*u/14:u<36?g:g*(1-ez((u-36)/28))}
    else{const u=f-CT(L-1);x=u<0?0:u<14?g*(1-(1-u/14)**2):g*(1-ez((u-14)/24))}
    if(x){push(tg,a.d[k],x);n.kk=.24}},
  fr(a,f){const L=B.length-1;
    if(f<30)hold(B[a.o[0]],-.22*ez(f/30),atan2(sdir(a.d[0])[1],SD[0]));
    for(let k=0;k<L;k++)if(f===CT(k)){const m=B[a.o[k+1]],s=B[a.o[k]];ring(m,a.d[k]);push(m.v,a.d[k],7);sdir(a.d[k]);imp(s,-.3,atan2(SD[1],SD[0]))}
    const u=f-CT(L-1);if(u>0&&u<40&&u%3===0){const m=B[a.o[L]],g=GH[gi++%GH.length];g.x=m.s[0];g.y=m.s[1];g.r=m.r;g.t=t}},
  under(a,f,ink){const m=B[a.o[B.length-1]],hex=col[hueOf(m)]||'#888888';
    for(const g of GH){const age=t-g.t;if(age>34)continue;const k=1-age/34;ball(g.x,g.y,g.r*(.55+.4*k),hex,.42*k*k)}}};

/* ---------- crumble ---------- */
// one ball winds up and smashes its neighbour: cracks run across the struck ball from the hit, it breaks into curved shell pieces of itself
// (each piece is the real ball, clipped), which tumble, fall, bounce and settle; then they tremble, fly home along arcs, the seams fade and it pops back
const NK=5,NS=NK*2,CQ=new Float64Array(NK*8),CM=new Float64Array(NK*2),CC=[0,0];
const SH=Array.from({length:NS},()=>({x:0,y:0,vx:0,vy:0,a:0,va:0,tb:0,vt:0,hx:0,hy:0,lx:0,ly:0,la:0,lt:0,h:0,p:new Float64Array(24),np:0,ext:0,rest:0}));
let SPR=null,SPS=0,SPR_R=0;
function sprite(r,hex){const k=dpr||1,s=Math.ceil((2*r+4)*k);if(!SPR)SPR=document.createElement('canvas');SPR.width=SPR.height=s;SPS=s/k;SPR_R=r;
  const g=SPR.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,SPS,SPS);const x=SPS/2,y=SPS/2;
  const G=g.createRadialGradient(x-r*.38,y-r*.42,r*.06,x-r*.1,y-r*.1,r*1.14);
  G.addColorStop(0,mix(hex,'#ffffff',.85,1));G.addColorStop(.4,mix(hex,'#ffffff',.06,1));G.addColorStop(.8,mix(hex,'#000000',.2,1));G.addColorStop(1,mix(hex,'#000000',.46,1));
  g.beginPath();g.arc(x,y,r,0,6.2832);g.fillStyle=G;g.fill();g.beginPath();g.ellipse(x-r*.34,y-r*.44,r*.3,r*.16,-.65,0,6.2832);g.fillStyle='rgba(255,255,255,.85)';g.fill()}
// the crack pattern on a unit ball: NK jagged cracks run from a point near the struck side out to the rim, a ring crack crosses them; NK inner and NK outer pieces
function cracks(ex,ey){const ix=-ex*.58,iy=-ey*.58,base=atan2(ey,ex)+random()*1.2;CC[0]=ix;CC[1]=iy;
  for(let k=0;k<NK;k++){const th=base+k*2*PI/NK+(random()-.5)*.55,ux=cos(th),uy=sin(th),px=-uy,py=ux,cu=ix*ux+iy*uy,s=-cu+sqrt(cu*cu-(ix*ix+iy*iy)+1),o=k*8;
    const f1=.34+random()*.14,j1=(random()-.5)*.08,f2=.64+random()*.12,j2=(random()-.5)*.14;
    CQ[o]=ix+ux*s*f1+px*j1;CQ[o+1]=iy+uy*s*f1+py*j1;CQ[o+2]=ix+ux*s*f2+px*j2;CQ[o+3]=iy+uy*s*f2+py*j2;CQ[o+4]=ix+ux*s;CQ[o+5]=iy+uy*s;CQ[o+6]=th;CQ[o+7]=s}
  for(let k=0;k<NK;k++){const o=k*8,o2=(k+1)%NK*8,mx=(CQ[o]+CQ[o2])/2,my=(CQ[o+1]+CQ[o2+1])/2,dx=mx-ix,dy=my-iy,l=hypot(dx,dy)||1,b=.03+random()*.06;CM[k*2]=mx+dx/l*b;CM[k*2+1]=my+dy/l*b}
  for(let k=0;k<NK;k++){const o=k*8,o2=(k+1)%NK*8,si=SH[k],so2=SH[NK+k];let n=0;const P=(s,x,y)=>{s.p[n*2]=x;s.p[n*2+1]=y;n++};
    n=0;P(si,ix,iy);P(si,CQ[o],CQ[o+1]);P(si,CM[k*2],CM[k*2+1]);P(si,CQ[o2],CQ[o2+1]);si.np=n;
    n=0;P(so2,CQ[o],CQ[o+1]);P(so2,CQ[o+2],CQ[o+3]);P(so2,CQ[o+4],CQ[o+5]);let a0=atan2(CQ[o+5],CQ[o+4]),a1=atan2(CQ[o2+5],CQ[o2+4]);if(a1<a0)a1+=2*PI;
    for(let q=1;q<5;q++){const g=a0+(a1-a0)*q/5;P(so2,cos(g),sin(g))}P(so2,CQ[o2+4],CQ[o2+5]);P(so2,CQ[o2+2],CQ[o2+3]);P(so2,CQ[o2],CQ[o2+1]);P(so2,CM[k*2],CM[k*2+1]);so2.np=n}
  // each piece about its own centre
  for(const s of SH){let gx=0,gy=0;for(let i=0;i<s.np;i++){gx+=s.p[i*2];gy+=s.p[i*2+1]}gx/=s.np;gy/=s.np;s.hx=gx;s.hy=gy;let e=0;
    for(let i=0;i<s.np;i++){s.p[i*2]-=gx;s.p[i*2+1]-=gy;e=max(e,hypot(s.p[i*2],s.p[i*2+1]))}s.ext=e}}
// a polyline of crack points, drawn up to fraction u of its length: a dark groove with a light lip
function crackPath(xs,u,bx,by,r){let L=0;for(let i=2;i<xs.length;i+=2)L+=hypot(xs[i]-xs[i-2],xs[i+1]-xs[i-1]);let d=L*u;ctx.moveTo(bx+xs[0]*r,by+xs[1]*r);
  for(let i=2;i<xs.length&&d>0;i+=2){const l=hypot(xs[i]-xs[i-2],xs[i+1]-xs[i-1]),f=min(1,d/(l||1));ctx.lineTo(bx+(xs[i-2]+(xs[i]-xs[i-2])*f)*r,by+(xs[i-1]+(xs[i+1]-xs[i-1])*f)*r);d-=l}}
const CP=new Array(8).fill(0),RP=new Array(6).fill(0);
function seams(bx,by,r,u,ring,hex,al){ctx.beginPath();for(let k=0;k<NK;k++){const o=k*8;CP[0]=CC[0];CP[1]=CC[1];for(let q=0;q<6;q++)CP[q+2]=CQ[o+q];crackPath(CP,min(1,u*(1.15-k*.05)),bx,by,r)}
  if(ring>0)for(let k=0;k<NK;k++){const o=k*8,o2=(k+1)%NK*8;RP[0]=CQ[o];RP[1]=CQ[o+1];RP[2]=CM[k*2];RP[3]=CM[k*2+1];RP[4]=CQ[o2];RP[5]=CQ[o2+1];crackPath(RP,ring,bx,by,r)}
  ctx.lineCap=ctx.lineJoin='round';ctx.save();ctx.translate(.9,1.1);ctx.strokeStyle=`rgba(255,255,255,${.7*al})`;ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
  ctx.strokeStyle=mix(hex,'#000000',.62,al);ctx.lineWidth=max(1.8,r*.075);ctx.stroke()}
function piece(s,r,hex,ink){const f0=cos(s.tb),f=abs(f0)<.14?(f0<0?-.14:.14):f0,th=r*.11;
  const path=()=>{ctx.beginPath();for(let i=0;i<s.np;i++){const x=s.p[i*2]*r,y=s.p[i*2+1]*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath()};
  // the shell's thickness: a darker copy of the piece, offset down and right
  ctx.save();ctx.translate(s.x+th*.45,s.y+th);ctx.rotate(s.a);ctx.scale(1,f);path();ctx.fillStyle=mix(hex,'#000000',.5,1);ctx.fill();ctx.restore();
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);ctx.scale(1,f);path();
  if(f>0){ctx.save();ctx.clip();ctx.drawImage(SPR,-s.hx*r-SPS/2,-s.hy*r-SPS/2,SPS,SPS);ctx.restore();
    if(f<.9){ctx.fillStyle=`rgba(0,0,0,${(.9-f)*.42})`;ctx.fill()}}
  else{// seen from inside: the hollow, darker, with light catching the far wall
    ctx.fillStyle=mix(hex,'#000000',.2,1);ctx.fill();ctx.save();ctx.clip();ctx.beginPath();ctx.arc(-s.hx*r,-s.hy*r,r*.95,0,6.2832);ctx.lineWidth=r*.3;ctx.strokeStyle=mix(hex,'#000000',.42,.7);ctx.stroke();ctx.restore()}
  ctx.lineJoin='round';ctx.strokeStyle=mix(hex,'#000000',.55,.85);ctx.lineWidth=1.5;path();ctx.stroke();ctx.restore()}
A.crumble={w:1,len:178,ok:()=>1,
  start(a){a.i=floor(random()*B.length);a.j=nb(a.i);const r=gap(a.i,a.j);a.d=r.d;a.g=max(0,r.l-50);a.c1=col[hueOf(B[a.j])]||'#888888'},
  tg(a,n,tg,f){if(n.depth!==1||n.i!==a.i)return;const x=f<28?-80*ez(f/28):f<40?-80+(a.g+80)*((f-28)/12)**2:f<58?a.g:a.g*(1-ez((f-58)/30));push(tg,a.d,x);n.kk=.25},
  fr(a,f){const b=B[a.j],[bx,by]=b.s,r=b.r;sdir(a.d);const ex=SD[0],ey=SD[1];
    if(f<28)hold(B[a.i],-.24*ez(f/28),atan2(ey,ex));
    if(f===40){ring(b,a.d);imp(B[a.i],-.34,atan2(ey,ex));a.ex=ex;a.ey=ey;a.r=r;sprite(r,a.c1);cracks(ex,ey);a.fl=by+max(46,r*2.5);a.bx=bx;a.by=by}
    if(f===47){const F=fx();for(const s of SH){const ox=s.hx-CC[0],oy=s.hy-CC[1],l=hypot(ox,oy)||1,sp=1+random()*1.8;
        s.x=bx+s.hx*r;s.y=by+s.hy*r;s.a=0;s.tb=0;s.vx=ox/l*sp+ex*(.4+random()*.8);s.vy=oy/l*sp*.6+ey*.8-3-random()*3;s.va=(random()-.5)*.26;s.vt=(random()-.5)*.16;s.rest=0;s.h=0}}
    if(f>47&&f<120){const F=fx();let dust=0;for(const s of SH){if(s.rest){s.a+=(round(s.a/PI)*PI-s.a)*.15;s.tb+=(s.h-s.tb)*.15;s.vx*=.7;s.x+=s.vx;continue}
      s.vy+=.55;s.x+=s.vx;s.y+=s.vy;s.a+=s.va;s.tb+=s.vt;const fy=a.fl-s.ext*a.r*.35;
      if(s.y>fy){s.y=fy;if(s.vy>2.5&&dust<3&&F.puff){F.puff(s.x,a.fl,a.r*.45);dust++}s.vy*=-.36;s.vx*=.65;s.va*=.55;s.vt*=.5;
        if(abs(s.vy)<1.4){s.vy=0;s.rest=1;const c=cos(s.tb);const up=c>=0||random()<.6;s.h=round((s.tb-(up?.5:PI-.5))/(2*PI))*2*PI+(up?.5:PI-.5)}}}}
    // tremble, then home along arcs, rights itself on the way
    if(f>=120&&f<132)for(const s of SH){s.x+=sin(f*2.7+s.hx*9)*1.3;s.tb+=(round(s.tb/(2*PI))*2*PI+.9-s.tb)*.1}
    if(f===132)for(const s of SH){s.lx=s.x;s.ly=s.y;s.la=s.a;s.lt=s.tb}
    if(f>132&&f<=152){const u=ez((f-132)/20);for(let k=0;k<NS;k++){const s=SH[k];const hx=bx+s.hx*r,hy=by+s.hy*r,ta=round(s.la/(2*PI))*2*PI,tt=round(s.lt/(2*PI))*2*PI;
      s.x=s.lx+(hx-s.lx)*u;s.y=s.ly+(hy-s.ly)*u-sin(PI*u)*(36+k%4*12);s.a=s.la+(ta-s.la)*u;s.tb=s.lt+(tt-s.lt)*u}}
    if(f===164){b.rr*=1.3;ring(b);imp(b,.3,-PI/2)}},
  hide:(a,f)=>f>=40&&f<164?B[a.j]:null,
  under(a,f,ink){if(f<47||f>=152)return;// soft ground shadows under the pieces, smaller and fainter the higher they are
    for(const s of SH){const h=a.fl-s.y,k=max(0,1-h/140)*(f>132?1-(f-132)/20:1);if(k<=0)continue;ctx.beginPath();ctx.ellipse(s.x,a.fl+a.r*.12,s.ext*a.r*(.5+.5*k),a.r*.12*(.5+.5*k),0,0,6.2832);ctx.fillStyle=`rgba(0,0,0,${.2*k})`;ctx.fill()}},
  draw(a,f,ink){if(f<40||f>=164||!SPR)return;const b=B[a.j],r=a.r,hex=a.c1;
    if(f<47||f>=152){// the whole ball: cracking, or mended with its seams fading
      const sh=f<47?sin(f*3.1)*1.2:0,x=b.s[0]+sh,y=b.s[1];
      ctx.save();ctx.beginPath();ctx.ellipse(x,y+r*.95,r*.8,r*.18,0,0,6.2832);ctx.fillStyle='rgba(0,0,0,.14)';ctx.fill();ctx.restore();
      ctx.drawImage(SPR,x-SPS/2,y-SPS/2,SPS,SPS);
      if(f<47){const u=(f-39)/7;seams(x,y,r,u,u>.45?(u-.45)/.55:0,hex,1)}else{const al=1-(f-152)/12;if(al>0)seams(x,y,r,1,1,hex,al*al)}
      return}
    for(const s of SH)piece(s,r,hex,ink)},
  end(){}};

/* ---------- tie ---------- */
// a ball grows white-gloved hands and tries to tie the two ends of the string together; it can't quite, and the string whips back
function glove(x,y,ang,s,ink,g,fist){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(g,g);ctx.lineJoin='round';
  const parts=()=>{ctx.beginPath();ctx.ellipse(0,0,s*.56,s*.5,0,0,6.2832);
    if(!fist)for(let i=0;i<3;i++){const fy=(i-1)*s*.3;ctx.moveTo(s*.95,fy);ctx.ellipse(s*.55,fy,s*.42,s*.15,0,0,6.2832)}
    else for(let i=0;i<3;i++){const fy=(i-1)*s*.27;ctx.moveTo(s*.72,fy);ctx.arc(s*.5,fy,s*.2,0,6.2832)}
    ctx.moveTo(s*.2,-s*.55);ctx.ellipse(s*.12,-s*.55,s*.32,s*.15,-.7,0,6.2832)};
  parts();ctx.strokeStyle=ink;ctx.lineWidth=s*.24;ctx.stroke();ctx.fillStyle='#ffffff';parts();ctx.fill();
  // roundness: a cool shade on the lower side, a bright spot on the back of the hand
  ctx.beginPath();ctx.ellipse(0,s*.22,s*.42,s*.2,0,0,6.2832);ctx.fillStyle='rgba(120,140,190,.22)';ctx.fill();
  ctx.beginPath();ctx.ellipse(-s*.12,-s*.16,s*.2,s*.1,-.4,0,6.2832);ctx.fillStyle='rgba(255,255,255,1)';ctx.fill();
  // the cuff
  ctx.beginPath();ctx.roundRect?ctx.roundRect(-s*.86,-s*.42,s*.3,s*.84,s*.1):ctx.rect(-s*.86,-s*.42,s*.3,s*.84);ctx.fillStyle='#ffffff';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=s*.16;ctx.stroke();
  ctx.restore()}
A.tie={w:1,len:290,ok:S=>!S.closed&&!S.brk&&!S.move&&S.ends!==0,
  start(a){let h=0;for(let i=1;i<B.length;i++)if(AI[i]<AI[h])h=i;a.h=h;const A=str[0],Z=str[NP-1];a.V=[Z[0]-A[0],Z[1]-A[1],Z[2]-A[2]];a.D=[0,0,0];a.p=0},
  fr(a,f){const p=f<45?0:f<170?.85*ez((f-45)/125):.85;
    if(f<215){a.p=p+(f>=160?sin(f*1.9)*.014:0);for(let i=0;i<3;i++)a.D[i]=a.V[i]*a.p;
      for(let j=0;j<35;j++){const w=(1-j/35)**2;for(let i=0;i<3;i++)so[j][i]=a.D[i]*w}}
    if(f>=160&&f<215)hold(B[a.h],.06*sin(f*1.9),0);
    if(f===215){const b=B[a.h];for(let i=0;i<3;i++)b.v[i]-=a.V[i]*.07;imp(b,-.3,0)}},
  tg(a,n,tg,f){if(n.depth!==1||n.i!==a.h||f>=215)return;push(tg,a.D,.92-(AI[a.h]<35?(1-AI[a.h]/35)**2:0));n.kk=.2},
  draw(a,f,ink){const b=B[a.h],[x,y]=b.s,r=b.r,g=f<30?ez(f/30):f<225?1:1-ez((f-225)/40);if(g<=0)return;
    const e0=SP[0],e1=SP[NP-1];let h1x,h1y,h2x,h2y;
    if(f<215){const d=hypot(e0[0]-x,e0[1]-y)||1,u=f<30?0:ez((f-30)/15),rx=x+(e0[0]-x)/d*(r+22)*g,ry=y+(e0[1]-y)/d*(r+22)*g+6*g;
      h1x=rx+(e0[0]-rx)*u;h1y=ry+(e0[1]-ry)*u;
      const d2=hypot(e1[0]-x,e1[1]-y)||1,L=min(d2,(r+22)*g+(f<45?0:110*ez((f-45)/110))),tr=f>=160?sin(f*2.3)*3:0;
      h2x=x+(e1[0]-x)/d2*L+tr;h2y=y+(e1[1]-y)/d2*L-tr}
    else{const q=(r+18+30*g);h1x=x+cos(PI+.6+sin(f*.55)*1.2)*q;h1y=y+sin(PI+.6+sin(f*.55)*1.2)*q;h2x=x+cos(-.6+sin(f*.6+1)*1.2)*q;h2y=y+sin(-.6+sin(f*.6+1)*1.2)*q}
    const F=X.fx,s=max(11,r*.72);
    const arm=(hx,hy,bend,fist)=>{const dx=hx-x,dy=hy-y,l=hypot(dx,dy)||1,sx=x+dx/l*r*.8,sy=y+dy/l*r*.8,mx=(sx+hx)/2-dy/l*bend,my=(sy+hy)/2+dx/l*bend,w0=max(3,r*.2)*g,w1=max(2.2,r*.13)*g;
      // a tapered arm in two pieces through the elbow: dark rim, ink body, a lit edge
      if(F.qtaper){ctx.beginPath();F.qtaper(sx,sy,mx,my,hx,hy,w0,w1);ctx.fillStyle=ink;ctx.fill()}
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(mx,my,hx,hy);ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=max(1.2,w1*.45);ctx.lineCap='round';ctx.stroke();ctx.lineCap='butt';
      glove(hx,hy,atan2(hy-my,hx-mx),s,ink,max(.35,g),fist)};
    arm(h1x,h1y,12,f>=45&&f<215);arm(h2x,h2y,-12,0)}};

/* ---------- ripple ---------- */
// a stadium wave down the line of beads and back: each crouches, springs up stretched, lands with a squash and a puff of dust
const hop=u=>u>=-8&&u<0?-16*sin(PI*(u+8)/8):u>=0&&u<30?sin(PI*u/30)*85:u>=30&&u<40?-9*sin(PI*(u-30)/10):0;
A.ripple={w:1,len:160,ok:()=>1,
  tg(a,n,tg,f){if(n.depth!==1)return;const h=hop(f-n.i*8)+hop(f-66-(B.length-1-n.i)*8);if(h){push(tg,upw(),h);n.kk=.2}},
  fr(a,f){for(const n of B){hopFx(n,f-n.i*8);hopFx(n,f-66-(B.length-1-n.i)*8)}}};
function hopFx(n,u){if(u>=-8&&u<0)hold(n,-.12*sin(PI*(u+8)/8),PI/2);else if(u>=0&&u<9)hold(n,.15*(1-u/9),PI/2);else if(u>=21&&u<30)hold(n,.08,PI/2);
  if(u===32){imp(n,-.22,PI/2);const F=fx();if(F.puff)F.puff(n.s[0],n.s[1]+n.r*.95,n.r*.6,col[hueOf(n)])}}

/* ---------- doze ---------- */
// one ball nods off, breathing slowly under rising z's in its own colour; its neighbour rolls over and nudges it, and it jolts awake
function glyph(pts,x,y,s,ang,hex,al){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.lineJoin=ctx.lineCap='round';ctx.beginPath();
  for(let i=0;i<pts.length;i+=2){const px=pts[i]*s,py=pts[i+1]*s;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}
  ctx.strokeStyle=mix(hex,'#000000',.5,al);ctx.lineWidth=s*.42+3;ctx.stroke();ctx.strokeStyle=mix(hex,'#ffffff',.08,al);ctx.lineWidth=s*.42;ctx.stroke();
  ctx.beginPath();ctx.moveTo(pts[0]*s+s*.1,pts[1]*s-s*.07);ctx.lineTo(pts[2]*s-s*.12,pts[3]*s-s*.07);ctx.strokeStyle=`rgba(255,255,255,${.85*al})`;ctx.lineWidth=max(1.2,s*.12);ctx.stroke();ctx.restore()}
const ZP=[-.5,-.5,.5,-.5,-.5,.5,.5,.5],BANG=[0,-.75,0,.1];
A.doze={w:1,len:175,ok:()=>1,
  start(a){a.i=floor(random()*B.length);a.j=nb(a.i);const r=gap(a.j,a.i);a.d=r.d;a.g=max(0,r.l-52)},
  tg(a,n,tg,f){if(n.depth!==1)return;
    if(n.i===a.i){const U=upw(),s=f<110?-55*ez(f/25)+sin(f*.11)*4:f<128?60*sin(PI*(f-110)/18):0;push(tg,U,s);if(f>=110&&f<126)tg[0]+=sin(f*2.2)*6*(1-(f-110)/16);n.kk=f<110?.08:.25}
    else if(n.i===a.j){const x=f<80?0:f<110?a.g*((f-80)/30)**2:f<118?a.g:a.g*(1-ez((f-118)/30));if(x){push(tg,a.d,x);n.kk=.2}}},
  fr(a,f){const b=B[a.i];if(f>18&&f<110)hold(b,.07*sin(f*.11),PI/2);
    if(f===110){ring(b,a.d);push(b.v,upw(),9);imp(b,.45,PI/2);sdir(a.d);imp(B[a.j],-.3,atan2(SD[1],SD[0]))}},
  draw(a,f,ink){const b=B[a.i],[x,y]=b.s,r=b.r,hex=col[hueOf(b)]||'#888888';
    if(f<110)for(let g=0;g<4;g++){const u=f-(8+g*24);if(u>0&&u<64){const s=(11+u*.18)*(r/25);glyph(ZP,x+r*.7+u*.6+sin(u*.13)*7,y-r*.7-u*1.1,s,sin(u*.1)*.25-.15,hex,min(1,u/5,(64-u)/12))}}
    else if(f<160){const u=f-110,al=u<38?1:(50-u)/12,s=(16+10*max(0,1-u/8))*(r/25),gx=x+sin(u*.9)*2*max(0,1-u/12),gy=y-r-s*1.2-min(u,8)*1.5;
      glyph(BANG,gx,gy,s,0,col['--h4']||'#ff5a3c',al);ctx.beginPath();ctx.arc(gx,gy+s*.62,s*.26,0,6.2832);ctx.fillStyle=mix(col['--h4']||'#ff5a3c','#000000',.5,al);ctx.fill();
      ctx.beginPath();ctx.arc(gx,gy+s*.62,s*.19,0,6.2832);ctx.fillStyle=mix(col['--h4']||'#ff5a3c','#ffffff',.08,al);ctx.fill()}}};
})();
