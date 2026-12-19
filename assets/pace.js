/* 2026-12-19 대회 기록 예측 윗부분 — 목표 페이스·구간 안내(나안: 세로 타임라인 + 출발 전·먹고 마시기·제한시간 상자)
   근거: 시간당 탄수화물 30~60g(ACSM·AND·DC 공동 권고) · 물은 몸무게가 2% 넘게 줄지 않게, 너무 많이 마시지 않게(ACSM 수분 보충 권고)
   · 추위엔 목마름을 덜 느낌(GSSI, Kenefick) · 속도를 고르게 유지할수록 유리(Díaz 외 2019, 6대 메이저 마라톤 페이스 연구)
   · 제한시간·회송 차량·실격·칩(서울마라톤 공식 안내) · 공인 코스는 가장 짧은 선으로 잼(World Athletics·AIMS)
   1km 페이스는 초 아래 버림(반올림하면 목표를 넘김). 표지판 통과 시간 = 목표 시간 × (표지판 거리 / 공식 거리) — 더 뛴 거리는 고르게 퍼진다고 봄 */
(function(){
const E=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mf=s=>{ s=Math.floor(s); return Math.floor(s/60)+"'"+String(s%60).padStart(2,'0')+'"'; };
const DIST=[['42195','풀코스'],['21097.5','하프'],['10000','10km'],['5000','5km'],['c','직접 입력']];
const CHIP={42195:[['서브3','3:00:00'],['서브3:30','3:30:00'],['서브4','4:00:00'],['서브4:30','4:30:00']],21097.5:[['1:30','1:30:00'],['1:45','1:45:00'],['2:00','2:00:00'],['2:30','2:30:00']],10000:[['40분','40:00'],['50분','50:00'],['1시간','1:00:00'],['1:10','1:10:00']],5000:[['20분','20:00'],['25분','25:00'],['30분','30:00'],['35분','35:00']]};
const XDEF={42195:300,21097.5:200,10000:100,5000:0};
const CUT={42195:[5*3600,'서울마라톤 풀코스 5시간 기준'],10000:[5400,'서울마라톤 10km 1시간 30분 기준']};
const GEL=35*60;
GJ.paceGuide=function(){
  const hero=document.querySelector('.chero'); if(!hero||document.getElementById('pg'))return;
  let sv={}; try{ sv=JSON.parse(localStorage.getItem('gj_calc')||'{}'); }catch(e){}
  hero.insertAdjacentHTML('afterend',`<section class="pgw" id="pg"><h2>목표 페이스 · 구간 안내</h2><p class="pgs">거리와 목표 시간을 넣으면 구간마다 지나야 할 시간과, 그 구간에서 할 것·주의할 것을 보여 드려요</p>
   <form class="pgin" id="pgin" onsubmit="return false"><label>달리기 거리<span class="pgd"><select id="pgd">${DIST.map(d=>`<option value="${d[0]}">${d[1]}</option>`).join('')}</select><input id="pgdk" inputmode="decimal" placeholder="km 입력" hidden><em hidden>km</em></span></label><label>목표 시간 (시:분:초)<input id="pgt" value="4:00:00"></label><label>실제로 더 뛰는 거리<select id="pgx"><option value="0">0m</option><option value="100">100m</option><option value="200">200m</option><option value="300">300m</option><option value="400">400m</option></select></label><button type="submit">계산하기</button></form>
   <div class="pgc" id="pgc"></div><div id="pgr"></div></section>`);
  const g=id=>document.getElementById(id);
  if(sv.pd&&DIST.some(d=>d[0]===sv.pd))g('pgd').value=sv.pd; if(sv.pdk)g('pgdk').value=sv.pdk; if(sv.pt)g('pgt').value=sv.pt; g('pgx').value=String(sv.px!=null?sv.px:(XDEF[+g('pgd').value]??0));
  const tg=e=>{ const on=g('pgd').value==='c', k=g('pgdk'); k.hidden=!on; k.parentNode.querySelector('em').hidden=!on; k.classList.toggle('need',on&&!k.value.trim()); if(e&&on&&!k.value)k.focus(); };
  const chips=()=>{ const L=CHIP[+g('pgd').value]||[]; g('pgc').innerHTML=L.map(c=>`<button type="button" data-t="${c[1]}" class="${GJ.tsec(c[1])===GJ.tsec(g('pgt').value)?'on':''}">${c[0]}</button>`).join(''); g('pgc').querySelectorAll('button').forEach(b=>b.onclick=()=>{ g('pgt').value=b.dataset.t; run(1); }); };
  g('pgd').addEventListener('change',e=>{ tg(e); if(g('pgd').value!=='c')g('pgx').value=String(XDEF[+g('pgd').value]??0); run(0); });
  g('pgx').addEventListener('change',()=>run(1)); g('pgdk').addEventListener('input',()=>g('pgdk').classList.toggle('need',!g('pgdk').value.trim()));
  g('pgin').addEventListener('submit',e=>{ e.preventDefault(); run(1); }); tg(); run(0);
  function run(save){ const out=g('pgr'), dv=g('pgd').value, dk=g('pgdk').value, tv=g('pgt').value, xm=+g('pgx').value||0; chips();
    let d; if(dv==='c'){ if(!String(dk||'').trim()){ out.innerHTML='<div class="mask"><b>몇 km를 달리나요?</b><br><span>위 칸에 거리를 넣고 계산하기를 누르면 구간 안내가 나와요</span></div>'; return; }
      const km=parseFloat(String(dk).replace(',','.')); if(!(km>=1&&km<=100)){ out.innerHTML='<p class="pgerr">달리기 거리를 1~100km 사이로 넣어 주세요 (예: 32)</p>'; return; } d=km*1000; } else d=+dv;
    const t=GJ.tsec(tv), p0=t/(d/1000); if(!(t>0)||p0<150||p0>1200){ out.innerHTML='<p class="pgerr">목표 시간을 확인해 주세요 (예: 4:00:00 · 55:00)</p>'; return; }
    if(save){ try{ const s=JSON.parse(localStorage.getItem('gj_calc')||'{}'); Object.assign(s,{pd:dv,pdk:dk,pt:tv,px:xm}); localStorage.setItem('gj_calc',JSON.stringify(s)); }catch(e){} }
    const p=t/((d+xm)/1000), at=m=>t*m/d, nm=d===42195?'풀코스':d===21097.5?'하프':(+(d/1000).toFixed(3))+'km', half=d/2;
    const gels=t>3600?Array.from({length:Math.floor((t-1)/GEL)},(_,i)=>(i+1)*GEL).filter(s=>s<t-15*60):[];
    const gelKm=gels.map(s=>s/t*d/1000);
    const cut=CUT[d];
    const mid=d===42195?['하프 표지판',at(21097.5),'여기까지 지나기']:['절반 지점',at(half),(half/1000).toFixed(d%2000?2:0).replace(/\.?0+$/,'')+'km'];
    const sum=`<div class="pgsum"><div class="k">1km 페이스<b>${mf(p)}</b>${xm?`${xm}m 더 뛰는 걸 넣은 값 · 공식 거리로 나누면 ${mf(p0)}`:'공식 거리 기준'}</div><div>${mid[0]}<b>${GJ.clock(mid[1])}</b>${mid[2]}</div><div>젤 먹을 때<b>${gels.length?'35분마다':'안 먹어도 돼요'}</b>${gels.length?`${gels.length}번 · 약 ${(gelKm[0]).toFixed(0)}km마다`:'1시간 안쪽 달리기'}</div><div>제한시간 여유<b>${cut?(cut[0]>t?GJ.clock(cut[0]-t):'넘어요'):'—'}</b>${cut?cut[1]:'대회 안내문에서 확인'}</div></div>`;
    /* 타임라인 지점 */
    const step=d>=10000?5000:1000; let P=[[0,'출발']]; for(let k=step;k<d-1;k+=step)P.push([k,(k/1000)+'km']); if(d===42195)P.push([21097.5,'하프']); P.sort((a,b)=>a[0]-b[0]); P.push([d,'완주']);
    let gi=0, firstW=true, lastGelNote=false;
    const inner=P.filter(x=>x[0]>0&&x[0]<d), midM=d===42195?21097.5:(inner.length?inner.reduce((a,x)=>Math.abs(x[0]-half)<Math.abs(a-half)?x[0]:a,inner[0][0]):-1);
    const items=P.map(([m,n],i)=>{ const tags=[], txt=[]; const prev=i?P[i-1][0]:0;
      if(m===0){ txt.push('배정받은 그룹에서 출발 · 목표보다 빠르게 나가지 않기'); }
      if(m>0&&m<d&&m%5000===0){ tags.push(['급수','w']); if(firstW){ txt.push('첫 급수 — 물 한두 모금'); firstW=false; } }
      const here=gelKm.filter(k=>k*1000>prev+0.1&&k*1000<=m+0.1); if(here.length){ tags.push(['젤','g']); here.forEach(k=>{ gi++; txt.push(`젤 ${gi}번째 — 약 ${k.toFixed(1)}km`); }); }
      if(m===midM) txt.push('절반쯤 — 여기까지 목표 시간 안이면 잘 가고 있어요');
      if(d===42195&&m===30000) txt.push('여기부터 속도가 떨어지기 쉬워요 — 고른 속도 유지가 유리해요');
      if(gelKm.length&&!lastGelNote&&gelKm[gelKm.length-1]*1000<=m+0.1&&here.length&&gi===gelKm.length){ txt.push('마지막 젤'); lastGelNote=true; }
      if(m===d) txt.push('도착 매트를 꼭 밟고 지나기');
      if(m>0&&m<d&&!txt.length&&!tags.length) txt.push('표지판 시간이 목표와 맞는지 보기');
      return `<li class="pti"><div class="r"><b>${E(n)}</b><span>${m?GJ.clock(at(m)):'0:00'}</span></div>${tags.length?`<div class="tags">${tags.map(x=>`<i class="${x[1]}">${x[0]}</i>`).join('')}</div>`:''}${txt.length?`<p>${txt.map(E).join(' · ')}</p>`:''}</li>`; }).join('');
    const box=`<div class="pgb"><div><h3>출발 전</h3><ul><li>배정받은 그룹에서 출발 — 앞 그룹에서 출발하면 실격</li><li>칩 달린 번호표를 달고, 출발·5km마다·도착 매트를 밟기 — 안 밟으면 기록이 없어요</li></ul></div>
      <div><h3>먹고 마시기</h3><ul>${t>3600?'<li>젤은 35분마다 1개 — 1시간 넘게 달릴 땐 시간당 탄수화물 30~60g</li>':'<li>1시간 안쪽이면 물만으로 충분해요</li>'}<li>급수대에서 물 한두 모금 — 몸무게가 2% 넘게 줄지 않을 만큼, 한꺼번에 많이 마시지 않기</li><li>추운 날엔 목마름을 덜 느껴요 — 목마르지 않아도 거르지 않기</li></ul></div>
      <div><h3>제한시간 · 실격</h3><ul>${cut?`<li>${E(cut[1])} — ${cut[0]>t?'지금 목표는 '+GJ.clock(cut[0]-t)+' 여유':'지금 목표는 제한시간을 넘어요'}</li><li>제한시간을 넘기면 회송 차량에 타요</li>`:'<li>제한시간은 대회마다 달라요 — 대회 안내문에서 확인</li>'}<li>어지럽거나 가슴이 아프면 바로 멈추고 운영요원·의료진에게 도움 요청</li></ul></div></div>`;
    out.innerHTML=sum+`<div class="pgtl"><ol class="ptl">${items}</ol>${box}</div><p class="pgn">통과 시간은 그 표지판(공식 거리)을 지날 목표 시간이에요 · 급수대 위치·간격은 대회마다 달라요(서울마라톤은 5km마다)<br>근거: 시간당 탄수화물 30~60g(미국스포츠의학회 등 공동 권고) · 수분 보충(미국스포츠의학회) · 추위와 목마름(GSSI) · 고른 속도(Díaz 외 2019) · 제한시간·회송 차량·실격·칩(서울마라톤 공식 안내) · 공인 코스는 가장 짧은 선으로 재요(World Athletics·AIMS)</p>`;
  }
};
})();
