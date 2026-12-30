/* 2026-12-14 메인 앱 배너 + '베타 안내 보기' = 사용자 선택 나안(카메라가 휴대폰으로 다가가기) — 동영상 광고처럼
   장면마다: 밀려 들어옴(슬라이드+페이드) → 기능 부분으로 다가감(줌 인)·노란 테두리 → 체크 3개 하나씩 → 멀어짐(줌 아웃) → 밀려 나감
   + 실시간 코칭 장면(사용자 지정): 달리는 중 심박이 높아지면 "심박이 너무 높아요. 속도를 줄이세요."
   끝: 크리스탈 가지 + 공식 카피(GJ.BRAND) · 배너는 반복(멈춤 단추 · 화면 밖이면 쉼), 누르면 화면 가득 한 번 · 움직임 줄이기 설정이면 멈춘 그림 */
(function(){
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const B=GJ.BRAND||{name:'가지런하다',slogan:'내 기록 × 검증된 훈련 이론 → 실시간 코칭 프로그램',sub:'무료 · 풀코스까지 맞춤 계획 · 근거 표시',beta:'지금은 출시 전 베타 테스트 중'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
/* 2026-12-14 사용자 지정 순서: 시작(금씨 메달 회전 → 로그인) → 초보 설문 → 훈련 스케줄 → 동적 스트레칭 → 러닝 중 → 심박수 코칭 → 결과(지도부터 아래로 끌어내리듯) → 내 훈련 기준 조정(TT) → 선물(메달함) → 크리스탈 가지
   모두 앱의 실제 화면 · 장면마다 다른 그림 · 9:16 그대로(확대해 잘라 넣지 않음)
   {i 그림, v 움직이는 화면(mp4), g 꼬리표, t 제목, fx·fy 다가갈 곳 %, z 배율, p 체크 3개(그 화면에 실제로 있는 것만), c 코칭 말풍선, r 앱의 붉은 깜빡임(rpulse 2초), i2·i3 이어지는 그림(h = 첫 그림을 보여 주는 시간), d 긴 화면 끌어내리기}
   2026-12-14 노란 강조 테두리 뺌(사용자 '거슬림') · 첫 장면 = 시작 화면 금씨 메달이 도는 것 → 로그인, 다음 = 초보 설문 */
const S=[
 {i:'/img/beta/s0_spin.jpg',v:'/img/beta/s0_spin.mp4',i2:'/img/beta/s0_login.jpg?v=20261230c',g:'START',t:'내 레벨 메달로 시작',fx:50,fy:36,z:1.35,p:['열면 내 레벨 메달이 한 바퀴','구글 계정으로 바로 시작','몇 가지 묻고 → 일정 → 실시간 코칭']},
 {i:'/img/beta/s1_ob.jpg?v=20261230c',i2:'/img/beta/s1_obn.jpg?v=20261230c',g:'SURVEY',t:'처음이어도 괜찮아요',fx:50,fy:30,z:1.3,p:['요즘 달리는 양 · 기록 · 요일','‘처음이에요’ 하나면 초보 일정','실력 아닌 달리는 양으로']},
 {i:'/img/beta/x_race.jpg?v=20261230e',g:'RACE',t:'나갈 대회부터 찾고',fx:50,fy:40,z:1.35,p:['전국 대회를 한곳에서','거리 · 지역 · 접수 중만 골라 보기','새 접수가 열리면 알림']},
 {i:'/img/beta/s1_plan.jpg?v=20261230c',g:'PLAN',t:'대회 날까지 맞춤 훈련 스케줄',fx:50,fy:70,z:1.4,p:['목표 대회까지 주마다 거리','기초 → 강화 → 실전 → 줄이기','TT로 실력 확인 · 예상 기록']},
 {i:'/img/beta/x_course.jpg?v=20261230e',i2:'/img/beta/x_course2.jpg?v=20261230e',h:3200,g:'COURSE',t:'어디서 뛸지도 찾아 줘요',fx:50,fy:55,z:1.25,p:['내 주변 공원 · 하천 · 트랙','거리 · 신호등 · 언덕까지','고르면 그 길로 바로 달리기']},
 {i:'/img/beta/s2_warm.jpg?v=20261230c',g:'WARM-UP',t:'달리기 전, 몸부터 깨우고',fx:50,fy:62,z:1.35,p:['달리기 전 4분 · 동적 스트레칭 8가지','동작마다 그림 · 시간 안내','원하는 동작부터 바로 시작']},
 {i:'/img/beta/5_run.jpg?v=20261230c',g:'RUN',t:'달리는 동안 바로 알려 줘요',fx:50,fy:32,z:1.45,p:['남은 거리 · 지금 구간','페이스 · 시간 · 심박 · 케이던스','이번 구간 목표 속도까지']},
 {i:'/img/beta/s4_hr.jpg?v=20261230c',g:'LIVE COACHING',t:'심박이 넘으면 화면이 붉게',fx:50,fy:30,z:1.3,c:1,r:1,p:['심박 상한을 넘으면 붉은 화면','위험하면 깜빡이며 음성으로','화면을 안 봐도 알 수 있게']},
 {i:'/img/beta/s5_result.jpg?v=20261230d',g:'RESULT',t:'끝나면 지도부터 분석까지',fx:50,fy:50,z:1,d:1,p:['바퀴마다 빠르기를 색으로','VO₂max · 페이스 · 심박','심박 존 · 훈련 부하 · 체력']},
 {i:'/img/beta/x_post1.jpg?v=20261230e',i2:'/img/beta/x_post2.jpg?v=20261230e',i3:'/img/beta/x_post3.jpg?v=20261230e',h:2300,g:'POSTER',t:'오늘 달리기가 영화 포스터로',fx:50,fy:60,z:1.3,p:['사진 12가지 중에 골라서','내가 달린 길 · 거리 · 페이스까지','저장해서 바로 공유']},
 {i:'/img/beta/x_land.jpg?v=20261230e',i2:'/img/beta/x_land2.jpg?v=20261230e',h:3400,g:'LAND',t:'땅따먹기, 달린 만큼 내 땅',fx:50,fy:55,z:1.25,p:['달린 길이 칸으로 칠해져요','한 바퀴 돌면 그 안이 내 땅','내 땅 넓이를 여의도와 견주기']},
 {i:'/img/beta/s6_tt2.jpg?v=20261230c',g:'LEVEL UP',t:'실력이 오르면 내 훈련 기준도 다시',fx:50,fy:47,z:1.45,p:['TT로 실력 점수(VDOT)','훈련 속도 다시 계산','예상 10km 기록']},
 {i:'/img/beta/s7_gift.jpg?v=20261230c',i2:'/img/beta/s8_medal.jpg?v=20261230c',g:'GIFT',t:'레벨이 오르면 선물이 와요',fx:50,fy:47,z:1.3,p:['선물 상자를 열면 레벨 메달','받은 메달은 메달함에','누르면 축하 장면 다시 보기']}];
const COACH='심박이 너무 높아요. 속도를 줄이세요.';
const spk='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const rigH=()=>`<div class="arig pre"><div class="aph"><div class="ascr"><img alt=""><video class="iv" muted playsinline preload="none"></video><img class="i2" alt=""><div class="ahl"></div></div></div></div>`;
const cryH=film=>`<div class="acry"><video src="/img/beta/crystal.mp4" muted playsinline loop preload="none"></video><b>${esc(B.name)}</b><small>${esc(B.slogan)}</small><span>${esc(B.sub)} · 곧 출시</span>${film?`<a class="akk" href="${GJ.KAKAO||'#'}">● 카톡으로 출시 알림 받기</a>${!GJ.OPEN?'<a class="ain" href="/guide/install/">베타 설치 안내 ›</a>':''}`:''}</div>`;
function play(app,film,{loop,onEnd}){ const T=[], at=(ms,f)=>T.push(setTimeout(f,ms)), clr=()=>{ T.forEach(clearTimeout); T.length=0; };
  const rig=app.querySelector('.arig'), img=rig.querySelector('img'), img2=rig.querySelector('.i2'), vid=rig.querySelector('.iv'), scr=rig.querySelector('.ascr'), hl=rig.querySelector('.ahl'), pts=app.querySelector('.apts'), tag=app.querySelector('.atag'), sct=app.querySelector('.asct'), cry=app.querySelector('.acry'), v=cry.querySelector('video'), bars=[...app.querySelectorAll('.aprog b')], bub=app.querySelector('.abub');
  const D0=film?6600:5800; let i=0, stopped=false;
  const scene=()=>{ if(stopped)return;
    if(i>=S.length){ pts.innerHTML=''; tag&&tag.classList.remove('on'); sct&&sct.classList.remove('on'); cry.classList.add('on'); try{ v.preload='auto'; v.currentTime=0; const p=v.play(); p&&p.catch(()=>{}); }catch(e){} bars.forEach(b=>{ b.style.transition='none'; b.style.width='100%'; }); at(film?7000:5200,()=>{ if(loop){ cry.classList.remove('on'); i=0; at(900,scene); } else onEnd&&onEnd(); }); return; }
    const s=S[i], D=s.d?Math.round(D0*3.2):s.v?Math.round(D0*1.15):s.i2?Math.round(D0*1.3):D0; cry.classList.remove('on');
    bars.forEach((b,k)=>{ b.style.transition='none'; b.style.width=k<i?'100%':'0'; }); const bb=bars[i]; if(bb)requestAnimationFrame(()=>requestAnimationFrame(()=>{ bb.style.transition=`width ${D}ms linear`; bb.style.width='100%'; }));
    img.style.transition='none'; img.style.transform=''; img.className=s.d?'tall':s.r?'pulse':''; vid.classList.remove('on'); try{ vid.pause(); }catch(e){} if(s.v){ vid.src=s.v; vid.currentTime=0; } img.src=s.i; img2.classList.remove('on'); if(s.i2)img2.src=s.i2;
    rig.style.transition='none'; rig.className='arig pre'; rig.style.transform=''; rig.style.transformOrigin=`${s.fx}% ${s.fy}%`; void rig.offsetWidth; rig.style.transition='';
    hl.classList.remove('on'); bub&&bub.classList.remove('on'); if(0&&s.h)Object.assign(hl.style,{left:s.h.x+'%',top:s.h.y+'%',width:s.h.w+'%',height:s.h.h+'%'});
    pts.innerHTML=s.p.map(t=>`<div class="apt"><i>✓</i>${esc(t)}</div>`).join(''); const P=[...pts.children];
    if(tag){ tag.classList.remove('on'); tag.textContent=s.g; }
    if(sct){ sct.classList.remove('on'); sct.querySelector('small').textContent=s.g; sct.querySelector('h3').textContent=s.t; }
    at(60,()=>{ rig.className='arig'; tag&&tag.classList.add('on'); sct&&sct.classList.add('on'); });   // 밀려 들어옴
    if(s.d){   // 긴 결과 화면: 지도부터 아래로 끌어내리듯 끝까지
      at(1100,()=>{ const go=()=>{ const dist=Math.max(0,img.offsetHeight-scr.offsetHeight); img.style.transition=`transform ${D-3600}ms cubic-bezier(.45,.05,.55,.95)`; img.style.transform=`translateY(-${dist}px)`; }; img.complete&&img.naturalHeight?go():img.addEventListener('load',go,{once:true}); });
      P.forEach((p,k)=>at(1600+k*Math.round((D-4200)/3),()=>p.classList.add('on')));
    } else {
      if(s.z>1)at(900,()=>{ const sc=Math.min(s.z,film?s.z:1.3,innerWidth<720?1.12:9), dy=(50-s.fy)*rig.offsetHeight/100*0.9*(sc-1)/(s.z-1); rig.style.transform=`translateX(-50%) translateY(${dy}px) scale(${sc})`;   /* 배너·폰에서는 덜 다가감(단추·글을 가리지 않게) */ });   // 다가감
      if(s.v){ at(250,()=>{ vid.classList.add('on'); const p=vid.play(); p&&p.catch(()=>{}); }); at(3300,()=>{ img2.classList.add('on'); vid.classList.remove('on'); }); P.forEach((p,k)=>at(900+k*1100,()=>p.classList.add('on'))); }
      else if(s.i2){ at(s.h||1500,()=>{ img2.classList.add('on'); }); if(s.i3){ new Image().src=s.i3; at(4500,()=>{ img.src=s.i3; img2.classList.remove('on'); }); }  P.forEach((p,k)=>at(1300+k*900,()=>p.classList.add('on'))); }   // 선물 상자 → 메달함
      else { at(1700,()=>{ if(s.c){ bub&&bub.classList.add('on'); } });   // 강조 · 코칭
        P.forEach((p,k)=>at((s.c?2600:1900)+k*480,()=>p.classList.add('on'))); }
    }
    at(D-2100,()=>{ hl.classList.remove('on'); bub&&bub.classList.remove('on'); rig.style.transform=''; });   // 멀어짐
    at(D-800,()=>{ rig.className='arig post'; P.forEach(p=>p.classList.remove('on')); tag&&tag.classList.remove('on'); sct&&sct.classList.remove('on'); });   // 밀려 나감
    i++; at(D,scene); };
  scene(); return { stop(){ stopped=true; clr(); try{v.pause()}catch(e){} }, start(){ if(!stopped)return; stopped=false; scene(); }, end(){ clr(); i=S.length; stopped=false; scene(); } }; }
const bubH=()=>`<div class="abub"><i>${spk}</i><span>${esc(COACH)}</span></div>`;
GJ.betaBanner=function(box){ if(!box||box.dataset.b)return; box.dataset.b=1; box.classList.add('ad');
  /* 2026-12-26 가안: 배너는 멈춘 휴대폰 4대, 누르면 소개 영상 */
  box.addEventListener('click',e=>{ e.preventDefault(); film(()=>box.focus()); });
  box.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); box.click(); } }); };
function film(after){ const ov=document.createElement('div'); ov.className='aov'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','가지런 앱 소개 영상');
  ov.innerHTML=`<div class="afilm"><div class="aprog">${S.map(()=>'<i><b></b></i>').join('')}</div><div class="at"><div class="abr"><img src="/img/brand/gaji-icon-192.png" alt="" width="40" height="40"><span>가지런<em>하다</em></span></div><div class="asct"><small></small><h3></h3></div><div class="apts"></div></div><div class="astage"><div class="aglow"></div>${rigH()}</div>${bubH()}${cryH(true)}<button type="button" class="ax" aria-label="닫기">✕</button><button type="button" class="askip">건너뛰기 ›</button></div>`;
  document.body.appendChild(ov); document.body.style.overflow='hidden'; const f=play(ov.querySelector('.afilm'),true,{loop:false});
  const close=()=>{ f.stop(); ov.remove(); document.body.style.overflow=''; document.removeEventListener('keydown',k); after&&after(); };
  const k=e=>{ if(e.key==='Escape')close(); }; document.addEventListener('keydown',k);
  ov.querySelector('.ax').onclick=close; ov.querySelector('.askip').onclick=()=>f.end(); ov.addEventListener('click',e=>{ if(e.target===ov)close(); }); ov.querySelector('.ax').focus(); }
})();
