/* 예시 자료 — 실제는 소개에 동의한 회원만 */
const CAT=[['mile','러닝 마일리지','km',1],['lv','등급','',0],['crs','코스','',1],['land','땅 넓이','km²',1],['streak','꾸준함','주 연속',0]];
const PER=[['wk','이번 주',.012],['mo','이번 달',.04],['yr','올해',.42],['all','전체',1]]; let per=0;
const perBar=c=>c[3]?`<div class="rper">${PER.map((p,i)=>`<button type="button" data-p="${i}" class="${i===per?'on':''}">${p[1]}</button>`).join('')}</div>`:`<div class="rper"><span>${c[0]==='lv'?'지금 등급 기준':'지금까지 이어 온 주 기준'}</span></div>`;
const NM=['새벽고양이','한강물개','저녁노을','달리미','오늘도한바퀴','느린거북','퇴근런','봄바람','아침햇살','꾸준히'];
const LVN=['금가지','은가지','동가지','금별','은별','동별','금달','은달','동달','금열매'];
const VAL={mile:[5380.4,2710.2,1180.6,620.1,540.3,330.8,310.2,170.5,120.9,75.2],wk:[62.4,48.1,41.0,35.2,30.8,28.5,22.0,18.4,15.1,10.2],mo:[212,180,155,141,120,98,86,70,55,40],lv:LVN,crs:[24,18,12,9,7,5,4,3,2,1],land:[2.41,1.86,1.24,0.88,0.71,0.52,0.44,0.31,0.22,0.12],streak:[38,31,26,20,18,15,12,9,7,5]};
const MV=[['up',2],['eq',0],['up',1],['dn',2],['nw',0],['up',3],['dn',1],['eq',0],['up',1],['dn',3]];
const mvH=m=>m[0]==='up'?`<span class="mv up">▲${m[1]}</span>`:m[0]==='dn'?`<span class="mv dn">▼${m[1]}</span>`:m[0]==='nw'?'<span class="mv nw">새로</span>':'<span class="mv eq">—</span>';
const fv=(c,i)=>{ let v=VAL[c[0]][i]; if(c[3]&&typeof v==='number'){ const f=PER[per][2]; v=c[0]==='crs'?Math.max(1,Math.round(v*Math.sqrt(f))):Math.round(v*f*(c[0]==='land'?100:10))/(c[0]==='land'?100:10); } return c[0]==='lv'?v:c[0]==='crs'?`좋아요 ${v}개`:(typeof v==='number'?v.toLocaleString('ko-KR'):v)+c[2]; };
const crsN=['부평공원 한 바퀴 · 쐬주2병코스','캠프마켓 트랙 · 쐬주2병코스','평화의공원 한 바퀴 · 쐬주2병코스'];
const nm=(c,i)=>c[0]==='crs'&&i<10?(i<3?crsN[i]:NM[i]+'코스'):NM[i];
const head=`<div class="rkhd"><span>12월 14일(월) 05:00 기준 · 다음 갱신 12월 21일(월) 05:00 · 소개에 동의한 회원 128명<span class="ex">예시</span></span></div>`;
function ups(c,compact){ const L=NM.map((n,i)=>({i,m:MV[i]})).filter(x=>x.m[0]==='up').sort((a,b)=>b.m[1]-a.m[1]).slice(0,3);
  if(compact)return L.map((x,k)=>`<div class="m"><i style="background:#E2F3E7;color:#1E7A43">▲</i>${nm(c,x.i)}<span style="color:#1E7A43">▲${x.m[1]}</span></div>`).join('');
  return `<div class="upb"><h4>상승 1·2·3위 — 지난주보다 가장 많이 오른 사람</h4>${L.map((x,k)=>`<div class="ur"><i>${k+1}</i><b style="font-weight:700">${nm(c,x.i)}</b><small>지금 ${x.i+1}위</small><span>▲${x.m[1]}계단</span></div>`).join('')}</div>`; }
function pod(c){ return `<div class="pod">${[1,0,2].map(i=>`<div class="pd p${i+1}"><div class="md">${i+1}</div><b>${nm(c,i)}</b><small>${LVN[i]} · 40대</small><div class="v">${fv(c,i)}</div>${mvH(MV[i])}</div>`).join('')}</div>`; }
function list(c,from){ return `<div class="rkl">${NM.slice(from).map((n,j)=>{ const i=j+from; return `<div class="rkr"><em>${i+1}</em><b>${nm(c,i)}<small>${LVN[i]}</small></b><span class="v">${fv(c,i)}</span>${mvH(MV[i])}</div>`; }).join('')}</div>`; }
