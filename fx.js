/* Effects layer: one fixed pool of particles, stepped once per frame and drawn once per frame, nothing allocated after load.
   hit(x,y,dx,dy,hex,size,n) is what every antic impact goes through (the page's ring(n,d)); puff, confetti and sparkle are free for any module.
   squash(n) runs for every node each frame and owns n.sq (stretch along angle n.sqa, 1 = round) and n.sqa. */
(()=>{const X=window.JPX=window.JPX||{fx:{},glue:{},ant:{},shapes:[],looks:{}},F=X.fx;
const{sin,cos,min,random,PI}=Math;
// k: 0 free, 1 ring (today's impact), 2 puff, 3 confetti, 4 sparkle
const P=Array.from({length:192},()=>({k:0,x:0,y:0,vx:0,vy:0,age:0,life:1,t0:0,s:0,a:0,va:0,c:'',n:null}));
function take(){let o=P[0],oa=-1;for(const p of P){if(!p.k)return p;const u=p.age/p.life;if(u>oa){oa=u;o=p}}o.n=null;return o}
function spawn(k,x,y,life,s){const p=take();p.k=k;p.x=x;p.y=y;p.vx=p.vy=p.a=p.va=0;p.age=0;p.life=life;p.s=s;p.c='';p.n=null;return p}
// today's impact: an ink ring that grows 50px and fades over 700ms of clock time (as the old bursts did), following the struck ball when there is one
F.hit=(x,y,dx,dy,hex,size,n)=>{const p=spawn(1,x,y,700,size||12);p.n=n||null;p.t0=performance.now()};
F.puff=(x,y,size)=>{const s=size||14;for(let i=0;i<6;i++){const a=i/6*2*PI+random()*.6,v=.6+random()*.9,p=spawn(2,x,y,30+random()*14,s*(.35+random()*.25));p.vx=cos(a)*v;p.vy=sin(a)*v*.6-.25}};
F.confetti=(x,y,n)=>{for(let i=0;i<(n||14);i++){const a=-PI/2+(random()-.5)*2.4,v=3+random()*5,p=spawn(3,x,y,55+random()*30,4+random()*3);
  p.vx=cos(a)*v;p.vy=sin(a)*v;p.a=random()*6.3;p.va=(random()-.5)*.4;p.c=col['--h'+(1+(i%7))]||'#ffd23f'}};
F.sparkle=(x,y,size)=>{spawn(4,x,y,22,size||16).a=random()*.8};
F.squash=n=>{n.sq=1;n.sqa=0};
F.step=()=>{const now=performance.now();for(const p of P){if(!p.k)continue;if((p.k===1?(p.age=now-p.t0):++p.age)>=p.life){p.k=0;p.n=null;continue}
  if(p.k===2){p.x+=p.vx;p.y+=p.vy;p.vx*=.93;p.vy*=.93}
  else if(p.k===3){p.vy+=.22;p.vx*=.98;p.x+=p.vx;p.y+=p.vy;p.a+=p.va}}};
F.draw=ink=>{const now=performance.now();for(const p of P){if(!p.k)continue;const u=p.k===1?(now-p.t0)/p.life:p.age/p.life;if(u>=1)continue;
  if(p.k===1){const n=p.n,x=n?n.s[0]:p.x,y=n?n.s[1]:p.y,r=(n?n.r||12:p.s)+4+u*50;
    ctx.beginPath();ctx.arc(x,y,r,0,6.2832);ctx.strokeStyle=rgba(ink,(1-u)*.9);ctx.lineWidth=4*(1-u)+.5;ctx.stroke()}
  else if(p.k===2){ctx.beginPath();ctx.arc(p.x,p.y,p.s*(1+u*1.4),0,6.2832);ctx.fillStyle=`rgba(255,255,255,${.75*(1-u)})`;ctx.fill()}
  else if(p.k===3){const c=cos(p.a),w=p.s*(.35+.65*Math.abs(c));ctx.beginPath();ctx.ellipse(p.x,p.y,w,p.s*.7,p.a,0,6.2832);ctx.fillStyle=rgba(p.c,min(1,(1-u)*3));ctx.fill()}
  else{const r=p.s*sin(PI*min(1,u*1.3)),al=1-u*u;if(r<=0)continue;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.beginPath();
    for(let i=0;i<8;i++){const q=i%2?r*.22:r,a=i*PI/4;i?ctx.lineTo(cos(a)*q,sin(a)*q):ctx.moveTo(q,0)}ctx.closePath();ctx.fillStyle=`rgba(255,255,255,${al})`;ctx.fill();ctx.restore()}}};
})();
