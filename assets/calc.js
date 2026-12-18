/* 계산기 — 앱과 같은 식(Daniels 4판 · Karvonen). 화면 짜임(가·나·다안)만 다르고 계산은 하나 */
GJ.CT={rec:['리커버리런','#3A86C8','이지런보다 느리게'],easy:['이지런','#22A06B','대화 가능 속도'],long:['LSD','#128A7A','천천히 오래'],M:['마라톤 페이스','#6E4BC1','풀코스 완주 속도'],T:['템포런','#F08A24','1시간 버틸 속도 · 20~30분'],I:['인터벌','#E0473C','숨찬 속도 3~5분 반복'],R:['레페티션','#B5306B','1~2분 전력 · 완전 휴식']};
GJ.ZC=['#3A86C8','#22A06B','#A08C14','#E8642C','#E0473C'];
GJ.calcRun=(o)=>{ const adj=o.kind==='tt'?o.sec*0.97:o.sec; const vd=GJ.vdot(o.m,adj/60); if(!(vd>10&&vd<90))return null; const P=GJ.trainPaces(vd);
  const M=o.hm, R=o.rhr, hrr=R>30&&M>R+40, k=f=>Math.round(hrr?R+(M-R)*f:M*f), B=hrr?[k(.6),k(.7),k(.8),k(.9)]:[k(.7),k(.8),k(.88),k(.92)];
  const hr={rec:`♥ ${Math.round(B[1]*0.95)} 아래`,easy:`♥ ${B[1]} 아래`,long:`♥ ${B[1]} 아래`,M:`♥ ${B[1]}~${B[2]}`,T:`♥ ${B[2]}~${B[3]}`,I:`♥ ${B[3]}↑`,R:'심박 대신 속도'};
  const pred=[[5000,'5km'],[10000,'10km'],[21097.5,'하프'],[42195,'풀코스']].map(([d,n])=>({n,d,t:GJ.raceT(vd,d)*60}));
  return {vd,P,hr,B,hrr,M,R,pred,adj,o}; };
GJ.rng=a=>Array.isArray(a)?GJ.mmss(a[0])+' ~ '+GJ.mmss(a[1]):GJ.mmss(a);
GJ.cTypes=r=>`<div class="ctype">${Object.keys(GJ.CT).map(k=>`<div class="ctr" style="--c:${GJ.CT[k][1]}"><b>${GJ.CT[k][0]}</b><strong>${GJ.rng(r.P[k])}</strong><em>${r.hr[k]}</em><span>${GJ.CT[k][2]}</span></div>`).join('')}</div>`;
GJ.cZone=r=>{ const lo=r.B[0]-(r.B[1]-r.B[0]), hi=Math.max(r.M,r.B[3]+(r.B[3]-r.B[2])), W=v=>((v-lo)/(hi-lo)*100).toFixed(1), E=[lo].concat(r.B,[hi]);
  return `<div class="czb">${E.slice(0,5).map((a,i)=>`<i style="left:${W(a)}%;width:${(W(E[i+1])-W(a)).toFixed(1)}%;background:${GJ.ZC[i]}">Z${i+1}</i>`).join('')}<u style="left:${W(r.B[1])}%"></u></div><div class="czl"><span style="left:${W(r.B[1])}%">쉬운 날 상한 ${r.B[1]}</span></div>
  <table class="czt"><tr>${['Z1 아주 편함','Z2 편함','Z3 보통','Z4 힘듦','Z5 아주 힘듦'].map((n,i)=>`<td><i style="background:${GJ.ZC[i]}"></i>${n}<b>${i===0?r.B[0]+' 아래':i===4?r.B[3]+' 위':E[i]+'~'+E[i+1]}</b></td>`).join('')}</tr></table>
  <p class="cnote">${r.hrr?`여유 심박(Karvonen) — 안정 ${r.R} + (최대 ${r.M} − 안정) × 60·70·80·90%`:`최대 심박 % — 최대 ${r.M} × 70·80·88·92%`} · 앱과 같은 식</p>`; };
GJ.cPred=r=>{ const mx=Math.max(...r.pred.map(p=>p.t)); return `<div class="cpr">${r.pred.map(p=>`<div><b>${p.n}</b><span><i style="width:${Math.max(6,p.t/mx*100).toFixed(1)}%"></i></span><strong>${GJ.clock(p.t)}</strong><em>${GJ.mmss(p.t/(p.d/1000))}/km</em></div>`).join('')}</div>`; };
GJ.cVd=r=>{ const pct=Math.min(100,Math.max(0,(r.vd-25)/(70-25)*100)); return `<div class="cvd"><div class="cvn"><small>VDOT</small><b>${r.vd.toFixed(1)}</b></div><div class="cvg"><span><i style="width:${pct}%"></i></span><div><em>25</em><em>40</em><em>55</em><em>70</em></div></div></div>`; };
GJ.cSplit=(m,sec)=>{ const p=sec/(m/1000), st=m>=21000?5:1, L=[]; for(let k=st;k<m/1000;k+=st)L.push([k,p*k]); L.push([+(m/1000).toFixed(m%1000?1:0),sec]); const mx=sec;
  return `<div class="csp">${L.map(([k,t])=>`<div><b>${k}km</b><span><i style="width:${(t/mx*100).toFixed(1)}%"></i></span><strong>${GJ.clock(t)}</strong></div>`).join('')}</div>`; };
GJ.cBand=r=>{ const K=Object.keys(GJ.CT), lo=Math.min(...K.map(k=>[].concat(r.P[k])[0]))-10, hi=Math.max(...K.map(k=>[].concat(r.P[k]).slice(-1)[0]))+10, X=v=>((hi-v)/(hi-lo)*100).toFixed(1);
  const ticks=[]; for(let t=Math.ceil(lo/30)*30;t<=hi;t+=30)ticks.push(t);
  return `<div class="cband">${K.map(k=>{ const a=[].concat(r.P[k]), x1=X(a[a.length-1]), x2=X(a[0]); return `<div><b style="color:${GJ.CT[k][1]}">${GJ.CT[k][0]}</b><span>${a.length>1?`<i style="left:${x1}%;width:${Math.max(1.5,x2-x1)}%;background:${GJ.CT[k][1]}"></i>`:`<i class="pt" style="left:${x1}%;background:${GJ.CT[k][1]}"></i>`}</span></div>`; }).join('')}<div class="cbx"><b></b><span>${ticks.map(t=>`<em style="left:${X(t)}%${X(t)>92?';transform:translateX(-100%)':''}">${GJ.mmss(t)}</em>`).join('')}</span></div></div><p class="cnote">오른쪽으로 갈수록 빨라요 · 막대 = 그 훈련의 1km 속도 범위</p>`; };
GJ.cShot=(n,c)=>`<figure class="cshot"><img src="/img/shot/${n}_p.jpg" alt="${c}" loading="lazy"><figcaption>${c}</figcaption></figure>`;

/* 입력 칸 — 기록 종류(대회·TT) · 거리(아무 km) · 시간 · 최대·안정 심박 */
GJ.cIn=(ex)=>`<form class="cin" id="cin" onsubmit="return false"><label>기록 종류<select id="ck"><option value="race">대회 기록</option><option value="tt">TT · 혼자 힘껏</option></select></label><label>거리 (km)<input id="cm" value="10" inputmode="decimal"></label><label>시간 (시:분:초)<input id="cs" value="55:00"></label><label>최대 심박<input id="chm" value="190" inputmode="numeric"></label><label>안정 심박 (선택)<input id="chr" value="60" inputmode="numeric"></label><button type="submit" id="cgo">계산하기</button>${ex?'<span class="ex">예시 값</span>':''}</form>`;
GJ.cRead=()=>({kind:document.getElementById('ck').value, m:parseFloat(document.getElementById('cm').value.replace(',','.'))*1000, sec:GJ.tsec(document.getElementById('cs').value), hm:+document.getElementById('chm').value, rhr:+document.getElementById('chr').value||0});
GJ.cBase=r=>`${r.o.kind==='tt'?'TT':'대회'} ${+(r.o.m/1000).toFixed(2)}km ${GJ.clock(r.o.sec)}${r.o.kind==='tt'?` → 혼자 뛴 기록이라 3% 빠르게 ${GJ.clock(r.adj)}로 계산`:''} · VDOT ${r.vd.toFixed(1)}`;
/* 계산기 쪽 (나안 2026-12-14) — 쪽마다 필요한 칸만, 넣은 값은 이 브라우저에 기억해 다른 계산기에서도 그대로 */
GJ.CPAGES=[['/calc/','내 훈련 페이스','TT·대회 기록 하나로 강도별 속도·심박·심박 존'],['/calc/pred/','대회 기록 예측','5km·10km·하프·풀코스 예측과 구간 기록표']];
GJ.calcPage=o=>{ const F={ck:'<label>기록 종류<select id="ck"><option value="race">대회 기록</option><option value="tt">TT · 혼자 힘껏</option></select></label>',cm:'<label>거리 (km)<input id="cm" inputmode="decimal"></label>',cs:'<label>시간 (시:분:초)<input id="cs"></label>',chm:'<label>최대 심박<input id="chm" inputmode="numeric"></label>',chr:'<label>안정 심박 (선택)<input id="chr" inputmode="numeric"></label>',cg:'<label class="cgl">알고 싶은 거리<span class="ckm"><select id="cg"><option value="3">풀코스</option><option value="2">하프</option><option value="1">10km</option><option value="0">5km</option><option value="c">직접 입력</option></select><input id="cgk" inputmode="decimal" placeholder="32" hidden><em hidden>km</em></span></label>'};
  /* 2026-12-18 알고 싶은 거리 — 전엔 칸 id가 ct라 페이지 틀(div#ct)과 겹쳐, 고른 거리가 읽히지 않고 늘 풀코스로 나왔다. id를 cg로 바꾸고 '직접 입력'(가안)을 더함 */
  const D={ck:'race',cm:'10',cs:'55:00',chm:'190',chr:'60',cg:'3',cgk:''}; let sv={}; try{ sv=JSON.parse(localStorage.getItem('gj_calc')||'{}'); }catch(e){} if(sv.cg==null&&sv.ct!=null)sv.cg=sv.ct;
  const isEx=!Object.keys(sv).length;
  document.getElementById('shot').innerHTML=GJ.cShot(o.shot[0],o.shot[1]);
  const FT=o.kind==='pred'?[['🏁','지금 실력(VDOT)','TT·대회 기록 하나로'],['⏱','풀코스 예상 시간','5km·10km·하프도 함께'],['📋','구간 기록표','대회에서 속도 지키기']]:[['🎽','강도 7가지','리커버리런~레페티션 1km 속도'],['❤','심박 존 5칸','최대·안정 심박으로'],['📱','앱과 같은 식','훈련 일정에 쓰는 값 그대로']];
  const hr=document.querySelector('.chero>div'); if(hr)hr.insertAdjacentHTML('beforeend',`<div class="cfeat">${FT.map(f=>`<div><i>${f[0]}</i><b>${f[1]}</b><span>${f[2]}</span></div>`).join('')}</div>`);
  document.getElementById('cin-w').innerHTML=(o.kind==='pred'?`<div class="cguide"><b>먼저 지금 내 달리기 수준을 넣어 주세요</b><ul><li><b>TT 기록이 있으면</b> → 기록 종류 'TT · 혼자 힘껏'을 고르고 그 거리와 시간을 넣어요. 혼자 뛴 기록이라 앱처럼 3% 빠르게 보정해요.</li><li><b>대회 기록이 있으면</b> → '대회 기록'을 고르고 그 대회 거리와 기록을 넣어요.</li><li>둘 다 있으면 <b>가장 최근 기록</b>을 넣어요. 1~2달 안 기록이 가장 잘 맞아요.</li></ul><p>그 기록으로 지금 실력(VDOT)을 구해, 알고 싶은 거리(처음엔 풀코스)의 예상 시간을 보여 드려요.</p></div>`:'')+`<form class="cin" id="cin" onsubmit="return false">${o.fields.map(k=>F[k]).join('')}<button type="submit">계산하기</button><span class="ex" id="cex"${isEx?'':' hidden'}>예시 값</span></form><p class="cnote" style="margin:6px 2px 0">넣은 값은 이 브라우저에만 기억해서 다른 계산기에서도 그대로 써요</p>`;
  o.fields.forEach(k=>{ document.getElementById(k).value=sv[k]!=null?sv[k]:D[k]; });
  const cgT=e=>{ const g=document.getElementById('cg'); if(!g)return; const on=g.value==='c'; document.getElementById('cgk').hidden=!on; g.parentNode.querySelector('em').hidden=!on; if(e&&on&&!document.getElementById('cgk').value)document.getElementById('cgk').focus(); }; if(document.getElementById('cg')){ document.getElementById('cg').addEventListener('change',cgT); cgT(); }
  const val=k=>document.getElementById(k)?document.getElementById(k).value:(sv[k]!=null?sv[k]:D[k]);
  const res=document.getElementById('res');
  const run=()=>{ const v={}; Object.keys(D).forEach(k=>v[k]=val(k)); o.fields.forEach(k=>sv[k]=v[k]); try{ localStorage.setItem('gj_calc',JSON.stringify(sv)); }catch(e){}
    if(!isEx||run.n){ const e=document.getElementById('cex'); if(e)e.hidden=true; } run.n=1;
    const m=parseFloat(String(v.cm).replace(',','.'))*1000, sec=GJ.tsec(v.cs), hm=+v.chm, rhr=+v.chr||0;
    const bad=t=>{ res.innerHTML=`<p class="warn" style="margin:0">${t}</p>`; };
    if(o.kind!=='hr'){ if(!(m>=400&&m<=100000))return bad('거리를 0.4~100km 사이로 넣어 주세요'); if(!(sec>0))return bad('시간을 넣어 주세요 (예: 55:00 또는 1:58:30)'); const p=sec/(m/1000); if(p<150||p>1200)return bad(`1km ${GJ.mmss(p)} — 달리기 속도로 보기 어려워요. 시간을 분:초로 넣었는지 확인해 주세요 (예: 55:00)`); }
    if(o.kind==='hr'||o.kind==='pace'){ if(o.kind==='hr'&&!(hm>100&&hm<230))return bad('최대 심박을 넣어 주세요 (보통 160~200회)'); }
    const r=o.kind==='hr'?null:GJ.calcRun({kind:v.ck,m,sec,hm:hm||190,rhr});
    if(o.kind==='pace'||o.kind==='split'){ const p=sec/(m/1000), kmh=m/1000/(sec/3600);
      if(o.kind==='pace'){ const L=[[5000,'5km'],[10000,'10km'],[21097.5,'하프'],[42195,'풀코스']].map(([d,n])=>({n,d,t:p*d/1000})), mx=L[3].t;
        res.innerHTML=`<div class="cbig"><div><small>1km마다</small><b>${GJ.mmss(p)}</b></div><div><small>시속</small><b>${kmh.toFixed(1)}<em>km</em></b></div><div><small>400m 트랙 1바퀴</small><b>${Math.round(p*0.4)}<em>초</em></b></div></div><h3 style="margin-top:16px">이 속도로 뛰면</h3><div class="cpr">${L.map(x=>`<div><b>${x.n}</b><span><i style="width:${(x.t/mx*100).toFixed(1)}%"></i></span><strong>${GJ.clock(x.t)}</strong><em>같은 속도</em></div>`).join('')}</div><p class="cnote">같은 속도를 끝까지 지킨다고 본 값이에요. 실제 예측은 <a href="/calc/pred/" style="color:var(--pur);font-weight:800">대회 기록 예측</a>에서 보세요(거리가 길수록 느려져요).</p>`; }
      else res.innerHTML=`<h3>${+(m/1000).toFixed(2)}km ${GJ.clock(sec)} 구간 기록표</h3><p class="sub2">1km ${GJ.mmss(p)} · 같은 속도로 나눈 값${m>21100?' · 5km마다':''}</p>${GJ.cSplit(m,sec)}`;
      return; }
    if(o.kind==='hr'){ const R=GJ.calcRun({kind:'race',m:10000,sec:3300,hm,rhr}); res.innerHTML=`<h3>내 심박 존</h3><p class="sub2">${R.hrr?'여유 심박 식 — 안정 심박을 넣어서':'최대 심박 % 식 — 안정 심박이 없어서'}</p>${GJ.cZone(R)}<h3 style="margin-top:16px">존마다 하는 달리기</h3><div class="ctype">${[['Z1','아주 편함','웜업·쿨다운·리커버리'],['Z2','편함','이지런·LSD — 가장 많이'],['Z3','보통','마라톤 페이스'],['Z4','힘듦','템포런'],['Z5','아주 힘듦','인터벌']].map((z,i)=>`<div class="ctr" style="--c:${GJ.ZC[i]}"><b>${z[0]} ${z[1]}</b><strong>${i===0?R.B[0]+' 아래':i===4?R.B[3]+' 위':R.B[i-1]+'~'+R.B[i]}<small style="font-weight:600;font-size:12px"> 회</small></strong><em></em><span>${z[2]}</span></div>`).join('')}</div>`; return; }
    if(!r)return bad('기록을 다시 확인해 주세요');
    if(o.kind==='pred'){ let L=r.pred.slice(), tp;
      if(v.cg==='c'){ const km=parseFloat(String(v.cgk||'').replace(',','.')); if(!(km>=0.4&&km<=100))return bad('알고 싶은 거리를 0.4~100km 사이로 넣어 주세요 (예: 32)');
        const d=km*1000; tp=L.find(p=>Math.abs(p.d-d)<1); if(!tp){ tp={n:+km.toFixed(2)+'km',d,t:GJ.raceT(r.vd,d)*60,own:1}; L.push(tp); L.sort((a,b)=>a.d-b.d); } }
      else tp=r.pred[[0,1,2,3].includes(+v.cg)?+v.cg:3];
      const tj=L.indexOf(tp); res.innerHTML=`<div class="chit"><small>지금 실력으로 ${tp.n} 예상 시간</small><b>${GJ.clock(tp.t)}</b><span>1km ${GJ.mmss(tp.t/(tp.d/1000))} · ${GJ.cBase(r)}</span></div><h3 style="margin-top:16px">내 실력</h3><p class="sub2">${GJ.cBase(r)}</p>${GJ.cVd(r)}<h3 style="margin-top:16px">대회 기록 예측</h3>${GJ.cPred({pred:L})}<p class="cnote">VDOT 식(Daniels·Gilbert) · 그 거리를 위한 훈련을 했다는 가정 · 날씨·코스에 따라 달라져요</p><h3 style="margin-top:18px">구간 기록표</h3><div class="ixg" id="spt">${L.map((p,j)=>`<button type="button" data-j="${j}" class="">${p.n}</button>`).join('')}</div><p class="sub2" id="sps" style="margin-top:8px"></p><div id="spl"></div>`;
      { const rows=res.querySelectorAll('.cpr>div'); if(tp.own&&rows[tj])rows[tj].classList.add('own'); }
      const sp=j=>{ const p=L[j]; document.getElementById('sps').textContent=`${p.n} ${GJ.clock(p.t)} · 1km ${GJ.mmss(p.t/(p.d/1000))} · 같은 속도로 나눈 값${p.d>21100?' · 5km마다':''}`; document.getElementById('spl').innerHTML=GJ.cSplit(p.d,p.t); document.querySelectorAll('#spt button').forEach(b=>b.classList.toggle('on',+b.dataset.j===j)); };
      document.getElementById('spt').onclick=e=>{ const b=e.target.closest('button'); if(b)sp(+b.dataset.j); }; sp(tj); return; }
    res.innerHTML=`<h3>강도별 속도·심박</h3><p class="sub2">${GJ.cBase(r)} · 1km 속도</p>${GJ.cTypes(r)}<h3 style="margin-top:18px">속도 한눈에 보기</h3>${GJ.cBand(r)}<h3 style="margin-top:16px">심박 존</h3>${GJ.cZone(r)}<p class="cnote">속도: Daniels 4판 표 5.2 (이지런 = VO₂max 59~74%, 템포 = 88%, 인터벌 = 97.5%) · 가지런 앱과 같은 식</p>`; };
  document.getElementById('cin').addEventListener('submit',run); run(); };
