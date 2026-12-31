/* 첫 쪽 맨 위 출시 띠 (2026-12-31 사용자 선택: 가안). 출시일·스토어 주소는 관리자 '띠 광고' > 출시 안내 고치기에서 넣는다(siteSet.launch). 아래 값은 관리자 값이 없을 때만 쓴다.
   date  출시일 'YYYY-MM-DD'. 비우면 '곧 출시'. 7일 전부터 D-7, D-6 … (한국 날짜)
   store 구글 플레이 주소. 스토어에서 실제로 받을 수 있는 것을 확인한 뒤에만 넣는다. 비어 있으면 출시일이 되어도 '출시'라고 하지 않는다.
   출시 뒤 14일까지 보이고 저절로 사라진다. ✕를 누르면 그날(한국 날짜)은 안 보인다 */
GJ.LAUNCH={date:'',store:''};
/* 관리자에서 고친 글(n 큰 글, t 한 줄 글, d 설명, go 단추, u 링크)이 있으면 그 글로, 비었으면 저절로 정한 글로. 출시된 뒤에는 늘 저절로 정한 글.
   관리자 admin.html의 sadAuto와 같은 식 — 고칠 때 둘 다 고칠 것 */
GJ.launchState=(L,today)=>{ const n=L.date?Math.round((Date.parse(L.date)-Date.parse(today))/864e5):null, md=L.date?(+L.date.slice(5,7))+'월 '+(+L.date.slice(8))+'일':'', free='달리기 기록부터 실시간 코칭까지 모든 기능 무료';
  if(n!==null&&n<=0&&L.store)return n<-14?null:{n:'출시',t:'가지런 앱이 나왔어요',d:free,go:'구글 플레이에서 받기',u:L.store};
  const s=n!==null&&n>0?{n:n<=7?'D-'+n:'곧 출시',t:`가지런 앱, ${md} 출시`,d:free}:{n:'곧 출시',t:'가지런 앱이 곧 나와요',d:'출시 소식을 카카오톡으로 가장 먼저 알려 드려요'};
  return {n:L.n||s.n,t:L.t||s.t,d:L.d||s.d,go:L.go||'카톡으로 출시 알림 받기',u:L.u||GJ.KAKAO}; };
/* 관리자 '띠 광고'(catalog/banner)의 글을 고른다. site 배열 {o 순위 1~3, h1·h2 보일 시각}, siteSet {how 'turn' 번갈아|'time' 시간 나누기, sec 초, launch {o 순위, on}}.
   순위가 높은 글 먼저. 순위가 같으면 번갈아, 또는 시각대로(비는 시각은 출시 안내, 시각이 겹치면 번갈아). 관리자 admin.html의 sadPick과 같은 식 — 고칠 때 둘 다 고칠 것 */
GJ.launchPick=(L,set,day,h)=>{ const S=set||{}, la=S.launch||{}, A=(Array.isArray(L)?L:[]).filter(a=>a&&a.on&&a.f<=day&&(!a.e||a.e>=day)), o=a=>+a.o||1, l={id:'_launch',o:la.o||1}, X=la.on===false?A:[l,...A];
  if(!X.length)return []; if(S.how!=='time'){ const m=Math.min(...X.map(o)); return X.filter(a=>o(a)===m); }
  const has=a=>{ const x=a.h1==null?0:+a.h1, y=a.h2==null?24:+a.h2; return x<y?h>=x&&h<y:h>=x||h<y; };
  for(const k of [1,2,3]){ const T=X.filter(a=>o(a)===k&&a!==l&&has(a)); if(T.length)return T; if(la.on!==false&&l.o===k)return [l]; } return []; };
GJ.launchBar=()=>{ const KEY='gj_launch_x', HK='gj_launch_h', E=GJ.esc, get=k=>{ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } }, set=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
  if(get(KEY)===GJ.today())return; let D={}, b=null, key='', at=0, tm=0, off=false;
  const slide=(a,s,n,i)=>`<div class="${a.id!=='_launch'?'ad':s.n.length>4||s.t.length>16?'lg':''}">`+(a.id==='_launch'?`<b class="n">${E(s.n)}</b><span class="t">${E(s.t)}</span><span class="d"><span>${E(s.d)}</span></span><a class="go" href="${E(s.u)}" target="_blank" rel="noopener">${E(s.go)}</a>`
    :`<i>광고</i><span class="t"><small>${E(a.n)}</small>${E(a.t)}</span><a class="go" href="${E(a.u)}" target="_blank" rel="noopener sponsored nofollow">${E(a.go||'자세히 보기')}</a>`)
    +(n>1?`<span class="pg">${Array.from({length:n},(_,j)=>`<button type="button" data-lb="${j}" class="${j===i?'o':''}" aria-label="${n}개 중 ${j+1}번째 글 보기"></button>`).join('')}</span>`:'')+'<button type="button" class="x" aria-label="오늘은 그만 보기" title="오늘은 그만 보기">✕</button></div>';
  const turn=i=>{ const L=[...b.children]; at=(i+L.length)%L.length; L.forEach((e,j)=>e.classList.toggle('o',j===at)); };
  const draw=wait=>{ const t=GJ.today(), h=new Date(Date.now()+9*36e5).getUTCHours(), la=(D.siteSet||{}).launch||{}, s=GJ.launchState(Object.assign({},GJ.LAUNCH,Object.fromEntries(['date','store','n','t','d','go','u'].filter(k=>la[k]&&(k!=='u'&&k!=='store'||/^https:\/\//.test(la[k]))).map(k=>[k,String(la[k])]))),t);
    const ok=(D.site||[]).filter(a=>a&&a.n&&a.t&&/^https:\/\//.test(a.u||'')), L=GJ.launchPick(ok,Object.assign({},D.siteSet,s?{}:{launch:{on:false}}),t,h), k=JSON.stringify([L,s,L.length>1]);
    if(k===key)return L.length; key=k; if(!L.length){ if(b){ b.remove(); b=null; } return 0; }
    if(!b){ document.body.insertAdjacentHTML('afterbegin','<aside class="lbar" aria-label="가지런 소식과 광고"></aside>'); b=document.querySelector('.lbar');
      b.addEventListener('click',e=>{ if(e.target.closest('.x')){ set(KEY,GJ.today()); off=true; clearTimeout(tm); b.remove(); return; } const d=e.target.closest('[data-lb]'); if(d){ turn(+d.dataset.lb); b.children[at].querySelector('.pg .o').focus(); go(); } }); }
    b.className='lbar'+(L.length>1?' rot':'')+(wait?' wt':''); b.innerHTML=L.map((a,i)=>slide(a,s,L.length,i)).join(''); turn(0); return L.length; };
  /* 여러 글이면 정한 초마다 다음 글. 마우스를 올렸거나 단추를 고르는 중, 다른 창을 볼 때는 멈춘다. 날짜·시각이 바뀌면 글도 다시 고른다 */
  const go=()=>{ clearTimeout(tm); if(off)return; const n=b?b.children.length:0, sec=[3,5,10].includes((D.siteSet||{}).sec)?D.siteSet.sec:5;
    tm=setTimeout(()=>{ if(!(b&&(b.matches(':hover')||b.contains(document.activeElement)))&&!document.hidden){ const k=key; draw(); if(k===key&&b&&b.children.length>1)turn(at+1); } go(); },n>1?sec*1000:30000); };
  /* 글을 받을 때까지(길어도 1.2초) 노란 자리만 둔다. 지난번 높이를 기억해 화면이 밀리지 않게 한다 */
  draw(true); const [w0,h0]=get(HK).split(':'); if(b&&+w0===innerWidth&&+h0>50&&+h0<260)b.style.minHeight=h0+'px';
  const show=()=>{ if(b&&!off){ b.classList.remove('wt'); b.style.minHeight=''; set(HK,innerWidth+':'+b.offsetHeight); } }; const lim=setTimeout(show,1200);
  GJ.doc('catalog/banner').then(d=>{ if(!off){ D=d||{}; draw(b&&b.classList.contains('wt')); } }).catch(()=>{}).finally(()=>{ clearTimeout(lim); show(); go(); }); };
