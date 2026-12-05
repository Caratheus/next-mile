// Next Mile: the plan generator. Pure maths and rules, no screens.
const RIEGEL=1.06;
const equiv=(sec,fromKm,toKm)=>sec*Math.pow(toKm/fromKm,RIEGEL);          // convert a race time to another distance
const goalFrom=(sec,weeks)=>sec*(1-Math.min(0.03,0.0025*weeks));           // modest improvement, capped at 3%
const pad=n=>String(n).padStart(2,'0');
function fmtT(s){s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':'+pad(m):m)+':'+pad(s%60)}
function parseT(v){const p=String(v||'').trim().split(':').map(Number);if(p.length<2||p.length>3||p.some(isNaN))return null;const s=p.length==3?p[0]*3600+p[1]*60+p[2]:p[0]*60+p[1];return s>0?s:null}

// Session library. Each entry: [type, phase, distance, level, text]
//   phase: b = Build, s = Specific, h = Sharpen   distance: 0 = both, 5 = 5K, 10 = 10K   level: 1 easier ... 3 harder
// [15] means "5K pace plus 15 sec/km" and becomes a real pace on screen.
const LIB=[
 ['fartlek','b',0,1,'Fartlek: 8 x 2 min comfortably hard / 1 min easy'],
 ['fartlek','b',0,2,'Fartlek: 6 x 3 min comfortably hard / 90s easy'],
 ['fartlek','b',0,3,'Fartlek pyramid: 1-2-3-4-3-2-1 min hard, 1 min easy between'],
 ['hills','b',0,1,'Hills: 8 x 60s uphill at 5K effort, jog down'],
 ['hills','b',0,2,'Hills: 10 x 60s uphill at 5K effort, jog down'],
 ['tempo','b',0,1,'Tempo: 20 min continuous at [15]/km'],
 ['tempo','b',0,2,'Tempo: 25 min continuous, [15] easing to [8]/km'],
 ['cruise','b',5,2,'Cruise intervals: 4 x 1.2km @ [13]/km, 60s jog'],
 ['cruise','b',10,2,'Cruise intervals: 4 x 1.6km @ [13]/km, 60s jog'],
 ['cruise','b',0,1,'Cruise intervals: 5 x 1km @ [13]/km, 60s jog'],
 ['prog','b',0,1,'Progression: 4 x 5 min at [30], [20], [10], [0]/km'],
 ['ladder','b',0,3,'Ladder: 400-800-1200-800-400m @ [0]/km, equal-distance jog'],
 ['vo2','s',5,1,'5 x 800m @ [-7]/km, 200m jog'],
 ['vo2','s',5,2,'4 x 1000m @ [-5]/km, 90s jog'],
 ['vo2','s',5,3,'5 x 1000m @ [-5]/km, 2 min jog'],
 ['vo2','s',10,1,'5 x 1000m @ [-3]/km, 90s jog'],
 ['race','s',5,1,'5 x 3 min @ [0]/km (5K pace), 90s jog'],
 ['race','s',5,2,'3 x 1500m @ [0]/km (race pace), 2 min jog'],
 ['race','s',5,3,'4 x 1200m @ [0]/km (race pace), 2 min jog'],
 ['race','s',10,1,'4 x 1.5km @ [11]/km, 90s jog'],
 ['race','s',10,2,'3 x 2km @ [11]/km, 2 min jog'],
 ['race','s',10,3,'2 x 3km @ [11]/km, 3 min jog'],
 ['tempo','s',10,2,'Tempo: 30 min continuous at [13]/km'],
 ['ou','s',5,2,'Over-unders: 2 x 10 min alternating 2 min @ [5] / 2 min @ [25]/km, 2 min jog between'],
 ['ou','s',10,3,'Over-unders: 2 x 12 min alternating 2 min @ [5] / 2 min @ [25]/km, 2 min jog between'],
 ['prog','s',0,2,'Progression: 20 min building from [35] to [5]/km'],
 ['ladder','s',0,3,'Descending: 3 x (1km @ [13] / 800m @ [0] / 600m @ [-7]/km), 2 min jog between sets'],
 ['speed','h',5,1,'6 x 400m @ [-15]/km, 60s jog'],
 ['speed','h',5,2,'8 x 400m @ [-12]/km, 60s jog'],
 ['hills','h',0,1,'Short hills: 6 x 45s hard uphill, jog down'],
 ['fartlek','h',0,1,'Fartlek: 10 x 1 min fast / 1 min easy'],
 ['race','h',5,1,'3 x 1km @ [0]/km, 2 min jog'],
 ['race','h',10,1,'5 x 1km @ [8]/km, 60s jog'],
 ['race','h',10,2,'3 x 1.6km @ [11]/km, 2 min jog'],
].map(([y,p,d,l,t])=>({y,p,d,l,t}));
const RACEWK={5:'3 x 1km @ [0]/km, 2 min jog',10:'3 x 1.5km @ [11]/km, 2 min jog'};   // taper workout in race week
const QPREF=[1,3,4,2,0,5];   // tie-break order for workout weekdays (0=Mon ... 6=Sun)
const cdist=(a,b)=>{const x=Math.abs(a-b);return Math.min(x,7-x)};

// Choose a workout: right phase and distance, difficulty rising through the phase,
// never the same type two weeks running, and avoids recently used sessions. Same inputs, same plan.
function pick(p,dist,prog,avT,avX,seed){
 const pool=LIB.filter(s=>s.p==p&&(s.d==0||s.d==dist)),tl=1+Math.min(2,Math.floor(prog*3));
 let c=pool.filter(s=>!avT.includes(s.y)&&!avX.includes(s.t));
 if(!c.length)c=pool.filter(s=>!avX.includes(s.t));if(!c.length)c=pool;
 const b=Math.min(...c.map(s=>Math.abs(s.l-tl))),top=c.filter(s=>Math.abs(s.l-tl)==b);
 return top[seed%top.length]}
// Pick the run day furthest from the long run and from other workouts.
function spread(cands,anchors){let best=null,bs=-1;
 cands.forEach(d=>{const s=Math.min(...anchors.map(a=>cdist(d,a)));if(s>bs||(s==bs&&QPREF.indexOf(d)<QPREF.indexOf(best))){bs=s;best=d}});return best}

function generatePlan(o){
 const MS=864e5,dist=o.dist,g=o.grid,runs=[0,1,2,3,4,5,6].filter(d=>g[d]>0),N=runs.length;
 const LD=g.indexOf(3),qs=[0,1,2,3,4,5,6].filter(d=>g[d]==2);   // LD is -1 if there is no long run
 const t=new Date(o.today);t.setHours(0,0,0,0);
 const start=new Date(t);start.setDate(start.getDate()+(7-(t.getDay()+6)%7)%7);   // next Monday (today if Monday)
 const race=new Date(o.race);race.setHours(0,0,0,0);
 let rw=Math.floor(Math.round((race-start)/MS)/7);
 if(race<start||rw<3)return{error:'Choose a race date at least 4 weeks away.'};
 if(rw>19){start.setDate(start.getDate()+(rw-19)*7);rw=19}
 const W=rw+1,dow=(race.getDay()+6)%7,pre=W-1,sh=pre>=4?1:0,sp=Math.max(1,Math.round((pre-sh)*0.4)),bu=pre-sh-sp;
 const ph=[];for(let i=0;i<W;i++)ph.push(i<bu?'Build':i<bu+sp?'Specific':i<pre?'Sharpen':'Race week');
 const per=o.eq5k<1200?8:o.eq5k<1500?7:o.eq5k<1800?6:5;
 const base=o.wkm>0?o.wkm:Math.max(8,N*per);
 const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),r5=x=>Math.round(x*2)/2;
 const vol=i=>{const p=ph[i],peak=Math.min(1.35,1+0.06*(bu+sp-1));
  return p=='Race week'?base*0.55:p=='Sharpen'?base*peak*0.8:base*Math.min(1.35,1+0.06*i)*(i%4==3?0.85:1)};
 const easy=runs.filter(d=>d!=LD&&!qs.includes(d)),REST=['Rest',0,'rest'],weeks=[];
 let lastT=[],hist=[];
 for(let i=0;i<W;i++){
  const v=vol(i),p=ph[i],pk=p=='Build'?'b':p=='Specific'?'s':'h';
  const prog=p=='Build'?i/Math.max(1,bu-1):p=='Specific'?(i-bu)/Math.max(1,sp-1):0;
  const qk=r5(cl(v*0.16,6,13)),lk=LD<0?0:N==1?r5(cl(v,4,dist==10?24:18)):r5(cl(v*0.3,6,dist==10?24:18));
  const ek=easy.length?r5(cl((v-qs.length*qk-lk)/easy.length,4,12)):0;
  const txt={},types=[];
  if(p!='Race week')qs.forEach((d,k)=>{const s=pick(pk,dist,prog,[...lastT,...types],hist.slice(-6),i*2+k);txt[d]=s.t;types.push(s.y);hist.push(s.t)});
  lastT=types;
  const row=[];
  for(let d=0;d<7;d++){
   if(i==W-1){
    if(d>dow)break;
    if(d==dow){row.push(['RACE DAY: '+dist+'K',dist+3,'race']);continue}
    if(d==dow-1||!runs.includes(d)){row.push(REST);continue}
    row.push(qs[0]==d?[RACEWK[dist],7.5,'workout']:['Easy '+Math.min(ek||5,5)+'km',Math.min(ek||5,5),'easy']);continue}
   if(!runs.includes(d))row.push(REST);
   else if(d==LD)row.push(['Long run '+lk+'km easy',lk,'long']);
   else if(txt[d])row.push([txt[d],qk,'workout']);
   else row.push(['Easy '+ek+'km'+(d==easy[0]?' + strides':''),ek,'easy']);
  }
  weeks.push(row)}
 const tot=weeks.slice(0,-1).map(w=>w.reduce((a,s)=>a+s[1],0)),warnings=[];
 if(W<6)warnings.push('This is a short plan, so the build-up is quick. Keep easy runs easy.');
 if(N==7)warnings.push('Seven days a week leaves no full rest day. Consider making one easy run optional.');
 if(LD>=0&&qs.some(d=>cdist(d,LD)==1))warnings.push('A workout falls right next to your long run. Moving it a day or two would help recovery.');
 if(qs.some((d,i)=>qs.some((e,j)=>j>i&&cdist(d,e)==1)))warnings.push('Two workouts are on back-to-back days. Spacing them out helps recovery.');
 if(!(o.wkm>0))warnings.push('Weekly distance was estimated. Enter your typical weekly km for a better fit.');
 return{weeks,phases:ph,start:[start.getFullYear(),start.getMonth(),start.getDate()],race:[race.getFullYear(),race.getMonth(),race.getDate()],
  meta:{name:dist+'K plan',dist,goal:o.goal},avgKm:tot.reduce((a,b)=>a+b,0)/tot.length,warnings}}
