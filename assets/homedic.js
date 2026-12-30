/* 첫 쪽 맨 아래 러닝 용어 검색 (2026-12-30 사용자 선택: 다안 어두운 판). 낱말은 dict.js의 GJ.DICT 그대로 — 사전에 낱말을 더하면 여기도 저절로 늘어난다.
   오른쪽 목록은 8줄 고정, 낱말이 늘면 아래로 길어지지 않고 옆으로 끌어서 더 본다(사용자 지시) */
(function(){ const host=document.getElementById('hdic'); if(!host||!GJ.DICT)return; const D=GJ.DICT, esc=GJ.esc, by=i=>D.find(d=>d[0]===i);
/* 다르게 부르는 말 — 검색에만 쓴다 */
const KW={zone:'존2 zone2 카르보넨',easy:'이지런 조깅',long:'lsd 장거리 긴달리기',runwalk:'런워크 걷뛰 초보',tt:'타임트라이얼 기록측정',shoes:'신발 운동화',hrm:'워치 시계 가슴띠 심박측정',core:'플랭크 근력',warmup:'워밍업 준비',cooldown:'쿨링다운 마무리',cadence:'spm 발걸음 보폭 걸음수',vo2max:'최대산소섭취량 브이오투맥스',vdot:'브이닷',pace:'속도 빠르기',interval:'인터발',tempo:'역치','calc-pred':'예상 마라톤 하프 기록','cool-ex':'스트레칭','warm-ex':'스트레칭 동적',hrmax:'최고심박',hrrest:'안정시 휴식기'};
const nm=d=>d[1].replace('(기록 측정)','').replace(' 고르는 법',' 고르기'), N=s=>String(s).toLowerCase().replace(/₂/g,'2').replace(/[\s()·+.-]/g,'');
const find=q=>{ q=N(q); if(!q)return null; return D.map(d=>{ const n=N(nm(d)), e=N(d[5]||''), w=N(KW[d[0]]||''); return [d,n===q?0:n.startsWith(q)?1:n.includes(q)?2:e.startsWith(q)?3:w.includes(q)?4:e.includes(q)?5:N(d[4]).includes(q)?6:9]; }).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]).map(x=>x[0]); };
host.innerHTML=`<div class="hdL"><label class="hdQ"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input type="search" placeholder="러닝 용어 검색" aria-label="러닝 용어 검색" autocomplete="off"></label><div class="hdA" aria-live="polite"></div></div>
<div class="hdR"><div class="hdW" role="group" aria-label="러닝 용어 ${D.length}개">${D.map(d=>`<button type="button" data-d="${esc(d[0])}" aria-pressed="false">${esc(nm(d))}</button>`).join('')}</div><div class="hdB" aria-hidden="true"><i></i></div></div>`;
const $=s=>host.querySelector(s), inp=$('input'), an=$('.hdA'), W=$('.hdW'), B=[...W.children];
const bar=()=>{ const more=W.scrollWidth>W.clientWidth+2; host.classList.toggle('hdmore',more); W.classList.toggle('l',more&&W.scrollLeft>4); W.classList.toggle('r',more&&W.scrollLeft<W.scrollWidth-W.clientWidth-4);
  const i=$('.hdB i'); i.style.width=W.clientWidth/W.scrollWidth*100+'%'; i.style.left=W.scrollLeft/W.scrollWidth*100+'%'; };
const see=b=>{ if(!b)return; const a=W.getBoundingClientRect(), r=b.getBoundingClientRect(), P=36; if(r.left<a.left+4||r.right>a.right-4)W.scrollTo({left:W.scrollLeft+(r.left<a.left+4?r.left-a.left-P:r.right-a.right+P),behavior:'smooth'}); };
const show=d=>{ B.forEach(b=>b.setAttribute('aria-pressed',!!d&&b.dataset.d===d[0]));
  an.innerHTML=d?`<small>${esc(d[5]||'달리기 실력 점수')}</small><h3>${esc(nm(d))}</h3><p>${esc(d[4])}</p><a href="/dict/${esc(d[0])}/">자세히 보기</a>`:`<small>찾는 낱말이 없어요</small><h3>아직 없어요</h3><p>다른 말로 찾아보거나 낱말을 눌러 보세요</p><a href="/dict/">러닝 사전 전체</a>`; };
const mark=R=>B.forEach(b=>b.classList.toggle('off',!!R&&!R.some(d=>d[0]===b.dataset.d)));
inp.addEventListener('input',()=>{ const R=find(inp.value); mark(R); if(R){ show(R[0]); see(R[0]&&B.find(b=>b.dataset.d===R[0][0])); } });
let g=null, moved=false;   /* 마우스로 끌기 — 손가락은 브라우저 스크롤 그대로 */
W.addEventListener('pointerdown',e=>{ moved=false; if(e.pointerType==='mouse'&&!e.button)g={x:e.clientX,s:W.scrollLeft}; });
addEventListener('pointermove',e=>{ if(!g)return; const dx=e.clientX-g.x; if(!moved&&Math.abs(dx)<6)return; moved=true; W.classList.add('drag'); W.scrollLeft=g.s-dx; });
const end=()=>{ if(!g)return; g=null; W.classList.remove('drag'); }; addEventListener('pointerup',end); addEventListener('pointercancel',end); addEventListener('blur',end);
W.addEventListener('click',e=>{ const b=e.target.closest('button'); if(moved){ moved=false; return; } if(!b)return; inp.value=''; mark(null); show(by(b.dataset.d)); see(b); const t=an.getBoundingClientRect().top; if(t<70)host.scrollIntoView({behavior:'smooth',block:'start'}); });
W.addEventListener('dragstart',e=>e.preventDefault()); W.addEventListener('scroll',bar,{passive:true}); addEventListener('resize',bar);
if(window.ResizeObserver)new ResizeObserver(bar).observe(W); show(by('cadence')||D[0]); bar(); })();
