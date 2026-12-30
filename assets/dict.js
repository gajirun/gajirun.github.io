/* 러닝 사전 글 목록 — [주소 이름, 제목, 묶음, 가나다 첫소리 기준 낱말, 한 줄 설명, 영어 이름(2026-12-17 사용자 가안: 이름 옆 작은 회색)] */
GJ.DICT=[
 ['pace','페이스','용어','페이스','1km를 몇 분 몇 초에 뛰는지','Pace'],
 ['cadence','케이던스','용어','케이던스','1분 동안 발이 땅에 닿는 횟수','Cadence'],
 ['vo2max','VO₂max','용어','VO2MAX','몸이 산소를 쓰는 힘, 달리기 체력을 보는 숫자','Maximal Oxygen Uptake'],
 ['vdot','VDOT','용어','VDOT','대회 기록으로 매긴 달리기 실력 점수',''],
 ['hrmax','최대 심박','용어','최대 심박','1분에 심장이 가장 많이 뛸 수 있는 횟수','Maximum Heart Rate'],
 ['hrrest','안정 심박','용어','안정 심박','아침에 일어나 누운 채 잰 심박','Resting Heart Rate'],
 ['hrr','여유 심박','용어','여유 심박','최대 심박에서 안정 심박을 뺀 값','Heart Rate Reserve'],
 ['zone','심박 존','용어','심박 존','심박을 다섯 칸으로 나눈 운동 강도','Heart Rate Zones'],
 ['tt','TT(기록 측정)','용어','TT','정해진 거리를 힘껏 뛰어 실력을 재는 것','Time Trial'],
 ['warmup','웜업','용어','웜업','달리기 전 천천히 뛰며 몸을 데우기','Warm-up'],
 ['cooldown','쿨다운','용어','쿨다운','달린 뒤 천천히 몸을 식히기','Cool-down'],
 ['calc-pace','페이스 계산법','계산법','페이스 계산법','거리와 시간으로 1km 페이스 구하기','Pace Calculation'],
 ['calc-hrr','여유 심박 존 계산법','계산법','여유 심박 존 계산법','안정 심박을 넣어 내 심박 존 구하기','Karvonen Method'],
 ['calc-pred','대회 기록 예측','계산법','대회 기록 예측','한 기록으로 다른 거리 기록 짐작하기','Race Time Prediction'],
 ['easy','쉬운 달리기','훈련법','쉬운 달리기','말하면서 뛸 수 있는 편한 속도','Easy Run'],
 ['long','롱런','훈련법','롱런','한 주에 한 번 길게 천천히','Long Run'],
 ['tempo','템포런','훈련법','템포런','조금 힘든 속도로 20분 안팎','Tempo Run'],
 ['interval','인터벌','훈련법','인터벌','빠르게 뛰고 쉬기를 되풀이','Interval Training'],
 ['runwalk','걷기+달리기','훈련법','걷기+달리기','걷기와 뛰기를 번갈아 하는 입문 방법','Run-Walk'],
 ['warm-ex','준비운동','운동법','준비운동','달리기 전 몸을 데우는 동작','Warm-up Exercises'],
 ['cool-ex','마무리 운동','운동법','마무리 운동','달린 뒤 천천히 몸을 식히기','Cool-down Exercises'],
 ['core','코어 운동','운동법','코어 운동','몸통을 버티는 힘 기르기','Core Training'],
 ['shoes','러닝화 고르는 법','용품','러닝화 고르는 법','발에 편한 신발이 먼저','Choosing Running Shoes'],
 ['hrm','심박계 고르는 법','용품','심박계 고르는 법','가슴 띠와 손목형의 차이','Choosing a Heart Rate Monitor']
];
GJ.DICT_G=[['용어','기본 용어','달리기에서 쓰는 낱말','#9FC8A8'],['계산법','계산법','숫자로 내 기준 구하기','#8FB7E0'],['훈련법','훈련법','훈련 종류와 하는 법','#E7A285'],['운동법','운동법','준비운동·마무리·보강','#C9A2F0'],['용품','용품','신발·심박계 고르는 기준','#F2C94C']];
/* 첫소리 */
GJ.cho=w=>{ const c=w.charCodeAt(0); if(c>=0xAC00&&c<=0xD7A3)return 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor((c-0xAC00)/588)].replace('ㄲ','ㄱ').replace('ㄸ','ㄷ').replace('ㅃ','ㅂ').replace('ㅆ','ㅅ').replace('ㅉ','ㅈ'); return /[A-Za-z]/.test(w[0])?'A–Z':'기타'; };
/* 앱과 같은 VDOT 식(Daniels·Gilbert) */
GJ.vo2=v=>-4.60+0.182258*v+0.000104*v*v; GJ.pct=t=>0.8+0.1894393*Math.exp(-0.012778*t)+0.2989558*Math.exp(-0.1932605*t);
GJ.bis=(f,lo,hi)=>{ let a=lo,b=hi; const fa=f(a),fb=f(b); if(fa*fb>0)return Math.abs(fa)<Math.abs(fb)?a:b; for(let i=0;i<100;i++){ const m=(a+b)/2; if(f(a)*f(m)<=0)b=m; else a=m; } return (a+b)/2; };
GJ.raceT=(vd,m)=>GJ.bis(t=>GJ.vo2(m/t)-vd*GJ.pct(t),0.5,1200); GJ.vdot=(m,tmin)=>GJ.bis(vd=>GJ.raceT(vd,m)-tmin,10,90);
GJ.clock=s=>{ s=Math.round(s); const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0'); };
GJ.tsec=t=>{ const m=String(t).trim().split(':').map(Number); if(m.some(isNaN))return NaN; return m.length===3?m[0]*3600+m[1]*60+m[2]:m.length===2?m[0]*60+m[1]:m[0]*60; };

/* 가나다 색인 — 러닝 사전 모든 쪽 아래에 같은 것 (2026-12-14 사용자 지정: 탭 줄 오른쪽에 찾기) */
GJ.dictIndex=(box,cur)=>{ let ig='', il='', q='', pg=1; const st={k:'3',d:1}; const CH=['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅅ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ','A–Z'];
  box.classList.add('ix'); box.innerHTML='<div class="ixt"><div class="ixg"></div><input class="lq ixq" type="search" placeholder="낱말 찾기" aria-label="러닝 사전에서 낱말 찾기"></div><div class="ixl"></div><div class="ixn"></div><div class="ixh"></div><div class="ixr"></div><div class="lpg ixp"></div>';
  const $=c=>box.querySelector(c);
  const draw=()=>{ const L=GJ.DICT.filter(d=>(!ig||d[2]===ig)&&(!q||(d[1]+d[3]+d[4]+' '+(d[5]||'')).toLowerCase().includes(q.toLowerCase())||(q.length===1&&GJ.cho(d[3])===q)));
    $('.ixg').innerHTML=[['','전체']].concat(GJ.DICT_G.map(g=>[g[0],g[1]])).map(([v,n])=>`<button type="button" data-g="${v}" class="${ig===v?'on':''}">${n}</button>`).join('');
    $('.ixl').innerHTML=CH.map(c=>L.some(d=>GJ.cho(d[3])===c)?`<button type="button" data-l="${c}" class="${il===c?'on':''}">${c}</button>`:`<span>${c}</span>`).join('');
    const R=L.filter(d=>!il||GJ.cho(d[3])===il).sort((a,b)=>st.d*GJ.cmp(a[+st.k],b[+st.k])||GJ.cmp(a[3],b[3])), P=Math.max(1,Math.ceil(R.length/20)); if(pg>P)pg=P;
    $('.ixh').innerHTML=GJ.sortHead([['3','이름'],['2','분류']],st); $('.ixp').innerHTML=GJ.pager(R.length,pg);
    $('.ixn').innerHTML=`전체 <b>${R.length}개</b> · ${pg}/${P}쪽${q?` · '${GJ.esc(q)}' 찾음`:''}`;
    $('.ixr').innerHTML=R.length?R.slice((pg-1)*20,pg*20).map(d=>`<a href="/dict/${d[0]}/"${d[0]===cur?' class="on" aria-current="page"':''}><b style="font-weight:600">${GJ.esc(d[1])}${d[5]?`<small class="ixen" style="font-weight:600;color:#8A7A98;font-size:.82em;margin-left:6px">${GJ.esc(d[5])}</small>`:''}${d[0]===cur?'<small class="now">지금 보는 글</small>':''}</b><span>${d[2]}</span></a>`).join(''):'<div class="note" style="grid-column:1/-1">찾는 낱말이 없어요 · 다른 낱말로 찾아보세요</div>'; };
  $('.ixg').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b){ ig=b.dataset.g; il=''; pg=1; draw(); } });
  $('.ixl').addEventListener('click',e=>{ const a=e.target.closest('button'); if(a){ il=il===a.dataset.l?'':a.dataset.l; pg=1; draw(); } });
  $('.ixq').addEventListener('input',e=>{ q=e.target.value.trim(); il=''; pg=1; draw(); });
  $('.ixh').addEventListener('click',e=>{ const b=e.target.closest('[data-sk]'); if(b){ GJ.sortTo(st,b.dataset.sk); pg=1; draw(); } });
  $('.ixp').addEventListener('click',e=>{ const b=e.target.closest('[data-pg]'); if(b){ pg=+b.dataset.pg; draw(); } });
  draw(); };
/* 개인 훈련 페이스 — 가지런 앱과 같은 식 (Daniels 4판 표 5.2): E = VO₂max 59~74% 속도, M = 풀코스 예측 속도, T = 88%, I = 97.5%, R = I − 15초/km.
   리커버리런 = E 범위의 느린 절반, LSD = 목표가 없을 때 앱처럼 E 범위 그대로, 템포·인터벌 ±3초 */
GJ.vFromVo2=x=>GJ.bis(v=>GJ.vo2(v)-x,40,700);
GJ.trainPaces=vd=>{ const P=f=>60000/GJ.vFromVo2(vd*f), E0=P(0.74), E1=P(0.59), Em=(E0+E1)/2, T=P(0.88), I=P(0.975);
  return {rec:[Em,E1], easy:[E0,E1], long:[E0,E1], M:GJ.raceT(vd,42195)*60/42.195, T:[T-3,T+3], I:[I-3,I+3], R:I-15}; };
GJ.mmss=s=>{ s=Math.round(s); return Math.floor(s/60)+"'"+String(s%60).padStart(2,'0')+'"'; };
