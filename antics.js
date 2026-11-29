/* Antics: now and then a ball gets up to something. Each entry of JPX.ant is copied into the page's ANT table before the antic list is built.
   Contract (see the hook reference): {w,len,at,ok(S),start(a),tg(a,n,tg,f),fr(a,f),under(a,f,ink),draw(a,f,ink),hide(a,f),end(a)}; everything but len is optional.
   Code here reads the page's globals (B, str, so, SP, AI, t, ctx, ring, gap, push, ez, ...) only inside functions that run later. */
(()=>{const X=window.JPX=window.JPX||{fx:{},glue:{},ant:{},shapes:[],looks:{}},A=X.ant;
const{sin,cos,hypot,PI,max,min,random,floor}=Math;
A.escape={w:2,len:95,at:'any',ok:()=>1,
  start(a){const c=nodes.filter(n=>visible(n)&&n!==active&&n!==focus&&n!==hover&&!(n.open&&n.kids.length));if(!c.length)return false;a.n=c[floor(random()*c.length)]},
  tg(a,n,tg){if(n!==a.n)return;const d=norm(hypot(tg[0],tg[1],tg[2])>20?tg:[.4,-1,.3]),k=95+sin(t*.6)*14;tg[0]+=d[0]*k+sin(t*.9)*9;tg[1]+=d[1]*k+cos(t*1.1)*9;tg[2]+=d[2]*k}};
// one ball rolls into the next, which knocks the next, down the line; the last one flies off and comes back
const CT=k=>44+k*14;
A.chain={w:1,len:190,ok:S=>!S.move,
  start(a){const n=B.length,s=SHAPES[shape].closed?floor(random()*n):0;a.o=B.map((_,k)=>(s+k)%n);a.d=[];a.g=[];
    for(let k=0;k<n-1;k++){const r=gap(a.o[k],a.o[k+1]);a.d.push(r.d);a.g.push(max(0,r.l-52))}a.d.push(a.d[n-2]);a.g.push(120)},
  tg(a,n,tg,f){if(n.depth!==1)return;const k=a.o.indexOf(n.i),g=a.g[k],L=B.length-1;let x=0;
    if(k===0)x=f<30?-70*ez(f/30):f<CT(0)?-70+(g+70)*((f-30)/14)**2:f<CT(0)+22?g:g*(1-ez((f-CT(0)-22)/28));
    else if(k<L){const u=f-CT(k-1);x=u<0?0:u<14?g*u/14:u<36?g:g*(1-ez((u-36)/28))}
    else{const u=f-CT(L-1);x=u<0?0:u<14?g*(1-(1-u/14)**2):g*(1-ez((u-14)/24))}
    if(x){push(tg,a.d[k],x);n.kk=.24}},
  fr(a,f){for(let k=0;k<B.length-1;k++)if(f===CT(k)){const m=B[a.o[k+1]];ring(m,a.d[k]);push(m.v,a.d[k],7)}}};
// one ball winds up and smashes its neighbour to bits; the bits lie there a moment, then fly back together
const SH=Array.from({length:14},()=>({x:0,y:0,vx:0,vy:0,a:0,va:0,s:0,ox:0,oy:0,lx:0,ly:0}));
A.crumble={w:1,len:170,ok:()=>1,
  start(a){a.i=floor(random()*B.length);a.j=nb(a.i);const r=gap(a.i,a.j);a.d=r.d;a.g=max(0,r.l-50);const c=col[hueOf(B[a.j])]||'#888888';a.c1=c;a.c2=mix(c,'#000000',.3,1);a.c3=mix(c,'#ffffff',.45,1)},
  tg(a,n,tg,f){if(n.depth!==1||n.i!==a.i)return;const x=f<28?-80*ez(f/28):f<40?-80+(a.g+80)*((f-28)/12)**2:f<58?a.g:a.g*(1-ez((f-58)/30));push(tg,a.d,x);n.kk=.25},
  fr(a,f){const b=B[a.j],[bx,by]=b.s;
    if(f===40){ring(b,a.d);a.fl=by+70;const sc=b.s[3];
      SH.forEach((s,k)=>{const an=-PI/2+(k/13-.5)*3+(random()-.5)*.4,sp=4+random()*6;s.ox=cos(an)*b.r*.45;s.oy=sin(an)*b.r*.45;s.x=bx+s.ox;s.y=by+s.oy;
        s.vx=cos(an)*sp*.55;s.vy=sin(an)*sp-4;s.a=random()*6.3;s.va=(random()-.5)*.5;s.s=(10+random()*7)*sc})}
    if(f>40&&f<122)for(const s of SH){s.vy+=.5;s.x+=s.vx;s.y+=s.vy;s.a+=s.va;if(s.y>a.fl){s.y=a.fl;s.vy*=-.4;s.vx*=.6;s.va*=.5}}
    if(f===122)for(const s of SH){s.lx=s.x;s.ly=s.y}
    if(f>122&&f<=140){const u=((f-122)/18)**2;for(const s of SH){s.x=s.lx+(bx+s.ox-s.lx)*u;s.y=s.ly+(by+s.oy-s.ly)*u-sin(PI*u)*40;s.a+=.3}}
    if(f===140){b.rr*=1.35;ring(b)}},
  hide:(a,f)=>f>=40&&f<140?B[a.j]:null,
  draw(a,f,ink){if(f<40||f>=140)return;ctx.lineJoin='round';
    for(const s of SH){const p=k=>[s.x+cos(s.a+k)*s.s,s.y+sin(s.a+k)*s.s],p0=p(0),p1=p(2.2),p2=p(4.3),m=[(p1[0]+p2[0])/2,(p1[1]+p2[1])/2];
      ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p1[0],p1[1]);ctx.lineTo(m[0],m[1]);ctx.closePath();ctx.fillStyle=a.c3;ctx.fill();
      ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(m[0],m[1]);ctx.lineTo(p2[0],p2[1]);ctx.closePath();ctx.fillStyle=a.c2;ctx.fill();
      ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);ctx.closePath();ctx.strokeStyle=ink;ctx.lineWidth=1.3;ctx.stroke()}}};
// a ball grows hands and tries to tie the two ends of the string together; it can't quite, and the string whips back
A.tie={w:1,len:290,ok:S=>!S.closed&&!S.brk&&!S.move&&S.ends!==0,
  start(a){let h=0;for(let i=1;i<B.length;i++)if(AI[i]<AI[h])h=i;a.h=h;const A=str[0],Z=str[NP-1];a.V=[Z[0]-A[0],Z[1]-A[1],Z[2]-A[2]];a.D=[0,0,0];a.p=0},
  fr(a,f){const p=f<45?0:f<170?.85*ez((f-45)/125):.85;
    if(f<215){a.p=p+(f>=160?sin(f*1.9)*.014:0);for(let i=0;i<3;i++)a.D[i]=a.V[i]*a.p;
      for(let j=0;j<35;j++){const w=(1-j/35)**2;for(let i=0;i<3;i++)so[j][i]=a.D[i]*w}}
    if(f===215){const b=B[a.h];for(let i=0;i<3;i++)b.v[i]-=a.V[i]*.07}},
  tg(a,n,tg,f){if(n.depth!==1||n.i!==a.h||f>=215)return;push(tg,a.D,.92-(AI[a.h]<35?(1-AI[a.h]/35)**2:0));n.kk=.2},
  draw(a,f,ink){const b=B[a.h],[x,y]=b.s,r=b.r,g=f<30?ez(f/30):f<225?1:1-ez((f-225)/40);if(g<=0)return;
    const e0=SP[0],e1=SP[NP-1];let h1x,h1y,h2x,h2y;
    if(f<215){const d=hypot(e0[0]-x,e0[1]-y)||1,u=f<30?0:ez((f-30)/15),rx=x+(e0[0]-x)/d*(r+22)*g,ry=y+(e0[1]-y)/d*(r+22)*g+6*g;
      h1x=rx+(e0[0]-rx)*u;h1y=ry+(e0[1]-ry)*u;
      const d2=hypot(e1[0]-x,e1[1]-y)||1,L=min(d2,(r+22)*g+(f<45?0:110*ez((f-45)/110))),tr=f>=160?sin(f*2.3)*3:0;
      h2x=x+(e1[0]-x)/d2*L+tr;h2y=y+(e1[1]-y)/d2*L-tr}
    else{const q=(r+18+30*g);h1x=x+cos(PI+.6+sin(f*.55)*1.2)*q;h1y=y+sin(PI+.6+sin(f*.55)*1.2)*q;h2x=x+cos(-.6+sin(f*.6+1)*1.2)*q;h2y=y+sin(-.6+sin(f*.6+1)*1.2)*q}
    const arm=(hx,hy,bend)=>{const dx=hx-x,dy=hy-y,l=hypot(dx,dy)||1,sx=x+dx/l*r*.85,sy=y+dy/l*r*.85,mx=(sx+hx)/2-dy/l*bend,my=(sy+hy)/2+dx/l*bend;
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(mx,my,hx,hy);ctx.strokeStyle=ink;ctx.lineWidth=3.5;ctx.lineCap='round';ctx.stroke();ctx.lineCap='butt';
      ctx.beginPath();ctx.arc(hx,hy,7.5*max(.4,g),0,6.2832);ctx.fillStyle='#ffffff';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke()};
    arm(h1x,h1y,12);arm(h2x,h2y,-12)}};
// a stadium wave down the line of beads, and back again
const hop=u=>u>0&&u<30?sin(PI*u/30)*85:0;
A.ripple={w:1,len:150,ok:()=>1,
  tg(a,n,tg,f){if(n.depth!==1)return;const h=hop(f-n.i*8)+hop(f-66-(B.length-1-n.i)*8);if(h){push(tg,upw(),h);n.kk=.2}}};
// one ball nods off; its neighbour rolls over and nudges it awake
A.doze={w:1,len:175,ok:()=>1,
  start(a){a.i=floor(random()*B.length);a.j=nb(a.i);const r=gap(a.j,a.i);a.d=r.d;a.g=max(0,r.l-52)},
  tg(a,n,tg,f){if(n.depth!==1)return;
    if(n.i===a.i){const U=upw(),s=f<110?-55*ez(f/25)+sin(f*.11)*4:f<128?60*sin(PI*(f-110)/18):0;push(tg,U,s);n.kk=f<110?.08:.25}
    else if(n.i===a.j){const x=f<80?0:f<110?a.g*((f-80)/30)**2:f<118?a.g:a.g*(1-ez((f-118)/30));if(x){push(tg,a.d,x);n.kk=.2}}},
  fr(a,f){if(f===110){const b=B[a.i];ring(b,a.d);push(b.v,upw(),9)}},
  draw(a,f,ink){const b=B[a.i],[x,y]=b.s,r=b.r;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    const txt=(s,X,Y,px,al)=>{font(700,px);ctx.lineWidth=4;ctx.strokeStyle=rgba('#ffffff',al);ctx.strokeText(s,X,Y);ctx.fillStyle=rgba(ink,al);ctx.fillText(s,X,Y)};
    if(f<110)for(let g=0;g<4;g++){const u=f-(8+g*24);if(u>0&&u<64)txt('z',x+r*.7+u*.6+sin(u*.13)*7,y-r*.7-u*1.2,24+u*.4,min(1,u/5,(64-u)/12))}
    else if(f<160){const u=f-110;txt('!',x,y-r-22-min(u,8)*1.5,40*(1+.5*max(0,1-u/8)),u<38?1:(50-u)/12)}}};
})();
