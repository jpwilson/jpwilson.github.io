/* Running-branch antics. Register into JPX.ant with at:'running' (same contract as antics.js).
   All built in the screen plane around the hub: the runner is a real child ball, steered by moving its target so that it lands on the
   screen point we want (it stays clickable where it is drawn), hidden from the page and drawn here with legs, a headband and squash.
   lap: a two-lane track draws on round the hub, one ball crouches and runs a lap, crosses the line, confetti.
   finish: posts and a banner pop up, a ball sprints at you through the tape, the tape breaks and flutters down.
   hurdles: three hurdles pop up, the ball clears two and clips the third, which topples.
   pace: a stopwatch pops above the hub, a ball jogs on the spot and sweats while the hand sweeps, then 2:42 stamps in.
   heartbeat: an ECG trace sweeps across and every ball pops on each beat. */
(()=>{const X=window.JPX=window.JPX||{fx:{},glue:{},ant:{},shapes:[],looks:{}},A=X.ant;
const{sin,cos,hypot,PI,max,min,floor,abs,random,sqrt}=Math,TAU=PI*2;
// page globals (ctx, t, Rm, cam, CAMD, cx, cy, W, H, nodes, focus, ...) are read only inside functions that run later
const cl=(x,a,b)=>x<a?a:x>b?b:x,E=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
// an overshooting 0 -> 1 (for things that pop up)
const boing=u=>u<=0?0:u>=1?1:1-cos(u*PI*2.6)*Math.exp(-u*5)*(1-u*.2);
const SANS='"Familjen Grotesk","Helvetica Neue",Arial,sans-serif';
const INK=()=>inkCss||'#141414';
// pick the runner: a visible ball that is not the hub, not selected, not under the pointer and not an open parent
function pick(){const c=[];for(const n of nodes)if(n.a>.8&&n!==focus&&n!==active&&n!==hover&&!(n.open&&n.kids.length)&&visible(n))c.push(n);
  if(!c.length)return null;const d2=c.filter(n=>n.depth===2);const s=d2.length?d2:c;return s[floor(random()*s.length)]}
// the model point that projects to screen (sx,sy) at n's current depth, written into tg
function toModel(n,sx,sy,tg){const p=n.p,qz=Rm[6]*p[0]+Rm[7]*p[1]+Rm[8]*p[2],s=CAMD/(CAMD-qz)*cam.z,qx=(sx-cx)/s,qy=(sy-cy)/s;
  for(let i=0;i<3;i++)tg[i]=Rm[i]*qx+Rm[3+i]*qy+Rm[6+i]*qz}
const HO=[0,0,0,1];const home=n=>pjx(n.lt[0],n.lt[1],n.lt[2],HO);
// shared steering: fr() writes a.X,a.Y (wanted screen point) and a.on; tg() steers the runner there
function steer(a,n,tg){if(n!==a.n||!a.on)return;toModel(n,a.X,a.Y,tg);n.kk=a.kk||.3}
// connectors of the runner fade out while it is away (looks.js reads X.loose)
const loose=(a,k)=>{X.loose=k>0?a.n:null;X.looseK=k};
function done(a){X.loose=null;X.looseK=0}

/* ---------- the runner: legs with white shoes, a headband with tails, squash and stretch ---------- */
function legs(x,y,r,ph,dir,k,crouch,ink){if(k<=0)return;ctx.save();ctx.lineCap=ctx.lineJoin='round';ctx.globalAlpha=k;
  const lw=max(3,r*.22);
  for(let i=1;i>=0;i--){const q=ph+i*PI,hx=x+(i?-1:1)*r*.18,hy=y+r*.5,reach=r*.8,
      // running: the feet cycle under the ball; set (crouch 1): front foot forward, back foot stretched out behind, knees up
      c=crouch,fx=hx+dir*((1-c)*sin(q)*reach+c*(i?-r*1.05:r*.55)),fy=y+r*((1-c)*1.72+c*(i?1.18:1.3))-max(0,cos(q))*r*.42*(1-c),
      kx=(hx+fx)/2+dir*r*((1-c)*.3+c*(i?-.05:.45)),ky=(hy+fy)/2-c*r*(i?.05:.42);
    ctx.beginPath();ctx.moveTo(hx,hy);ctx.quadraticCurveTo(kx,ky,fx,fy);ctx.strokeStyle=ink;ctx.lineWidth=lw;ctx.stroke();
    ctx.beginPath();ctx.ellipse(fx+dir*r*.14,fy+r*.06,r*.36,r*.2,0,0,TAU);ctx.fillStyle=i?'#f2f2f2':'#ffffff';ctx.fill();ctx.lineWidth=max(1.6,r*.11);ctx.stroke()}
  ctx.restore()}
function runner(n,x,y,r,o){const ink=INK(),fill=col[hueOf(n)]||'#888888',LK=lookOn(),dir=o.dir||1,sx=o.sx||1,sy=o.sy||1;
  legs(x,y+(o.ly||0),r,o.ph||0,dir,o.legs==null?1:o.legs,o.crouch||0,ink);
  ctx.save();ctx.translate(x,y);ctx.rotate(o.ang||0);ctx.scale(sx,sy);ctx.rotate(-(o.ang||0));ctx.translate(-x,-y);
  if(LK&&LK.ball)LK.ball(n,x,y,r,fill,1);else ball(x,y,r,fill,1);
  // the headband: a white band round the top of the ball, tails flying out behind
  if(o.band!==0){const by=y-r*.42,tw=o.tail||0;ctx.save();ctx.lineCap='round';
    if(tw>0){for(const s of[0,1]){const w=sin((o.ph||0)*1.3+s*1.4)*r*.22;ctx.beginPath();ctx.moveTo(x-dir*r*.8,by);
      ctx.quadraticCurveTo(x-dir*r*(1.2+tw*.3),by-r*.1+w,x-dir*r*(1.35+tw*.55),by+r*(.05+s*.28)+w*1.3);ctx.strokeStyle=ink;ctx.lineWidth=max(4,r*.3);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=max(2.4,r*.2);ctx.stroke()}}
    ctx.beginPath();ctx.arc(x,y,r*.985,0,TAU);ctx.clip();ctx.beginPath();ctx.moveTo(x-r*1.05,by+r*.12);ctx.quadraticCurveTo(x,by-r*.12,x+r*1.05,by+r*.12);
    ctx.strokeStyle=ink;ctx.lineWidth=max(5,r*.36);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=max(3,r*.26);ctx.stroke();
    ctx.strokeStyle=col['--h4']===fill?col['--h7']:col['--h4']||'#ff5a3c';ctx.lineWidth=max(1.2,r*.07);ctx.stroke();ctx.restore()}
  ctx.restore()}
// a ball's draw state for the runner, reused (no allocation per frame)
const RO={dir:1,sx:1,sy:1,ang:0,ph:0,legs:1,crouch:0,tail:0,ly:0,band:1};
function ro(dir,sx,sy,ph,legsK,crouch,tail){RO.dir=dir;RO.sx=sx;RO.sy=sy;RO.ang=0;RO.ph=ph;RO.legs=legsK;RO.crouch=crouch;RO.tail=tail;RO.ly=0;return RO}
// a hop: height of a stride at phase ph (radians), 0 on the ground
const hopH=ph=>abs(sin(ph/2));
// the runner is drawn a size up while it is out on its own (1.45x), easing in and out
const big=(a,f,s,e)=>a.big=1+.45*E((f-s)/25)*E((e-f)/18),FT=1.76;

/* ---------- lap ---------- */
// the track is a stadium round the hub: straights of half-length s, ends of radius ry (+ lane offset o); d runs from the finish line (bottom middle) anticlockwise
const TP=[0,0];
function trackPt(x0,y0,s,ry,d){const P=4*s+TAU*ry;d=((d%P)+P)%P;
  if(d<s){TP[0]=x0+d;TP[1]=y0+ry;return TP}d-=s;
  if(d<PI*ry){const g=PI/2-d/ry;TP[0]=x0+s+cos(g)*ry;TP[1]=y0+sin(g)*ry;return TP}d-=PI*ry;
  if(d<2*s){TP[0]=x0+s-d;TP[1]=y0-ry;return TP}d-=2*s;
  if(d<PI*ry){const g=-PI/2-d/ry;TP[0]=x0-s+cos(g)*ry;TP[1]=y0+sin(g)*ry;return TP}d-=PI*ry;TP[0]=x0-s+d;TP[1]=y0+ry;return TP}
function stadium(x0,y0,s,ry){ctx.beginPath();ctx.moveTo(x0,y0+ry);ctx.lineTo(x0+s,y0+ry);ctx.arc(x0+s,y0,ry,PI/2,-PI/2,true);ctx.lineTo(x0-s,y0-ry);ctx.arc(x0-s,y0,ry,-PI/2,PI/2,true);ctx.closePath()}
const LAP={T0:20,GO:100,RUN:190,END:345};
A.lap={at:'running',w:3,len:LAP.END,
  start(a){a.n=pick();if(!a.n)return false;const rx=cl(min(W/2-34,270*cam.z),120,320);a.rx=rx;a.ry=cl(rx*.46,62,150);a.s=rx-a.ry;a.lane=12;a.on=0;a.last=-1},
  fr(a,f){const n=a.n,s=a.s,ry=a.ry-a.lane*.5,P=4*s+TAU*ry,r=(n.r||12)*big(a,f,LAP.T0,LAP.END-40);
    a.on=f>=LAP.T0&&f<LAP.END-40;a.kk=.3;loose(a,f<LAP.T0?0:f<LAP.END-40?min(1,(f-LAP.T0)/20):max(0,1-(f-LAP.END+40)/25));
    if(!a.on)return;
    if(f<LAP.GO-25){// jog over to the line
      const u=E((f-LAP.T0)/(LAP.GO-25-LAP.T0)),h=home(n),p=trackPt(cx,cy,s,ry,-20),x=h[0]+(p[0]-h[0])*u,y=h[1]+(p[1]-h[1])*u;a.ph=f*.35;a.dir=p[0]>=h[0]?1:-1;
      a.X=x;a.Y=y-r*FT-hopH(a.ph)*r*.35;a.crouch=0;a.sq=1;return}
    if(f<LAP.GO){// on your marks: crouch at the line
      const p=trackPt(cx,cy,s,ry,-20),u=E((f-LAP.GO+25)/14);a.X=p[0];a.Y=p[1]-r*(FT-.5*u);a.crouch=u;a.dir=1;a.ph=0;a.sq=1+.22*u;
      if(f===LAP.GO-1&&X.fx.puff)X.fx.puff(p[0]-r,p[1],r*.8);return}
    const k=f-LAP.GO;let d;
    if(k<LAP.RUN){const u=k/LAP.RUN,c=.14;d=-20+(P+20)*(u<c?u*u/(2*c):u-c/2)/(1-c/2)}
    else{const u=min(1,(k-LAP.RUN)/30);d=P+70*(1-(1-u)*(1-u))}
    const p=trackPt(cx,cy,s,ry,d),q=trackPt(cx,cy,s,ry,d+4),dir=q[0]>=p[0]-.01?1:-1,run=k<LAP.RUN+22;
    a.ph=run?d/(r*1.9)*PI:a.ph;a.dir=dir;a.crouch=0;
    // stride hops while running; after the line, two hops for joy
    const jo=k>=LAP.RUN+30?max(0,sin((k-LAP.RUN-30)*.16))*(k<LAP.RUN+30+40?1:0):0;
    a.X=p[0];a.Y=p[1]-r*FT-(run?hopH(a.ph)*r*.55:jo*r*1.6);a.sq=run?1.12:1;
    // dust at each footfall
    const ff=floor(a.ph/TAU*2);if(run&&ff!==a.last){a.last=ff;if(X.fx.puff&&k>4)X.fx.puff(n.s[0]-dir*r*.6,n.s[1]+r*1.75,r*.55)}
    if(k===LAP.RUN&&X.fx.confetti){X.fx.confetti(n.s[0],n.s[1]-r,30);X.fx.sparkle&&X.fx.sparkle(n.s[0],n.s[1],r*2.4)}},
  tg(a,n,tg){steer(a,n,tg)},
  hide:(a,f)=>a.on?a.n:null,
  under(a,f,ink){const k=f<45?E(f/45):f>LAP.END-50?max(0,1-(f-LAP.END+50)/40):1;if(k<=0)return;const s=a.s,ry=a.ry,L=a.lane,x0=cx,y0=cy,draw=min(1,f/45);
    ctx.save();ctx.globalAlpha=f>LAP.END-50?k:1;ctx.lineCap='round';ctx.lineJoin='round';
    // infield, the red band, then white lane lines, all drawn on from the finish line round
    const P=(r_)=>4*s+TAU*r_;
    if(f>30){const g=boing((f-30)/30);ctx.save();ctx.translate(x0,y0);ctx.scale(g,g);ctx.translate(-x0,-y0);stadium(x0,y0,s,ry-L-2);ctx.fillStyle=mix(col['--h5']||'#5be3a1',paper,.18,.92);ctx.fill();ctx.restore()}
    const band=(o,w,c)=>{stadium(x0,y0,s,ry+o);ctx.setLineDash([P(ry+o)*draw,P(ry+o)+10]);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()};
    band(0,2*L+8,ink);band(0,2*L+3,mix(paper,'#000000',.32,1));
    for(const o of[-L,0,L])band(o,o?3:2.2,'rgba(255,255,255,.95)');ctx.setLineDash([]);
    // the finish line: a checkered strip across both lanes
    if(f>40){const q=min(1,(f-40)/12),c=5,x=x0-c,y1=y0+ry-L,rows=floor(2*L/c);for(let i=0;i<rows;i++)for(let j=0;j<2;j++){ctx.fillStyle=(i+j)%2?ink:'#ffffff';ctx.fillRect(x+j*c,y1+i*c*q,c,c*q)}}
    ctx.restore()},
  draw(a,f,ink){if(!a.on)return;const n=a.n,r=(n.r||12)*(a.big||1);const o=ro(a.dir,a.sq||1,1/(a.sq||1),a.ph,1,a.crouch,f>=LAP.GO&&f<LAP.GO+LAP.RUN+20?1:0);runner(n,n.s[0],n.s[1],r,o)},
  end:done};

/* ---------- finish ---------- */
// the tape is two hanging chains of points, pinned at the posts, cut where the runner hits it
const TN=9,TAPE=[0,1].map(()=>Array.from({length:TN},()=>({x:0,y:0,px:0,py:0})));
const FIN={UP:0,TAPE:30,JOG:55,SET:95,GO:112,HIT:0,END:265};
A.finish={at:'running',w:3,len:FIN.END,
  start(a){a.n=pick();if(!a.n)return false;a.hw=cl(min(W*.2,95*cam.z+10),62,110);a.fx=cx+(W>900?min(W*.2,250):0);a.base=min(H-50,cy+cl(H*.34,170,270));a.cut=0;a.on=0},
  geo(a){a.ty=a.base-64;a.top=a.base-150;a.sy0=a.base-cl(H*.45,250,360)},
  fr(a,f){const n=a.n,r=(n.r||12)*big(a,f,FIN.JOG,FIN.END-45);A.finish.geo(a);a.on=f>=FIN.JOG&&f<FIN.END-45;a.kk=.32;loose(a,f<FIN.JOG?0:f<FIN.END-45?min(1,(f-FIN.JOG)/20):max(0,1-(f-FIN.END+45)/25));
    const x0=a.fx-a.hw,x1=a.fx+a.hw;
    if(f===FIN.TAPE)for(let s=0;s<2;s++)for(let i=0;i<TN;i++){const p=TAPE[s][i],u=i/(TN-1)*.5,x=s?x1-(x1-x0)*u:x0+(x1-x0)*u;p.x=p.px=x;p.y=p.py=a.ty}
    if(a.cut){// the broken halves swing down under gravity (verlet), pinned at the posts
      for(const ch of TAPE){for(let i=1;i<TN;i++){const p=ch[i],vx=(p.x-p.px)*.96,vy=(p.y-p.py)*.96;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+.45;if(p.y>a.base-3){p.y=a.base-3;p.px=p.x-vx*.5}}
        const Ls=a.hw/(TN-1);for(let it=0;it<4;it++){ch[0].x=ch===TAPE[0]?x0:x1;ch[0].y=a.ty;for(let i=1;i<TN;i++){const p=ch[i],q=ch[i-1],dx=p.x-q.x,dy=p.y-q.y,l=hypot(dx,dy)||1,e=(l-Ls)/l;
          if(i>1){q.x+=dx*e*.5;q.y+=dy*e*.5;p.x-=dx*e*.5;p.y-=dy*e*.5}else{p.x-=dx*e;p.y-=dy*e}}}}}
    if(!a.on)return;
    // the runner: jog to a spot behind the line (high on screen = far away), crouch, then sprint at you through the tape
    const sx=a.fx,sY=a.sy0;
    if(f<FIN.SET){const u=E((f-FIN.JOG)/(FIN.SET-FIN.JOG-8)),h=home(n);a.X=h[0]+(sx-h[0])*u;a.Y=h[1]+(sY-h[1])*u-hopH(f*.4)*r*.35;a.ph=f*.4;a.dir=sx>=h[0]?1:-1;a.crouch=0;a.grow=.7;a.sq=1;return}
    if(f<FIN.GO){const u=E((f-FIN.SET)/12);a.X=sx;a.Y=sY+u*r*.25;a.crouch=u;a.sq=1+.2*u;a.ph=0;a.dir=1;a.grow=.7;return}
    const k=f-FIN.GO,u=min(1,k/38),e=u*u*(1.6-.6*u),yEnd=a.base+28,prevY=a.Y;
    a.Y=sY+(yEnd-sY)*e;a.X=sx;a.ph=k*.75;a.crouch=0;a.sq=1.1;a.grow=.7+.85*e;a.dir=1;
    if(k>38){const j=k-38;a.Y=yEnd-max(0,sin(j*.17))*(j<37?r*1.4:0);a.ph=0;a.sq=1}
    if(!a.cut&&a.Y>=a.ty-r*.2){a.cut=1;const hitX=sx,ch=TAPE;
      // break at the runner: the halves end where it hit, and are flung forward and down
      for(let s=0;s<2;s++)for(let i=0;i<TN;i++){const p=ch[s][i],u=i/(TN-1),x0_=s?x1:x0;p.x=x0_+(hitX-x0_)*u;p.y=a.ty;p.px=p.x-(s?1:-1)*u*2.5;p.py=p.y-u*6}
      if(X.fx.confetti)X.fx.confetti(hitX,a.ty,36);if(X.fx.sparkle)X.fx.sparkle(hitX,a.ty,r*3)}
    if(k%5===0&&k<38&&X.fx.puff)X.fx.puff(n.s[0]+(k%10?-1:1)*r*.5,n.s[1]+r*a.grow,r*.5)},
  tg(a,n,tg){steer(a,n,tg)},
  hide:(a,f)=>a.on?a.n:null,
  under(a,f,ink){A.finish.geo(a);const k=f>FIN.END-45?max(0,1-(f-FIN.END+45)/35):1;if(k<=0)return;ctx.save();ctx.globalAlpha=k;ctx.lineCap='round';ctx.lineJoin='round';
    const x0=a.fx-a.hw,x1=a.fx+a.hw,g=boing(f/26),hb=(a.base-a.top)*g;
    // the ground line and the posts with glossy tops
    ctx.beginPath();ctx.moveTo(x0-40,a.base);ctx.lineTo(x1+40,a.base);ctx.strokeStyle=rgba(ink,.35*min(1,f/15));ctx.lineWidth=3;ctx.stroke();
    for(const x of[x0,x1]){ctx.beginPath();ctx.moveTo(x,a.base);ctx.lineTo(x,a.base-hb);ctx.strokeStyle=ink;ctx.lineWidth=10;ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=5;ctx.stroke()}
    // the banner: a checkered edge and FINISH
    if(f>8){const u=boing((f-8)/26),bw=(x1-x0)+18,bh=30,by=a.base-hb-bh*.5-4;ctx.save();ctx.translate(a.fx,by);ctx.scale(1,u);
      ctx.fillStyle=ink;ctx.fillRect(-bw/2+4,-bh/2+4,bw,bh);ctx.fillStyle='#ffffff';ctx.fillRect(-bw/2,-bh/2,bw,bh);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(-bw/2,-bh/2,bw,bh);
      const c=6;for(let i=0;i<bw/c-1;i++){ctx.fillStyle=i%2?ink:'#ffffff';ctx.fillRect(-bw/2+1.5+i*c,bh/2-c-1.5,c,c)}
      ctx.fillStyle=ink;ctx.font=`800 17px ${SANS}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('FINISH',0,-3);ctx.restore()}
    // the tape: drawn across from the left post, or the two broken halves hanging
    if(f>=FIN.TAPE){const tw=(c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()},col4=col['--h1']||'#ffd23f';
      if(!a.cut){const u=E((f-FIN.TAPE)/18);ctx.beginPath();ctx.moveTo(x0,a.ty);ctx.lineTo(x0+(x1-x0)*u,a.ty+sin(f*.2)*1.2);tw(ink,8);tw(col4,4.5)}
      else for(const ch of TAPE){ctx.beginPath();ctx.moveTo(ch[0].x,ch[0].y);for(let i=1;i<TN;i++){const p=ch[i],q=ch[i-1];ctx.quadraticCurveTo(q.x,q.y,(p.x+q.x)/2,(p.y+q.y)/2)}ctx.lineTo(ch[TN-1].x,ch[TN-1].y);tw(ink,8);tw(col4,4.5)}}
    ctx.restore()},
  draw(a,f,ink){if(!a.on)return;const n=a.n,r=(n.r||12)*(a.big||1)*(a.grow||1),o=ro(a.dir,a.sq||1,1/(a.sq||1),a.ph,1,a.crouch,f>=FIN.GO?.6:0);
    // running at you, the legs flick out to both sides
    if(f>=FIN.GO&&f<FIN.GO+38)o.dir=sin(a.ph)>0?1:-1;runner(n,n.s[0],n.s[1],r,o)},
  end:done};

/* ---------- hurdles ---------- */
const HU={UP:0,JOG:30,GO:80,END:300};
A.hurdles={at:'running',w:3,len:HU.END,
  start(a){a.n=pick();if(!a.n)return false;a.span=cl(min(W-90,560*cam.z),260,600);a.gy=min(H-70,cy+cl(H*.27,120,210));a.on=0;a.tip=0;a.tv=0;a.ta=0;a.spin=0;a.last=-1},
  hx(a,i){return cx-a.span*.22+i*a.span*.27},
  fr(a,f){const n=a.n,r=(n.r||12)*big(a,f,HU.JOG,HU.END-40),hh=46;a.on=f>=HU.JOG&&f<HU.END-40;a.kk=.34;loose(a,f<HU.JOG?0:f<HU.END-40?min(1,(f-HU.JOG)/20):max(0,1-(f-HU.END+40)/25));
    // the third hurdle topples once clipped: angle with gravity and a bounce on the ground
    if(a.tip){a.tv+=.012;a.ta+=a.tv;if(a.ta>PI/2){a.ta=PI/2;a.tv*=-.35;if(abs(a.tv)<.01)a.tv=0}}
    if(!a.on)return;
    const xs=cx-a.span*.5,gy=a.gy;
    if(f<HU.GO){const u=E((f-HU.JOG)/(HU.GO-HU.JOG-10)),h=home(n);a.X=h[0]+(xs-h[0])*u;a.Y=h[1]+(gy-r*FT-h[1])*u-hopH(f*.4)*r*.3;a.ph=f*.4;a.dir=xs>=h[0]?1:-1;a.sq=1;a.crouch=0;
      if(f>HU.GO-10){a.crouch=E((f-HU.GO+10)/8);a.sq=1+.2*a.crouch}return}
    const k=f-HU.GO,v=min(5.2,1.2+k*.22),x=xs+(k<20?k*k*.11:44+(k-20)*v*.98);a.dir=1;a.crouch=0;a.sq=1.1;
    // jumps: a parabola over each hurdle (the third one too low)
    let y=gy-r*FT,air=0;for(let i=0;i<3;i++){const hx=A.hurdles.hx(a,i),w=i<2?66:58,d=x-hx;if(abs(d)<w){const u=1-(d/w)**2,peak=i<2?hh+r*.6+24:hh*.12;y=gy-r*FT-u*peak;air=1}}
    a.ph=air?a.ph:x/(r*1.9)*PI;
    if(!air)y-=hopH(a.ph)*r*.4;a.sq=air?1.18:1.08;
    // the clip: the third hurdle goes over, the ball tumbles and comes up again
    const h3=A.hurdles.hx(a,2);if(!a.tip&&x>h3-8){a.tip=1;a.tv=.06;a.spin=1;X.fx.hit&&X.fx.hit(h3,gy-hh,1,0,col[hueOf(n)]||'#888888',r,n)}
    if(a.spin){a.spin++;const s=a.spin;a.ang=s*.25;if(s<26){y=gy-r*FT-max(0,sin(s*.24))*r*.9;a.sq=s<6?.8:1}else{a.ang=0}}
    a.X=min(x,cx+a.span*.5+20);a.Y=y;
    if(a.X>=cx+a.span*.5+20){a.sq=1;const j=k-floor((a.span+20)/v);a.Y=gy-r*FT-max(0,sin(max(0,j)*.18))*r*.8}
    const ff=floor(a.ph/TAU*2);if(!air&&ff!==a.last&&k>3){a.last=ff;X.fx.puff&&X.fx.puff(n.s[0]-r*.6,gy,r*.5)}},
  tg(a,n,tg){steer(a,n,tg)},
  hide:(a,f)=>a.on?a.n:null,
  under(a,f,ink){const k=f>HU.END-45?max(0,1-(f-HU.END+45)/35):1;if(k<=0)return;ctx.save();ctx.globalAlpha=k;ctx.lineCap='round';ctx.lineJoin='round';const gy=a.gy,hh=46,hw=24;
    ctx.beginPath();ctx.moveTo(cx-a.span*.56,gy);ctx.lineTo(cx+a.span*.56,gy);ctx.strokeStyle=rgba(ink,.4*min(1,f/15));ctx.lineWidth=3.5;ctx.stroke();
    for(let i=0;i<3;i++){const g=boing((f-i*7)/24);if(g<=0)continue;const x=A.hurdles.hx(a,i),ang=i===2?a.ta:0;
      ctx.save();ctx.translate(x+hw,gy);ctx.rotate(ang);ctx.scale(1,g);ctx.translate(-hw,0);
      // two legs with feet, and a striped bar
      for(const lx of[-hw,hw]){ctx.beginPath();ctx.moveTo(lx,0);ctx.lineTo(lx,-hh);ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.stroke();ctx.beginPath();ctx.moveTo(lx-9,0);ctx.lineTo(lx+9,0);ctx.stroke()}
      const bw=2*hw+12,bh=15,bx=-hw-6,by=-hh-10;ctx.fillStyle=ink;ctx.fillRect(bx+3,by+3,bw,bh);ctx.fillStyle='#ffffff';ctx.fillRect(bx,by,bw,bh);
      ctx.fillStyle=col['--h4']||'#ff5a3c';for(let s=0;s<3;s++)ctx.fillRect(bx+6+s*(bw-12)/2.5,by,(bw-12)/5,bh);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(bx,by,bw,bh);ctx.restore()}
    ctx.restore()},
  draw(a,f,ink){if(!a.on)return;const n=a.n,r=(n.r||12)*(a.big||1),o=ro(a.dir,a.sq||1,1/(a.sq||1),a.ph,1,a.crouch,f>=HU.GO?1:0);o.ang=a.spin&&a.spin<26?a.ang:0;
    if(o.ang){// the tumble: the whole runner turns over once
      ctx.save();ctx.translate(n.s[0],n.s[1]);ctx.rotate(a.ang);ctx.translate(-n.s[0],-n.s[1]);o.ang=0;runner(n,n.s[0],n.s[1],r,o);ctx.restore()}
    else runner(n,n.s[0],n.s[1],r,o)},
  end:done};

/* ---------- pace ---------- */
const DR=Array.from({length:12},()=>({x:0,y:0,vx:0,vy:0,age:99}));
const PC={UP:0,JOG:20,STAMP:190,END:290};
A.pace={at:'running',w:3,len:PC.END,
  start(a){a.n=pick();if(!a.n)return false;a.R=cl(54*cam.z,40,60);a.on=0;for(const d of DR)d.age=99;a.di=0},
  geo(a){const fc=focus.s,fr=focus.r||27;a.wx=fc[0]-(W<600?a.R*.9:a.R*1.3);a.wy=max(a.R*1.4+70,fc[1]-fr-a.R-58);a.jx=a.wx+a.R*2.3+10;a.jy=a.wy+a.R*.4},
  fr(a,f){const n=a.n,r=(n.r||12)*big(a,f,PC.JOG,PC.END-35);A.pace.geo(a);a.on=f>=PC.JOG&&f<PC.END-35;a.kk=.3;loose(a,f<PC.JOG?0:f<PC.END-35?min(1,(f-PC.JOG)/20):max(0,1-(f-PC.END+35)/25));
    for(const d of DR)if(d.age<40){d.age++;d.vy+=.28;d.x+=d.vx;d.y+=d.vy}
    if(!a.on)return;
    if(f<PC.JOG+35){const u=E((f-PC.JOG)/30),h=home(n);a.X=h[0]+(a.jx-h[0])*u;a.Y=h[1]+(a.jy-h[1])*u-hopH(f*.4)*r*.35;a.ph=f*.4;a.dir=a.jx>=h[0]?1:-1;return}
    // jogging on the spot, faster and faster, sweating
    const k=f-PC.JOG-35,sp=.32+min(.22,k*.0015);a.ph=(a.ph||0)+sp;a.dir=-1;a.X=a.jx;a.Y=a.jy-hopH(a.ph)*r*.4;
    if(f<PC.STAMP&&k%9===0){const d=DR[a.di++%DR.length],s=(a.di%2?1:-1);d.age=0;d.x=n.s[0]+s*r*.5;d.y=n.s[1]-r*.7;d.vx=s*(1.2+random()*1.4);d.vy=-2.6-random()*1.6}
    if(f>=PC.STAMP){a.ph=0;a.Y=a.jy-max(0,sin((f-PC.STAMP)*.2))*r*(f<PC.STAMP+32?1.2:0)}
    if(f===PC.STAMP+6){X.fx.confetti&&X.fx.confetti(a.wx,a.wy+a.R*.9,28);X.fx.puff&&X.fx.puff(a.wx,a.wy+a.R*1.2,a.R*.8)}},
  tg(a,n,tg){steer(a,n,tg)},
  hide:(a,f)=>a.on?a.n:null,
  draw(a,f,ink){A.pace.geo(a);const R=a.R,x=a.wx,y0=a.wy,out=f>PC.END-40?max(0,1-(f-PC.END+40)/30):1,g=boing(f/26)*out;
    // sweat drops
    for(const d of DR)if(d.age<40){const al=min(1,(40-d.age)/10),c=col['--h7']||'#7fe7f2',l=hypot(d.vx,d.vy)||1,ux=d.vx/l,uy=d.vy/l,s=6;ctx.beginPath();ctx.moveTo(d.x-ux*s*2.1,d.y-uy*s*2.1);
      ctx.quadraticCurveTo(d.x+uy*s*1.4,d.y-ux*s*1.4,d.x+ux*s,d.y+uy*s);ctx.quadraticCurveTo(d.x-uy*s*1.4,d.y+ux*s*1.4,d.x-ux*s*2.1,d.y-uy*s*2.1);ctx.fillStyle=rgba(c,al);ctx.fill();ctx.strokeStyle=rgba(ink,al);ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(d.x-ux*s*.2-uy*s*.35,d.y-uy*s*.2+ux*s*.35,s*.28,0,TAU);ctx.fillStyle=`rgba(255,255,255,${al})`;ctx.fill()}
    if(a.on){const n=a.n,o=ro(a.dir,1,1,a.ph,1,0,0);runner(n,n.s[0],n.s[1],(n.r||12)*(a.big||1),o)}
    if(g<=0)return;ctx.save();ctx.translate(x,y0);ctx.scale(g,g);ctx.lineCap='round';ctx.lineJoin='round';
    // the stopwatch: crown and side button, a glossy white face with an ink rim, ticks, a sweeping hand
    ctx.fillStyle=ink;ctx.fillRect(-R*.16,-R*1.28,R*.32,R*.3);ctx.beginPath();ctx.arc(0,-R*1.34,R*.22,0,TAU);ctx.fill();
    ctx.save();ctx.rotate(.8);ctx.fillRect(-R*.1,-R*1.18,R*.2,R*.24);ctx.restore();
    ctx.beginPath();ctx.arc(0,0,R+5,0,TAU);ctx.fillStyle=ink;ctx.fill();ball(0,0,R,'#ffffff',1);
    for(let i=0;i<12;i++){const q=i*PI/6,l=i%3?.12:.22;ctx.beginPath();ctx.moveTo(sin(q)*R*.86,-cos(q)*R*.86);ctx.lineTo(sin(q)*R*(.86-l),-cos(q)*R*(.86-l));ctx.strokeStyle=ink;ctx.lineWidth=i%3?2:3.2;ctx.stroke()}
    const fT=min(f,PC.STAMP),hq=max(0,fT-PC.JOG-35)*TAU/60,red=col['--h4']||'#ff5a3c';
    ctx.beginPath();ctx.moveTo(-sin(hq)*R*.18,cos(hq)*R*.18);ctx.lineTo(sin(hq)*R*.78,-cos(hq)*R*.78);ctx.strokeStyle=red;ctx.lineWidth=3.4;ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,R*.11,0,TAU);ctx.fillStyle=ink;ctx.fill();ctx.restore();
    // 2:42 stamps in across the face, with MARATHON BEST
    if(f>=PC.STAMP){const u=min(1,(f-PC.STAMP)/7),s=(1+2.2*(1-u)*(1-u))*out,al=min(1,u*2)*out;if(al<=0)return;ctx.save();ctx.translate(x,y0+R*.55);ctx.rotate(-.16);ctx.scale(s,s);ctx.globalAlpha=al;
      const w=R*2.9,h=R*1.32;ctx.fillStyle=ink;ctx.fillRect(-w/2+4,-h/2+4,w,h);ctx.fillStyle='#ffffff';ctx.fillRect(-w/2,-h/2,w,h);ctx.strokeStyle=red;ctx.lineWidth=3.5;ctx.strokeRect(-w/2+4,-h/2+4,w-8,h-8);
      ctx.fillStyle=red;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`800 ${(R*.72).toFixed(0)}px ${SANS}`;ctx.fillText('2:42',0,-h*.08);
      ctx.fillStyle=ink;ctx.font=`700 ${max(8.5,R*.21).toFixed(1)}px ${SANS}`;ctx.fillText('MARATHON BEST',0,h*.3);ctx.restore()}},
  end:done};

/* ---------- heartbeat ---------- */
const HB={END:300,BEAT:52,V:5};
// one beat of an ECG at u (px past the beat's start): P bump, Q dip, tall R, S dip, T bump
function ecg(u){if(u<0)return 0;if(u<26)return-sin(u/26*PI)*7;if(u<34)return 0;if(u<39)return(u-34)/5*8;if(u<46)return 8-(u-39)/7*72;if(u<53)return-64+(u-46)/7*88;if(u<59)return 24-(u-53)/6*24;if(u<80)return 0;if(u<112)return-sin((u-80)/32*PI)*13;return 0}
A.heartbeat={at:'running',w:2,len:HB.END,
  start(a){a.x0=24;a.x1=W-24;a.sp=HB.BEAT*HB.V;a.last=-1},
  y(a,x){const u=((x-a.x0)%a.sp+a.sp)%a.sp;return ecg(u-40)*1.5},
  fr(a,f){const hx=a.x0+f*HB.V*min(1,.3+f/40);a.hx=hx;const k=floor((hx-a.x0-40-46)/a.sp);
    // each R spike: every visible ball in the branch pops
    if(k>a.last&&hx<a.x1){a.last=k;for(const n of nodes)if(n.a>.5&&n.branch===focus&&visible(n))n.rr*=n===focus?1.22:1.4;X.fx.sparkle&&X.fx.sparkle(hx,cy-90,30)}},
  under(a,f,ink){const k=f>HB.END-40?max(0,1-(f-HB.END+40)/40):1;if(k<=0)return;const hx=min(a.hx,a.x1),y0=cy,trail=min(W*.7,520);
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    // a fading trace behind the bright head, drawn as short pieces so it can fade
    const xs=max(a.x0,hx-trail);if(hx-xs>2){ctx.beginPath();ctx.moveTo(xs,y0+A.heartbeat.y(a,xs));for(let q=xs+2;q<=hx;q+=2)ctx.lineTo(q,y0+A.heartbeat.y(a,q));
      const g1=ctx.createLinearGradient(hx-trail,0,hx,0),g2=ctx.createLinearGradient(hx-trail,0,hx,0);g1.addColorStop(0,rgba(ink,0));g1.addColorStop(1,rgba(ink,k));g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(1,`rgba(255,255,255,${k})`);
      ctx.strokeStyle=g1;ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle=g2;ctx.lineWidth=4.6;ctx.stroke()}
    if(a.hx<a.x1+20){const hy=y0+A.heartbeat.y(a,hx);ctx.beginPath();ctx.arc(hx,hy,13,0,TAU);ctx.fillStyle=`rgba(255,255,255,${.35*k})`;ctx.fill();ball(hx,hy,7.5,'#ffffff',k)}
    ctx.restore()},
  end:done};
})();
