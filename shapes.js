/* More home shapes. Push shape objects onto JPX.shapes; the page appends them to SHAPES before the first shape is picked (contract in the hook reference).
   Still ones first, then the moving ones (move:1, tick() rewrites strT in place). Page globals (strT, NP, XB, NT, DK, poly, dome, set3, pjx, t) are read only inside functions. */
(()=>{const X=window.JPX=window.JPX||{fx:{},glue:{},ant:{},shapes:[],looks:{}};
const{sin,cos,abs,PI,round,min,max,hypot}=Math,TAU=2*PI,S=X.shapes;
// write a domed point in place (no allocation): flat designs bow toward the viewer like the web and honeycomb
const pd=(o,x,y,z)=>{o[0]=x;o[1]=y;o[2]=(z||0)-(x*x+y*y)*DK;return o};
const pr=(o,x,y,z)=>{o[0]=x;o[1]=y;o[2]=z;return o};
// a pair of extra points: one straight segment drawn beside the string
const seg=(k,a,b)=>{set3(strT[XB+2*k],a);set3(strT[XB+2*k+1],b)};

/* ---------- still shapes ---------- */

// a seven-pointed star, a ball on every tip
S.push({name:'star',closed:1,flat:1,mk(){const v=[],vi=[];
  for(let k=0;k<14;k++){const a=-PI/2+k*PI/7,r=k%2?122:292;v.push(dome(r*cos(a),r*sin(a)+14))}
  poly(v,1,0,NP,1,vi);this.ai=[0,2,4,6,8,10,12].map(k=>vi[k])}});

// a seven-petal rose, petals drawn one after another, a ball on each petal tip
S.push({name:'rose',closed:1,flat:1,glue:['goo','goo','tent','gum'],ai:[10,30,50,70,90,110,130],
  f:u=>{const r=292*abs(sin(3.5*u)),a=u-PI/2-PI/7;return dome(r*cos(a),r*sin(a)+14)}});

// a wire cube: the string runs round eight edges, the other four are extras; balls on seven corners. It rocks rather than spins, so two corners never line up
S.push({name:'cube',closed:1,flat:1,glue:['gum','coil','goo','tent'],mk(){const s=150,Y=PI/4,Q=-.32,c=(x,y,z)=>{const w=z*cos(Y)-x*sin(Y);return[(x*cos(Y)+z*sin(Y))*s,(y*cos(Q)-w*sin(Q))*s,(y*sin(Q)+w*cos(Q))*s]},vi=[],
  P=[c(-1,-1,-1),c(1,-1,-1),c(1,-1,1),c(-1,-1,1),c(-1,1,1),c(1,1,1),c(1,1,-1),c(-1,1,-1)];
  poly(P,1,0,NP,1,vi);this.ai=[0,1,2,3,4,5,7].map(k=>vi[k]);
  [[0,3],[7,4],[1,6],[2,5]].forEach(([a,b],k)=>seg(k,P[a],P[b]))}});

// a Mobius strip: its one edge goes round twice; 24 rungs across the band show the half twist
const mob=(o,s,v)=>{const R=235,c=R+v*cos(s/2),x=c*cos(s),y=c*sin(s),z=v*sin(s/2),T=.62;return pr(o,x,y*cos(T)-z*sin(T),y*sin(T)+z*cos(T))};
S.push({name:'mobius',closed:1,flat:1,glue:['tent','goo','gum','coil'],mk(){const w=80;
  for(let j=0;j<NP;j++)mob(strT[j],j/NP*2*TAU,w);
  for(let k=0;k<24;k++){const s=k/24*TAU;mob(strT[XB+2*k],s,-w*.98);mob(strT[XB+2*k+1],s,w*.98)}}});

// a flat spiral, two and a half turns
S.push({name:'spiral',closed:0,flat:1,glue:['coil','coil','tent','goo'],
  f:u=>{const w=u/TAU,a=w*TAU*2.6-PI/2,r=30+262*w;return dome(r*cos(a),r*sin(a))}});

// a lightning bolt, a ball on each of its seven corners
S.push({name:'bolt',closed:1,flat:1,mk(){const vi=[],v=[[-30,-310],[165,-310],[50,-45],[195,-45],[-130,310],[-25,45],[-175,45]].map(([x,y])=>[x-10,y,0]);
  poly(v,1,0,NP,1,vi);this.ai=[0,1,2,3,4,5,6].map(k=>vi[k])}});

// a hanging chain of seven links, each turned a quarter to the next, a ball threaded on each
const CH={L:64,r:34};
function stad(o,s,c,T,N){const{L,r}=CH,st=2*(L-r),P=2*st+TAU*r;s=(s%P+P)%P;let a,b;
  if(s<st){a=-(L-r)+s;b=r}else if((s-=st)<PI*r){const q=s/r;a=(L-r)+r*sin(q);b=r*cos(q)}
  else if((s-=PI*r)<st){a=(L-r)-s;b=-r}else{const q=(s-st)/r;a=-(L-r)-r*sin(q);b=-r*cos(q)}
  for(let i=0;i<3;i++)o[i]=c[i]+T[i]*a+N[i]*b;return o}
S.push({name:'links',brk:20,flat:1,glue:['gum','goo','coil','gum'],mk(){const{L,r}=CH,P=4*(L-r)+TAU*r;this.ai=[0,1,2,3,4,5,6].map(i=>NP+i);
  for(let k=0;k<7;k++){const x=(k-3)*96,y=150*(x/288)*(x/288)-70,sl=2*150*x/288/288,l=hypot(1,sl),T=[1/l,sl/l,0],
      N=k%2?[0,0,1]:[-sl/l,1/l,0],c=[x,y,-(x*x)*DK*.6];
    for(let j=0;j<20;j++)stad(strT[k*20+j],(j<19?j:0)/19*P+P/4,c,T,N);
    set3(strT[NP+k],c)}}});

// a tornado: a helix that widens as it rises and leans a little
S.push({name:'tornado',closed:0,glue:['coil','tent','tent','goo'],
  f:u=>{const w=u/TAU,a=w*TAU*5.2,r=32+218*Math.pow(w,1.25);return[r*cos(a)+60*sin(w*PI*1.3)-30,(.5-w)*500,r*sin(a)]}});

// a Christmas tree: three tiers and a trunk, a bauble on each branch tip and one on top
S.push({name:'tree',closed:1,flat:1,mk(){const vi=[],v=[[0,-300],[110,-150],[48,-150],[175,0],[82,0],[240,165],[42,165],[42,258],[-42,258],[-42,165],[-240,165],[-82,0],[-175,0],[-48,-150],[-110,-150]].map(([x,y])=>dome(x,y));
  poly(v,1,0,NP,1,vi);this.ai=[0,1,14,3,12,5,10].map(k=>vi[k])}});

// a flight of stairs in 3D, a ball sitting on every step
S.push({name:'stairs',closed:1,flat:1,glue:['goo','gum','coil','goo'],mk(){const r=88,h=70,x0=-308,y0=245,Z=58,f=[],vi=[];
  f.push([x0,y0]);for(let k=0;k<7;k++){const x=x0+k*r,y=y0-(k+1)*h;f.push([x,y],[x+r,y])}f.push([x0+7*r,y0]);
  f.forEach(([x,y],q)=>{f[q]=[x,y,Z]});poly(f,1,0,NP,1,vi);
  // the back edge of the profile, and a line across the nose of every step and the floor
  let e=0;for(let q=0;q<f.length;q++){const a=f[q],b=f[(q+1)%f.length];seg(e++,[a[0],a[1],-Z],[b[0],b[1],-Z])}
  for(let k=0;k<7;k++)seg(e++,[f[2*k+1][0],f[2*k+1][1],Z],[f[2*k+1][0],f[2*k+1][1],-Z]);
  seg(e++,[x0,y0,Z],[x0,y0,-Z]);
  for(let k=0;k<7;k++)set3(strT[NP+k],[x0+k*r+r/2,y0-(k+1)*h-27,0]);this.ai=[0,1,2,3,4,5,6].map(i=>NP+i)}});

/* ---------- moving shapes (move:1) ---------- */

// DNA: a double helix that turns, base pairs as rungs, the balls ride the two strands
const DN={k:0};
function dnaB(){const ph=DN.k*.011,H=540,R=112,TT=2.2*TAU,G=2.35;
  for(let s=0;s<2;s++)for(let j=0;j<70;j++){const w=j/69,a=ph+w*TT+s*G;dp(strT[s*70+j],R*cos(a),(w-.5)*H,R*sin(a))}
  for(let k=0;k<14;k++){const w=(k+.5)/14,a=ph+w*TT,y=(w-.5)*H,p=strT[XB+2*k],q=strT[XB+2*k+1];
    dp(p,R*.94*cos(a),y,R*.94*sin(a));dp(q,R*.94*cos(a+G),y,R*.94*sin(a+G))}}
const DP=.3,dp=(o,x,y,z)=>pr(o,x,y*cos(DP)-z*sin(DP),y*sin(DP)+z*cos(DP));
S.push({name:'dna',brk:70,flat:1,move:1,glue:['tent','goo','gum','tent'],
  ai:[0,1,2,3,4,5,6].map(i=>(i%2)*70+round((i+.5)/7*69)),mk(){dnaB()},tick(){DN.k++;dnaB()}});

// an atom: three orbits round a nucleus ball, two electron balls riding each
const AT={k:0},AN=[47,47,46],AO=[0,47,94],AD=[0,2.1,4.2];
function atomB(){for(let r=0;r<3;r++){const n=AN[r],al=r*PI/3+PI/2,ca=cos(al),sa=sin(al),be=r===1?-.38:.38,ps=AT.k*.014+AD[r];
    for(let j=0;j<n;j++){const a=ps+TAU*j/(n-1),x=292*cos(a),y=112*sin(a)*cos(be),z=112*sin(a)*sin(be);pd(strT[AO[r]+j],x*ca-y*sa,x*sa+y*ca,z)}}
  pr(strT[NP],0,0,30)}
S.push({name:'atom',brk:47,flat:1,move:1,glue:['goo','coil','gum','goo'],
  mk(){this.ai=[AO[0],AO[0]+23,AO[1],AO[1]+23,AO[2],AO[2]+22,NP];atomB()},tick(){AT.k++;atomB()}});

// Newton's cradle: seven balls hang from a box frame on V strings; the end balls swing out and click
const CR={k:0,last:0},CQ=[0,0,0,1],CY=-205,CL=245,CD=80,CS=80;
function cradleB(){const th=.58*sin(CR.k*TAU/160);
  for(let i=0;i<7;i++){const x0=(i-3)*CS,g=i===0?min(0,th):i===6?max(0,th):0,bx=x0+CL*sin(g),by=CY+CL*cos(g);
    for(let j=0;j<20;j++){const f=j<10?j/9:(19-j)/9;pr(strT[i*20+j],x0+(bx-x0)*f,CY+(by-CY)*f,(j<10?-CD:CD)*(1-f))}}return th}
S.push({name:'cradle',brk:20,flat:1,move:1,glue:['tent','tent','tent','gum'],ai:[0,1,2,3,4,5,6].map(i=>i*20+9),
  mk(){CR.k=0;CR.last=0;cradleB();const X0=315,F=205;let e=0;
    // the frame: top bars front and back, four posts, and the base
    for(const z of [-CD,CD]){seg(e++,[-X0,CY,z],[X0,CY,z]);seg(e++,[-X0,F,z],[X0,F,z]);for(const x of [-X0,X0])seg(e++,[x,CY,z],[x,F,z])}
    for(const x of [-X0,X0])seg(e++,[x,F,-CD],[x,F,CD])},
  tick(){CR.k++;const th=cradleB();
    // the click: a little sparkle where the swinging ball meets the row
    if(th*CR.last<0&&X.fx.sparkle){pjx((th>0?-1:1)*2.5*CS,CY+CL,0,CQ);X.fx.sparkle(CQ[0],CQ[1],10)}
    CR.last=th}});

// a cog: fourteen teeth turning, a ball on every other tooth; a rim, hub and six spokes inside
const CG={a:0,b:null};
S.push({name:'cog',closed:1,flat:1,move:1,glue:['coil','gum','goo','coil'],mk(){const v=[],vi=[],Ro=258,Rr=208,n=14,pt=TAU/n;
  for(let k=0;k<n;k++){const c=-PI/2+k*pt;for(const[r,d] of [[Rr,-.15],[Ro,-.075],[Ro,.075],[Rr,.15]])v.push(dome(r*cos(c+d),r*sin(c+d)))}
  poly(v,1,0,NP,1,vi);this.ai=[0,2,4,6,8,10,12].map(k=>round((vi[k*4+1]+vi[k*4+2])/2));
  const P=(r,a)=>dome(r*cos(a),r*sin(a));let e=0;
  for(let k=0;k<12;k++)seg(e++,P(150,k*PI/6),P(150,(k+1)*PI/6));
  for(let k=0;k<6;k++)seg(e++,P(44,k*PI/3),P(44,(k+1)*PI/3));
  for(let k=0;k<6;k++)seg(e++,P(44,k*PI/3),P(150,k*PI/3));
  CG.b=strT.map(p=>p.slice());CG.a=0},
  tick(){if(!CG.b)return;CG.a+=.0045;const c=cos(CG.a),s=sin(CG.a);
    for(let j=0;j<NT;j++){const b=CG.b[j],p=strT[j];p[0]=b[0]*c-b[1]*s;p[1]=b[0]*s+b[1]*c;p[2]=b[2]}}});

// an orrery: a sun ball and four tilted orbits, inner planets faster, as Kepler says
const OR={k:0},ORR=[95,165,235,305],ORP=[.3,2.4,4.4,1.2];
function orreryB(){const T=.5,ct=cos(T),st=sin(T);
  for(let r=0;r<4;r++){const R=ORR[r],ps=ORP[r]+OR.k*.021*Math.pow(95/R,1.5);
    for(let j=0;j<35;j++){const a=ps+TAU*j/34,x=R*cos(a),y=R*sin(a);pr(strT[r*35+j],x,y*ct+15,y*st)}}
  pr(strT[NP],0,15,0)}
S.push({name:'orrery',brk:35,flat:1,move:1,glue:['goo','gum','coil','goo'],
  mk(){this.ai=[NP,0,35,70,87,105,122];orreryB()},tick(){OR.k++;orreryB()}});

// a Ferris wheel: the wheel turns, the seven cars hang straight down from the rim
const FW={a:0},FY=-45,FR=240,FH=46;
function ferrisB(){const a0=FW.a;
  for(let j=0;j<NP;j++){const a=a0+TAU*j/NP;pr(strT[j],FR*cos(a),FY+FR*sin(a),0)}
  for(let k=0;k<7;k++){const a=a0+TAU*k/7-PI/2,x=FR*cos(a),y=FY+FR*sin(a);
    pr(strT[XB+2*k],0,FY,0);pr(strT[XB+2*k+1],x,y,0);pr(strT[XB+14+2*k],x,y,0);pr(strT[XB+15+2*k],x,y+FH-24,0);pr(strT[NP+k],x,y+FH,0)}}
S.push({name:'ferris',closed:1,flat:1,move:1,glue:['goo','gum','coil','goo'],
  mk(){FW.a=0;ferrisB();this.ai=[0,1,2,3,4,5,6].map(i=>NP+i);let e=14;
    // the stand: an A of legs front and back, and the ground
    for(const s of [-1,1])for(const z of [-1,1])seg(e++,[0,FY,0],[s*165,290,z*70]);seg(e++,[-230,290,0],[230,290,0])},
  tick(){FW.a+=.0035;ferrisB()}});
})();
