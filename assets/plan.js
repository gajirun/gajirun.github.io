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
function tday(n){ const d=new Date(); d.setDate(d.getDate()+(n||0)); return d.toISOString().slice(0,10); }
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
  return Object.keys(W).sort().map((m,i)=>({mon:m,no:i+1,list:W[m],km:Math.round(W[m].filter(x=>!x._race).reduce((a,x)=>a+(+x.dist||0),0)*10)/10,min:Math.round(W[m].reduce((a,x)=>a+(x.rw&&x.rw.totSec?x.rw.totSec/60:0),0)),ph:phase(m)})); }
function result(){ const W=rows(), g=R.goal, P=R.E.PACE||{}, fz=R.fz, out=$('pres');
  const nm=(GOALS.find(x=>x[0]===g.kind)||[])[1]||'', dist=g.m?({5000:'5km',10000:'10km',21097:'하프',42195:'풀코스'})[g.m]:'';
  /* 2026-12-14 버그: 걷기+달리기는 거리가 아니라 시간으로 짜서 거리 0 → '모두 0km'·빈 막대. 거리가 없으면 시간(분)으로 */
  const byMin=W.every(w=>!w.km)&&W.some(w=>w.min), val=w=>byMin?w.min:w.km, unit=byMin?'분':'km', mx=Math.max(...W.map(val),1), tot=Math.round(W.reduce((a,w)=>a+val(w),0));
  const vt={already:'지금 실력으로 이미 닿는 목표예요',ok:'남은 기간이면 닿을 수 있는 목표예요',maybe:'조금 빠듯한 목표예요',short:'남은 기간에 닿기 어려운 목표예요 — 앱은 기간·목표를 함께 다시 정해 줘요'}[fz&&fz.verdict]||'';
  const why=(R.plan.why||[]).filter(x=>!/[⚠]/.test(x)).slice(0,6), warn=(R.plan.why||[]).filter(x=>/⚠/.test(x));
  out.innerHTML=`<div class="prh"><div><small>${esc(nm)}${dist?' · '+dist:''}${g.date?' · '+g.date.replace(/-/g,'.'):''}</small><h2>내 훈련 스케줄</h2><p>${W.length}주 · ${R.all.filter(x=>x.type!=='off').length}번 달리기 · 모두 ${tot.toLocaleString('ko-KR')}${unit}${vt?' · '+vt:''}</p></div><div class="pdl"><button type="button" data-dl="png">그림으로 받기</button><button type="button" data-dl="csv">엑셀(CSV)로 받기</button><button type="button" data-dl="print">인쇄 · PDF</button></div></div>
  <div class="ccard"><h3>${byMin?'주별 운동 시간':'주별 거리'}</h3><div class="pwk">${W.map(w=>`<div title="${w.no}주차 ${val(w)}${unit}"><i style="height:${Math.max(4,val(w)/mx*100).toFixed(0)}%"></i><span>${w.no}</span></div>`).join('')}</div><p class="cnote">막대 = 그 주에 ${byMin?'걷고 달리는 시간':'달리는 거리'} · ${W.some(w=>w.ph)?'기초 → 강화 → 실전 → 줄이기 순서':'3주 늘리고 1주 줄여요'}</p></div>
  ${warn.length?`<div class="pwarn">${warn.map(x=>esc(x.replace(/^⚠\s*/,''))).join('<br>')}</div>`:''}
  <div class="ccard"><h3>전체 스케줄표</h3><div class="ptw"><table class="ptab"><thead><tr><th>주</th>${DOWS.map(d=>`<th>${d}</th>`).join('')}<th>${byMin?'시간':'거리'}</th></tr></thead><tbody>${W.map(w=>`<tr><th><b>${w.no}주</b><small>${w.mon.slice(5).replace('-','.')}~</small>${w.ph?`<em>${w.ph}</em>`:''}</th>${DOWS.map((d,j)=>{ const ds=addD(w.mon,j), xs=w.list.filter(x=>x.d===ds); return `<td>${xs.map(x=>`<div class="pc" style="--c:${TC[x.type]||'#5B2D86'}"><b>${esc(TN[x.type]||'')}</b>${esc(x.t)}</div>`).join('')}</td>`; }).join('')}<td class="pkm">${val(w)}${unit}</td></tr>`).join('')}</tbody></table></div><p class="cnote">칸 이름은 가지런 앱과 같아요 · 날짜는 그 주 월요일</p></div>
  <div class="ccard"><h3>이 스케줄의 기준</h3><ul class="pwhy">${why.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="papp"><img src="/img/brand/gaji-icon-192.png" alt="" width="56" height="56"><div><b>가지런 앱은 이 스케줄로 실시간 코칭해요</b><span>달리는 동안 속도·심박을 보고 바로 말해 주고, 달린 결과를 보고 다음 훈련을 예측해 일정을 바로 바꿔 줘요. 이 표는 오늘 답으로 짠 첫 그림이에요.</span><p class="pnote" style="color:#E9DDF6">지금은 출시 전 베타 테스트 중이에요</p><a href="/guide/install/">가지런 앱 받기 ›</a></div></div>`;
  out.querySelector('.pdl').onclick=e=>{ const b=e.target.closest('[data-dl]'); if(!b)return; const k=b.dataset.dl; if(k==='csv')dlCSV(W); else if(k==='png')dlPNG(W); else window.print(); }; }
function fname(ext){ return '가지런_훈련스케줄_'+new Date().toISOString().slice(0,10)+'.'+ext; }
function dl(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500); }
function dlCSV(W){ const q=s=>'"'+String(s).replace(/"/g,'""')+'"', L=[['주','시기','날짜','요일','훈련','종류','거리(km)'].map(q).join(',')];
  W.forEach(w=>w.list.slice().sort((a,b)=>a.d<b.d?-1:1).forEach(x=>L.push([w.no,w.ph,x.d,DOWS[(new Date(x.d+'T00:00:00').getDay()+6)%7],x.t,TN[x.type]||x.type,x.dist].map(q).join(','))));
  dl(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv'}),fname('csv')); }
function dlPNG(W){ const cw=180, hw=110, rh=64, top=150, w=hw+cw*7+100, h=top+rh*W.length+90, c=document.createElement('canvas'), s=2; c.width=w*s; c.height=h*s; const x=c.getContext('2d'); x.scale(s,s);
  const F='"Noto Sans KR",system-ui,sans-serif'; x.fillStyle='#F6F2FA'; x.fillRect(0,0,w,h);
  x.fillStyle='#3B1A5C'; x.fillRect(0,0,w,110); x.fillStyle='#fff'; x.font='800 30px '+F; x.fillText('내 훈련 스케줄',30,52); x.font='500 16px '+F; x.fillStyle='#E9DDF6'; x.fillText($('pres').querySelector('.prh p').textContent.slice(0,90),30,84);
  x.fillStyle='#24132F'; x.font='800 15px '+F; DOWS.forEach((d,j)=>x.fillText(d,hw+cw*j+10,top-14)); x.fillText('거리',hw+cw*7+10,top-14);
  W.forEach((wk,i)=>{ const y=top+rh*i; x.fillStyle=i%2?'#fff':'#FBF8FD'; x.fillRect(10,y,w-20,rh-4); x.fillStyle='#24132F'; x.font='800 15px '+F; x.fillText(wk.no+'주',20,y+24); x.font='500 12px '+F; x.fillStyle='#72637F'; x.fillText(wk.mon.slice(5).replace('-','.')+(wk.ph?' · '+wk.ph:''),20,y+44);
    DOWS.forEach((d,j)=>{ const ds=addD(wk.mon,j); wk.list.filter(q=>q.d===ds).forEach(q=>{ const X=hw+cw*j+6; x.fillStyle=TC[q.type]||'#5B2D86'; x.fillRect(X,y+8,4,rh-20); x.fillStyle='#24132F'; x.font='800 12px '+F; x.fillText((TN[q.type]||'').slice(0,8),X+10,y+22); x.font='500 12px '+F; const t=q.t.length>18?q.t.slice(0,18)+'…':q.t; x.fillText(t,X+10,y+40); }); });
    x.fillStyle='#5B2D86'; x.font='800 14px '+F; x.fillText(wk.km+'km',hw+cw*7+10,y+32); });
  x.fillStyle='#72637F'; x.font='500 13px '+F; x.fillText('가지런하다 gajirun.net · 가지런 앱은 이 스케줄로 실시간 코칭하고 달린 결과로 다음 훈련을 바꿔 줘요',20,h-30);
  const img=new Image(); img.onload=()=>{ x.drawImage(img,w-80,25,56,56); c.toBlob(b=>dl(b,fname('png')),'image/png'); }; img.onerror=()=>c.toBlob(b=>dl(b,fname('png')),'image/png'); img.src='/img/brand/gaji-icon-192.png'; }
GJ.planWizard=()=>{ paint(); };
})();
