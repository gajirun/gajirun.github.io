/* 가지런 랭킹 — 실제 자료 (2026-12-14 사용자: '가짜를 가져오지 말고 실제 데이터'· 방식: 관리자가 모아 올림)
   자료: Firestore catalog/ranking — 관리자 페이지를 열 때 '소개(runnerShow)'에 동의한 회원만 모아 씀.
   모양(분야 카드·기간 단추·전체 목록)은 고른 B안 그대로, 숫자만 실제 값. 자료가 없으면 빈 칸 안내(가짜 숫자 없음) */
const CAT=[['mile','러닝 마일리지','km',1],['lv','등급','',0],['crs','코스','',1],['land','땅 넓이','km²',1],['streak','꾸준함','주 연속',0]];
const PER=[['wk','이번 주'],['mo','이번 달'],['yr','올해'],['all','전체']]; let per=0;
GJ.RK=null;
GJ.rankLoad=async()=>{ if(GJ.RK)return GJ.RK; try{ GJ.RK=await GJ.doc('catalog/ranking'); }catch(e){ GJ.RK=null; }
  /* 첫 화면 기간: 이번 주에 아직 기록이 없으면(월요일 아침 등) 기록이 있는 기간으로 연다 — 이번 달 → 올해 → 전체 (2026-12-14 '러닝 마일리지가 없다는 게 말이 되냐') */
  try{ const m=GJ.RK&&GJ.RK.cats&&GJ.RK.cats.mile; if(m){ const i=PER.findIndex(p=>Array.isArray(m[p[0]])&&m[p[0]].length); if(i>=0)per=i; } }catch(e){}
  return GJ.RK; };
const rkL=c=>{ const D=GJ.RK&&GJ.RK.cats&&GJ.RK.cats[c[0]]; if(!D)return []; const a=c[3]?D[PER[per][0]]:(D.all||D); return Array.isArray(a)?a:[]; };
const rkE=(c,i)=>rkL(c)[i]||null;
const perBar=c=>c[3]?`<div class="rper">${PER.map((p,i)=>`<button type="button" data-p="${i}" class="${i===per?'on':''}">${p[1]}</button>`).join('')}</div>`:`<div class="rper"><span>${c[0]==='lv'?'지금 등급 기준':'지금까지 이어 온 주 기준'}</span></div>`;
const mvH=m=>!m?'<span class="mv eq">—</span>':m[0]==='up'?`<span class="mv up">▲${m[1]}</span>`:m[0]==='dn'?`<span class="mv dn">▼${m[1]}</span>`:m[0]==='nw'?'<span class="mv nw">새로</span>':'<span class="mv eq">—</span>';
const mvO=(c,i)=>{ const e=rkE(c,i); return e&&e.mv||['eq',0]; };
const lvO=(c,i)=>{ const e=rkE(c,i); return e&&e.lv||''; };
const fv=(c,i)=>{ const e=rkE(c,i); if(!e)return ''; const v=e.v;
  if(c[0]==='lv')return v; if(c[0]==='crs')return `좋아요 ${(+v||0).toLocaleString('ko-KR')}개`;
  if(c[0]==='land')return (+v||0).toLocaleString('ko-KR',{maximumFractionDigits:3})+c[2];
  return (typeof v==='number'?v.toLocaleString('ko-KR'):GJ.esc(String(v)))+c[2]; };
const nm=(c,i)=>{ const e=rkE(c,i); return e?GJ.esc(e.n||''):''; };
const rkAt=()=>{ const t=GJ.RK&&GJ.RK.at; if(!t)return ''; const d=new Date(t); return `${d.getMonth()+1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; };
const rkHead=()=>`<div class="rkhd"><span>${GJ.RK?`${rkAt()} 집계 · 소개에 동의한 회원 ${(GJ.RK.n||0).toLocaleString('ko-KR')}명 · 순위 등락은 지난주와 비교`:'아직 집계한 자료가 없어요'}</span></div>`;
const rkNone='<div class="rkempty">아직 이 분야에 순위가 없어요 · 소개에 동의한 회원의 기록이 쌓이면 보여요</div>';
function ups(c,compact){ const L=rkL(c).map((e,i)=>({i,m:e.mv||['eq',0]})).filter(x=>x.m[0]==='up').sort((a,b)=>b.m[1]-a.m[1]).slice(0,3);
  if(!L.length)return compact?'<div class="m" style="color:#8A7898">아직 없어요</div>':'';
  if(compact)return L.map(x=>`<div class="m"><i style="background:#E2F3E7;color:#1E7A43">▲</i>${nm(c,x.i)}<span style="color:#1E7A43">▲${x.m[1]}</span></div>`).join('');
  return `<div class="upb"><h4>상승 1·2·3위 — 지난주보다 가장 많이 오른 사람</h4>${L.map((x,k)=>`<div class="ur"><i>${k+1}</i><b style="font-weight:700">${nm(c,x.i)}</b><small>지금 ${x.i+1}위</small><span>▲${x.m[1]}계단</span></div>`).join('')}</div>`; }
function pod(c){ const n=rkL(c).length; if(!n)return rkNone; return `<div class="pod">${[1,0,2].filter(i=>i<n).map(i=>`<div class="pd p${i+1}"><div class="md">${i+1}</div><b>${nm(c,i)}</b><small>${GJ.esc(lvO(c,i))}</small><div class="v">${fv(c,i)}</div>${mvH(mvO(c,i))}</div>`).join('')}</div>`; }
function list(c,from){ const L=rkL(c); if(!L.length)return rkNone; return `<div class="rkl">${L.slice(from).map((e,j)=>{ const i=j+from; return `<div class="rkr"><em>${i+1}</em><b>${nm(c,i)}<small>${GJ.esc(lvO(c,i))}</small></b><span class="v">${fv(c,i)}</span>${mvH(mvO(c,i))}</div>`; }).join('')}</div>`; }
function top3(c){ const L=rkL(c); if(!L.length)return '<div class="m" style="color:#8A7898">아직 순위가 없어요</div>'; return L.slice(0,3).map((e,k)=>`<div class="m"><i style="background:${['#F2C94C','#DDE3EA','#E7A774'][k]}">${k+1}</i>${nm(c,k)}<span>${fv(c,k)}</span></div>`).join(''); }
