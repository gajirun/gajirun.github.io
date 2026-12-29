/* 계산 과정 풀이 (2026-12-29 다안) — 계산기에 넣은 숫자로 과정을 풀어 보인다. 식은 dict.js(VDOT)·vo2.js(VO₂max)와 같은 함수를 쓴다 */
(function(){
const A=(t,u)=>u?`<a href="${u}">${t}</a>`:t, C=(h,n,u,w,s,l)=>`<li${l?' class="last"':''}><h3>${h}</h3><div class="n">${n}${u?`<small>${u}</small>`:''}</div><div class="wy">${w}</div><div class="srx">근거 ${s}</div></li>`;
const DG='Daniels·Gilbert 1979', DB='Daniels 책(4판, 2021)', M=GJ.mmss, R=a=>M(a[0])+'~'+M(a[1]);
const N=[[1000,'1km'],[2000,'2km'],[3000,'3km'],[5000,'5km'],[10000,'10km'],[21097.5,'하프'],[42195,'풀코스']], nm=m=>(N.find(x=>x[0]===m)||[0,+(m/1000).toFixed(2)+'km'])[1];
const END={
 easy:(v,P)=>['이지런',R(P.easy),`VDOT ${v}의 59~74%만큼 산소를 쓰는 속도예요.`],
 warm:(v,P)=>['첫 1km',M(P.easy[1])+'보다 느리게',`이지런의 느린 끝(VDOT ${v}의 59%)이에요. 그보다 느리게 시작하는 것은 가지런이 정했어요.`],
 T:(v,P)=>['템포런',R(P.T),`VDOT ${v}의 88%만큼 산소를 쓰는 속도예요. 앞뒤 3초는 가지런이 정한 폭이에요.`],
 I:(v,P)=>['인터벌',R(P.I),`VDOT ${v}의 97.5%만큼 산소를 쓰는 속도예요. 앞뒤 3초는 가지런이 정한 폭이에요.`],
 all:(v,P)=>['훈련 페이스',M(P.easy[0])+'부터',`이지런 59~74% → ${R(P.easy)}<br>템포런 88% → ${R(P.T)}<br>인터벌 97.5% → ${R(P.I)}`],
 pred:(v,P,V,o)=>{ const d=o.to||(o.m>=42195?21097.5:42195), t=GJ.raceT(V,d); return [nm(d)+' 예상',GJ.clock(t*60),`이 시간에 쓴 산소 ${GJ.vo2(d/t).toFixed(1)}을 낼 수 있는 힘 ${(GJ.pct(t)*100).toFixed(1)}%로 나누면 다시 ${v}이에요. 이렇게 점수가 같아지는 시간을 찾아요.`]; }};
GJ.howV=(o,end)=>{ const s=o.kind==='tt'?o.sec*.97:o.sec, t=s/60; if(!(o.m>0)||!(s>=(o.min||210)))return ''; const V=GJ.vdot(o.m,t); if(!(V>10&&V<90))return '';
  const w=Math.round(o.m/t), x=GJ.vo2(o.m/t), p=GJ.pct(t), v=V.toFixed(1), e=END[end](v,GJ.trainPaces(V),V,o), tt=+t.toFixed(1);
  return C('쓴 산소',x.toFixed(1),'ml/kg/분',`${nm(o.m)}를 ${GJ.clock(s)}에, 1분에 ${w}m를 달렸어요.${o.kind==='tt'?' 혼자 뛴 기록이라 3% 빠르게 바꿨어요.':''}<br>0.182258 × ${w} + 0.000104 × ${w}² − 4.6`,DG)
   +C('낼 수 있는 힘',(p*100).toFixed(1)+'%','',`${tt}분 동안 이어서 낼 수 있는 힘이에요. 길게 뛸수록 낮아져요.<br>0.8 + 0.1894393 × e<sup>−0.012778 × ${tt}</sup> + 0.2989558 × e<sup>−0.1932605 × ${tt}</sup>`,DG)
   +C('VDOT',v,'',`${x.toFixed(1)} ÷ ${(p*100).toFixed(1)}%`,DG)+C(e[0],e[1],'',e[2],end==='pred'?DG:DB,1); };
/* 계산기 칸(.vex) 옆에 과정을 붙이고, 숫자를 바꾸면 같이 바꾼다. ids=[거리칸, 시간칸], q=값이 없을 때 쓸 [m,초] */
GJ.how=(ids,end,q)=>{ const $=i=>document.getElementById(i), b=$(ids[0]).closest('.vex'), w=document.createElement('div'); w.className='calc2 q'; b.before(w); w.append(b); w.insertAdjacentHTML('beforeend','<ol class="stp" aria-label="계산 과정"></ol>'); const ol=w.lastChild;
  const f=()=>{ const r=$(ids[1]).value.trim(), o=!r&&q?{m:q[0],sec:q[1]}:{m:+$(ids[0]).value,sec:GJ.tsec(r)}; const h=GJ.howV(o,end); ol.innerHTML=h; ol.hidden=!h; };
  ids.forEach(i=>['input','change'].forEach(e=>$(i).addEventListener(e,f))); f(); };
/* VO₂max 쪽 */
GJ.howO2=()=>{ const V=GJ.VO2, $=i=>document.getElementById(i), f1=V.f1, W={sw:A('Swain 외 1994','https://doi.org/10.1249/00005768-199401000-00019'),tn:A('Tanaka 외 2001','https://doi.org/10.1016/S0735-1097(00)01054-8'),jg:A('Jang 외 2019','https://www.mdpi.com/2077-0383/8/12/2191')};
  const pf=s=>Math.floor(s/60)+'분'+(s%60?' '+s%60+'초':''), near=(L,x)=>L.reduce((m,y)=>Math.abs(y-x)<Math.abs(m-x)?y:m);
  const draw=()=>{ const age=+$('va').value, own=+$('vm').value, max=own||(age>=10&&age<=100?V.hrmax(age):0), s=$('vs').value, km=+$('vk').value, sec=GJ.tsec($('vt').value), hr=+$('vh').value, q=V.calc({km,sec,hr,max}); $('stp').hidden=!!q.err; if(q.err)return;
    const w=Math.round(km*60000/sec), ph=hr/max*100, a=V.avg(s,age);
    $('stp').innerHTML=C('쓴 산소',f1(q.o),'ml/kg/분',`1분에 ${w}m를 달렸어요.<br>0.182258 × ${w} + 0.000104 × ${w}² − 4.6`,DG)+C('최대 심박',max,'',own?'직접 넣은 숫자예요.':`208 − 0.7 × ${age}세. 잰 값이 있으면 그 숫자를 써요.`,W.tn)
     +C('쓴 힘',Math.round(q.f*100)+'%','',`심박 ${hr}은 최대 심박의 ${Math.round(ph)}%예요.<br>(${Math.round(ph)} − 37) ÷ 64`,W.sw)+C('VO₂max',f1(q.v),'',`${f1(q.o)} ÷ ${Math.round(q.f*100)}%${a?`<br>${a.n} 중 ${V.rank(s,age,q.v)}`:''}`,a?W.jg:DG,1);
    const H=[70,75,80,85,90], P=[270,300,330,360,390,420,450,480], np=near(P,sec/km), nh=near(H,ph);
    $('mat').innerHTML=`<div class="tw"><table class="tm"><thead><tr><th>1km</th>${H.map(h=>`<th>${h}%<small>심박 ${Math.round(max*h/100)}</small></th>`).join('')}</tr></thead><tbody>${P.map(p=>`<tr><th>${pf(p)}</th>${H.map(h=>`<td${p===np&&h===nh?' class="on"':''}>${f1(GJ.vo2(60000/p)/((h-37)/64))}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="cap">위쪽 숫자는 최대 심박의 몇 %로 달렸는지예요. 색칠한 칸이 위에 넣은 기록과 가장 가까워요.</p>`; };
  ['vs','va','vk','vt','vh','vm'].forEach(i=>['input','change'].forEach(e=>$(i).addEventListener(e,draw))); draw(); };
})();
