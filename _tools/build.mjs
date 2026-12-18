// Writes the text copy of the site into index.html (between the text:begin and text:end comments) and llms.txt, both from DATA.
// Usage: node _tools/build.mjs          rewrite whatever is out of date
//        node _tools/build.mjs --check  write nothing; exit 1 if anything is out of date
// Node 20 or later, built-in modules only.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import vm from 'node:vm';

const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const INDEX=join(ROOT,'index.html'),LLMS=join(ROOT,'llms.txt');
const CHECK=process.argv.includes('--check');
const fail=msg=>{console.error('build: '+msg);process.exit(1)};
const once=(s,mark,what)=>{const a=s.indexOf(mark);if(a<0)fail(`The ${what} marker is missing from index.html.`);if(s.indexOf(mark,a+1)>=0)fail(`The ${what} marker appears more than once in index.html.`);return a};

const html=readFileSync(INDEX,'utf8');

// The data section runs on its own, exactly as the page runs it.
const D0='/* ---------- data ---------- */',D1='/* ---------- vectors ---------- */';
const d0=once(html,D0,'data section start'),d1=once(html,D1,'data section end');
if(d1<d0)fail('The data section end marker comes before its start.');
let lib;
try{lib=vm.runInNewContext(html.slice(d0,d1)+'\n;({DATA,CROSS,textHTML,textSum,kidsAt,descAt})',{Date,Math},{filename:'index.html data section'})}
catch(e){fail(`The data section does not run on its own (${e.message}).`)}
const {DATA,CROSS,textHTML,textSum,kidsAt,descAt}=lib;
const NOW=Date.now();

// Checks on the data.
const all=[];(function walk(n){all.push(n);n.kids.forEach(walk)})(DATA);
const ids=new Set();for(const n of all){if(ids.has(n.id))fail(`Two nodes share the id "${n.id}".`);ids.add(n.id)}
for(const [a,b] of CROSS)for(const id of [a,b])if(!ids.has(id))fail(`CROSS names the unknown id "${id}".`);
for(const n of all)for(const l of n.links||[])if(!/^https:\/\//.test(l.u))fail(`The link "${l.u}" on "${n.id}" does not start with https://.`);
if(!DATA.bio)fail('The root node has no bio.');

// Checks on the page.
const ldm=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
if(ldm.length!==1)fail(`Expected one JSON-LD block, found ${ldm.length}.`);
let ld;try{ld=JSON.parse(ldm[0][1])}catch(e){fail(`The JSON-LD does not parse (${e.message}).`)}
const findType=(o,t)=>{if(!o||typeof o!=='object')return null;if(o['@type']===t)return o;for(const v of Object.values(o)){const f=findType(v,t);if(f)return f}return null};
const person=findType(ld,'Person');if(!person)fail('The JSON-LD has no Person.');
const job=(DATA.kids.find(b=>b.id==='work')||{kids:[]}).kids[0];if(!job)fail('There is no first Work entry to check the JSON-LD against.');
if(!person.worksFor||person.worksFor.name!==job.label)fail(`JSON-LD worksFor.name is not "${job.label}", the first Work entry.`);
if(!person.jobTitle||!(job.meta||'').startsWith(person.jobTitle))fail(`JSON-LD jobTitle "${person.jobTitle}" is not the start of the first Work entry's meta "${job.meta}".`);
if(person.description!==DATA.bio)fail('The JSON-LD Person description differs from the root bio.');
const title=(/<title>([\s\S]*?)<\/title>/.exec(html)||[])[1]||'',desc=(/<meta name="description" content="([^"]*)"/.exec(html)||[])[1]||'';
if(!title.includes(job.label))fail(`The <title> does not name the employer "${job.label}".`);
if(!desc.includes(job.label))fail(`The meta description does not name the employer "${job.label}".`);
const sheetTag=(/<[a-z]+\b[^>]*\bid="sheet"[^>]*>/.exec(html)||[])[0];if(!sheetTag)fail('There is no #sheet element.');
if(/\shidden(\s|=|>)/.test(sheetTag))fail('#sheet carries a hidden attribute, which would hide the text version.');
if((html.match(/<h1/g)||[]).length>1)fail('The file has more than one <h1.');
if(!/<link rel="canonical" href="https:\/\/[^"]+">/.test(html))fail('There is no canonical link.');

// 1. The text copy inside index.html.
const T0='<!-- text:begin',T1='<!-- text:end -->';
const t0=once(html,T0,'text:begin'),t1=once(html,T1,'text:end');
if(t1<t0)fail('The text:end marker comes before text:begin.');
const t0e=html.indexOf('-->',t0)+3;
const body=textHTML(DATA,0,NOW),region=`\n<div class="inner" id="text" data-sum="${textSum(body)}">${body}</div>\n`;
const nextHtml=html.slice(0,t0e)+region+html.slice(t1);

// 2. llms.txt.
const KNOWN={'github.com':'GitHub','linkedin.com':'LinkedIn','strava.com':'Strava'};
const hostOf=u=>(/^https:\/\/([^/?#:]+)/.exec(u)||[])[1].replace(/^www\./,'');
const profiles=(person.sameAs||[]).map(u=>`${KNOWN[hostOf(u)]||hostOf(u)} ${u}`).join(' · ');
const kidsOf=n=>kidsAt(n,NOW).filter(k=>!k.s);
const meta=n=>[{home:'Home',lived:'Lived here'}[n.st],n.meta].filter(Boolean).join(' · ');
const links=n=>(n.links||[]).filter(l=>/^https:\/\//.test(l.u)).map(l=>`[${l.t}](${l.u})`);
const bare=(n,quiet)=>quiet||(!meta(n)&&!descAt(n,NOW)&&!links(n).length&&!kidsOf(n).length);
function line(n,depth,quiet){
  const pad='  '.repeat(depth),kids=kidsOf(n);
  if(quiet)return[`${pad}- **${n.title||n.label}**`];
  const m=meta(n),d=descAt(n,NOW),ls=links(n);
  if(!m&&!d&&!ls.length&&kids.length&&kids.every(k=>bare(k,!!n.quiet)))return[`${pad}- ${n.title||n.label}: ${kids.map(k=>k.title||k.label).join(', ')}`];
  const rest=[d,...ls].filter(Boolean).join(' ');
  return[`${pad}- **${n.title||n.label}**${m?` (${m})`:''}${rest?`: ${rest}`:''}`,...kids.flatMap(k=>line(k,depth+1,!!n.quiet))];
}
const out=[`# ${DATA.label} (JP Wilson)`,'',`> ${DATA.bio}`,'',
  'Home page: https://jpwilson.github.io/ (the list button on the page shows everything below as text)',`Profiles: ${profiles}`];
for(const b of kidsOf(DATA)){
  out.push('',`## ${b.title||b.label}`);
  const intro=[[meta(b),descAt(b,NOW)].filter(Boolean).join('. '),...links(b)].filter(Boolean).join(' ');
  if(intro)out.push(intro);
  const kids=kidsOf(b);if(kids.length)out.push('',...kids.flatMap(k=>line(k,0,!!b.quiet)));
}
const nextLlms=out.join('\n')+'\n';

// Write what changed, or in --check mode only report it.
const changes=[];
if(nextHtml!==html)changes.push(['index.html (text copy)',INDEX,nextHtml]);
if(!existsSync(LLMS)||readFileSync(LLMS,'utf8')!==nextLlms)changes.push(['llms.txt',LLMS,nextLlms]);
if(CHECK){
  if(changes.length){console.error('Out of date. Run: node _tools/build.mjs');process.exit(1)}
  console.log('Up to date.');
}else if(!changes.length)console.log('No change.');
else for(const [what,path,text] of changes){writeFileSync(path,text);console.log('Updated '+what+'.')}
