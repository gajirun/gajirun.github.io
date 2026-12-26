/* 가지런 랭킹 — 실제 자료 (2026-12-14 사용자: '가짜를 가져오지 말고 실제 데이터'· 방식: 관리자가 모아 올림)
   자료: Firestore catalog/ranking — 관리자 페이지를 열 때 '소개(runnerShow)'에 동의한 회원만 모아 씀.
   모양(분야 카드·기간 단추·전체 목록)은 고른 B안 그대로, 숫자만 실제 값. 자료가 없으면 빈 칸 안내(가짜 숫자 없음) */
/* 2026-12-14 코스·땅 넓이는 기간별로 자르면 비어 보여서(그 주에 새로 올린 코스·새로 넓힌 땅만 셈) 기준 시각까지 쌓인 값으로 순위를 매김 — '있을텐데요' */
const CAT=[['mile','러닝 마일리지','km',1],['lv','등급','',0],['crs','코스','',0],['land','땅 넓이','km²',0],['streak','연속 달리기','회',0]];
const PER=[['wk','이번 주'],['mo','이번 달'],['yr','올해'],['all','전체']]; let per=0;
GJ.RK=null;
/* 2026-12-14 사용자 지정: '순위는 매주 월요일 5시 기준' · 지난주를 볼 수 있는 페이징 · 순위 변동(상승 +3, 하락 1)
   관리자가 월요일 05:00(한국 시각)마다 끊어 최근 8주 순위를 weeks[0..7]에 올림. wk=0 이 가장 최근 */
let wk=0; GJ.rkHooks=[];
const rkW=()=>{ const W=GJ.RK&&GJ.RK.weeks; return Array.isArray(W)&&W.length?W:null; };
const rkCats=()=>{ const W=rkW(); return W?(W[wk]&&W[wk].cats)||{}:(GJ.RK&&GJ.RK.cats)||{}; };
const rkB=()=>{ const W=rkW(); return W&&W[wk]?W[wk].b:(GJ.RK&&GJ.RK.b)||''; };
const rkLive=()=>{ const W=rkW(); return !!(W&&W[wk]&&W[wk].live); };
const rkDt=(ymd,add)=>{ const d=new Date(ymd+'T12:00:00'); d.setDate(d.getDate()+(add||0)); return d; };
const rkMD=d=>`${d.getMonth()+1}.${d.getDate()}`;
/* 기간 단추 이름을 기준 주에 맞춤: 그 주(월~일) · 그 달 · 그 해 · 전체 */
const rkPerLab=()=>{ const b=rkB(); if(!b){ PER[0][1]='이번 주'; PER[1][1]='이번 달'; PER[2][1]='올해'; return; } const e=rkDt(b,-1), s=rkDt(b,-7);
  if(rkLive()){ const t=rkDt(GJ.today()); PER[0][1]='이번 주'; PER[1][1]=`${t.getMonth()+1}월`; PER[2][1]=`${t.getFullYear()}년`; PER[3][1]='전체'; return; }
  PER[0][1]=`주간 ${rkMD(s)}~${rkMD(e)}`; PER[1][1]=`${e.getMonth()+1}월`; PER[2][1]=`${e.getFullYear()}년`; PER[3][1]='전체'; };
const rkPick=()=>{ try{ const m=rkCats().mile; if(m&&!(Array.isArray(m[PER[per][0]])&&m[PER[per][0]].length)){ const i=PER.findIndex(p=>Array.isArray(m[p[0]])&&m[p[0]].length); if(i>=0)per=i; } }catch(e){} };
/* 2026-12-26 사용자: '실시간으로 자동으로' — 맨 앞 '지금 순위'는 회원 합계 rank_live/{uid}(앱이 달리기를 저장하면 바로 올림)와 코스(courses)를 열 때마다 읽어 여기서 매긴다.
   월요일 05:00 순위(weeks)는 그 뒤로 넘겨 본다. 변동은 가장 최근 월요일 순위와 비교. rank_live를 못 읽으면 모아 둔 회원별 표(members)로 대신한다 */
const RK_LV=[['그라운드',0]].concat([['씨',[30,60,100]],['잎',[150,200,300]],['꽃',[400,500,600]],['열매',[800,1000,1250]],['달',[1500,2000,2500]],['별',[3000,4000,5000]],['가지',[6000,7500,9000]]].flatMap(([ko,km])=>['동','은','금'].map((m,x)=>[m+ko,km[x]])),[['크리스탈 가지',10000]]);
const rkR1=v=>Math.round((+v||0)*10+1e-9)/10, rkYmd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const rkMonOf=ymd=>{ const d=rkDt(ymd); d.setDate(d.getDate()-((d.getDay()+6)%7)); return rkYmd(d); };
function rkBuild(R,L,C){ const t=GJ.today(), mon=rkMonOf(t), W=(R.weeks||[]).filter(w=>!w.live), prev=(W[0]&&W[0].cats)||{};
  if(L&&L.length) R.members=L.filter(x=>x&&x.n&&+x.all>0).map(x=>{ const all=rkR1(x.all), nx=RK_LV.find(q=>q[1]>all), k=o=>rkR1(o); let lv=RK_LV[0][0]; RK_LV.forEach(q=>{ if(all>=q[1])lv=q[0]; });
      return {n:String(x.n),lv,wk:k((x.wk||{})[mon]),mo:k((x.mo||{})[t.slice(0,7)]),yr:k((x.yr||{})[t.slice(0,4)]),all,w8:[7,6,5,4,3,2,1,0].map(i=>k((x.wk||{})[rkYmd(rkDt(mon,-7*i))])),next:nx?{n:nx[0],left:rkR1(nx[1]-all)}:null,runs:+x.cnt||0,land:+x.land||0,_a:+x.all}; }).sort((a,b)=>b._a-a._a);
  else if(R.at&&R.members){ const at=new Date(+R.at+9*36e5).toISOString().slice(0,10); R.members=R.members.map(m=>Object.assign({},m,{wk:rkMonOf(at)===mon?m.wk:0,mo:at.slice(0,7)===t.slice(0,7)?m.mo:0,yr:at.slice(0,4)===t.slice(0,4)?m.yr:0})); }
  const M=R.members||[], sum=k=>rkR1(M.reduce((a,m)=>a+(+m[k]||0),0)), by=(k,p)=>M.filter(m=>+m[k]>0).slice().sort((a,b)=>b[k]-a[k]).map(m=>({n:m.n,lv:m.lv,v:m[k]}));
  R.n=M.length; R.tot={wk:sum('wk'),mo:sum('mo'),yr:sum('yr'),all:sum('all')};
  const crs=k=>C.length?C.filter(c=>c.name&&+c[k]>0).map(c=>({n:String(c.name),lv:'',v:+c[k]})).sort((a,b)=>b.v-a.v).slice(0,50):((prev[k==='likes'?'crs':'crsr']||{}).all||[]).map(e=>({n:e.n,lv:'',v:e.v}));
  const cats={mile:{wk:by('wk'),mo:by('mo'),yr:by('yr'),all:by('all')},lv:{all:M.map(m=>({n:m.n,lv:m.lv,v:m.lv}))},land:{all:by('land')},streak:{all:by('runs')},crs:{all:crs('likes')},crsr:{all:crs('runs')}};
  Object.keys(cats).forEach(c=>Object.keys(cats[c]).forEach(q=>{ const pm={}; ((prev[c]||{})[q]||[]).forEach((e,i)=>pm[e.n]=i+1); cats[c][q].forEach((e,i)=>{ const p=pm[e.n]; e.mv=p?(p>i+1?['up',p-i-1]:p<i+1?['dn',i+1-p]:['eq',0]):['nw',0]; }); }));
  if(M.length)R.weeks=[{b:rkYmd(rkDt(mon,7)),live:true,cats}].concat(W); R.liveAt=Date.now(); return R; }
let rkBusy=null;
const rkFetch=()=>rkBusy||(rkBusy=Promise.all([GJ.doc('catalog/ranking').catch(()=>null),GJ.col('rank_live').catch(()=>null),GJ.courses().catch(()=>[])]).then(([R,L,C])=>(R||(L&&L.length))?rkBuild(R||{weeks:[]},L,C||[]):null).catch(e=>{ console.warn('랭킹',e); return null; }).finally(()=>{ rkBusy=null; }));
/* 열어 둔 채 두어도 5분마다, 다른 화면에 갔다 오면(1분 지났으면) 다시 읽어 바꾼다. 보고 있던 주·기간은 그대로 */
const rkAgain=async min=>{ if(!GJ.RK||document.hidden||Date.now()-(GJ.RK.liveAt||0)<min)return; const R=await rkFetch(); if(!R)return; GJ.RK=R; rkPerLab(); GJ.rkHooks.forEach(f=>{ try{ f(1); }catch(e){} }); };
document.addEventListener('visibilitychange',()=>rkAgain(6e4)); setInterval(()=>rkAgain(29e4),3e5);
GJ.rankLoad=async()=>{ if(GJ.RK)return GJ.RK; GJ.RK=await rkFetch();
  /* 첫 화면 기간: 그 주에 기록이 없으면 기록이 있는 기간으로 연다 (2026-12-14 '러닝 마일리지가 없다는 게 말이 되냐') */
  per=0; rkPerLab(); rkPick(); return GJ.RK; };
const rkSetWk=i=>{ const W=rkW(); if(!W)return; wk=Math.max(0,Math.min(W.length-1,i)); rkPerLab(); rkPick(); GJ.rkHooks.forEach(f=>{ try{ f(); }catch(e){} }); };
document.addEventListener('click',e=>{ const b=e.target.closest('button[data-wk]'); if(!b||b.disabled)return; e.preventDefault(); e.stopPropagation(); rkSetWk(+b.dataset.wk); },true);
const rkBasisTxt=()=>{ if(rkLive())return '지금'; const b=rkB(); if(!b)return '매주 월요일 05:00 기준'; const d=rkDt(b); return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}(월) 05:00 기준`; };
/* 지난주 넘겨 보기 */
const rkPager=()=>{ const W=rkW(); if(!W)return ''; const b=rkB(), s=rkDt(b,-7), e=rkDt(b,-1);
  if(rkLive())return `<div class="rkpg"><button type="button" data-wk="1" ${W.length<2?'disabled':''}>‹ 지난주</button><div class="rkpgm"><b>지금 순위</b><small>${rkMD(s)}(월)부터 ${rkAt()}까지의 기록</small></div><button type="button" disabled>다음 주 ›</button></div>`;
  return `<div class="rkpg"><button type="button" data-wk="${wk+1}" ${wk>=W.length-1?'disabled':''}>‹ 지난주</button><div class="rkpgm"><b>${rkBasisTxt()}</b><small>${W[0].live?(wk===1?'가장 최근 월요일 순위 · ':`${wk-1}주 전 순위 · `):wk===0?'가장 최근 순위 · ':`${wk}주 전 순위 · `}${rkMD(s)}(월)~${rkMD(e)}(일) 기록 반영</small></div><button type="button" data-wk="${wk-1}" ${wk<=0?'disabled':''}>${wk===1&&W[0].live?'지금 순위':'다음 주'} ›</button></div>`; };
/* 집계 기준 — 잘 보이는 곳 */
const rkCrit=()=>`<div class="rkcr"><h3>달리기를 저장하면 지금 순위가 바로 바뀝니다.</h3><p>지금 순위는 이 페이지를 열 때마다 새로 읽어요. 순위 변동은 가장 최근 월요일 05:00(한국 시각) 순위와 비교한 결과예요. 지난 순위는 매주 월요일 05:00까지의 기록으로 정하고, '‹ 지난주'로 넘겨 볼 수 있어요.</p><ul>
<li><b>러닝 마일리지</b> 가지런 앱이 GPS로 기록한 달리기 거리의 합(주간·월·연·전체 중 골라 보기). 직접 입력·가져온 기록은 빼고, 사람이 뛸 수 없을 만큼 빠른 구간도 뺍니다.</li>
<li><b>등급</b> 지금까지 달린 전체 거리로 정한 등급 순서.</li>
<li><b>코스 달린 횟수</b> 가지런 러너들이 그 코스를 달린 횟수(앱에서 등록 코스를 뛴 기록을 저장할 때마다 1회).</li>
<li><b>코스 좋아요</b> 순위 시각까지 회원이 올린 코스가 받은 좋아요 수(전체).</li>
<li><b>땅 넓이</b> 순위 시각까지 달려서 넓힌 땅 전체의 넓이(km²).</li>
<li><b>연속 달리기</b> 순위 시각까지 가지런 앱으로 달린 횟수를 모두 더한 값(누적 횟수). 직접 입력·가져온 기록은 빼요.</li>
<li><b>대상</b> 앱에서 '러너 소개'에 동의한 회원만 보입니다.</li></ul>
<div class="rkmvk"><i class="kp"><span class="mv up">▲3 상승</span> 지난주보다 3계단 오름</i> <i class="kp"><span class="mv dn">▼1 하락</span> 1계단 내림</i> <i class="kp"><span class="mv nw">새로 진입</span> 비교하는 순위에 없음</i> <i class="kp"><span class="mv eq">변동 없음</span></i></div></div>`;
const rkL=c=>{ const D=rkCats()[c[0]]; if(!D)return []; const a=c[3]?D[PER[per][0]]:(D.all||D); return Array.isArray(a)?a:[]; };
const rkE=(c,i)=>rkL(c)[i]||null;
const rkUnt=s=>rkLive()?s.replace('기준 시각까지','지금까지').replace('기준 시각의','지금'):s;
const perBar=c=>c[3]?`<div class="rper">${PER.map((p,i)=>`<button type="button" data-p="${i}" class="${i===per?'on':''}">${p[1]}</button>`).join('')}</div>`:`<div class="rper"><span>${rkUnt(({lv:'기준 시각의 등급',crs:'기준 시각까지 받은 좋아요 전체',crsr:'기준 시각까지 러너들이 달린 횟수 전체',land:'기준 시각까지 넓힌 땅 전체',streak:'기준 시각까지 달린 횟수 전체'})[c[0]])}</span></div>`;
const mvH=m=>!m?'<span class="mv eq">변동 없음</span>':m[0]==='up'?`<span class="mv up">▲${m[1]} 상승</span>`:m[0]==='dn'?`<span class="mv dn">▼${m[1]} 하락</span>`:m[0]==='nw'?'<span class="mv nw">새로 진입</span>':'<span class="mv eq">변동 없음</span>';
const mvO=(c,i)=>{ const e=rkE(c,i); return e&&e.mv||['eq',0]; };
const lvO=(c,i)=>{ const e=rkE(c,i); return e&&e.lv||''; };
const fv=(c,i)=>{ const e=rkE(c,i); if(!e)return ''; const v=e.v;
  if(c[0]==='lv')return v; if(c[0]==='crs')return `좋아요 ${(+v||0).toLocaleString('ko-KR')}개`; if(c[0]==='crsr')return `${(+v||0).toLocaleString('ko-KR')}회`;
  if(c[0]==='land')return (+v||0).toLocaleString('ko-KR',{maximumFractionDigits:3})+c[2];
  return (typeof v==='number'?v.toLocaleString('ko-KR'):GJ.esc(String(v)))+c[2]; };
const nm=(c,i)=>{ const e=rkE(c,i); return e?GJ.esc(e.n||''):''; };
const rkAt=()=>{ const t=GJ.RK&&(rkLive()?GJ.RK.liveAt:GJ.RK.at); if(!t)return ''; const d=new Date(t); return `${d.getMonth()+1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; };
const rkHead=()=>GJ.RK?rkPager()+`<div class="rkhd"><span>소개에 동의한 회원 ${(GJ.RK.n||0).toLocaleString('ko-KR')}명 · 순위 변동은 ${rkLive()?'가장 최근 월요일 순위와':'바로 전 주와'} 비교 · ${rkLive()?'읽은 시각':'자료 모은 시각'} ${rkAt()}</span></div>`:`<div class="rkhd"><span>아직 집계한 자료가 없어요</span></div>`;
const rkNone='<div class="rkempty">아직 이 분야에 순위가 없어요 · 소개에 동의한 회원의 기록이 쌓이면 보여요</div>';
function ups(c,compact){ const L=rkL(c).map((e,i)=>({i,m:e.mv||['eq',0]})).filter(x=>x.m[0]==='up').sort((a,b)=>b.m[1]-a.m[1]).slice(0,3);
  if(!L.length)return compact?'<div class="m" style="color:#8A7898">아직 없어요</div>':'';
  if(compact)return L.map(x=>`<div class="m"><i style="background:#E2F3E7;color:#1E7A43">▲</i>${nm(c,x.i)}<span style="color:#1E7A43">▲${x.m[1]} 상승</span></div>`).join('');
  return `<div class="upb"><h4>상승 1·2·3위 — ${rkLive()?'월요일 순위':'바로 전 주'}보다 가장 많이 오른 사람</h4>${L.map((x,k)=>`<div class="ur"><i>${k+1}</i><b style="font-weight:700">${nm(c,x.i)}</b><small>지금 ${x.i+1}위</small><span>▲${x.m[1]} 상승</span></div>`).join('')}</div>`; }
function pod(c){ const n=rkL(c).length; if(!n)return rkNone; return `<div class="pod">${[1,0,2].filter(i=>i<n).map(i=>`<div class="pd p${i+1}"><div class="md">${i+1}</div><b>${nm(c,i)}</b><small>${GJ.esc(lvO(c,i))}</small><div class="v">${fv(c,i)}</div>${mvH(mvO(c,i))}</div>`).join('')}</div>`; }
function list(c,from){ const L=rkL(c); if(!L.length)return rkNone; return `<div class="rkl">${L.slice(from).map((e,j)=>{ const i=j+from; return `<div class="rkr"><em>${i+1}</em><b>${nm(c,i)}<small>${GJ.esc(lvO(c,i))}</small></b><span class="v">${fv(c,i)}</span>${mvH(mvO(c,i))}</div>`; }).join('')}</div>`; }
function top3(c){ const L=rkL(c); if(!L.length)return '<div class="m" style="color:#8A7898">아직 순위가 없어요</div>'; return L.slice(0,3).map((e,k)=>`<div class="m"><i style="background:${['#F2C94C','#DDE3EA','#E7A774'][k]}">${k+1}</i>${nm(c,k)}<span>${fv(c,k)}</span></div>`).join(''); }
