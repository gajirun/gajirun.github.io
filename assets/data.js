/* 가지런하다 홈페이지 — 공통 자료·머리·바닥
   대회 목록: 앱과 같은 races.json + 관리자 대회 목록(catalog/races 숨김·추가) + 취소·연기 빼기 — 앱 racesLoad와 같은 규칙(같은 데이터 = 같은 숫자) */
const GJ={
  APP:'https://krudans.github.io/runcoach/',
  RACES:'https://krudans.github.io/runcoach/races.json',
  FS:'https://firestore.googleapis.com/v1/projects/runcoach-120ff/databases/(default)/documents/',
  KAKAO:'http://pf.kakao.com/_xhxkxixmX',
  CAP:['서울','경기','인천'],
  AORD:['서울','경기','인천','강원','충북','충남','대전','세종','전북','전남','광주','경북','대구','경남','부산','울산','제주','해외','기타'],
  NAV:[['러닝 시작하기','/start/'],['러닝 사전','/dict/'],['대회 일정','/races/'],['코스 추천','/course/'],['가지런 랭킹','/runners/'],['가지런 사용법','/guide/'],['묻고 답하기','/qa/'],['후기·제안','/review/'],['러닝 계산기','/calc/']]
};
GJ.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
GJ.today=()=>{ const d=new Date(Date.now()+9*36e5); return d.toISOString().slice(0,10); };   /* 한국 날짜 */
GJ.dow=s=>'일월화수목금토'[new Date(s+'T12:00:00+09:00').getDay()];
GJ.md=s=>(+s.slice(5,7))+'.'+s.slice(8,10);
GJ.dead=r=>{ const s=[r.name,r.place,r.host].join(' '); return /취소/.test(s)||/대회\s*연기|\(\s*연기\s*\)|\[\s*연기\s*\]|연기\s*됨/.test(s); };
GJ.closed=(r,t)=>{ if(!r||r.open)return false; if(r.closed)return true; return Math.round((Date.parse(r.date)-Date.parse(t))/864e5)<=21; };
GJ.st=(r,t)=>r.open?'open':GJ.closed(r,t)?'closed':'none';
GJ.dist=r=>{ const out=[]; (r.courses||[]).forEach(c=>{ if(/^풀/.test(c)||c==='42.195km')out.push('풀'); else if(/^하프/.test(c))out.push('하프'); else if(/^10\s*km$/i.test(c))out.push('10km'); else if(/^5\s*km$/i.test(c))out.push('5km'); }); return [...new Set(out)]; };
/* Firestore REST 값 풀기 */
GJ.dec=v=>{ if(!v)return null; if('stringValue'in v)return v.stringValue; if('integerValue'in v)return +v.integerValue; if('doubleValue'in v)return v.doubleValue; if('booleanValue'in v)return v.booleanValue; if('nullValue'in v)return null; if('timestampValue'in v)return v.timestampValue;
  if('arrayValue'in v)return (v.arrayValue.values||[]).map(GJ.dec); if('mapValue'in v){ const o={}; const f=v.mapValue.fields||{}; for(const k in f)o[k]=GJ.dec(f[k]); return o; } if('geoPointValue'in v)return v.geoPointValue; return null; };
GJ.doc=async p=>{ const r=await fetch(GJ.FS+p); if(!r.ok)throw new Error(r.status); const d=await r.json(); return GJ.dec({mapValue:{fields:d.fields||{}}}); };
GJ.col=async p=>{ let out=[], tok=''; do{ const r=await fetch(GJ.FS+p+'?pageSize=300'+(tok?'&pageToken='+tok:'')); if(!r.ok)throw new Error(r.status); const d=await r.json(); (d.documents||[]).forEach(x=>out.push(Object.assign({_id:x.name.split('/').pop()},GJ.dec({mapValue:{fields:x.fields||{}}})))); tok=d.nextPageToken||''; }while(tok); return out; };
GJ.loadRaces=async()=>{ const r=await fetch(GJ.RACES+'?t='+Math.floor(Date.now()/6e5)); const J=await r.json(); let L=(J.races||[]).filter(x=>!GJ.dead(x));
  try{ const c=await GJ.doc('catalog/races'); const hide=new Set(c.hide||[]); const add=(c.add||[]).filter(x=>x&&x.date&&x.name).map(x=>Object.assign({courses:[],place:'',host:'',area:x.area||''},x)); L=L.filter(x=>!hide.has(x.id)).concat(add).filter(x=>!GJ.dead(x)).sort((a,b)=>a.date.localeCompare(b.date)); }catch(e){}
  const t=GJ.today(); return {updated:J.updated, source:J.source, sourceUrl:J.sourceUrl, all:L.filter(x=>x.date>=t)}; };
/* 이번 주말 = 오늘부터 다가오는 일요일까지(오늘이 일요일이면 오늘) */
GJ.weekend=()=>{ const t=GJ.today(), d=new Date(t+'T12:00:00+09:00'), add=(7-d.getDay())%7; const e=new Date(d.getTime()+add*864e5); return [t,e.toISOString().slice(0,10)]; };
/* 일부만 공개 — GJ.OPEN이 있으면 그 주소로 시작하는 곳만 열림. 미리보기: ?nv=A|B|C */
/* 공개판은 아래 GJ_PUBLIC을 true로 — 열린 곳: 대회 일정 · 러닝 사전 · 공지사항 · 운영자 소개 · 계산기, 닫힌 메뉴는 나안(흐리게+준비 중) */
GJ.PUBLIC=true;
(()=>{ const q=new URLSearchParams(location.search).get('nv'); if(GJ.PUBLIC||q){ GJ.OPEN=['/races/','/dict/','/notice/','/about/','/calc/','/runners/','/course/','/start/','/beta/'];   /* 2026-12-15 베타 테스터 모집(메뉴에는 없음, 주소로만) */   /* 2026-12-14 사용자: 러닝 시작하기 공개 */   /* 2026-12-14 사용자: 코스 추천 공개 */   /* 2026-12-14 사용자: 랭킹 공개(메인·세부) */ GJ.NV=q||'B'; GJ.NVQ=!!q; } })();
/* 관리자 미리보기 (2026-12-14 사용자 요청: 비공개 페이지는 관리자가 모두 보고 고칠 수 있게) — /preview/ 에서 krudans@gmail.com 로그인한 브라우저만 */
/* 2026-12-14 브랜드 공식 카피(앱 출시 이미지·스토어 대표 그림과 같은 말) — 사이트 어디서든 이것만 씀. 임의 문구 금지 */
GJ.BRAND={name:'가지런하다',slogan:'내 기록 × 검증된 훈련 이론 → 실시간 코칭 프로그램',sub:'무료 · 풀코스까지 맞춤 계획 · 근거 표시',beta:'지금은 출시 전 베타 테스트 중'};
GJ.ADMIN_EMAIL='krudans@gmail.com';
GJ.ADM=(()=>{ try{ return localStorage.getItem('gj_adm')==='1'; }catch(e){ return false; } })();
/* 관리자 미리보기 = 모두 열린 모양(2026-12-14 사용자 선택 나안) — 준비 중 표시 없이 전체 사이트 그대로 */
if(GJ.ADM&&GJ.OPEN){ GJ.OPEN_PUB=GJ.OPEN; GJ.OPEN=null; }
GJ.fb=cb=>{ const V='10.12.2', L=u=>new Promise((r,j)=>{ const s=document.createElement('script'); s.src='https://www.gstatic.com/firebasejs/'+V+'/'+u; s.onload=r; s.onerror=j; document.head.appendChild(s); });
  (window.firebase&&firebase.auth?Promise.resolve():L('firebase-app-compat.js').then(()=>L('firebase-auth-compat.js'))).then(()=>{ if(!firebase.apps.length)firebase.initializeApp({apiKey:"AIzaSyDlSwvduhTI3Locdls_wYFn70OtTkPoK8g",authDomain:"runcoach-120ff.firebaseapp.com",projectId:"runcoach-120ff"}); cb(firebase.auth()); }).catch(()=>{}); };
GJ.admOff=()=>{ try{ localStorage.removeItem('gj_adm'); }catch(e){} location.href='/'; };
if(GJ.ADM){ document.addEventListener('DOMContentLoaded',()=>{
  /* 화면에 따로 띠를 띄우지 않음 — 사이트 모양 그대로. 끄기는 /preview/ 에서 */
  GJ.fb(a=>a.onAuthStateChanged(u=>{ if(!u||u.email!==GJ.ADMIN_EMAIL){ try{ localStorage.removeItem('gj_adm'); }catch(e){} location.reload(); } })); }); }
GJ.isOpen=u=>!GJ.OPEN||u==='/'||!/^\/(?!img\/|assets\/)/.test(u)||GJ.OPEN.some(p=>u.startsWith(p));
GJ.navHTML=(cur,ft)=>GJ.NAV.map(([n,u])=>{ if(GJ.isOpen(u))return `<a href="${u}${GJ.NVQ?'?nv='+GJ.NV:''}"${cur===u?' class="cur"':''}>${n}</a>`; if(GJ.NV==='B'&&ft)return GJ.ADM?`<a href="${u}" style="opacity:.5;color:inherit;text-decoration:none;font:inherit">${n}</a>`:`<span style="opacity:.5">${n}</span>`; if(GJ.NV==='B')return `<a href="${GJ.ADM?u:'/'+(GJ.NVQ?'?nv=B':'')}" class="soon${cur===u?' cur':''}" title="앱 출시와 함께 열려요">${n}<small>준비 중</small></a>`; return ''; }).filter(Boolean).join(ft||'')+(GJ.NV==='C'&&!ft?'<span class="soonb">앱 출시와 함께 더 열려요</span>':'');
if(GJ.OPEN&&!GJ.ADM&&!GJ.isOpen(location.pathname)&&!/^\/preview\//.test(location.pathname)){ location.replace('/'); }
GJ.sweep=()=>{ if(!GJ.OPEN)return; document.querySelectorAll('a[href^="/"]').forEach(a=>{ const u=a.getAttribute('href').split(/[?#]/)[0]; if(GJ.isOpen(u)||a.closest('.hd,.ftA'))return; if(GJ.NV==='B'){ if(!GJ.ADM){ a.setAttribute('href','/'); a.title='앱 출시와 함께 열려요'; } if(!a.dataset.sn){ a.dataset.sn=1; a.insertAdjacentHTML('beforeend','<small class="sntag">준비 중</small>'); } } else if(!GJ.ADM){ const sp=document.createElement('span'); sp.innerHTML=a.innerHTML; sp.className=a.className; a.replaceWith(sp); } }); };
document.addEventListener('DOMContentLoaded',()=>{ if(!GJ.OPEN)return; GJ.sweep(); new MutationObserver(()=>{ clearTimeout(GJ._sw); GJ._sw=setTimeout(GJ.sweep,30); }).observe(document.body,{childList:true,subtree:true}); });
GJ.head=(cur)=>{ const nav=GJ.navHTML(cur);
  return `<div class="hd"><div class="w"><a class="logo" href="/"><img src="/img/brand/gaji-icon-192.png" alt="가지런 로고" width="30" height="30">가지런하다</a><nav class="nav">${nav}</nav><a class="kk kkhd" href="${GJ.KAKAO}">채널 추가</a><button type="button" class="burger" aria-label="메뉴" aria-expanded="false"></button></div><nav class="mnav" hidden>${nav}<a class="kk" href="${GJ.KAKAO}">카카오톡 채널 추가</a></nav></div>`; };
GJ.mount=(cur)=>{ document.body.insertAdjacentHTML('afterbegin',GJ.head(cur)); const b=document.querySelector('.burger'), m=document.querySelector('.mnav');
  b.addEventListener('click',()=>{ m.hidden=!m.hidden; b.setAttribute('aria-expanded',String(!m.hidden)); }); };
/* 코스 목록 — 앱 crsLoad와 같은 규칙(숨김 on===false 빼기, 좌표 2개 미만·거리 없음 빼기) */
GJ.ptsDec=s=>String(s||'').split(';').map(x=>{ const [a,b]=x.split(','); return {lat:+a,lon:+b}; }).filter(p=>isFinite(p.lat)&&isFinite(p.lon)&&p.lat);
GJ.courses=async()=>(await GJ.col('courses')).filter(o=>o.on!==false).map(o=>({id:o._id,name:String(o.name||'이름 없는 코스'),kind:o.kind==='path'?'path':'loop',km:+o.km,pts:GJ.ptsDec(o.pts),users:String(o.users||''),likes:Math.max(0,+o.likes||0),runs:Math.max(0,+o.runs||0),tags:o.tags,at:o.at||null})).filter(c=>c.pts.length>=2&&c.km>0);

/* ══ 서브 페이지 공통 틀: 머리 · 띠 배너 · 왼쪽 메뉴 · 본문(#page) · 풋터 ══ */
GJ.BNR='<svg viewBox="0 0 360 130" aria-hidden="true"><path d="M0 100 Q90 70 180 92 T360 84 V130 H0Z" fill="#ffffff22"/><line x1="0" y1="112" x2="360" y2="112" stroke="#F2C94C" stroke-dasharray="10 8" stroke-width="3"/>'+[90,200,300].map(x=>`<g fill="#fff"><circle cx="${x}" cy="62" r="7"/><path d="M${x-4} 70 l-10 20 M${x+2} 70 l8 22 M${x-1} 70 l0 14 l-12 6 M${x-1} 76 l12 -4" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`).join('')+'</svg>';
GJ.foot=(extra)=>`<div class="ftA"><div class="w"><b>가지런하다</b> · ${GJ.navHTML('',' · ')}<br>${extra?extra+' · ':''}<a href="/notice/">공지사항</a> · <a href="/about/">이 사이트는 가지런 앱 개발자가 운영해요</a> · <a href="https://krudans.github.io/runcoach/privacy.html">개인정보처리방침</a></div></div>`;
GJ.sub=o=>{ GJ.mount(o.cur); const pg=document.getElementById('page');
  const menu=(o.menu||[]).map(([n,u],i)=>`<a href="${u}"${i===o.on?' class="on" aria-current="page"':''}>${n}</a>`).join('');
  const box=document.createElement('div'); box.innerHTML=`<div class="bnr"><div class="w"><div><h1>${o.title}</h1><p>${o.desc||''}</p></div>${GJ.BNR}</div></div><div class="w"><div class="lay3"><nav class="sb" aria-label="${o.title} 메뉴"><h3>${o.title}</h3>${menu}</nav><div id="ct"></div></div></div>${GJ.foot(o.foot)}`;
  { const sh=pg.querySelector(':scope > h1.sh1'); if(sh)sh.remove(); }   /* 2026-12-14 SEO: HTML에 미리 넣은 h1(스크립트 없이 읽는 검색 로봇용)은 띠의 h1과 겹치지 않게 지움 */
  pg.replaceWith(box); const ct=box.querySelector('#ct'); ct.appendChild(pg); pg.hidden=false; pg.classList.add('on');
  if(o.share!==false)GJ.shareEnd(ct,o); GJ.listBelow(ct); };
/* 목록에 속한 글은 본문 아래에 그 목록(개수·찾기·쪽 나누기, 지금 글 표시)을 둔다 — 모든 쪽 공통 (2026-12-14 사용자 지침) */
GJ.listBelow=ct=>{ const m=location.pathname.match(/^\/(dict|guide)\/([^\/]+)\/$/)||location.pathname.match(/^\/(calc)\/(?:([^\/]+)\/)?$/); if(!m)return;
  const go=()=>{ let L,ttl,url,ph;
    if(m[1]==='dict'){ if(GJ.dictIndex){ const sec=document.createElement('section'); sec.className='lbw'; sec.innerHTML='<h3>가나다 색인 <small style="font-weight:600;color:var(--ink3);font-size:12px">다른 낱말도 찾아보세요</small></h3><div></div>'; ct.appendChild(sec); GJ.dictIndex(sec.querySelector('div'),m[2]); return; } const me=(GJ.DICT||[]).find(d=>d[0]===m[2]); if(!me)return; const g=(GJ.DICT_G||[]).find(x=>x[0]===me[2])||[me[2],me[2]]; L=GJ.DICT.filter(d=>d[2]===me[2]).map(d=>[d[0],d[1],d[4]]); ttl=g[1]; url='/dict/'; }
    else if(m[1]==='calc'){ if(!GJ.CPAGES)return; L=GJ.CPAGES.map(c=>[c[0].replace(/^\/calc\/|\/$/g,''),c[1],c[2]]); m[2]=m[2]||''; ttl='러닝 계산기'; url='/calc/'; }
    else { if(!GJ.GUIDE||!GJ.GUIDE.find(d=>d[0]===m[2]))return; L=GJ.GUIDE.map(d=>[d[0],d[1],(GJ.GDESC&&GJ.GDESC[d[0]])||d[2]]); ttl='가지런 사용법'; url='/guide/'; }
    const per=20, cur=L.findIndex(d=>d[0]===m[2]); let q='', pg=Math.floor(cur/per)+1;
    const box=document.createElement('section'); box.className='lbw'; box.innerHTML=`<h3>${ttl} 목록</h3><div class="lhd"><span></span><input class="lq" type="search" placeholder="${ttl}에서 찾기" aria-label="${ttl}에서 찾기"></div><div class="lbl"></div><div class="lpgw"></div>`; ct.appendChild(box);
    const draw=()=>{ const F=L.filter(d=>!q||(d[1]+d[2]).includes(q)), pages=Math.max(1,Math.ceil(F.length/per)); if(pg>pages)pg=pages; const S=F.slice((pg-1)*per,pg*per);
      box.querySelector('.lhd span').innerHTML=`전체 <b>${F.length}개</b> · ${pg}/${pages}쪽`;
      box.querySelector('.lbl').innerHTML=S.length?S.map(d=>{ const n=L.indexOf(d)+1, on=d[0]===m[2]; return `<a class="gi${on?' on':''}" href="${url}${d[0]?d[0]+'/':''}"${on?' aria-current="page"':''}><em class="lno">${n}</em><div><b>${GJ.esc(d[1])}</b>${on?'<small class="now">지금 보는 글</small>':''}<span>${GJ.esc(d[2]||'')}</span></div></a>`; }).join(''):'<div class="note">찾는 글이 없어요 · 다른 낱말로 찾아보세요</div>';
      box.querySelector('.lpgw').innerHTML=pages>1?'<div class="lpg">'+(pg>1?`<button type="button" data-pg="${pg-1}">‹</button>`:'')+Array.from({length:pages},(_,i)=>`<button type="button" data-pg="${i+1}" class="${i+1===pg?'on':''}">${i+1}</button>`).join('')+(pg<pages?`<button type="button" data-pg="${pg+1}">›</button>`:'')+'</div>':''; };
    box.querySelector('.lq').addEventListener('input',e=>{ q=e.target.value.trim(); pg=1; draw(); });
    box.querySelector('.lpgw').addEventListener('click',e=>{ const b=e.target.closest('[data-pg]'); if(b){ pg=+b.dataset.pg; draw(); } });
    draw(); };
  const need=m[1]==='dict'?GJ.DICT:m[1]==='calc'?GJ.CPAGES:GJ.GUIDE; if(need)return go(); if(m[1]==='calc')return;
  const sc=document.createElement('script'); sc.src='/assets/'+(m[1]==='dict'?'dict':'guide')+'.js?v=20261215x'; sc.onload=go; document.head.appendChild(sc); };
/* 본문 끝 퍼가기 — 단추를 누르면 제자리에 미리보기 카드 + 퍼갈 곳 (2026-12-13 사용자 지정) */
GJ.storyImg=()=>'/img/story/'+(location.pathname.replace(/^\/|\/$/g,'').replace(/\//g,'-')||'home')+'.jpg';
GJ.shareEnd=(ct,o)=>{ const u=location.origin.includes('127.0.0.1')?'https://gajirun.net'+location.pathname:location.href.split('#')[0], t=(o.shareTitle||((document.querySelector('meta[property="og:title"]')||{}).content)||document.title);
  const img=o.storyImg||GJ.storyImg(), ds=(document.querySelector('meta[name="description"]')||{}).content||'';
  const w=document.createElement('div'); w.className='shend2';
  w.innerHTML=`<button type="button" class="shbtn" aria-expanded="false">퍼가기</button><div class="shbar" hidden><div class="ogc st"><img src="${img}" alt="퍼갈 때 붙는 그림"><div><b>${GJ.esc(t.replace(/ — 가지런하다$/,''))}</b><span>${GJ.esc(ds)} · gajirun.net</span><a class="shsave" href="${img}" download>그림 저장</a></div></div>${GJ.shareRow(u,t)}</div>`;
  ct.appendChild(w); const b=w.querySelector('.shbtn'), bar=w.querySelector('.shbar'); b.onclick=()=>{ bar.hidden=!bar.hidden; b.setAttribute('aria-expanded',String(!bar.hidden)); }; GJ.shareBind(w,u,t,img); };
GJ.MENU={
  races:[['전체 일정','/races/'],['이번 주말','/races/?d=wk'],['접수 중','/races/?d=open'],['카톡으로 소식 받기','/races/kakao/']]
};
GJ.MENU.start=[['8주 과정','/start/'],['내 훈련 스케줄 만들기','/start/plan/'],['처음 달리는 사람의 기본','/start/basics/'],['시작 전 건강 확인','/start/health/']];
GJ.MENU.dict=[['사전 첫 화면','/dict/'],['용어집','/dict/terms/'],['계산법','/dict/calc/'],['훈련법','/dict/train/'],['운동법','/dict/ex/'],['용품 고르는 법','/dict/gear/']];
GJ.MENU.course=[['코스 지도','/course/'],['코스 목록','/course/list/'],['코스 올리는 법','/course/how/']];
GJ.MENU.guide=[['나는 어떤 경우인가요','/guide/'],['기능별 '+(GJ.GUIDE?GJ.GUIDE.length:68)+'가지','/guide/?tab=feat'],['앱 설치','/guide/install/']];
/* ══ 퍼가기 — 카카오톡 · 네이버 블로그 · 밴드 · 페이스북 · X · 링크 복사 · (휴대폰) 다른 앱 ══ */
GJ.SHARE=[['k','카카오톡','K'],['n','네이버 블로그','N'],['b','밴드','B'],['f','페이스북','f'],['x','X','X'],['l','링크 복사','⧉'],['m','다른 앱','⋯']];
GJ.shareHref=(k,u,t)=>{ const U=encodeURIComponent(u), T=encodeURIComponent(t);
  return k==='n'?`https://share.naver.com/web/shareView?url=${U}&title=${T}`:k==='b'?`https://band.us/plugin/share?body=${T}%0A${U}&route=${encodeURIComponent(location.host)}`:k==='f'?`https://www.facebook.com/sharer/sharer.php?u=${U}`:k==='x'?`https://twitter.com/intent/tweet?text=${T}&url=${U}`:'#'; };
GJ.shareRow=(u,t,cls)=>`<div class="shrow ${cls||''}">${GJ.SHARE.map(([k,n,ic])=>k==='l'||k==='m'||k==='k'?`<button type="button" class="sh-${k}" data-sh="${k}"><i>${ic}</i>${n}</button>`:`<a class="sh-${k}" href="${GJ.shareHref(k,u,t)}"><i>${ic}</i>${n}</a>`).join('')}</div>`;
GJ.shareBind=(root,u,t,img)=>{ root.addEventListener('click',async e=>{ const b=e.target.closest('[data-sh]'); if(!b)return; const k=b.dataset.sh;
  if(k==='l'){ try{ await navigator.clipboard.writeText(u); b.lastChild.textContent='복사했어요'; }catch(x){ prompt('주소를 복사하세요',u); } }
  else if(k==='m'){ if(navigator.share){ try{ let d={title:t,text:t+' — 가지런하다',url:u}; if(img&&navigator.canShare){ const r=await fetch(img), f=new File([await r.blob()],'gajirun.jpg',{type:'image/jpeg'}); if(navigator.canShare({files:[f]})) d.files=[f]; } await navigator.share(d); }catch(x){} } else { try{ await navigator.clipboard.writeText(u); b.lastChild.textContent='주소 복사함'; }catch(x){} } }
  else if(k==='k'){ if(window.Kakao&&Kakao.isInitialized&&Kakao.isInitialized()){ Kakao.Share.sendScrap({requestUrl:u}); } else { location.href=GJ.KAKAO; } } }); };
GJ.MENU.qa=[['자주 묻는 질문','/qa/'],['답한 질문','/qa/answered/'],['질문하는 법','/qa/how/']];
GJ.MENU.review=[['제안 처리 상태','/review/'],['후기','/review/list/'],['리뷰 운영 기준','/review/rule/'],['내 제안 확인하기','/review/mine/']];
/* 바깥 사이트 링크는 새 창(새 탭)으로 — 카톡 채널·대회 누리집·출처 등 (2026-12-14 사용자 지침). 이 사이트 안 링크는 그대로 */
GJ.extLinks=root=>{ (root||document).querySelectorAll('a[href]').forEach(a=>{ const h=a.getAttribute('href')||''; if(!/^https?:\/\//i.test(h))return; let u; try{ u=new URL(h,location.href); }catch(e){ return; }
  if(u.host===location.host||/(^|\.)gajirun\.net$/.test(u.host))return; if(a.target!=='_blank'){ a.target='_blank'; a.rel='noopener'; if(!a.getAttribute('aria-label')&&a.textContent.trim())a.setAttribute('aria-label',a.textContent.trim()+' (새 창)'); } }); };
(()=>{ const run=()=>{ GJ.extLinks(); try{ new MutationObserver(m=>{ for(const r of m)for(const n of r.addedNodes)if(n.nodeType===1){ if(n.tagName==='A')GJ.extLinks(n.parentNode); else GJ.extLinks(n); } }).observe(document.body,{childList:true,subtree:true}); }catch(e){} };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run); else run(); })();
/* 2026-12-15 줄 첫머리에 '·'가 오지 않게: 점 앞에 줄바꿈 금지 문자(붙은 점 앞 U+2060, 띄운 점 앞 공백→U+00A0). 브라우저는 CSS로 점 앞 줄바꿈을 막을 방법이 없음 */
GJ.dotFix=root=>{ try{ const ok=n=>{ const p=n.parentNode; return p&&!/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|OPTION)$/.test(p.nodeName); };
  const fix=n=>{ if(!ok(n))return; const v=n.data.replace(/([^\s⁠ ])·/g,'$1⁠·').replace(/ ·/g,' ·').replace(/(\d{4})-(\d{1,2})-(\d{1,2})/g,'$1\u2060-\u2060$2\u2060-\u2060$3'); if(v!==n.data)n.data=v; };
  if(root.nodeType===3){ fix(root); return; } if(root.nodeType!==1&&root.nodeType!==9)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); const L=[]; while(w.nextNode()){ if(/·|\d{4}-\d{1,2}-\d/.test(w.currentNode.data))L.push(w.currentNode); } L.forEach(fix); }catch(e){} };
(()=>{ const run=()=>{ GJ.dotFix(document.body); try{ new MutationObserver(m=>{ for(const r of m){ if(r.type==='characterData')GJ.dotFix(r.target); else for(const n of r.addedNodes)GJ.dotFix(n); } }).observe(document.body,{childList:true,subtree:true,characterData:true}); }catch(e){} };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run); else run(); })();
/* 2026-12-15 그래프 글자가 그림 틀 밖으로 잘리지 않게: 내용이 viewBox를 넘으면 틀을 넓힘(막대 끝 값 '6'23"~7'37"' 잘림 등) */
GJ.svgFit=root=>{ try{ (root.querySelectorAll?root:document).querySelectorAll('svg.svw[viewBox],.vfig svg[viewBox]').forEach(s=>{ const v=s.viewBox.baseVal; if(!v||!v.width)return; let b; try{ b=s.getBBox(); }catch(e){ return; } if(!b||!b.width)return;
  const x0=Math.min(v.x,b.x-2), x1=Math.max(v.x+v.width,b.x+b.width+2), y0=Math.min(v.y,b.y-2), y1=Math.max(v.y+v.height,b.y+b.height+2);
  if(x0<v.x-0.5||x1>v.x+v.width+0.5||y0<v.y-0.5||y1>v.y+v.height+0.5) s.setAttribute('viewBox',`${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1-x0).toFixed(1)} ${(y1-y0).toFixed(1)}`); }); }catch(e){} };
(()=>{ let t=0; const go=()=>{ cancelAnimationFrame(t); t=requestAnimationFrame(()=>GJ.svgFit(document)); };
  const run=()=>{ go(); try{ new MutationObserver(go).observe(document.body,{childList:true,subtree:true}); }catch(e){} if(document.fonts&&document.fonts.ready)document.fonts.ready.then(go); };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run); else run(); })();
