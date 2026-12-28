{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const main=$('#main'),dlg=$('#dlg');
const STOP={};LINES.forEach(L=>L.s.forEach((s,i)=>STOP[s[0]]={id:s[0],n:s[1],t:s[2],d:s[3].d,r:s[3].r,l:(s[3].l||'').split(' ').filter(Boolean),L,i}));
STAGES.forEach((g,i)=>g[2].split(' ').forEach(id=>STOP[id].g=i));
const AGE={};Object.entries(AGESFOR).forEach(([k,v])=>v.split(' ').forEach(id=>AGE[id]=k));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('nycsm-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('nycsm-'+k,JSON.stringify(v))}catch{}}};
const seen=new Set(store.get('seen',[]));let saved=store.get('saved',[]);
const blank=()=>({at:'born',grade:null,done:[],zip:'',d:null,level:null,needs:[],want:[],travel:null,pay:null,home:null});
let A={...blank(),...store.get('ride',{})};
const keep=()=>store.set('ride',A);
const chip=id=>`<a class="chip" href="#${id}">${esc(STOP[id].n)}</a>`;

/* ---------- the one line ---------- */
const XY=[[95,120],[300,120],[505,120],[540,300],[345,300],[150,300],[120,480],[330,480],[540,480]];
const LINEPATH='M95 120H560L620 180V240L560 300H110L50 360V420L110 480H560';
const gate=i=>i&&!A.grade?0:i>1&&!HOMED().length?0:i;
function picture(){const now=stageNow();return `<div class="ridebox"><svg class="ride" viewBox="0 40 680 530" role="group" aria-label="One line with nine stops"><g class="land" transform="translate(-10 -20) scale(.98)">${Object.values(GEO.p).map(p=>`<path d="${p}"/>`).join('')}</g><path class="ln" d="${LINEPATH}"/>${STAGES.map((g,i)=>{const[x,y]=XY[i],w=g[0].split(' '),two=g[0].length>13,h=Math.ceil(w.length/2),t=two?[w.slice(0,h).join(' '),w.slice(h).join(' ')]:[g[0]];return `<g class="big ${A.grade&&i<now?'d':''} ${A.grade&&i==now||!A.grade&&!i?'n':''}" data-g="${i}" tabindex="0" role="button" aria-label="Stop ${i+1}: ${g[0]}"><rect x="${x-70}" y="${y-24}" width="140" height="92"/><circle cx="${x}" cy="${y}" r="13"/>${t.map((l,k)=>`<text x="${x}" y="${y+38+k*21}">${l}</text>`).join('')}</g>`}).join('')}</svg></div>`}
const goStage=i=>{const g=gate(i);A.at=steps().find(x=>x.g>=g)?.k||'born';keep();if(location.hash=='#ride')ride();else location.hash='ride';top()};
main.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)goStage(+b.dataset.g)});
main.addEventListener('keydown',e=>{const b=e.target.closest('g[data-g]');if(b&&(e.key=='Enter'||e.key==' ')){e.preventDefault();goStage(+b.dataset.g)}});

/* ---------- pages ---------- */
const day=s=>{const[a,b,c]=s.split('-');return new Date(a,b-1,c)},fmt=s=>day(s).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
function status(d){const t=today(),o=day(d[3]),c=day(d[4]);return t<o?['soon','Opens '+fmt(d[3])]:t<=c?['open','Open now']:t<day(d[5])?['','Closed. Offers '+fmt(d[5])]:['','Closed. Try waitlists']}
const dateRows=k=>DATES.filter(d=>!k||k.includes(d[0])).slice().sort((a,b)=>({open:0,soon:1,'':2}[status(a)[0]]-({open:0,soon:1,'':2}[status(b)[0]]))||(a[4]<b[4]?-1:1)).map(d=>{const s=status(d);return `<div class="date"><b>${d[1]}</b><span class="w">${d[2]}. Sign up ${fmt(d[3])} to ${fmt(d[4])}</span><span><span class="tag ${s[0]}">${s[1]}</span></span></div>`}).join('');
function home(){main.innerHTML=`<section class="hero"><div class="sign"><h1>Find the right school for your child</h1><p>One line, nine stops. Learn a little, answer a little, and get off with a list of real schools and a plan.</p><div class="row"><button class="btn" data-go>${A.grade?'Keep going':'Start here'}</button></div></div>${picture()}</section>`}
main.addEventListener('click',e=>{if(e.target.closest('[data-go]')){location.hash='ride'}});
const body=s=>`<p>${esc(s.t)}</p>${s.id=='dates'?`<div class="dates">${dateRows()}</div><p>Little kids go by birth year. From 1st grade on, sign-up goes by the grade your child is in now.</p>`:''}${s.d?`<div><b>How to do it</b><ol>${s.d.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`:''}${s.r?`<p class="fact"><b>What we know:</b> ${esc(s.r)}</p>`:''}`;
/* Trusted places: one need at a time */
function places(i){const g=PLACES[i];main.innerHTML=`<div class="wrap narrow stack">${g?`<h1>${g[0]}</h1><div>${g[1].map(p=>`<div class="path"><h3><a href="${p[1]}">${esc(p[0])}</a></h3><p>${esc(p[3])}</p><p class="sm mute">Run by: ${esc(p[2])}${p[4]?`. Call <a href="tel:${p[4].replace(/\D/g,'')}">${p[4]}</a>`:''}</p></div>`).join('')}</div><div class="row"><a class="btn alt" href="#resources">Back</a></div>`:`<h1>What do you need?</h1><p>Places you can trust. We only list city offices, libraries, schools’ own groups and nonprofits.</p><div class="opts">${PLACES.map((p,k)=>`<a class="opt" href="#resources-${k+1}"><b>${p[0]}</b></a>`).join('')}</div>`}</div>`}
/* Look it up: the same one line, with every lesson at its stop */
let every=false;
const myBand=()=>!A.grade?'':/^P/.test(A.grade)?'y':band(A.grade);
const fits=id=>every||!A.grade||!AGE[id]||AGE[id].includes(myBand());
function look(open){if(open&&!fits(open))every=true;
 main.innerHTML=`<div class="wrap narrow stack"><h1>Look it up</h1><input type="search" id="q" placeholder="Try “homeschool” or “reading”" aria-label="Search the lessons"><div id="hits" class="row"></div>${A.grade?`<p>${every?'Showing every age.':`Showing what fits a child ${born().toLowerCase()}.`} <button class="link" data-every>${every?'Show only my child’s age':'Show every age'}</button></p>`:''}
 <ol class="stops">${STAGES.map((g,i)=>{const ids=g[2].split(' ').filter(fits);return `<li><details class="stage" ${open&&STOP[open].g==i?'open':''}><summary><b>${g[0]}</b><span>${g[1]}</span></summary>${ids.map(id=>{const s=STOP[id];return `<details class="les ${seen.has(id)?'seen':''}" data-id="${id}" id="s-${id}" ${id==open?'open':''}><summary>${esc(s.n)}</summary><div class="card">${body(s)}<div><p class="sm mute">Goes with</p><div class="row">${s.l.map(chip).join('')}</div></div></div></details>`}).join('')}</details></li>`}).join('')}<li><details class="stage"><summary><b>Common questions</b><span>What parents ask most</span></summary><div class="qs">${ASK.map(g=>`<section><h2>${g[0]}</h2>${g[1].map(q=>`<a href="#${q[1]}">${q[0]}</a>`).join('')}</section>`).join('')}</div></details></li></ol></div>`;
 $$('.les',main).forEach(d=>d.addEventListener('toggle',()=>{if(d.open){see(d.dataset.id);d.classList.add('seen')}}));
 $('[data-every]')?.addEventListener('click',()=>{every=!every;look()});
 $('#q').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();const h=q.length<2?[]:Object.values(STOP).map(s=>[s.n.toLowerCase().includes(q)?2:(s.t+(s.d||[]).join(' ')).toLowerCase().includes(q)?1:0,s]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,14);$('#hits').innerHTML=h.map(x=>chip(x[1].id)).join('')||(q.length>1?'<p>Nothing found. Try a shorter word.</p>':'')})}
const see=id=>{if(!STOP[id])return;seen.add(id);store.set('seen',[...seen])};

/* ---------- schools data ---------- */
let S=null,loading=null;
const load=()=>loading||=fetch('schools.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>(S=j,j)).catch(e=>{loading=null;throw e});
const BORO={M:'Manhattan',X:'Bronx',K:'Brooklyn',Q:'Queens',R:'Staten Island'};
const GI=['P','K','1','2','3','4','5','6','7','8','9','10','11','12'];
const span=s=>{const a=GI.filter((_,i)=>s.g[i]=='1');return a.length?(a[0]=='P'?'Pre-K':a[0])+(a.length>1?' to '+a.at(-1):''):''};
const band=g=>g=='9'||+g>9?'h':+g>5?'m':'e';
const NYC={e:[51,64],m:[57,60]};
const kind=s=>s.c?'Charter, free':s.x?'Transfer high school, free':s.m=='T'?'Test school, free':'Public, free';
const miles=(a,b)=>{const x=(a[1]-b[1])*52.5,y=(a[0]-b[0])*69;return Math.hypot(x,y)};
function dist(s){if(!s.l)return null;const z=GEO.z[A.zip];if(z)return miles(s.l,z);return null}
const HOMED=()=>{const z=GEO.z[A.zip];return A.d?[A.d]:z?z.slice(2):[]};
const word=v=>v==null?null:v>=5?'better':v<=-5?'worse':'same';
function rate(s,b){const r=s['r'+b];return r?(r[0]+r[1])/2:null}
function bar(label,v,mark,mt){return v==null?'':`<div class="bar"><span><span>${label}</span><b>${v}%</b></span><div role="img" aria-label="${label}: ${v}%${mark!=null?`, ${mt} ${mark}%`:''}"><i style="width:${v}%"></i>${mark!=null?`<u style="left:calc(${Math.min(mark,99)}% - 1px)"></u>`:''}</div></div>`}
function bars(s,b){if(b=='h'){const h=s.h||[];return bar('Graduate in 4 years',h[0],h[1],'similar kids elsewhere')+bar('Go on after high school',h[2],h[3],'similar kids elsewhere')||'<p class="sm mute">No numbers yet. Ask the school.</p>'}
 const r=s['r'+b];return r?bar('Reading on grade level',r[0],NYC[b][0],'city average')+bar('Math on grade level',r[1],NYC[b][1],'city average'):'<p class="sm mute">No test scores for these grades. Ask the school.</p>'}
const has=w=>A.want.includes(w),need=w=>A.needs.includes(w);
function simKey(b){if(b=='h')return need('iep')?'hi':need('ell')?'hl':null;return need('iep')?'iep':need('ell')?'ell':A.level=='behind'?'low':null}
function score(s,b){const q=s.q||{},k=simKey(b),base=b=='h'?((q.hg??0)+(q.hc??0))/20:(q.all??0)/10,own=k&&q[k]!=null?q[k]/10:null;
 let z=own!=null?(base+own*1.5)/2.5:base,why=[],warn=[];const known=b=='h'?q.hg!=null||q.hc!=null:q.all!=null;if(!known)z-=.6;
 const lv=b=='h'?(s.h?.[0]!=null?((s.h[0]-84)/12+((s.h[2]??60)-65)/16)/2:null):(rate(s,b)!=null?(rate(s,b)-57)/20:null);
 let p=z+(lv??-.6)*(has('scores')||A.level=='ahead'?1:.5);
 const grp={iep:'kids with disabilities',hi:'teens with disabilities',ell:'kids learning English',hl:'kids learning English',low:'kids who started behind'}[k];
 if(own!=null&&own>=.5)why.push(`${grp[0].toUpperCase()+grp.slice(1)} do better here than ${grp} at similar schools.`);
 else if(own!=null&&own<=-.5)warn.push(`${grp[0].toUpperCase()+grp.slice(1)} do worse here than at similar schools.`);
 if(known&&base>=.5)why.push(b=='h'?'Teens here finish or go on more often than similar teens elsewhere.':'Kids here score higher than similar kids at other schools.');
 if(known&&base<=-.5)warn.push('Overall results trail similar schools.');
 if(b!='h'&&rate(s,b)>=(NYC[b][0]+NYC[b][1])/2+10)why.push(`${Math.round(rate(s,b))}% are on grade level. The city average is ${Math.round((NYC[b][0]+NYC[b][1])/2)}%.`);
 if(b=='h'&&s.h?.[0]>=90)why.push(`${s.h[0]}% graduate in 4 years.`);
 if(A.level=='ahead'&&b!='h'&&s['r'+b]?.[2]>=35){p+=.4;why.push(`${s['r'+b][2]}% score at the top level.`)}
 const m=dist(s),w={near:1.1,mid:.45,far:.12}[A.travel||'mid'];
 if(m!=null){p-=m*w;if(m<=(b=='h'?2:.8))why.push(`${m<.2?'A few blocks':'About '+m.toFixed(1)+' miles'} from the middle of your ZIP.`)}
 else if(!HOMED().includes(s.d))p-={near:4,mid:1.5,far:.5}[A.travel||'mid'];
 const same=HOMED().includes(s.d);if(b!='h'&&same){p+=.3}
 if(has('small')&&s.e<=(b=='h'?450:350)){p+=.7;why.push(`Small: ${s.e} students.`)}
 if(has('lang')){if(s.dl){p+=1.4;why.push(`Teaches in two languages: ${s.dl}.`)}else p-=.3}
 if(has('arts')&&/a/.test(s.t||'')){p+=1;why.push('Has arts programs.')}
 if(has('stem')&&/[st]/.test(s.t||'')){p+=1;why.push('Has science, tech or engineering programs.')}
 if(has('jobs')&&(/[hbt]/.test(s.t||'')||/p/.test(s.f||''))){p+=1;why.push('Has career programs.')}
 if(has('projects')&&/b/.test(s.f||'')){p+=1.2;why.push('Uses projects in place of most state exams.')}
 if(need('ell')&&/i/.test(s.f||'')){p+=.8;why.push('Made for teens new to English.')}
 if(s.at>=80){p+=.15;why.push(`${s.at}% of kids come nearly every day.`)}
 if(A.level=='ahead'&&s.gt&&b=='e'){p+=.7;why.push('Had a gifted class in 2021. Check that it still runs.')}
 if(need('access')){if(s.ac==2)why.push('Listed as fully accessible.');else{p-=s.ac==1?1:4;warn.push(s.ac==1?'Only partly accessible.':s.ac===0?'Not accessible.':'Ask if the building is accessible.')}}
 if(b=='e'&&s.z&&!s.c){if(m==null||m>.5)p-=.5;warn.push('Kids who live closest get in first. Check your address.')}
 const gi=GI.indexOf(({P1:'K',P2:'K',P3:'K',P4:'K'})[A.grade]||A.grade);if(gi>1&&s.g[gi-1]=='1'){p-=s.c?1.1:.5;warn.push('Most kids start here in an earlier grade. Ask if it has open seats.')}
 const by=s.c?'Lottery. Kids in the district go first.':'';
 if(b=='h'){const mt=s.m||'';if(mt=='T'){p-=A.level=='ahead'?.2:3;warn.push('You need a high SHSAT score.')}else if(mt=='A'){p-=has('arts')?0:3;warn.push('You need an audition or portfolio.')}else if(mt&&!/[EOZ]/.test(mt)&&/S/.test(mt)){p-=A.level=='ahead'?0:A.level=='behind'?2:.8;warn.push('Picks teens by 7th grade marks.')}else if(mt=='L'&&!need('ell'))p-=3}
 if(s.lo)warn.push(`Only ${s.lo}% took the state tests, so scores tell you less.`);
 if(s.sw>70&&!need('iep'))p-=3;
 return{s,p,by,why:why.slice(0,4),warn:warn.slice(0,2),m,b}}
function find(){const g=A.grade,gg={P1:'K',P2:'K',P3:'K',P4:'K'}[g]||g,b=band(gg),i=GI.indexOf(gg),hsx=A.level=='credits';
 return S.filter(s=>s.g[i]=='1'&&(hsx?s.x:!s.x)&&!(g=='6'&&s.g[GI.indexOf('5')]=='1'&&s.g[GI.indexOf('8')]=='0')&&!(b=='e'&&!A.charter&&A.charter===false&&s.c)).map(s=>score(s,b)).filter(r=>A.travel!='near'||r.m==null||r.m<=(b=='h'?4:2)).sort((x,y)=>y.p-x.p)}

/* ---------- paths ---------- */
const little=()=>/^P/.test(A.grade),el=()=>['K','1','2','3','4','5'].includes(A.grade),hs=()=>+A.grade>=9;
const PNAME={'2k':'Free care at age 2','3k':'Free school at age 3',prek:'Free school at age 4',zoned:'The public school near your home',choice:'Other public schools','hs-apply':'Public high schools across the city',charter:'Charter schools',gt:'Gifted classes',dual:'Schools that teach in two languages',shsat:'High schools with an entry test',independent:'Private schools',homeschool:'Teach at home',coop:'Teach at home with other families',iep:'Get a written help plan',tutoring:'Get tutoring',cpse:'Get a free check-up for learning',ei:'Get free help before age 3',nest:'Special classes for autism',childcare:'Paid or city-funded child care'};
const PATHS=[
{id:'childcare',on:()=>/P[12]/.test(A.grade),f:()=>4,w:()=>'You may need care before free programs start. The city can help pay if your income is low enough.'},
{id:'2k',on:()=>A.grade=='P2',f:()=>5,w:()=>'It is free, and your child is the right age. Apply even if you are not sure.'},
{id:'3k',on:()=>A.grade=='P3',f:()=>5,w:()=>'It is free and full-day. Every district has it.'},
{id:'prek',on:()=>A.grade=='P4',f:()=>5,w:()=>'It is free, and there is a seat for every 4-year-old.'},
{id:'cpse',on:()=>little()&&need('iep')&&A.grade!='P2',f:()=>4.6,w:()=>'The city checks 3 to 5-year-olds for free and pays for the help they need.'},
{id:'ei',on:()=>A.grade=='P2'&&need('iep'),f:()=>4.8,w:()=>'Help before age 3 is free. Starting early gives your child more time to catch up.'},
{id:'transfer-hs',on:()=>hs()&&A.level=='credits',f:()=>6,w:()=>'These schools are made for teens who are behind on credits.'},
{id:'zoned',on:()=>!little()&&!hs(),f:()=>3+(A.travel=='near')*.8,w:()=>'It is free and close, and kids who live nearby get in first.'},
{id:'choice',on:()=>!little()&&!hs(),f:()=>2.6+(A.travel!='near')*.5+(has('scores'))*.4,w:()=>'It gives you more free choices than the one school closest to you.'},
{id:'hs-apply',on:()=>hs()&&A.level!='credits',f:()=>4.4,w:()=>'Teens can go to school anywhere in the city for free. You get to pick from hundreds of programs.'},
{id:'charter',on:()=>!little(),f:()=>2.6+has('scores')*.7+has('longday')*1.6+(A.level=='behind')*.3,w:()=>has('longday')?'It is free, and many run a longer day, which you asked for.':'It is free. On average NYC charter kids have gained more in reading and math, but schools differ a lot.'},
{id:'gt',on:()=>el()&&A.level=='ahead'&&A.grade!='5',f:()=>3.9,w:()=>'You said your child is ahead. These classes move faster and are free.'},
{id:'dual',on:()=>!little()&&(has('lang')||need('ell')),f:()=>3.8+has('lang')*.6,w:()=>'It builds two languages. A lottery study tied it to stronger English reading later on.'},
{id:'international',on:()=>hs()&&need('ell'),f:()=>4.3,w:()=>'These schools are built for teens who are new to English.'},
{id:'nest',on:()=>!little()&&need('iep'),f:()=>3.3,w:()=>'You said your child needs special help. If your child has autism, ask about these seats at the IEP meeting.'},
{id:'iep',on:()=>need('iep')&&!little(),f:()=>3.9,w:()=>'A strong plan travels with your child to any public school. Get this right first.'},
{id:'cte',on:()=>hs()&&has('jobs'),f:()=>4.5,w:()=>'You want job skills. Teens earn a normal diploma plus training.'},
{id:'audition',on:()=>hs()&&has('arts'),f:()=>3.8,w:()=>'You want arts. These schools give teens hours of it each week.'},
{id:'shsat',on:()=>hs()&&A.level=='ahead',f:()=>3.5,w:()=>'Your teen is ahead. One test decides entry, so it costs little to try.'},
{id:'consortium',on:()=>hs()&&has('projects'),f:()=>4,w:()=>'You want hands-on work. These schools use projects in place of most state exams.'},
{id:'progressive',on:()=>!hs()&&!little()&&has('projects'),f:()=>3.7,w:()=>'You want hands-on work, and this is a free way to get it.'},
{id:'montessori',on:()=>!hs()&&has('projects'),f:()=>3+(A.pay!='free')*.9,w:()=>'You want hands-on work. Studies show small to medium gains. Look for a free charter or a school with aid.'},
{id:'catholic',on:()=>!little()&&(has('faith')||A.pay=='some'),f:()=>2.9+has('faith')*1.4+(A.pay!='free')*.5-(A.pay=='free')*1.2,w:()=>(has('faith')?'You want faith in the school day. ':'')+'It often costs far less than other private schools, and aid can help.'},
{id:'jewish',on:()=>!little()&&has('faith'),f:()=>3.1-(A.pay=='free')*1,w:()=>'One of several faith choices. Tuition help is common, so ask.'},
{id:'islamic',on:()=>!little()&&has('faith'),f:()=>3-(A.pay=='free')*1,w:()=>'One of several faith choices. Tuition help is common, so ask.'},
{id:'independent',on:()=>A.pay=='lots'||A.pay=='some',f:()=>A.pay=='lots'?3.7:2.3,w:()=>'You can pay, or you may get aid. Small classes are common. Studies show much of the score edge comes from family income.'},
{id:'homeschool',on:()=>!little()&&A.home!='no',f:()=>A.home=='yes'?3.3+has('flex')*1.5:2.2+has('flex'),w:()=>has('flex')?'You want a flexible week and have an adult at home. You set the pace.':'You have an adult at home. You set the pace, and it costs little.'},
{id:'coop',on:()=>!little()&&A.home!='no',f:()=>A.home=='yes'?2.7+has('flex')*1.1+has('small')*.4:2,w:()=>'It gives a homeschooled child friends and other teachers each week.'},
{id:'microschool',on:()=>!little()&&A.home!='no'&&A.pay!='free',f:()=>2.6+has('small')*.9+has('flex')*.8,w:()=>'It is very small and flexible. Research is still thin, so ask a lot of questions.'},
{id:'tutoring',on:()=>A.level=='behind',f:()=>3.6,w:()=>'You said your child is behind. This has strong proof and works alongside any school.'},
];
const HELP=['iep','tutoring','cpse','ei'];
const ranked=()=>PATHS.filter(p=>p.on()).map(p=>({...p,v:p.f()})).sort((a,b)=>b.v-a.v);
/* At least one free city option always stays in the four. */
const bestPaths=()=>{const R=ranked().filter(p=>!HELP.includes(p.id)),T=R.slice(0,4),free=['zoned','choice','hs-apply','2k','3k','prek','transfer-hs','childcare'];if(!T.some(p=>free.includes(p.id))){const z=R.find(p=>free.includes(p.id));if(z)T[Math.min(3,T.length-1)]=z}return T};
const helps=()=>ranked().filter(p=>HELP.includes(p.id));

/* ---------- the ride: questions and short lessons on one line ---------- */
const YR={P1:2026,P2:2025,P3:2024,P4:2023,K:2022};for(let i=1;i<13;i++)YR[i]=2022-i;
const ORD=i=>i+(['','st','nd','rd'][i]||'th')+' grade';
const born=()=>A.grade=='P1'?'Born in 2026 or later':'Born in '+YR[A.grade];
const GR=[['P1','2026 or later','A baby, or on the way'],['P2','2025','Turns 2 in 2027'],['P3','2024','Turns 3 in 2027'],['P4','2023','Turns 4 in 2027'],['K','2022','Turns 5 in 2027'],...Array.from({length:12},(_,i)=>[String(i+1),String(2021-i),`In ${i?ORD(i):'kindergarten'} now`])];
const RANGES=[['Born 2022 or later','Not in school yet, or just starting',0,5],['Born 2017 to 2021','Elementary school',5,10],['Born 2014 to 2016','Middle school',10,13],['Born 2010 to 2013','High school',13,17]];let rng=null;
const early=()=>A.grade=='K'||little();
const Q={
born:{h:'What year was your child born?',s:'',f:'grade',o:()=>GR},
zip:{h:'Where do you live?',s:'Your address decides which schools take your child first.'},
done:{h:'What have you done so far?',s:'Tap all that are true. It is fine if nothing is.',f:'done',multi:9,none:'Nothing yet',o:()=>[['near','I know which public school is closest to us'],['visit','I have visited a school'],['asked','I have talked to other parents'],['applied','I have already signed up somewhere']]},
level:{h:()=>A.grade=='K'?'How is your child doing with letters, numbers and talking?':'How is your child doing in school?',f:'level',o:()=>[['behind','Having a hard time'],['on','Doing fine'],['ahead','Bored, or needs harder work'],['unsure','I am not sure'],...(+A.grade>=10?[['credits','Failed classes','May not finish on time']]:[])]},
needs:{h:'Is any of this true for your child?',s:'Tap all that fit.',f:'needs',multi:9,none:'None of these',o:()=>[['iep',little()?'Slow to talk, move or play':'Has a disability, or I think so'],['ell','Is still learning English'],['access','Uses a wheelchair or cannot do stairs']]},
want:{h:'What do you want most in a school?',s:'Pick up to three.',f:'want',multi:3,none:'I am not sure',o:()=>[['scores','Strong reading and math'],['small','A small school'],['lang','Learning in two languages'],['projects','Hands-on projects'],...(little()?[]:[['longday','A longer school day']]),['faith','Our faith in the school day'],...(little()?[]:[['flex','Not five days a week in a building']]),...(+A.grade>=9?[['arts','Art, music or dance'],['stem','Science and computers'],['jobs','Learning a job']]:[])]},
home:{h:'Could you, or another adult, teach your child at home most days?',f:'home',o:()=>[['yes','Yes'],['maybe','Maybe, with other families'],['no','No']]},
travel:{h:'How far can your child travel?',f:'travel',o:()=>[['near','Stay close','A walk or a short ride'],['mid','A few miles','One bus or train'],['far','Far, if it is worth it','A long ride is OK']]},
pay:{h:'Could you pay for school?',s:'Free schools are always in your list.',f:'pay',o:()=>[['free','No, it must be free'],['some','A little','Or with help paying'],['lots','Yes','Even if it costs a lot']]},
};
const pick=()=>{const g=A.grade,b=myBand(),n=need,L={};
 L[1]=g=='P1'?['wait']:g=='P2'?['2k']:g=='P3'?['3k','settings']:g=='P4'?['prek','settings']:g=='K'?['kseat','zone']:b=='e'?['zone']:b=='m'?['msidea']:['hsidea'];
 if(A.done.includes('near'))L[1]=L[1].filter(x=>x!='zone');
 L[2]=b=='y'?['play','read-aloud']:['K','1','2'].includes(g)?['phonics','read-aloud']:b=='h'?['testing-effect','sleep']:['testing-effect','background'];
 L[3]=[n('iep')&&(/P[12]/.test(g)?'ei':b=='y'?'cpse':'iep'),n('ell')&&'ell',A.level=='behind'&&'behind',A.level=='ahead'&&b=='e'&&'ahead'].filter(Boolean);
 L[5]=[b=='y'&&'childcare',A.pay&&A.pay!='free'&&'aid'].filter(Boolean);
 L[6]=[b=='h'&&'methods','read-data',!A.done.includes('visit')&&'tour'].filter(Boolean);
 L[7]=['rank'];return L};
function steps(){const L=pick(),les=i=>(L[i]||[]).map(k=>({k:'l-'+k,g:i,les:k})),q=(k,g)=>({k,g,q:Q[k]}),lit=little();
 return[q('born',0),q('zip',0),q('done',1),...les(1),...(lit?[]:[q('level',2)]),...les(2),q('needs',3),...les(3),{k:'kinds',g:4},q('want',4),...(lit?[]:[q('home',4)]),q('travel',5),q('pay',5),...les(5),{k:'types',g:6},...les(6),{k:'list',g:6},...les(7),{k:'plan',g:7},{k:'after',g:8}]}
const where=()=>{const T=steps();let i=T.findIndex(x=>x.k==A.at);if(i<0)i=0;return[T,i]};
const stageNow=()=>{const[T,i]=where();return T[i].g};
function track(){const n=stageNow();return `<div class="tr"><div class="track">${STAGES.map((g,i)=>`${i?`<i class="${i<=n?'d':''}"></i>`:''}<button data-g="${i}" aria-label="Stop ${i+1}: ${g[0]}" class="${i<n?'d':i==n?'n':''}" ${i>n?'disabled':''}><b></b></button>`).join('')}</div><p><b>${STAGES[n][0]}</b> <span class="mute">Stop ${n+1} of 9${n<8?`. Next: ${STAGES[n+1][0]}`:''}</span></p></div>`}
const KINDS=()=>little()?[['Free city programs','Free. In schools, centers and homes.'],['Child care you pay for','You pay. The city may help. Longer hours.'],['Private preschool','You pay. Some use a set style, like Montessori.'],['Home with family','Free. Talk, play and read each day.']]:[['Public school','Free. Run by the city. Your closest one takes your child first.'],['Charter school','Free. Run by a separate group. A drawing picks the kids.'],['Private school','You pay. The school picks the kids. Some are religious.'],['Teach at home','You plan the lessons and send the city short reports.'],['Small groups','A few families share a teacher or take turns. You file the home papers.']];
function ride(){const[T,i]=where(),x=T[i],q=x.q,last=i==T.length-1,back=i?'<button class="btn alt" data-a="back">Back</button>':'',nx=(t='Next',dis='')=>`<button class="btn" data-a="next" ${dis}>${t}</button>`;let h='',wide=false;
 if(x.les){const s=RIDE[x.les],S0=STOP[x.les];see(x.les);h=`<h1>${esc(s[0])}</h1><p class="say">${esc(s[1])}</p><div class="row">${back}${nx('Got it')}</div>`}
 else if(x.k=='kinds')h=`<h1>What kinds of school are there?</h1><dl class="kinds">${KINDS().map(k=>`<div><dt>${k[0]}</dt><dd>${k[1]}</dd></div>`).join('')}</dl><p>You do not have to choose yet. The next questions narrow it down.</p><div class="row">${back}${nx('Got it')}</div>`;
 else if(x.k=='zip')h=`<h1>${q.h}</h1><p>${q.s}</p><label class="stack" style="gap:6px;max-width:260px"><b>ZIP code</b><input type="text" id="zip" inputmode="numeric" maxlength="5" autocomplete="postal-code" value="${esc(A.zip)}"></label><p id="zmsg" aria-live="polite">${zmsg()}</p>${dmap()}<div class="row stick">${back}${nx('Next',HOMED().length?'':'disabled')}</div>`;
 else if(x.k=='born'){const R=RANGES[rng];h=R?`<h1>Which year?</h1>${rng?'<p>If the grade does not match, go by the grade.</p>':''}<div class="opts yrs">${GR.slice(R[2],R[3]).map(o=>`<button class="opt" data-v="${o[0]}" aria-pressed="${A.grade==o[0]}"><b>${o[1]}</b><small>${o[2]}</small></button>`).join('')}</div><div class="row"><button class="btn alt" data-rng="">Back</button></div>`:`<h1>When was your child born?</h1><div class="opts">${RANGES.map((r,k)=>`<button class="opt" data-rng="${k}"><b>${r[0]}</b><small>${r[1]}</small></button>`).join('')}</div>`}
 else if(q){const v=A[q.f];h=`<h1>${typeof q.h=='function'?q.h():q.h}</h1>${q.s?`<p>${q.s}</p>`:''}<div class="opts ${x.k=='born'?'yrs':''}">${q.o().map(o=>`<button class="opt" data-v="${o[0]}" aria-pressed="${q.multi?v.includes(o[0]):v==o[0]}"><b>${o[1]}</b>${o[2]?`<small>${o[2]}</small>`:''}</button>`).join('')}</div><div class="row">${back}${q.multi?nx(v.length?'Next':q.none):''}</div>`}
 else{wide=true;if(x.k=='types')return types(back+nx('Show me real schools'));if(x.k=='list')return results(back+nx('Now make my plan'));
  if(x.k=='plan')h=`<h1>Your plan</h1><p>${born()}, near ${place()}.</p><div id="plan"></div><div class="row">${back}${nx()}</div>`;
  else{const t=myBand()=='y'?['read-aloud','visit-again','library','talk']:myBand()=='h'?['visit-again','attendance','credits','habits']:['visit-again','talk','attendance','homework'];h=`<h1>After the first day</h1><p>The school does part of the work. These four things at home do a lot.</p>${t.map(k=>`<div class="path"><h3>${esc(RIDE[k]?.[0]||STOP[k].n)}</h3><p>${esc(RIDE[k]?.[1]||STOP[k].t)}</p></div>`).join('')}<div class="row">${back}<a class="btn" href="#look">Look something up</a><button class="link" data-a="restart">Start again for another child</button></div>`}}
 main.innerHTML=`<div class="wrap narrow">${track()}<div class="stack">${h}</div></div>`;
 if(x.k=='plan')load().then(plan,plan);
 $('#zip')?.addEventListener('input',e=>{A.zip=e.target.value.replace(/\D/g,'').slice(0,5);e.target.value=A.zip;A.d=null;keep();$('#zmsg').textContent=zmsg();$('[data-a=next]').disabled=!HOMED().length;paint()})}
const zmsg=()=>{const h=HOMED();if(h.length)return h.length>1?`Got it. You are near school areas ${h.join(' and ')} on this map.`:`Got it. You are in school area ${h[0]}. The city calls it District ${h[0]}.`;return A.zip.length==5?'That ZIP is not on our NYC map. Tap your area instead.':'Or tap your area on the map.'};
const dmap=()=>`<svg class="dmap" viewBox="0 0 ${GEO.w} ${GEO.h}" aria-label="Map of the 32 school districts">${Object.entries(GEO.p).map(([d,p])=>`<path d="${p}" data-d="${d}" class="${HOMED().includes(+d)?'on':''}"><title>District ${d}</title></path>`).join('')}${Object.entries(GEO.c).map(([d,c])=>`<text x="${c[0]}" y="${c[1]+5}" data-t="${d}" class="${HOMED().includes(+d)?'on':''}">${d}</text>`).join('')}</svg>`;
const paint=()=>$$('[data-d],[data-t]',main).forEach(p=>p.classList.toggle('on',HOMED().includes(+(p.dataset.d||p.dataset.t))));
const top=()=>{scrollTo(0,0);main.focus({preventScroll:true})};
main.addEventListener('click',e=>{const b=e.target.closest('button,path[data-d]');if(!b||location.hash!='#ride')return;const[T,i]=where(),x=T[i],q=x.q;
 if(b.dataset.d){A.d=+b.dataset.d;const z=GEO.z[A.zip];if(z&&!z.slice(2).includes(A.d)){A.zip='';$('#zip').value=''}keep();$('#zmsg').textContent=zmsg();const nb=$('[data-a=next]');nb.disabled=false;paint();nb.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
 if('rng'in b.dataset){rng=b.dataset.rng===''?null:+b.dataset.rng;ride();top();return}
 const a=b.dataset.a;let go=0;if(q?.f=='grade')rng=null;
 if(b.dataset.v&&q){const v=b.dataset.v;if(q.multi){const L=A[q.f],n=L.indexOf(v);n>=0?L.splice(n,1):(L.length>=q.multi?0:L.push(v));keep();ride();$(`[data-v="${v}"]`)?.focus();return}
  if(q.f=='grade'&&v!=A.grade){A.want=[];A.home=null;A.level=null}A[q.f]=v;go=1}
 else if(a=='next')go=1;else if(a=='back')go=-1;
 else if(a=='edit')A.at='done';else if(a=='restart'){A=blank();chat=[];saved=[];store.set('saved',saved);shown=3;only='all'}
 else return;
 if(go){const T2=steps(),j=T2.findIndex(y=>y.k==x.k);A.at=T2[Math.max(0,Math.min(T2.length-1,j+go))].k}
 keep();ride();top()});

/* ---------- results ---------- */
let shown=3,only='all';
const place=()=>A.zip&&GEO.z[A.zip]?'ZIP '+A.zip:'school area '+HOMED()[0];
function row(r,i){const s=r.s;return `<article class="sch one"><div class="num">${i+1}</div><div><h3><button data-o="${esc(s.id)}">${esc(s.n)}</button></h3><p class="sm mute">${kind(s)} · Grades ${span(s)} · ${BORO[s.b]}</p><ul class="why">${r.why.slice(0,2).map(w=>`<li>${esc(w)}</li>`).join('')}</ul>${r.by?`<p class="sm"><b>How to get in:</b> ${r.by}</p>`:''}${r.warn.map(w=>`<p class="warn">${esc(w)}</p>`).join('')}<button class="link" data-save="${esc(s.id)}" aria-pressed="${saved.includes(s.id)}">${saved.includes(s.id)?'Saved. Tap to remove':'Save to my list'}</button></div></article>`}
const pathRow=(p,i)=>{const s=STOP[p.id];return `<div class="path"><div class="row"><h3 style="font-size:23px">${esc(PNAME[p.id]||s.n)}</h3></div><p><b>Why:</b> ${esc(p.w())}</p>${s.r?`<p class="sm mute">${esc(s.r)}</p>`:''}${s.d?`<details ${i?'':'open'}><summary class="how">Show me how</summary><ol class="steps">${s.d.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></details>`:''}</div>`};
const fill=()=>{A.pay||='free';A.travel||='mid';A.home||='no'};
function types(nav){fill();const P=bestPaths(),H=helps(),more=[...P.slice(1),...H];
 main.innerHTML=`<div class="wrap narrow">${track()}<div class="stack"><h1>Your best fit</h1><div>${pathRow(P[0],0)}</div>${more.length?`<details><summary class="how">Other good choices</summary>${more.map(p=>pathRow(p,1)).join('')}</details>`:''}<div class="row">${nav}</div><p class="sm"><button class="link" data-a="edit">Change my answers</button></p></div></div>`}
function results(nav){fill();const lit=little();shown=Math.min(shown,3);
 main.innerHTML=`<div class="wrap narrow">${track()}<div class="stack"><h1>${lit?'Schools to aim for later':'Three schools to look at'}</h1><p>${lit?'The city has no scores for programs this young. These elementary schools near you are strong. Ask if they take younger kids.':'Kids like yours score well here, next to similar kids elsewhere. Scores also reflect who signs up, so visit first.'}</p><div id="list"><p>Loading the schools…</p></div><div class="row">${nav}</div></div></div>`;
 load().then(list).catch(()=>{$('#list').innerHTML='<p>The schools did not load. Check your internet and open this page again.</p>'})}
function list(){if(!$('#list'))return;const R=find().filter(r=>only=='all'||(only=='ch')==!!r.s.c);
 $('#list').innerHTML=R.length?R.slice(0,shown).map(row).join('')+`<div class="row"><button class="link" data-more>Show 3 more</button><button class="link" data-f="${only=='all'?'pub':'all'}">${only=='all'?'Hide charter schools':'Show charter schools too'}</button></div>`:'<p>No schools match. Try a longer trip or a different filter.</p>';}
function planSteps(){const g=A.grade,k={P2:'P2',P3:'P3',P4:'P4',K:'K','6':'MS','9':'HS','10':'HS'}[g],d=DATES.find(x=>x[0]==k),st=[];const mine=S?saved.map(i=>S.find(s=>s.id==i)).filter(Boolean):[];
 if(!A.done.includes('near')&&(!little()&&+g<9||g=='K'))st.push('Find your closest public school. Type your address at schoolsearch.schools.nyc.');
 st.push(mine.length?`Visit these schools: ${mine.map(s=>s.n).join('; ')}.`:'Save 3 to 5 schools from your list of best fits, then visit them.');
 st.push('On each visit ask: How do you help a child who is behind? How many teachers left last year? Can I see a class?');
 if(A.done.includes('applied')&&d)st.push(`You have signed up already. Check your list on MySchools, the city’s website. Offers come ${fmt(d[5])}.`);
 else if(d){const s=status(d);st.push(s[0]=='open'?`Sign up now on MySchools, the city’s website. It closes ${fmt(d[4])}. Offers come ${fmt(d[5])}.`:s[0]=='soon'?`Sign up on MySchools, the city’s website, from ${fmt(d[3])} to ${fmt(d[4])}. Offers come ${fmt(d[5])}.`:`Sign-up closed ${fmt(d[4])}. If you applied, offers come ${fmt(d[5])}. If you missed it, call a city Family Welcome Center at 718-935-2009 and join waitlists after offers.`)}
 else if(g=='P1')st.push('There is nothing to sign up for yet. Free programs start the year your child turns 2, in many areas. Check back each winter.');
 else if(!little())st.push('There is no main sign-up window for this grade. Call a city Family Welcome Center at 718-935-2009 about open seats.');
 if(!little())st.push('For charter schools, fill out one form at the NYC Charter School Center website before April 1, 2027.');
 if(A.level=='ahead'&&['1','2','3','4'].includes(g))st.push('For gifted classes, apply April 19 to May 7, 2027.');
 if(need('iep')&&little())st.push(/P[12]/.test(g)?'Call 311 and ask for Early Intervention.':'Call 311 and ask how to get a free preschool special education check.');
 else if(need('iep'))st.push('Ask the school in writing to check your child for special education. If you have a plan already, ask for a new meeting. Keep a dated copy.');
 if(need('ell'))st.push('Tell the school your home language. Ask for a free interpreter.');
 if(A.level=='behind')st.push('Ask the teacher this week which skill is missing. Get help on it 3 times a week.');
 if(A.pay&&A.pay!='free')st.push('For private school, ask for the aid form when you ask for the application.');
 st.push('Put schools in the true order you want them. Then accept your offer, and join waitlists if you still want another.');return st}
function plan(){const el=$('#plan');if(!el)return;el.innerHTML=`<ol class="steps">${planSteps().map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p style="margin-top:20px" class="row"><button class="btn" data-copy>Copy my plan</button><a href="https://www.myschools.nyc/">Go to MySchools</a></p>`}

/* ---------- school finder + details ---------- */
let sq='',sb='',sg='';
function schools(){main.innerHTML=`<div class="wrap stack"><h1>Look up any school</h1><p>${saved.length?'Your saved schools are first. ':''}Type a name to start. We have 1,814 public and charter schools.</p><div class="opts"><label><b>Name or number</b><input type="search" id="sq" value="${esc(sq)}" placeholder="PS 321, Success, Bronx Science"></label><label><b>Borough</b><select id="sb"><option value="">All</option>${Object.entries(BORO).map(b=>`<option value="${b[0]}" ${sb==b[0]?'selected':''}>${b[1]}</option>`).join('')}</select></label><label><b>Grades</b><select id="sg"><option value="">All</option>${[['e','Elementary'],['m','Middle'],['h','High']].map(b=>`<option value="${b[0]}" ${sg==b[0]?'selected':''}>${b[1]}</option>`).join('')}</select></label></div><div id="cmp"></div><div id="found"></div></div>`;
 const go=()=>{sq=$('#sq').value;sb=$('#sb').value;sg=$('#sg').value;found()};$('#sq').addEventListener('input',go);$('#sb').addEventListener('change',go);$('#sg').addEventListener('change',go);
 load().then(found).catch(()=>$('#found').innerHTML='<p>The schools did not load. Check your internet and open this page again.</p>')}
const mainBand=s=>s.h?'h':s.re?'e':s.rm?'m':s.g.slice(10).includes('1')?'h':s.g.slice(1,7).includes('1')?'e':'m';
const inBand=(s,b)=>!b||({e:s.g.slice(1,7),m:s.g.slice(7,10),h:s.g.slice(10)}[b]).includes('1');
function found(){if(!$('#found'))return;const nn=x=>x.toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\b(ps|is|ms|hs) ?(\d)/g,'$1$2'),q=nn(sq).split(' ').filter(Boolean);
 const T=S.filter(s=>(!sb||s.b==sb)&&inBand(s,sg)&&q.every(w=>nn(s.n+' '+s.id).includes(w)));
 const mine=saved.map(i=>S.find(s=>s.id==i)).filter(Boolean);
 $('#cmp').innerHTML=mine.length?`<h2>My list</h2><div class="scroll"><table class="cmp"><thead><tr><th>School</th><th>Results</th><th>Versus similar kids</th></tr></thead><tbody>${mine.map(s=>{const b=mainBand(s),v=b=='h'?s.q?.hg:s.q?.all,w=word(v);return `<tr><td class="name"><button class="link" style="text-align:left;padding:0" data-o="${esc(s.id)}">${esc(s.n)}</button></td><td>${b=='h'?(s.h?.[0]!=null?s.h[0]+'% graduate':'No data'):(rate(s,b)!=null?Math.round(rate(s,b))+'% on grade level':'No data')}</td><td>${w?{better:'Better',same:'About the same',worse:'Worse'}[w]:'No data'}</td></tr>`}).join('')}</tbody></table></div>`:'';
 if(!q.length&&!sb&&!sg){$('#found').innerHTML='';return}
 $('#found').innerHTML=`<p class="sm mute">${T.length.toLocaleString()} schools${T.length>10?'. Showing 10. Type more to narrow it.':''}</p>`+T.slice(0,10).map(s=>{const b=sg&&(sg=='h'?s.h:s['r'+sg])?sg:mainBand(s);return `<article class="sch" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)"><div><h3><button data-o="${esc(s.id)}">${esc(s.n)}</button></h3><p class="sm mute">${kind(s)} · Grades ${span(s)} · District ${s.d}, ${BORO[s.b]}</p></div><div class="bars">${bars(s,b)}</div></article>`}).join('')}
const METH={T:'SHSAT test',A:'audition',S:'7th grade marks',E:'a mix of marks (Ed Opt)',O:'random number',Z:'home zone',L:'home language'};
function detail(s){const w=x=>({better:'<b style="color:var(--good)">better</b> than',same:'about the same as',worse:'<b style="color:var(--low)">worse</b> than'}[word(x)]),q=s.q||{},L=[];
 const add=(k,a,b)=>q[k]!=null&&L.push(`${a} do ${w(q[k])} ${b}.`);
 add('all','Kids here','similar kids at other schools');add('low','Kids who struggle','struggling kids at similar schools');add('ell','Kids learning English','the same group at similar schools');add('iep','Kids with disabilities in mixed classes','the same group at similar schools');
 if(q.hg!=null)L.push(`Four-year graduation is ${w(q.hg)} similar teens at other schools.`);if(q.hc!=null)L.push(`Going on to college or job training is ${w(q.hc)} similar teens.`);
 const F=[['Size',s.e+' students'],['Address',s.a?esc(s.a)+', '+BORO[s.b]:'Ask the school'],['Come nearly every day',s.at!=null?s.at+'% of kids':null],['Kids with disabilities',s.sw+'%'],['Learning English',s.el+'%'],['Lower-income families',s.ec+'%'],['Languages',s.dl?'Dual language: '+s.dl:null],['How teens get in',s.m?[...s.m].map(c=>METH[c]).join(', '):s.c?'Lottery':null]].filter(x=>x[1]);
 dlg.innerHTML=`<div class="stack"><h2>${esc(s.n)}</h2><p class="mute">${kind(s)} · Grades ${span(s)} · District ${s.d}</p>${['e','m'].filter(b=>s['r'+b]).map(b=>`<h3>${b=='e'?'Grades 3 to 5':'Grades 6 to 8'}, 2026 tests</h3><div class="bars">${bars(s,b)}</div>`).join('')}${s.re||s.rm?'<p class="sm mute">The line across each bar is the city average.</p>':''}${s.h?`<h3>High school, class of 2025</h3><div class="bars">${bars(s,'h')}</div><p class="sm mute">The line across each bar is similar teens at other schools.</p>`:''}${s.lo?`<p class="warn">Only ${s.lo}% took the state tests. The scores tell you less.</p>`:''}${L.length?`<h3>Compared with similar kids, 2024-25</h3><ul class="why" style="margin:0">${L.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<table class="cmp"><tbody>${F.map(f=>`<tr><th>${f[0]}</th><td>${f[1]}</td></tr>`).join('')}</tbody></table><p class="sm mute">Program, building and entry facts come from 2021 city lists. Check them with the school.</p><div class="row"><button class="btn" data-save="${esc(s.id)}">${saved.includes(s.id)?'Remove from my list':'Save to my list'}</button>${s.c?'':`<a href="https://www.schools.nyc.gov/schools/${encodeURIComponent(s.id.slice(2))}">City page</a>`}<button class="btn alt" data-close>Close</button></div></div>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
dlg.addEventListener('click',e=>{if(e.target==dlg||e.target.closest('[data-close]'))dlg.close()});
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-o],[data-save],[data-f],[data-more],[data-copy]');if(!t)return;const d=t.dataset;
 if(d.o)detail(S.find(s=>s.id==d.o));
 else if(d.save){const on=saved.includes(d.save);saved=on?saved.filter(x=>x!=d.save):[...saved,d.save];store.set('saved',saved);if(dlg.open)t.textContent=on?'Save to my list':'Remove from my list';if($('#list')){$$('#list [data-save]').forEach(b=>{const o=saved.includes(b.dataset.save);b.setAttribute('aria-pressed',o);b.textContent=o?'Saved. Tap to remove':'Save to my list'});plan()}if($('#found'))found()}
 else if(d.f){only=d.f;shown=3;list()}else if('more'in d){shown+=3;list()}
 else if('copy'in d){const R=S?find().slice(0,8):[];const tx=`My school plan: ${born().toLowerCase()}, for fall 2027, near ${place()}\n\nBest kinds of school\n${bestPaths().map((p,i)=>`${i+1}. ${PNAME[p.id]||STOP[p.id].n}: ${p.w()}`).join('\n')}\n\nTop schools\n${R.map((r,i)=>`${i+1}. ${r.s.n} (District ${r.s.d}). ${r.why[0]||''}`).join('\n')}\n\nNext steps\n${planSteps().map((x,i)=>`${i+1}. ${x}`).join('\n')}`;
  (navigator.clipboard?.writeText(tx)||Promise.reject()).then(()=>t.textContent='Copied').catch(()=>{const a=document.createElement('textarea');a.value=tx;a.readOnly=true;a.style='width:100%;height:220px';a.setAttribute('aria-label','My plan');t.parentNode.after(a);a.select();t.textContent='Select and copy below'})}});

/* ---------- ask AI ---------- */
const ask=$('#ask'),fab=$('#fab');let chat=[],ctl=null,sampleP=null;
const getAI=()=>sampleP||=Promise.race([Promise.resolve(window.claude?.use?.('sample')??null).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),8000))]).then(x=>{if(!x)sampleP=null;return x});
const SKIP=new Set('the a an is are was do does did my your our i we you he she they it to of for in on at and or how what when where who why can should kid kids child son daughter school schools about with get be need have has'.split(' '));
function findLessons(q,n=6){const w=String(q).toLowerCase().replace(/[^\p{L}\p{N}\- ]/gu,' ').split(/\s+/).filter(x=>x.length>1&&!SKIP.has(x)).map(x=>x.length>4?x.replace(/(ing|es|s|ed)$/,''):x);
 return Object.values(STOP).map(s=>{const a=(s.n+' '+(RIDE[s.id]?.[0]||'')+' '+s.id).toLowerCase(),b=(s.t+' '+(s.d||[]).join(' ')+' '+(s.r||'')).toLowerCase();return[w.reduce((t,x)=>t+(a.includes(x)?3:0)+(b.includes(x)?1:0),0),s]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1])}
const brief=(s,b=mainBand(s))=>({name:s.n,kind:kind(s),grades:span(s),borough:BORO[s.b],students:s.e,readingOnGradeLevel:s['r'+b]?.[0],mathOnGradeLevel:s['r'+b]?.[1],graduateIn4Years:s.h?.[0],versusSimilarSchools:word(b=='h'?s.q?.hg:s.q?.all)||'no data',shareTested:s.lo});
const TOOLS=[
{name:'look_up_lessons',description:'Search this guide for checked facts, steps, dates and rules about NYC schooling. Use English keywords. Call it before you answer any factual question.',inputSchema:{type:'object',properties:{query:{type:'string'}},required:['query']},execute:({query})=>findLessons(query).map(s=>({title:s.n,text:s.t,steps:s.d,evidence:s.r}))},
{name:'look_up_school',description:'Find a public or charter school by name or number and get its numbers.',inputSchema:{type:'object',properties:{name:{type:'string'}},required:['name']},execute:async({name})=>{await load();const n=x=>x.toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\b(ps|is|ms|hs) ?(\d)/g,'$1$2'),w=n(String(name)).split(' ').filter(Boolean);return w.length?S.filter(s=>w.every(x=>n(s.n+' '+s.id).includes(x))).slice(0,6).map(s=>brief(s)):[]}},
{name:'trusted_places',description:'Get vetted websites and phone numbers for services in NYC, grouped by need. Use it when a parent needs a place to call or a site to visit.',inputSchema:{type:'object',properties:{}},execute:()=>PLACES.map(g=>({need:g[0],places:g[1].map(p=>({name:p[0],site:p[1],runBy:p[2],goodFor:p[3],phone:p[4]}))}))},
{name:'best_fits',description:'Get the schools and kinds of school this page suggests for this family, with reasons. Works once they have picked a birth year and a home area.',inputSchema:{type:'object',properties:{}},execute:async()=>{if(!A.grade||!HOMED().length)return 'The family has not told the page the birth year and home area yet. Suggest they press Start here.';await load();return{kinds:bestPaths().map(p=>({kind:PNAME[p.id]||STOP[p.id].n,why:p.w()})),schools:find().slice(0,8).map(r=>({...brief(r.s,r.b),why:r.why,watchOut:r.warn}))}}}];
const rules=()=>`You help parents in New York City with school choices, inside a guide called NYC school map. Many know nothing about how school works here.
How to answer: Reply in the language of the parent's last message. Use very plain words a 10-year-old could read. Keep it under 90 words. Answer first, then give up to 4 short numbered steps if they need to do something. Plain text only: no markdown, no asterisks, no headings. Explain any school word the first time you use it.
Facts: Use the tools for facts, dates and school numbers. If the tools do not have it, say you are not sure and tell them to call the city at 718-935-2009 or check myschools.nyc. Never make up a school, a date, a number or a link. Numbers show who enrolls as well as teaching, so never call a school bad. You may say which option fits and why. For legal, medical or safety worries, point to a real person. In a crisis, say call or text 988, or 911 for danger.
Today is ${new Date().toDateString()}. Dates in the guide are for fall 2027.
What this family told the page: ${A.grade?`child ${born().toLowerCase()}, ${GR.find(g=>g[0]==A.grade)[2]}; doing in school: ${A.level||'not said'}; needs: ${A.needs.join(', ')||'none said'}; wants: ${A.want.join(', ')||'not said'}; travel: ${A.travel||'not said'}; can pay: ${A.pay||'not said'}; teach at home: ${A.home||'not said'}`:'nothing yet'}.
They are looking at the screen titled: ${$('h1',main)?.textContent||'home'}.`;
const starters=()=>{const b=myBand();return b=='y'?['When do I need to sign up?','Is there free care near me?','What should my child know by now?']:b=='h'?['How do I make a high school list?','What if we missed the deadline?','My teen hates school. What can I do?']:b?['What do I do first?','Is a charter school better?','How can I help with reading?']:['I am new here. Where do I start?','When does my child start school?','Is school really free?']};
function draw(){const L=$('#log');L.replaceChildren(...chat.map(m=>{const d=document.createElement('div');d.className='msg '+(m.role=='user'?'me':'ai');const p=document.createElement('p');p.textContent=m.content||'Thinking…';d.append(p);if(m.more?.length){const r=document.createElement('div');r.className='row';m.more.forEach(s=>r.insertAdjacentHTML('beforeend',chip(s.id)));d.append(r)}return d}));
 $('#starts').innerHTML=chat.length?'':starters().map(q=>`<button class="chip" style="padding-left:14px" data-ask="${esc(q)}">${esc(q)}</button>`).join('');$('#send').textContent=ctl?'Stop':'Ask';L.scrollTop=L.scrollHeight}
async function send(q){q=q.trim();if(!q||ctl)return;const near=findLessons(q,3);chat.push({role:'user',content:q});const a={role:'assistant',content:''};const past=chat.filter(m=>!m.bad).slice(-7).map(m=>({role:m.role,content:m.content}));while(past.length&&past[0].role!='user')past.shift();chat.push(a);const me=ctl=new AbortController();$('#aq').value='';draw();
 const fall=t=>{a.content=t;a.bad=true;a.more=near};
 try{const ai=await getAI();if(me.signal.aborted)throw{code:'aborted'};
  if(!ai)fall(near.length?'The AI only works when you are signed in to Claude. These lessons may answer you:':'The AI only works when you are signed in to Claude. Try the search on the “Look it up” page, or call the city at 718-935-2009.');
  else{past[0]={role:'user',content:rules()+'\n\nParent: '+past[0].content};const r=await ai(past,{tools:TOOLS,cache:false,signal:me.signal,onText:({text})=>{if(ctl==me){a.content=text;const p=$('#log .msg:last-child p');if(p)p.textContent=text}}});a.content=(r.text||'').replace(/\*\*/g,'')||'I did not get an answer. Please ask again.';if(r.truncated)a.content+=' …'}}
 catch(e){const c=e?.code;if(ctl!=me)return;if(me.signal.aborted){a.content=a.content||'Stopped.';a.bad=true}else if(c=='rate_limited')fall('You have asked a lot in a short time. Wait a few minutes and try again.');else if(c=='not_granted')fall('The AI needs your OK to answer. Until then, these lessons may help:');else fall('Something went wrong and I could not answer. Please try again.')}
 if(ctl==me)ctl=null;draw()}
fab.addEventListener('click',()=>{draw();ask.showModal();$('#aq').focus()});
ask.addEventListener('click',e=>{const t=e.target;if(t==ask||t.closest('[data-shut]')||t.closest('a'))ask.close();const b=t.closest('[data-ask]');if(b)send(b.dataset.ask)});
$('#af').addEventListener('submit',e=>{e.preventDefault();if(ctl){ctl.abort();return}send($('#aq').value)});

/* ---------- routes ---------- */
function route(first){const h=location.hash.slice(1)||'home';if(dlg.open)dlg.close();if(ask.open)ask.close();const s=STOP[h];
 if(h=='ride')ride();else if(h=='choose'){location.replace('#ride');return}else if(h=='schools')schools();else if(/^resources/.test(h))places(+h.split('-')[1]-1);else if(s)look(h);else if(/^(look|map|answers|line-)/.test(h))look();else home();
 document.body.dataset.p=/^resources$/.test(h)?'resources':main.querySelector('.hero')?'home':'';
 const cur=h=='ride'?'ride':h=='schools'?'schools':/^resources/.test(h)?'resources':s||h=='look'?'look':'';$$('header nav a').forEach(a=>a.hash=='#'+cur?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(s)requestAnimationFrame(()=>{const li=$('#s-'+h);li?.scrollIntoView({block:'start'});$('summary',li)?.focus({preventScroll:true})});else if(first!==true){scrollTo(0,0);main.focus({preventScroll:true})}}
$('#src').innerHTML=SOURCES.map(s=>`<a href="${s[1]}">${esc(s[0])}</a>`).join('');
addEventListener('hashchange',route);
const hot=window.claude?.hot;hot?.snapshot(()=>({one:1,A,sq,sb,sg,shown,only}));
const start=d=>{if(d?.A?.at&&d.one){A={...blank(),...d.A};({sq='',sb='',sg='',shown=3,only='all'}=d)}route(true)};
hot?.ready?hot.ready(start):start(hot?.data);
}
