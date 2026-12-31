/* 첫 쪽 맨 위 출시 띠 (2026-12-31 사용자 선택: 가안). 아래 두 값만 바꾸면 모습이 스스로 바뀐다.
   date  출시일 'YYYY-MM-DD'. 비우면 '곧 출시'. 7일 전부터 D-7, D-6 … (한국 날짜)
   store 구글 플레이 주소. 스토어에서 실제로 받을 수 있는 것을 확인한 뒤에만 넣는다. 비어 있으면 출시일이 되어도 '출시'라고 하지 않는다.
   출시 뒤 14일까지 보이고 저절로 사라진다. ✕를 누르면 그날(한국 날짜)은 안 보인다 */
GJ.LAUNCH={date:'',store:''};
GJ.launchState=(L,today)=>{ const n=L.date?Math.round((Date.parse(L.date)-Date.parse(today))/864e5):null, md=L.date?(+L.date.slice(5,7))+'월 '+(+L.date.slice(8))+'일':'', free='달리기 기록부터 실시간 코칭까지 모든 기능 무료';
  if(n!==null&&n<=0&&L.store)return n<-14?null:{n:'출시',t:'가지런 앱이 나왔어요',d:free,go:'구글 플레이에서 받기',u:L.store};
  const k={go:'카톡으로 출시 알림 받기',u:GJ.KAKAO};
  if(n!==null&&n>0)return {n:n<=7?'D-'+n:'곧 출시',t:`가지런 앱, ${md} 출시`,d:free,...k};
  return {n:'곧 출시',t:'가지런 앱이 곧 나와요',d:'출시 소식을 카카오톡으로 가장 먼저 알려 드려요',...k}; };
/* 관리자 '띠 광고'(catalog/banner의 site)에서 오늘 보일 것 하나. 있으면 출시 안내 대신 보인다 */
GJ.launchAd=(L,t)=>(Array.isArray(L)?L:[]).find(a=>a&&a.on&&a.n&&a.t&&/^https:\/\//.test(a.u||'')&&a.f<=t&&(!a.e||a.e>=t))||null;
GJ.launchBar=()=>{ const t=GJ.today(), KEY='gj_launch_x', s=GJ.launchState(GJ.LAUNCH,t), E=GJ.esc; let x='', b=null; try{ x=localStorage.getItem(KEY)||''; }catch(e){} if(x===t)return;
  const put=(cls,label,html,wait)=>{ if(b)b.remove(); document.body.insertAdjacentHTML('afterbegin',`<aside class="lbar${cls}${wait?' wt':''}" aria-label="${label}"><div>${html}<button type="button" class="x" aria-label="오늘은 그만 보기" title="오늘은 그만 보기">✕</button></div></aside>`); b=document.querySelector('.lbar'); const me=b; me.querySelector('.x').addEventListener('click',()=>{ try{ localStorage.setItem(KEY,t); }catch(e){} x=t; me.remove(); }); };
  if(s)put('','가지런 앱 출시 소식',`<b class="n">${s.n}</b><span class="t">${s.t}</span><span class="d">${s.d}</span><a class="go" href="${s.u}" target="_blank" rel="noopener">${s.go}</a>`,true);
  /* 광고가 있는지 알 때까지(길어도 1.2초) 노란 자리만 두어 글이 바뀌며 깜빡이지 않게 한다 */
  const show=()=>{ if(b)b.classList.remove('wt'); }; setTimeout(show,1200);
  GJ.doc('catalog/banner').then(d=>{ const a=GJ.launchAd(d.site,t); if(a&&x!==t)put(' ad','광고',`<i>광고</i><span class="t"><small>${E(a.n)}</small>${E(a.t)}</span><a class="go" href="${E(a.u)}" target="_blank" rel="noopener sponsored nofollow">${E(a.go||'자세히 보기')}</a>`); }).catch(()=>{}).finally(show); };
