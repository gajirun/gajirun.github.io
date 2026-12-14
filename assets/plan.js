/* 내 훈련 스케줄 만들기 — 나안(왼쪽 단계 목록 + 오른쪽 질문, 2026-12-14 사용자 선택)
   질문은 가지런 앱의 처음 설정(obSave)과 목표 정하기(gGoal)를 그대로 옮기고, 일정은 앱의 makePlan(plan-engine.js)으로 짠다 */
(()=>{
/* 2026-12-14 버그: 시간 계산 도우미(GJ.tsec·clock·mmss)가 사전용 dict.js에만 있어 이 페이지에서 'GJ.tsec is not a function'으로 멈춤 → 없으면 여기서 정의 */
if(!GJ.tsec)GJ.tsec=t=>{ const m=String(t).trim().split(':').map(Number); if(m.some(isNaN))return NaN; return m.length===3?m[0]*3600+m[1]*60+m[2]:m.length===2?m[0]*60+m[1]:m[0]*60; };
if(!GJ.clock)GJ.clock=s=>{ s=Math.round(s); const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0'); };
if(!GJ.mmss)GJ.mmss=s=>{ s=Math.round(s); return Math.floor(s/60)+"'"+String(s%60).padStart(2,'0')+'"'; };
const $=id=>document.getElementById(id), esc=s=>GJ.esc(String(s==null?'':s));
const OPT={
  freq:[['0~1번',0.5],['2~3번',2.5],['4~5번',4.5],['6번+',6.5]],
  per:[['~3km',2.5],['3~5km',4],['5~10km',7.5],['10km+',12]],
  long:[['~5km',4],['5~10km',7.5],['10~21km',15],['21km+',25]],
  rd:[['5km',5000],['10km',10000],['하프',21097],['풀코스',42195],['없음',0]],
  rk:[['대회 기록','race'],['TT · 혼자 힘껏','tt'],['평소 속도로 뛴 기록','easy']],
  rw:[['1달 안',2],['1~3달',8],['3~6달',18],['더 전',30]],
  twd:[['30분',30],['40분',40],['60분',60],['90분+',90]],
  twe:[['40분',40],['1시간',60],['90분',90],['2시간',120],['3시간',180],['4시간+',240]],
  sex:[['남',"m"],['여',"f"]],
  stCan:[['모름',0],['1분도 힘듦',1],['1분쯤',2],['5분쯤',3],['15분쯤',4],['30분 넘게',5]],
  stWhy:[['건강 · 습관',1],['체중',2],['기분 · 스트레스',3],['오래 뛰기',4],['대회 나가기',5]],
  stSym:[['없어요',1],['있어요',2]],
  m:[['5km',5000],['10km',10000],['하프',21097],['풀코스',42195]]
};
const GOALS=[['start','처음 시작','걷기+달리기로 30분 연속까지','🌱'],['finish','대회 완주','기록보다 끝까지','🎯'],['race','대회 기록','목표 시간이 있어요','🏅'],['pace','1km 더 빠르게','1km 속도만 올리기','⚡'],['weight','체중 감량','오래 천천히, 자주','🔥'],['health','건강하게 꾸준히','무리 없는 습관','☀️'],['back','쉬었다 다시 시작','예전 수준으로','↩']];
const DOWS=['월','화','수','목','금','토','일'];
const KEY='gj_plan_ans';
let A={}; try{ A=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ A={}; }
if(!A.days)A.days=['화','목','토','일']; if(!A.twd)A.twd=40; if(!A.twe)A.twe=90; if(A.rk==null)A.rk='race';
let I=0;
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(A)); }catch(e){} };
const lab=(k,v)=>{ const o=(OPT[k]||[]).find(x=>x[1]===v); return o?o[0]:''; };
const needDist=()=>['race','finish','pace'].includes(A.kind);
const clk=s=>GJ.clock(s), mmss=s=>GJ.mmss(s);
const STEPS=[
 {t:'무엇을 할까요?',sub:()=>{ const g=GOALS.find(x=>x[0]===A.kind); return g?g[1]:'목표 종류'; },
  body:()=>`<div class="pgo">${GOALS.map(g=>`<button type="button" class="${A.kind===g[0]?'on':''}" data-set="kind" data-v='${JSON.stringify(g[0])}'><i>${g[3]}</i><b>${g[1]}</b><span>${g[2]}</span></button>`).join('')}</div><p class="pnote">편한 달리기 능력(같은 심박에 더 빠르게)과 직접 세운 계획은 가지런 앱에서 만들 수 있어요</p>`,
  ok:()=>A.kind?true:'목표를 하나 골라 주세요'},
 {t:'얼마나, 언제까지?',sub:()=>A.kind==='start'?(A.stCan!=null?`연속 ${lab('stCan',A.stCan)}`:'지금 몸 상태'):needDist()?[A.m?lab('m',A.m):'',A.date?A.date.replace(/-/g,'.'):'',A.kind==='race'&&A.sec?clk(A.sec)+' 안':A.kind==='pace'&&A.pk?'1km '+mmss(A.pk):''].filter(Boolean).join(' · ')||'거리 · 날짜 · 목표':A.date?A.date.replace(/-/g,'.')+'까지':'기간(선택)',
  body:()=>{ if(A.kind==='start') return `<div class="plab">지금 쉬지 않고 몇 분 달릴 수 있나요?</div>${grid('stCan',3)}<div class="plab">달리는 이유</div>${grid('stWhy',3)}<div class="plab">가슴 통증·어지럼·실신, 심장·혈압 진단이 있나요?</div>${grid('stSym',2)}${A.stSym===2?'<p class="pwarn">있다면 시작 전에 꼭 의사와 상담해 주세요(ACSM 2015)</p>':''}`;
    let h='';
    if(needDist()) h+=`<div class="plab">거리</div>${grid('m',4)}`;
    h+=`<div class="plab">${needDist()?'대회 날짜':'언제까지 (비워 두면 정하지 않아요)'}</div><input type="date" id="pdate" value="${esc(A.date||'')}" min="${tday(7)}">`;
    if(A.kind==='race') h+=`<div class="plab">목표 기록 (시:분:초)</div><input id="psec" placeholder="예: 4:30:00" value="${A.sec?clk(A.sec):''}">`;
    if(A.kind==='pace') h+=`<div class="plab">목표 1km 속도 (분:초)</div><input id="ppk" placeholder="예: 5:30" value="${A.pk?mmss(A.pk).replace("'",':').replace('"',''):''}">`;
    return h; },
  read:()=>{ const d=$('pdate'); if(d)A.date=d.value||null; const s=$('psec'); if(s)A.sec=GJ.tsec(s.value)||null; const p=$('ppk'); if(p)A.pk=GJ.tsec(p.value)||null; },
  ok:()=>{ if(A.kind==='start') return A.stCan!=null&&A.stWhy&&A.stSym?true:'세 가지를 모두 골라 주세요';
    if(needDist()&&!A.m) return '거리를 골라 주세요'; if(needDist()&&!A.date) return '대회 날짜를 넣어 주세요';
    if(A.kind==='race'&&!(A.sec>0)) return '목표 기록을 넣어 주세요 (예: 4:30:00)'; if(A.kind==='pace'&&!(A.pk>150)) return '목표 1km 속도를 넣어 주세요 (예: 5:30)'; return true; }},
 {t:'요즘 얼마나 달리나요?',sub:()=>A.freq!=null?`주 ${lab('freq',A.freq)} · ${lab('per',A.per)} · 길게 ${lab('long',A.long)}`:'주 횟수 · 1회 · 가장 길게',
  body:()=>`<div class="plab">일주일에 몇 번 달리나요?</div>${grid('freq',4)}<div class="plab">한 번에 보통 몇 km?</div>${grid('per',4)}<div class="plab">최근에 가장 길게 달린 거리는?</div>${grid('long',4)}<p class="pnote">지금 몸에 맞는 첫 주 거리를 정하는 데 써요 · 거의 안 달렸으면 맨 앞을 고르세요</p>`,
  ok:()=>A.freq!=null&&A.per!=null&&A.long!=null?true:'세 가지를 모두 골라 주세요'},
 {t:'몸과 기록을 알려주세요',sub:()=>[A.by?A.by+'년생':'',A.rd?`${lab('rd',A.rd)} ${A.rt?clk(A.rt):''}`:A.rd===0?'기록 없음':''].filter(Boolean).join(' · ')||'기록 · 태어난 해 · 심박',
  body:()=>`<div class="plab">최근 기록 — 지금 내 달리기 수준</div>${grid('rd',5)}${A.rd?`<div class="plab">기록 종류</div>${grid('rk',3)}<div class="plab">기록 (시:분:초)</div><input id="prt" placeholder="예: 55:00" value="${A.rt?clk(A.rt):''}"><div class="plab">언제 뛴 기록인가요?</div>${grid('rw',4)}<p class="pnote">TT(혼자 힘껏)는 앱처럼 3% 빠르게 보정해요 · 평소 속도 기록은 실력이 아니라 편한 속도로 써요</p>`:''}
    <div class="pg2"><div><div class="plab">태어난 해</div><input id="pby" inputmode="numeric" placeholder="예: 1985" value="${esc(A.by||'')}"></div><div><div class="plab">성별</div>${grid('sex',2)}</div><div><div class="plab">아침 안정 심박 (선택)</div><input id="prhr" inputmode="numeric" placeholder="몰라도 돼요" value="${esc(A.rhr||'')}"></div></div><p class="pnote">태어난 해로 최대 심박을 추정해요(208 − 0.7 × 나이, 앱과 같은 식)</p>`,
  read:()=>{ const t=$('prt'); if(t)A.rt=GJ.tsec(t.value)||null; const b=$('pby'); if(b)A.by=+b.value||null; const r=$('prhr'); if(r)A.rhr=+r.value||null; },
  ok:()=>{ if(A.rd==null) return '최근 기록을 골라 주세요 (없으면 없음)'; if(A.rd&&!(A.rt>0)) return '기록 시간을 넣어 주세요 (예: 55:00)'; if(A.rd&&A.rw==null) return '언제 뛴 기록인지 골라 주세요';
    const y=new Date().getFullYear(); if(!(A.by>=y-90&&A.by<=y-14)) return '태어난 해를 넣어 주세요 (만 14세 이상)'; if(!A.sex) return '성별을 골라 주세요'; if(A.rhr&&!(A.rhr>=30&&A.rhr<=110)) return '안정 심박은 30~110회 사이로 넣어 주세요'; return true; }},
 {t:'언제 달리나요?',sub:()=>`${(A.days||[]).join('·')||'요일'} · 평일 ${lab('twd',A.twd)} · 주말 ${lab('twe',A.twe)}`,
  body:()=>`<div class="plab">달릴 요일 (여러 개)</div><div class="pdays">${DOWS.map(d=>`<button type="button" class="${A.days.includes(d)?'on':''}" data-day="${d}">${d}</button>`).join('')}</div><div class="plab">평일에 쓸 수 있는 시간</div>${grid('twd',4)}<div class="plab">주말에 쓸 수 있는 시간</div>${grid('twe',6)}<p class="pnote">긴 날은 주말 시간 안에서 짜요 · 주 3일 이상이면 좋아요</p>`,
  ok:()=>A.days&&A.days.length>=2?true:'요일을 2개 이상 골라 주세요'}
];
function tday(n){ const d=new Date(); d.setDate(d.getDate()+(n||0)); return ymdL(d); }   /* 2026-12-14 toISOString(세계 표준시)이라 한국 아침 9시 전엔 어제 날짜가 되던 것 */
function grid(k,cols){ return `<div class="popt c${cols}">${OPT[k].map(([l,v])=>`<button type="button" class="${A[k]===v?'on':''}" data-set="${k}" data-v='${JSON.stringify(v)}'>${l}</button>`).join('')}</div>`; }
function paint(){ const box=$('pw');
  box.innerHTML=`<div class="pwiz"><div class="pstp">${STEPS.map((s,i)=>`<button type="button" data-go="${i}" class="${i===I?'on':''}${i<I||(i!==I&&STEPS[i].ok()===true)?' dn':''}"><em>${(i<I||(i!==I&&STEPS[i].ok()===true))?'✓':i+1}</em><span><b>${s.t}</b><small>${esc(s.sub())}</small></span></button>`).join('')}</div>
   <div class="pq"><div class="pk">${I+1}단계 / 5</div><h2>${STEPS[I].t}</h2><div id="pbody">${STEPS[I].body()}</div><p class="perr" id="perr" hidden></p>${I===4?`<label class="pagree"><input type="checkbox" id="pagree"${A.agree?' checked':''}><span><b>동의합니다</b>훈련 스케줄은 공식 연구·논문·통계를 바탕으로 프로그램이 제안하는 것입니다. 훈련으로 인한 책임은 본인에게 있습니다.</span></label>`:''}<div class="pnv"><button type="button" id="pprev"${I?'':' disabled'}>‹ 이전</button><button type="button" class="go" id="pnext">${I<4?'다음 ›':'내 스케줄 만들기'}</button></div></div></div>`; }
function read(){ const r=STEPS[I].read; if(r)r(); save(); }
document.addEventListener('click',e=>{ const w=e.target.closest('#pw'); if(!w)return;
  const b=e.target.closest('button'); if(!b)return;
  if(b.dataset.set){ read(); A[b.dataset.set]=JSON.parse(b.dataset.v); if(b.dataset.set==='kind'){ if(!needDist()){ A.m=null; } } save(); paint(); return; }
  if(b.dataset.day){ read(); const d=b.dataset.day; A.days=A.days.includes(d)?A.days.filter(x=>x!==d):A.days.concat(d); A.days.sort((a,b)=>DOWS.indexOf(a)-DOWS.indexOf(b)); save(); paint(); return; }
  if(b.dataset.go!=null){ read(); I=+b.dataset.go; paint(); return; }
  if(b.id==='pprev'){ read(); I=Math.max(0,I-1); paint(); return; }
  if(b.id==='pnext'){ read(); const v=STEPS[I].ok(); if(v!==true){ const p=$('perr'); p.textContent=v; p.hidden=false; return; }
    if(I<4){ I++; paint(); window.scrollTo({top:$('pw').offsetTop-80,behavior:'smooth'}); return; }
    for(let k=0;k<5;k++){ const v2=STEPS[k].ok(); if(v2!==true){ I=k; paint(); const p=$('perr'); p.textContent=v2; p.hidden=false; return; } }
    /* 2026-12-14 사용자 지정: 스케줄을 만들기 전에 반드시 동의 받기 */
    const ag=$('pagree'); if(!ag||!ag.checked){ const p=$('perr'); p.textContent='아래 안내를 읽고 동의해 주세요'; p.hidden=false; ag&&ag.focus(); return; }
    build(); }
});
document.addEventListener('change',e=>{ if(e.target.id==='pagree'){ A.agree=e.target.checked; save(); const p=$('perr'); if(p&&e.target.checked)p.hidden=true; } });
/* 앱 저장 값으로 바꾸기 — 앱 obSave · gGoal과 같은 식 */
function toStore(){ const y=new Date().getFullYear(), birth=`${A.by}-07-01`, bd=new Date(birth), now=new Date();
  let age=now.getFullYear()-bd.getFullYear(); if(now<new Date(now.getFullYear(),6,1))age--;
  const per=Math.min(A.per,A.long||A.per), wk=Math.round(A.freq*per*10)/10;
  const at=d=>{ const x=new Date(); x.setDate(x.getDate()+d); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
  const survey={freq:A.freq,per:A.per,long:A.long,wk,rw:A.rd?A.rw:undefined,days:A.days.slice(),twd:A.twd,twe:A.twe,f:{},gpxN:0,novice:A.kind==='start'||(A.freq<=0.5&&!A.rd),at:at(0),easyPace:(A.rd&&A.rt&&A.rk==='easy')?Math.round(A.rt/(A.rd/1000)):null};
  const prof={nick:'',by:A.by,birth,sex:A.sex,age,w:null,rhr:A.rhr||null,hrmaxSrc:'estimated',hrmax:Math.round(208-0.7*age),race:A.rd&&A.rt&&A.rk!=='easy'?{m:A.rd,sec:A.rt,kind:A.rk,src:'survey',at:at(-7*(+A.rw||0))}:null};
  let goal;
  if(A.kind==='start') goal={kind:'start',st:{can:A.stCan||0,why:A.stWhy||1,sym:A.stSym||1},date:null};
  else goal={kind:A.kind,m:needDist()?A.m:10000,sec:A.kind==='pace'?(A.pk?Math.round(A.pk*(A.m/1000)):null):A.kind==='race'?A.sec:null,perKm:A.kind==='pace'?A.pk:null,date:A.date||null};
  return {survey,prof,goal}; }
function loadEngine(){ return new Promise((ok,no)=>{ if(GJ.planRun)return ok(); const s=document.createElement('script'); s.src='/assets/plan-engine.js?v='+(GJ.AV||'1'); s.onload=ok; s.onerror=no; document.head.appendChild(s); }); }
const TC={recovery:'#3A86C8',easy:'#22A06B',long:'#128A7A',marathon:'#6E4BC1',mp:'#6E4BC1',threshold:'#F08A24',tempo:'#F08A24',interval:'#E0473C',reps:'#B5306B',repetition:'#B5306B',tt:'#5B2D86',race:'#24132F',rw:'#22A06B',walkrun:'#22A06B',runwalk:'#22A06B',check:'#3A86C8'};
const TN={recovery:'회복',easy:'이지런',long:'LSD',threshold:'템포',interval:'인터벌',reps:'레페티션',tt:'TT',rw:'걷기+달리기',runwalk:'걷기+달리기',check:'상태 체크'};
let R=null;
async function build(){ const out=$('pres'); out.hidden=false; out.innerHTML='<div class="pload">앱과 같은 방식으로 스케줄을 짜는 중이에요…</div>'; out.scrollIntoView({behavior:'smooth'});
  try{ await loadEngine(); const st=toStore(); R=GJ.planRun(st); R.st=st; result(); }
  catch(e){ out.innerHTML='<div class="pwarn">스케줄을 만들지 못했어요 · 답을 다시 확인해 주세요 ('+esc(e.message||e)+')</div>'; } }
/* 2026-12-14 버그: 날짜를 toISOString(세계 표준시)으로 바꿔 한국 시각에서 하루씩 앞당겨짐 → 요일 칸이 하루 밀리고 일요일 훈련이 표에서 빠짐. 이 기기 시각 그대로 씀 */
const ymdL=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function weekMon(ds){ const d=new Date(ds+'T00:00:00'); d.setDate(d.getDate()-((d.getDay()+6)%7)); return ymdL(d); }
function addD(ds,n){ const d=new Date(ds+'T00:00:00'); d.setDate(d.getDate()+n); return ymdL(d); }
function phase(mon){ const g=R.goal; if(!g||!g.m||!g.date)return ''; const tw=g.m>=42000?3:2, wtr=Math.round((Date.parse(weekMon(g.date)+'T00:00:00')-Date.parse(mon+'T00:00:00'))/6048e5); return wtr<0?'':wtr<tw?'줄이기':wtr<tw+5?'실전':wtr<tw+10?'강화':'기초'; }
function rows(){ const L=R.all.filter(x=>x.type!=='off'), W={}; L.forEach(x=>{ const m=weekMon(x.d); (W[m]=W[m]||[]).push(x); });
  const g=R.goal; if(g&&g.date&&g.m){ const m=weekMon(g.date); (W[m]=W[m]||[]).push({d:g.date,t:`대회 ${({5000:'5km',10000:'10km',21097:'하프',42195:'풀코스'})[g.m]||(g.m/1000+'km')}${g.sec?' · 목표 '+clk(g.sec):''}`,type:'race',dist:g.m/1000,_race:1}); }
  /* 2026-12-14 주 번호를 달력 기준으로 — 초보자는 엔진이 앞 4주(걷기+달리기 단계)만 짜고 다음은 앱이 결과를 보고 이어 짜서, 훈련 있는 주만 세면 '기간 5주'·대회 '5주'로 틀리게 나왔음. 빈 주는 gap으로 채움 */
  { const ks=Object.keys(W).sort(); if(ks.length){ for(let m=ks[0];m<ks[ks.length-1];m=addD(m,7)) if(!W[m])W[m]=[]; } }
  return Object.keys(W).sort().map((m,i)=>({mon:m,no:i+1,gap:!W[m].length,list:W[m],km:Math.round(W[m].filter(x=>!x._race).reduce((a,x)=>a+(+x.dist||0),0)*10)/10,min:Math.round(W[m].reduce((a,x)=>a+(x.rw&&x.rw.totSec?x.rw.totSec/60:0),0)),ph:phase(m)})); }
/* 2026-12-14 사용자 선택 가안(주별 펼침 카드) — 1주차만 자세히 펼치고 나머지 주는 요약 줄만(열지 않음). 모든 주 상세는 가지런 앱에서
   훈련마다: 구간 막대 · 구간별 거리·1km 속도·심박 · 하는 일·뛰는 법·신경 쓰지 않아도 되는 것·근거 (앱 훈련 원리 TYPES 그대로) */
const PHC={'기초':'#3FA37A','강화':'#2B7BB9','실전':'#7A55B8','줄이기':'#C9661F','대회':'#24132F'};
const PGOAL={'기초':'천천히 오래 · 몸(힘줄·뼈)을 달리기에 맞추기','강화':'거리를 늘리고 템포로 1시간 버틸 속도 키우기','실전':'가장 긴 거리·대회 속도에 익숙해지기','줄이기':'거리는 줄이고 속도는 유지 · 피로 빼기','대회':'대회 주 · 짧게 뛰고 푹 쉬기'};
const DOWK=['일','월','화','수','목','금','토'];
const mdK=ds=>{ const d=new Date(ds+'T00:00:00'); return (d.getMonth()+1)+'.'+d.getDate(); };
function result(){ const W=rows(), g=R.goal, fz=R.fz, out=$('pres'), TY=(R.E&&R.E.TYPES)||{};
  const nm=(GOALS.find(x=>x[0]===g.kind)||[])[1]||'', dist=g.m?({5000:'5km',10000:'10km',21097:'하프',42195:'풀코스'})[g.m]:'';
  const byMin=W.every(w=>!w.km)&&W.some(w=>w.min), val=w=>byMin?w.min:w.km, unit=byMin?'분':'km', mx=Math.max(...W.map(val),1), tot=Math.round(W.reduce((a,w)=>a+val(w),0));
  const runs=R.all.filter(x=>x.type!=='off'), longest=Math.max(0,...runs.map(x=>+x.dist||0));
  const vt={already:'지금 실력으로 이미 닿는 목표예요',ok:'남은 기간이면 닿을 수 있는 목표예요',maybe:'조금 빠듯한 목표예요',short:'남은 기간에 닿기 어려운 목표예요 — 앱은 기간·목표를 함께 다시 정해 줘요'}[fz&&fz.verdict]||'';
  const warn=(R.plan.why||[]).filter(x=>/⚠/.test(x));
  const tcol=x=>x._race?'#24132F':(TY[x.type]&&TY[x.type].col)||TC[x.type]||'#5B2D86';
  const tnm=x=>x._race?'대회':(TY[x.type]&&TY[x.type].nm)||TN[x.type]||'';
  const isEasy=n=>/웜업|쿨다운|레스트|걷기/.test(n);
  const hz=(x,gg)=>{ const t=TY[x.type]; if(isEasy(gg.nm))return '걷듯 천천히'; if(t&&t.noHR)return t.primaryLabel||''; if(t&&t.hrZone)return '심박 '+(t.hrZone[0]?t.hrZone[0]+'~':'~')+t.hrZone[1]; return ''; };
  const segs=x=>{ let prev=0; return (x.segs||[]).map(gg=>{ const km=Math.max(0,Math.round(((+gg.to||0)-prev)*100)/100); prev=+gg.to||prev; const len=gg.end==='time'?(gg.sec>=60?Math.round(gg.sec/60)+'분':gg.sec+'초'):(km>=1?km+'km':Math.round(km*1000)+'m'); const pc=gg.ptxt?gg.ptxt:gg.pace?`1km ${mmss(gg.pace[0])}~${mmss(gg.pace[1])}`:(gg.end==='time'?(/달리기/.test(gg.nm)?'말할 수 있을 만큼':'편하게 걷기'):'편하게'); return {nm:gg.nm,len,pc,hz:hz(x,gg),w:gg.end==='time'?(+gg.sec||60):km,hard:gg.hard||/달리기/.test(gg.nm)&&gg.end==='time'}; }); };
  const day=x=>{ if(x._race)return `<div class="sdh"><span class="schip" style="background:#24132F">대회</span><b>${esc(x.t)}</b><span class="stot">${x.dist}km</span></div><p class="srest">대회 날 · 그동안 한 훈련 그대로 · 처음 5km는 계획보다 조금 천천히</p>`;
    const t=TY[x.type]||{}, S=segs(x), sw=S.reduce((a,s)=>a+s.w,0)||1,
      /* 걷기+달리기는 같은 줄이 되풀이돼 길어짐 → 표는 '걷기로 시작 · 뛰기 1분 × 5(사이 걷기 2분) · 걷기로 마무리' 세 줄로(막대는 그대로 자세히) */
      SR=(x.rw&&x.rw.sum&&S.length>4)?[S[0],{nm:'뛰기 · 걷기 반복',len:Math.round((x.rw.totSec-(S[0].w+S[S.length-1].w))/60)+'분',pc:x.rw.sum.split(' · ')[0],hz:'말할 수 있을 만큼 천천히'},S[S.length-1]]:S, totT=x.rw&&x.rw.totSec?Math.round(x.rw.totSec/60)+'분':(x.dist?x.dist+'km':'');
    return `<div class="sdh"><span class="schip" style="background:${tcol(x)}">${esc(tnm(x))}</span><b>${esc(x.t)}</b><span class="stot">총 ${totT}</span></div>
    <div class="sbar">${S.map(s=>`<i style="width:${Math.max(1.5,s.w/sw*100).toFixed(1)}%;background:${isEasy(s.nm)?'#D9CDE6':tcol(x)}" title="${esc(s.nm)}"></i>`).join('')}</div>
    <div class="ssg"><div class="sg h"><span>구간</span><span>거리·시간</span><span>속도</span><span>심박·느낌</span></div>${SR.map(s=>`<div class="sg"><span><b>${esc(s.nm)}</b></span><span>${s.len}</span><span>${esc(s.pc)}</span><span>${esc(s.hz)}</span></div>`).join('')}</div>
    <div class="sexp"><div><b>이 훈련이 하는 일</b>${esc(t.develops||'')}</div><div><b>이렇게 뛰어요</b>${esc((t.primaryLabel||'')+(x.note?' · '+x.note:''))}</div><div><b>신경 쓰지 않아도 돼요</b>${esc(t.ignore||'—')}</div></div><p class="ssrc">근거 · ${esc(t.src||'')}</p>`; };
  const used=[...new Set(runs.map(x=>x.type))].filter(k=>TY[k]);
  const phs=[]; W.forEach(w=>{ const p=w.list.some(x=>x._race)?'대회':w.ph; const l=phs[phs.length-1]; if(l&&l.p===p)l.n++; else phs.push({p,n:1,from:w.no}); });
  const w1=W[0];
  out.innerHTML=`<div class="prh"><div><small>${esc(nm)}${dist?' · '+dist:''}${g.date?' · '+g.date.replace(/-/g,'.'):''}</small><h2>내 훈련 스케줄</h2><div class="skv"><span>기간<b>${W.length}주</b></span><span>달리기<b>${runs.length}번</b></span><span>모두<b>${tot.toLocaleString('ko-KR')}${unit}</b></span>${longest?`<span>가장 긴 날<b>${longest}km</b></span>`:''}</div>${vt?`<p>${esc(vt)}</p>`:''}</div><div class="pdl"><button type="button" data-dl="png">그림으로 받기</button><button type="button" data-dl="csv">엑셀(CSV)로 받기</button><button type="button" data-dl="print">인쇄 · PDF</button></div></div>
  <p class="sagree">동의함 · 훈련 스케줄은 공식 연구·논문·통계를 바탕으로 프로그램이 제안하는 것입니다. 훈련으로 인한 책임은 본인에게 있습니다.</p>
  <div class="ccard"><h3>${W.length}주 흐름 · ${byMin?'주별 운동 시간':'주별 거리'}</h3>${phs.some(p=>p.p)?`<div class="sph">${phs.map(p=>`<div style="flex:${p.n};background:${PHC[p.p]||'#8E6BB0'}">${p.p||''} ${p.from}${p.n>1?'~'+(p.from+p.n-1):''}주</div>`).join('')}</div>`:''}
   <div class="swk">${W.map(w=>{ const p=w.list.some(x=>x._race)?'대회':w.ph; return `<div title="${w.no}주 ${val(w)}${unit}"><em>${val(w)||''}</em><i style="height:${(w.gap?0:Math.max(3,val(w)/mx*100)).toFixed(0)}%;background:${PHC[p]||'#8E6BB0'}"></i><span>${w.no}</span></div>`; }).join('')}</div>
   <p class="cnote">막대 = 그 주에 ${byMin?'걷고 달리는 시간':'달리는 거리(웜업·쿨다운 포함)'} · 3주 늘리고 1주 줄여요${phs.some(p=>p.p==='줄이기')?' · 마지막 주들은 거리를 줄이고 속도는 유지(Bosquet 2007 메타분석, A)':''}</p></div>
  ${warn.length?`<div class="pwarn">${warn.map(x=>esc(x.replace(/^⚠\s*/,''))).join('<br>')}</div>`:''}
  <div class="ccard"><h3>훈련 종류 · 속도 · 심박</h3><div class="slg">${used.map(k=>{ const t=TY[k], s=runs.find(x=>x.type===k), gg=(s.segs||[]).find(v=>!isEasy(v.nm)&&v.pace); return `<div><span class="sc" style="background:${t.col}"></span><b>${esc(t.nm)}</b><small>${esc(t.desc||'')}</small><em>${gg?'1km '+mmss(gg.pace[0])+'~'+mmss(gg.pace[1]):(k==='tt'?'힘껏':esc(t.primaryLabel||''))}${t.hrZone&&!t.noHR?' · 심박 '+(t.hrZone[0]||'')+'~'+t.hrZone[1]:''}</em><p>${esc(t.develops||'')}</p><small class="ssrc">${esc(t.src||'')}</small></div>`; }).join('')}</div>
   <p class="cnote">속도는 입력한 기록으로 계산(Daniels VDOT) · 심박은 최대 심박 추정(208 − 0.7 × 나이, Tanaka 2001) 기준 · 앱은 4주마다 TT로 다시 맞춰요</p></div>
  <div class="ccard"><h3>주별 일정</h3>
   <div class="sacc on"><div class="ssum"><div><b>${w1.no}주차</b><small>${mdK(w1.mon)}~${mdK(addD(w1.mon,6))}</small></div><div>${w1.ph?`<span class="spz" style="background:${PHC[w1.ph]}">${w1.ph}</span> `:''}<span class="sgoal">${esc(w1.ph?PGOAL[w1.ph]:'이번 주 할 일')}</span></div><div class="skm">${val(w1)}${unit}<small>${w1.list.filter(x=>!x._race).length}번</small></div></div>
    ${[0,1,2,3,4,5,6].map(j=>{ const ds=addD(w1.mon,j), xs=w1.list.filter(x=>x.d===ds), d=new Date(ds+'T00:00:00'); return `<div class="sday"><div class="sdd">${DOWK[d.getDay()]}<small>${mdK(ds)}</small></div><div>${xs.length?xs.map(day).join(''):'<p class="srest">쉬는 날 · 쉴 때 실력이 붙어요</p>'}</div></div>`; }).join('')}</div>
   ${W.slice(1).filter((w,i,a)=>!(w.gap&&i>0&&a[i-1].gap)).map(w=>{ if(w.gap){ let e=w; for(const z of W){ if(z.no>w.no&&z.gap&&z.no===e.no+1)e=z; } return `<div class="sacc"><div class="ssum"><div><b>${w.no===e.no?w.no:w.no+'~'+e.no}주차</b><small>${mdK(w.mon)}~${mdK(addD(e.mon,6))}</small></div><div><span class="sgoal">앞 주 결과(쉬웠음·적당·힘듦)를 보고 가지런 앱이 이어서 짜요</span></div><div class="skm">—</div></div></div>`; } const p=w.list.some(x=>x._race)?'대회':w.ph; return `<div class="sacc"><div class="ssum"><div><b>${w.no}주차</b><small>${mdK(w.mon)}~${mdK(addD(w.mon,6))}</small></div><div>${p?`<span class="spz" style="background:${PHC[p]}">${p}</span> `:''}<span class="sgoal">${w.list.filter(x=>!x._race).map(x=>esc(tnm(x))).join(' · ')}${w.list.some(x=>x._race)?(w.list.some(x=>!x._race)?' · ':'')+'대회 '+w.list.find(x=>x._race).dist+'km':''}</span></div><div class="skm">${(()=>{ const rc=w.list.find(x=>x._race); return val(w)?val(w)+unit:(rc?'대회 '+rc.dist+'km':'0'+unit); })()}<small>${w.list.filter(x=>!x._race).length?w.list.filter(x=>!x._race).length+'번':''}${w.list.some(x=>x._race)&&val(w)?' + 대회':''}</small></div></div></div>`; }).join('')}
   <div class="smore"><div class="sbr"><img src="/img/brand/gaji-icon-192.png" alt="" width="40" height="40"><span>${esc(GJ.BRAND.name)}</span></div><em class="sslg">${esc(GJ.BRAND.slogan)}</em><b>2주차부터 하루하루 상세 일정은 가지런 앱에서</b><span>앱은 이 스케줄로 달리는 동안 속도·심박을 바로 말해 주고, 뛴 결과를 보고 다음 훈련을 다시 맞춰 줘요 · ${esc(GJ.BRAND.beta)}</span><a href="${GJ.OPEN?GJ.KAKAO:'/guide/install/'}">${GJ.OPEN?'● 카톡으로 앱 출시 소식 받기':'가지런 앱 설치 안내 ›'}</a></div></div>`;
  out.querySelector('.pdl').onclick=e=>{ const b=e.target.closest('[data-dl]'); if(!b)return; const k=b.dataset.dl; if(k==='csv')dlCSV(W); else if(k==='png')dlPNG(W); else window.print(); }; }
function fname(ext){ return 'gajirun_plan_'+ymdL(new Date())+'.'+ext; }   /* 2026-12-14 한글 파일 이름은 브라우저에 따라 'download'로 바뀌어 받아짐(시험에서 확인) → 영문 */
function dl(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500); }
/* 2026-12-14 엑셀 '종류' 칸에 영어 내부 이름(race 등)이 그대로 나오던 것 → 대회는 '대회', 나머지는 화면과 같은 이름(엔진 TYPES.nm) */
/* 걷기+달리기·상태 체크는 거리가 없어 0km로 적히던 것 → 거리 칸 비우고 시간(분) */
function mins(x){ const t=x.rw&&x.rw.totSec?x.rw.totSec:(x.segs||[]).reduce((a,g)=>a+(g.sec||0),0); return t>0?Math.round(t/60):''; }
function tName(t){ if(t==='race')return '대회'; const TY=(R&&R.E&&R.E.TYPES)||{}; return TN[t]||(TY[t]&&TY[t].nm)||t; }
function dlCSV(W){ const q=s=>'"'+String(s).replace(/"/g,'""')+'"', L=[['주','시기','날짜','요일','훈련','종류','거리(km)','시간(분)'].map(q).join(',')];
  W.forEach(w=>w.list.slice().sort((a,b)=>a.d<b.d?-1:1).forEach(x=>L.push([w.no,w.ph,x.d,DOWS[(new Date(x.d+'T00:00:00').getDay()+6)%7],x.t,tName(x.type),x.dist>0?x.dist:'',mins(x)].map(q).join(','))));
  dl(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv'}),fname('csv')); }
function dlPNG(W){ const cw=180, hw=110, rh=64, top=150, w=hw+cw*7+100, h=top+rh*W.length+90, c=document.createElement('canvas'), s=2; c.width=w*s; c.height=h*s; const x=c.getContext('2d'); x.scale(s,s);
  const F='"Noto Sans KR",system-ui,sans-serif'; x.fillStyle='#F6F2FA'; x.fillRect(0,0,w,h);
  x.fillStyle='#3B1A5C'; x.fillRect(0,0,w,110); x.fillStyle='#fff'; x.font='800 30px '+F; x.fillText('내 훈련 스케줄',30,52); x.font='500 16px '+F; x.fillStyle='#E9DDF6'; { const h=$('pres').querySelector('.prh small'), t=(h?h.textContent:'')+' · '+W.length+'주'; x.fillText(t.slice(0,90),30,84); }   /* 2026-12-14 '.prh p'가 없어(결과 화면 개편) 오류로 멈추던 것 → 머리 작은 글(목표·날짜) */
  x.fillStyle='#24132F'; x.font='800 15px '+F; DOWS.forEach((d,j)=>x.fillText(d,hw+cw*j+10,top-14)); x.fillText('거리',hw+cw*7+10,top-14);
  W.forEach((wk,i)=>{ const y=top+rh*i; x.fillStyle=i%2?'#fff':'#FBF8FD'; x.fillRect(10,y,w-20,rh-4); x.fillStyle='#24132F'; x.font='800 15px '+F; x.fillText(wk.no+'주',20,y+24); x.font='500 12px '+F; x.fillStyle='#72637F'; x.fillText(wk.mon.slice(5).replace('-','.')+(wk.ph?' · '+wk.ph:''),20,y+44);
    if(wk.gap){ x.fillStyle='#72637F'; x.font='500 13px '+F; x.fillText('앞 주 결과를 보고 가지런 앱이 이어서 짜요',hw+16,y+34); }
    DOWS.forEach((d,j)=>{ const ds=addD(wk.mon,j); wk.list.filter(q=>q.d===ds).forEach(q=>{ const X=hw+cw*j+6; x.fillStyle=TC[q.type]||'#5B2D86'; x.fillRect(X,y+8,4,rh-20); x.fillStyle='#24132F'; x.font='800 12px '+F; x.fillText(tName(q.type).slice(0,8),X+10,y+22); x.font='500 12px '+F; const t=q.t.length>18?q.t.slice(0,18)+'…':q.t; x.fillText(t,X+10,y+40); }); });
    x.fillStyle='#5B2D86'; x.font='800 14px '+F; x.fillText(wk.km>0?wk.km+'km':wk.min>0?wk.min+'분':(wk.list.some(q=>q._race)?'대회':'—'),hw+cw*7+10,y+32);   /* 걷기+달리기 주는 0km로 나오던 것 → 분 */ });
  x.fillStyle='#72637F'; x.font='500 13px '+F; x.fillText('가지런하다 gajirun.net · 가지런 앱은 이 스케줄로 실시간 코칭하고 달린 결과로 다음 훈련을 바꿔 줘요',20,h-30);
  const img=new Image(); img.onload=()=>{ x.drawImage(img,w-80,25,56,56); c.toBlob(b=>dl(b,fname('png')),'image/png'); }; img.onerror=()=>c.toBlob(b=>dl(b,fname('png')),'image/png'); img.src='/img/brand/gaji-icon-192.png'; }
GJ.planWizard=()=>{ paint(); };
})();
