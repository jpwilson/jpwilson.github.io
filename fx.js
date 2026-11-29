/* Effects layer: one fixed pool of particles, stepped once per frame and drawn once per frame, nothing allocated after load.
   hit(x,y,dx,dy,hex,size,n) is what every antic impact goes through (the page's ring(n,d)): thick tapered clash lines, a white sparkle, a few glossy dots, a squash on the struck ball.
   puff(x,y,size,hex), confetti(x,y,n), sparkle(x,y,size,hex) are free for any module (screen px, fire and forget).
   squash(n) runs for every node each frame and is the only writer of n.sq (stretch along angle n.sqa, 1 = round) and n.sqa:
   a damped spring per ball, kicked by impact(n,amount,angle) (negative squashes along angle), held for one frame by hold(n,amount,angle), and stretched by fast motion.
   taper(x0,y0,x1,y1,w0,w1) adds a tapered, round-ended stroke to the current path (for glue and antics). */
(()=>{const X=window.JPX=window.JPX||{fx:{},glue:{},ant:{},shapes:[],looks:{}},F=X.fx;
const{sin,cos,min,max,abs,hypot,atan2,exp,random,PI}=Math;
// k: 0 free, 1 clash line, 2 dust puff, 3 confetti flake, 4 sparkle, 5 glossy dot
const P=Array.from({length:192},()=>({k:0,x:0,y:0,vx:0,vy:0,age:0,life:1,s:0,a:0,va:0,c:'',d:'',e:0}));
function take(){let o=P[0],oa=-1;for(const p of P){if(!p.k)return p;const u=p.age/p.life;if(u>oa){oa=u;o=p}}return o}
function spawn(k,x,y,life,s){const p=take();p.k=k;p.x=x;p.y=y;p.vx=p.vy=p.a=p.va=p.e=0;p.age=0;p.life=life;p.s=s;p.c=p.d='';return p}
const pal=i=>col['--h'+(1+((i%7)+7)%7)]||'#ffd23f';
F.taper=(x0,y0,x1,y1,w0,w1)=>{const a=atan2(y1-y0,x1-x0),px=-sin(a),py=cos(a);
  ctx.moveTo(x0+px*w0,y0+py*w0);ctx.lineTo(x1+px*w1,y1+py*w1);ctx.arc(x1,y1,w1,a+PI/2,a-PI/2,true);ctx.lineTo(x0-px*w0,y0-py*w0);ctx.arc(x0,y0,w0,a-PI/2,a+PI/2,true)};
// the same along a quadratic curve through control (cx,cy), sampled at 10 points
const QT=new Float64Array(44);
F.qtaper=(x0,y0,cx,cy,x1,y1,w0,w1)=>{for(let i=0;i<=10;i++){const u=i/10,v=1-u,x=v*v*x0+2*u*v*cx+u*u*x1,y=v*v*y0+2*u*v*cy+u*u*y1,tx=2*v*(cx-x0)+2*u*(x1-cx),ty=2*v*(cy-y0)+2*u*(y1-cy),l=hypot(tx,ty)||1,w=w0+(w1-w0)*u;
    QT[i*4]=x-ty/l*w;QT[i*4+1]=y+tx/l*w;QT[i*4+2]=x+ty/l*w;QT[i*4+3]=y-tx/l*w}
  ctx.moveTo(QT[0],QT[1]);for(let i=1;i<=10;i++)ctx.lineTo(QT[i*4],QT[i*4+1]);const a1=atan2(y1-cy,x1-cx);ctx.arc(x1,y1,w1,a1+PI/2,a1-PI/2,true);
  for(let i=10;i>=0;i--)ctx.lineTo(QT[i*4+2],QT[i*4+3]);const a0=atan2(cy-y0,cx-x0);ctx.arc(x0,y0,w0,a0-PI/2,a0+PI/2,true)};
// a struck ball: clash lines fan out sideways from the contact point (all round the ball when there is no direction), a sparkle where they meet, dots in palette colours
F.hit=(x,y,dx,dy,hex,size,n)=>{const r=size||12,dir=dx||dy,cxp=dir?x-dx*r:x,cyp=dir?y-dy*r:y,base=dir?atan2(dy,dx):0;
  if(dir)for(const sd of [-1,1])for(let i=0;i<3;i++){const p=spawn(1,cxp,cyp,15+i*2,r);p.a=base+sd*(PI/2+(i-1)*.5)+(random()-.5)*.15;p.e=r*.28+i%2*r*.12;p.vx=.75+(i===1?.35:0)}
  else for(let i=0;i<8;i++){const p=spawn(1,x,y,16,r);p.a=i*PI/4+.2+(random()-.5)*.2;p.e=r*1.08;p.vx=.75+(i%2)*.3}
  F.sparkle(cxp,cyp-(dir?0:r*.9),r*(dir?1.25:1.05),hex);
  for(let i=0;i<5;i++){const a=(dir?base+PI+(random()-.5)*2.2:random()*2*PI)-.5,v=2.2+random()*2.8,p=spawn(5,cxp,cyp,36+random()*16,max(2.6,r*(.13+random()*.07)));
    p.vx=cos(a)*v;p.vy=sin(a)*v-2.2;p.c=pal(i*3+(n&&n.i||0))}
  if(n)F.impact(n,dir?-.36:-.26,dir?base:PI/2)};
F.puff=(x,y,size,hex)=>{const s=size||14;for(let i=0;i<5;i++){const a=PI+i/4*PI+(random()-.5)*.4,v=.7+random()*.9,p=spawn(2,x+cos(a)*s*1.1,y+s*.15,26+random()*14,s*(.32+random()*.2));
  p.vx=cos(a)*v;p.vy=sin(a)*v*.5-.35;p.a=random()*6.3;p.c=hex||''}};
F.confetti=(x,y,n)=>{for(let i=0;i<(n||14);i++){const a=-PI/2+(random()-.5)*2.4,v=3+random()*5,p=spawn(3,x,y,60+random()*30,4+random()*3);
  p.vx=cos(a)*v;p.vy=sin(a)*v;p.a=random()*6.3;p.va=(random()-.5)*.35;p.e=random()*6.3;p.c=pal(i)}};
F.sparkle=(x,y,size,hex)=>{const p=spawn(4,x,y,20,size||16);p.a=(random()-.5)*.5;p.c=hex||''};
/* ---------- squash and stretch ---------- */
const Q=n=>n.fq||(n.fq={x:0,v:0,a:0,h:0,ha:0,hk:-1,lk:-1});
F.impact=(n,amt,ang)=>{if(reduce||!n)return;const q=Q(n);q.x=max(-.6,min(.6,amt));q.v=0;q.a=ang;q.lk=t+24};
F.hold=(n,amt,ang)=>{if(reduce||!n)return;const q=Q(n);q.h=amt;q.ha=ang;q.hk=t};
F.squash=n=>{if(reduce){n.sq=1;n.sqa=0;return}const q=Q(n);let tg=0;
  if(q.hk===t||q.hk===t-1){tg=q.h;if(q.lk<t)q.a=q.ha}
  else{const v=n.v,s=n.s[3]||1,vx=(Rm[0]*v[0]+Rm[1]*v[1]+Rm[2]*v[2])*s,vy=(Rm[3]*v[0]+Rm[4]*v[1]+Rm[5]*v[2])*s,sp=hypot(vx,vy);
    if(sp>4){tg=min(.15,(sp-4)*.015);if(q.lk<t)q.a=atan2(vy,vx)}}
  q.v=(q.v+(tg-q.x)*.3)*.7;q.x=max(-.6,min(.6,q.x+q.v));if(abs(q.x)<.002&&abs(q.v)<.002&&!tg)q.x=q.v=0;
  n.sq=q.x?exp(q.x):1;n.sqa=q.a};
/* ---------- stepping and drawing ---------- */
F.step=()=>{for(const p of P){if(!p.k)continue;if(++p.age>=p.life){p.k=0;continue}
  if(p.k===2){p.x+=p.vx;p.y+=p.vy;p.vx*=.92;p.vy*=.92}
  else if(p.k===3){p.vy+=.2;p.vx*=.97;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;p.e+=.21}
  else if(p.k===5){p.vy+=.3;p.vx*=.98;p.x+=p.vx;p.y+=p.vy}}};
const star=(x,y,r,a,w)=>{ctx.beginPath();for(let i=0;i<8;i++){const q=i%2?r*w:r,b=a+i*PI/4-PI/2;i?ctx.lineTo(x+cos(b)*q,y+sin(b)*q):ctx.moveTo(x+cos(b)*q,y+sin(b)*q)}ctx.closePath()};
F.draw=ink=>{ctx.save();ctx.lineJoin='round';
  for(const p of P){if(!p.k)continue;const u=p.age/p.life;
    if(p.k===1){// a thick wedge: thin at the contact end, a fat round cap outside, shooting out then shrinking away
      const e=1-(1-min(1,u*1.8))**2,r1=p.e+p.s*(.45+.95*e)*p.vx,r0=p.e+p.s*(.1+1.3*u**1.6)*p.vx,w=max(1.6,p.s*.13),cs=cos(p.a),sn=sin(p.a);
      if(r1-r0<1)continue;ctx.beginPath();F.taper(p.x+cs*r0,p.y+sn*r0,p.x+cs*r1,p.y+sn*r1,w*.28,w);ctx.fillStyle=ink;ctx.fill()}
    else if(p.k===2){// a soft cartoon dust cloud: three lobes, shaded underneath, no outline
      const r=p.s*(.7+u*.9),al=(1-u)*(1-u)*.9,wt=paper!=='#ffffff',top=p.c?mix(p.c,'#ffffff',.62,al):wt?`rgba(255,255,255,${al*.85})`:rgba(ink,al*.1),bot=p.c?mix(p.c,'#ffffff',.25,al):wt?mix(paper,'#000000',.12,al*.7):rgba(ink,al*.16);
      for(let pass=0;pass<2;pass++){ctx.beginPath();for(let i=0;i<3;i++){const b=p.a+i*2.1,x=p.x+cos(b)*r*.45,y=p.y+sin(b)*r*.3+(pass?0:r*.16),rr=r*(.62+.12*i);ctx.moveTo(x+rr,y);ctx.arc(x,y,rr,0,6.2832)}
        ctx.fillStyle=pass?top:bot;ctx.fill()}}
    else if(p.k===3){const c=cos(p.e),w=p.s*(.25+.75*abs(c)),h=p.s*.62,al=min(1,(1-u)*4);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);
      ctx.beginPath();ctx.ellipse(0,0,w,h,0,0,6.2832);ctx.fillStyle=c<0?mix(p.c,'#000000',.28,al):mix(p.c,'#ffffff',.1,al);ctx.fill();
      if(c>.3){ctx.beginPath();ctx.ellipse(-w*.3,-h*.35,w*.35,h*.22,0,0,6.2832);ctx.fillStyle=`rgba(255,255,255,${.7*al})`;ctx.fill()}ctx.restore()}
    else if(p.k===4){const g=sin(PI*min(1,u*1.25)),r=p.s*g,al=1-u*u;if(r<=.5)continue;
      star(p.x,p.y,r*1.18,p.a,.3);ctx.fillStyle=p.c?mix(p.c,'#000000',.08,al):rgba(ink,al*.85);ctx.fill();
      star(p.x,p.y,r,p.a,.24);ctx.fillStyle=`rgba(255,255,255,${al})`;ctx.fill();
      ctx.beginPath();ctx.arc(p.x,p.y,r*.2,0,6.2832);ctx.fill()}
    else if(p.k===5){const r=p.s*(u<.75?1:(1-u)/.25);if(r<=.3)continue;
      ctx.beginPath();ctx.arc(p.x,p.y,r,0,6.2832);ctx.fillStyle=mix(p.c,'#000000',.3,1);ctx.fill();
      ctx.beginPath();ctx.arc(p.x-r*.12,p.y-r*.14,r*.8,0,6.2832);ctx.fillStyle=p.c;ctx.fill();
      ctx.beginPath();ctx.arc(p.x-r*.35,p.y-r*.38,r*.3,0,6.2832);ctx.fillStyle='rgba(255,255,255,.9)';ctx.fill()}}
  ctx.restore()};
})();
