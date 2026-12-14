/* 2026-12-14 사용자 선택: '베타 안내 보기' = 가안(배너 안 휴대폰에서 자동 재생) + 누르면 나안(팝업으로 크게 한 번 재생)
   그림 = 앱 출시용 스토어 화면 5장 → 마지막 크리스탈 가지(3D 회전). 5초 넘게 저절로 움직이므로 멈춤 단추(WCAG 2.2 · 2.2.2)
   움직임 줄이기를 켠 사람(prefers-reduced-motion)에게는 첫 장만 멈춰 보여 줌 */
(function(){
const S=[['/img/beta/1_home.jpg','오늘 할 훈련이 한눈에'],['/img/beta/2_plan.jpg','대회 날까지 주마다 짜 주는 플랜'],['/img/beta/5_run.jpg','달리는 동안 색과 소리로 페이스 안내'],['/img/beta/7_zone.jpg','끝나면 구간·심박을 바로 분석'],['/img/beta/8_level.jpg','실력이 오르면 훈련 기준도 다시']];
const D=2500, END=5000, RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function show(sc,{loop,big}){ const kk=GJ.KAKAO||'#';
  sc.innerHTML=S.map((s,i)=>`<img class="bsl${i?'':' on'}" src="${s[0]}" alt="${esc(s[1])}" ${i?'loading="lazy"':''}>`).join('')+`<div class="bdots">${S.map(()=>'<i><b></b></i>').join('')}</div><div class="bcap">${esc(S[0][1])}</div>
  <div class="bcry"><video src="/img/beta/crystal.mp4" muted playsinline loop preload="none"></video><b>${esc(GJ.BRAND.name)}</b><small class="bslg">${esc(GJ.BRAND.slogan)}</small><small>${esc(GJ.BRAND.sub)} · ${esc(GJ.BRAND.beta)}</small>${big?`<a class="bkk" href="${kk}">● 카톡으로 소식 받기</a>${!GJ.OPEN?'<a class="bin" href="/guide/install/">베타 설치 안내 ›</a>':''}`:''}</div>`;
  const im=sc.querySelectorAll('.bsl'), cap=sc.querySelector('.bcap'), dots=sc.querySelectorAll('.bdots b'), cry=sc.querySelector('.bcry'), v=cry.querySelector('video');
  let i=0, paused=false, t=null; const stop=()=>{ clearTimeout(t); t=null; };
  const step=()=>{ if(paused)return; dots.forEach((d,k)=>{ d.style.transition='none'; d.style.width=k<i?'100%':'0'; });
    if(i<S.length){ im.forEach((x,k)=>x.classList.toggle('on',k===i)); cap.textContent=S[i][1]; cap.style.opacity=1; cry.classList.remove('on'); const d=dots[i]; requestAnimationFrame(()=>requestAnimationFrame(()=>{ d.style.transition=`width ${D}ms linear`; d.style.width='100%'; })); i++; t=setTimeout(step,D); }
    else { cap.style.opacity=0; cry.classList.add('on'); try{ v.preload='auto'; v.currentTime=0; const p=v.play(); p&&p.catch(()=>{}); }catch(e){} if(loop)t=setTimeout(()=>{ i=0; step(); },END); } };
  if(RM){ return {pause(){},end(){ i=S.length; step(); },stop}; }
  step(); return { pause(p){ if(p===paused)return; paused=p; if(p){ stop(); try{v.pause()}catch(e){} } else { stop(); step(); } },   /* 같은 상태로 다시 부르면 무시 — 타이머가 두 겹으로 돌아 빨라지던 문제 */ end(){ stop(); i=S.length; paused=false; step(); }, stop }; }
GJ.betaBanner=function(box){ if(!box||box.dataset.b)return; box.dataset.b=1;
  const ph=box.querySelector('.bnph'); ph.innerHTML='<div class="bphone"><div class="bsc"></div></div>'+(RM?'':'<button type="button" class="bctl" aria-label="멈춤">❚❚ 멈춤</button>');
  const ss=show(ph.querySelector('.bsc'),{loop:true}); let p=false; const ctl=ph.querySelector('.bctl');
  if(ctl)ctl.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); p=!p; ss.pause(p); ctl.textContent=p?'▶ 재생':'❚❚ 멈춤'; ctl.setAttribute('aria-label',p?'재생':'멈춤'); });
  /* 화면 밖이면 쉬기 */
  if('IntersectionObserver' in window&&!RM){ new IntersectionObserver(es=>es.forEach(en=>{ if(!p)ss.pause(!en.isIntersecting); })).observe(ph); }
  box.addEventListener('click',e=>{ if(e.target.closest('.bctl'))return; e.preventDefault(); open(ss,()=>{ if(!p)ss.pause(false); }); });
  box.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); box.click(); } }); };
function open(bg,after){ bg.pause(true); const ov=document.createElement('div'); ov.className='bov'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','가지런 앱 베타 안내');
  ov.innerHTML='<div class="bbox"><button type="button" class="bx" aria-label="닫기">✕</button><div class="bsc"></div><button type="button" class="bskip">건너뛰기 ›</button></div>';
  document.body.appendChild(ov); document.body.style.overflow='hidden'; const ss=show(ov.querySelector('.bsc'),{loop:false,big:true});
  const close=()=>{ ss.stop(); ov.remove(); document.body.style.overflow=''; document.removeEventListener('keydown',k); after&&after(); };
  const k=e=>{ if(e.key==='Escape')close(); }; document.addEventListener('keydown',k);
  ov.querySelector('.bx').onclick=close; ov.querySelector('.bskip').onclick=()=>ss.end(); ov.addEventListener('click',e=>{ if(e.target===ov)close(); }); ov.querySelector('.bx').focus(); }
})();
