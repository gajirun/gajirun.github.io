/* 운동 동작 그림·하는 법 — 가지런 앱(index.html)에서 그대로 옮김 (2026-12-14). 앱과 같은 그림·같은 글 */
(()=>{
const STR_COL={dyn:'#E07A1F',stat:'#2F8F83'};
/* 자세 = 관절 좌표 (100×100, 땅 y=94). la/aa = 앞쪽(진한), lb/ab = 뒤쪽(옅은). arr = 빨간 방향 화살표 */
const RA='#E0454B', AR=(d)=>`<path d="${d}" fill="none" stroke="${RA}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
const F=(o)=>Object.assign({front:1,h:[50,13],n:[50,24],p:[50,52],la:[[45,72],[44,92]],lb:[[55,72],[56,92]],aa:[[38,40],[37,52]],ab:[[62,40],[63,52]]},o);
const ARR_NECK=AR('M28 20a12 12 0 0 1 8-12m-2 6l2-6-6 0')+AR('M72 20a12 12 0 0 0-8-12m2 6l-2-6 6 0');
const ARR_SH=AR('M24 30a7 7 0 1 1 6 7m-5-2l5 2-1-5')+AR('M76 30a7 7 0 1 0-6 7m5-2l-5 2 1-5');
const ARR_ARM=AR('M10 30a12 12 0 0 1 3-17m-1 6l1-6-6 1')+AR('M90 30a12 12 0 0 0-3-17m1 6l-1-6 6 1');
const ARR_HIP=`<ellipse cx="50" cy="55" rx="22" ry="5.5" fill="none" stroke="${RA}" stroke-width="2.8"/>`+AR('M67 59l6-1-3-5');
/* 자세 — 관절 각도·길이로 계산한다(같은 비율: 머리 r6.5 · 몸통 28 · 허벅지 20 · 정강이 20 · 위팔 13 · 아래팔 12).
   ang: 0 = 아래, +는 화면 오른쪽. ik(어깨,목표,굽힘방향)로 손을 정확히 목표(허리·발끝·벽)에 붙인다 */
const PT=(o,a,l)=>[o[0]+l*Math.sin(a*Math.PI/180),o[1]+l*Math.cos(a*Math.PI/180)];
const LIMB=(o,a1,l1,a2,l2)=>{ const j=PT(o,a1,l1); return [j,PT(j,a2,l2)]; };
function IK(o,t,l1,l2,bend){ const dx=t[0]-o[0],dy=t[1]-o[1]; let d=Math.hypot(dx,dy)||0.01; const L=l1+l2-0.2; if(d>L){ const k=L/d; t=[o[0]+dx*k,o[1]+dy*k]; d=L; }
  const c=Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))), a=Math.acos(c)*(bend||1); const ux=(t[0]-o[0])/d, uy=(t[1]-o[1])/d;
  const ex=o[0]+l1*(ux*Math.cos(a)-uy*Math.sin(a)), ey=o[1]+l1*(ux*Math.sin(a)+uy*Math.cos(a)); return [[ex,ey],t]; }
const TH=20,SH_=20,UA=13,FA=12;
/* 앞모습 기본: 목(50,24) 골반(50,52) 어깨 ±9.5 엉덩이 ±6 */
const FS=(o)=>{ const n=o.n||[50,24], p=o.p||[50,52], h=o.h||[n[0],n[1]-11];
  const S1=[n[0]-9.5,n[1]+2], S2=[n[0]+9.5,n[1]+2], H1=[p[0]-6,p[1]], H2=[p[0]+6,p[1]];
  const leg=(H,d)=>d?(d.pts?d.pts:d.ik?IK(H,d.ik,TH,SH_,d.bend):LIMB(H,d[0],TH,d[1],SH_)):LIMB(H,0,TH,0,SH_);
  const arm=(S,d)=>d?(d.pts?d.pts:d.ik?IK(S,d.ik,UA,FA,d.bend):LIMB(S,d[0],UA,d[1],FA)):LIMB(S,0,UA,0,FA);
  return Object.assign({front:1,h,n,p,la:leg(H1,o.L),lb:leg(H2,o.R),aa:arm(S1,o.A),ab:arm(S2,o.B)},o.x||{}); };
/* 옆모습: 다리는 골반에서, 팔은 목 아래 어깨에서 */
const SS=(o)=>{ const n=o.n||[50,24], p=o.p||[50,52], h=o.h||[n[0]+2,n[1]-11], S=[n[0],n[1]+2.5];
  const leg=d=>d?(d.pts?d.pts:d.ik?IK(p,d.ik,TH,SH_,d.bend):LIMB(p,d[0],TH,d[1],SH_)):LIMB(p,0,TH,0,SH_);
  const arm=d=>d?(d.pts?d.pts:d.ik?IK(S,d.ik,UA,FA,d.bend):LIMB(S,d[0],UA,d[1],FA)):LIMB(S,0,UA,0,FA);
  return Object.assign({front:0,face:o.face||1,h,n,p,la:leg(o.L),lb:leg(o.R),aa:arm(o.A),ab:arm(o.B)},o.x||{}); };
const HIPS={A:[-35,55],B:[35,-55]};   /* 손 허리에 */
const POSE={
  /* 팔 돌리기 — 양팔 수평 → 비스듬히 위, 손끝에 원 화살표 */
  armA:FS({A:[-90,-90],B:[90,90],x:{arr:AR('M14 34a8 8 0 1 1 8 6m-6-1l6 1-1-6')+AR('M86 34a8 8 0 1 0-8 6m6-1l-6 1 1-6')}}),
  armB:FS({A:[-130,-130],B:[130,130],x:{arr:AR('M14 34a8 8 0 1 1 8 6m-6-1l6 1-1-6')+AR('M86 34a8 8 0 1 0-8 6m6-1l-6 1 1-6')}}),
  /* 허리 돌리기 — 손은 허리에, 골반이 좌우로 */
  waistA:FS({p:[45,52],A:[-38,60],B:[32,-50],L:{ik:[44,92],bend:1},R:{ik:[56,92],bend:-1},x:{arr:ARR_HIP}}),
  waistB:FS({p:[55,52],A:[-32,50],B:[38,-60],L:{ik:[44,92],bend:1},R:{ik:[56,92],bend:-1},x:{arr:ARR_HIP}}),
  /* 토 터치 킥 — 옆모습: 다리 쭉 펴 앞으로 차올리고 반대 손으로 발끝 */
  toekickA:SS({h:[53,14],n:[51,25],p:[49,52],L:[0,0],R:[68,68],A:{ik:[80,62],bend:1},B:[-25,-25],x:{arr:AR('M86 80a24 24 0 0 0-8-26m0 7l0-7 7 1')}}),
  toekickB:SS({h:[52,13],n:[50,24],p:[50,52],L:[0,0],R:[22,10],A:[30,30],B:[-25,-25],x:{arr:AR('M86 80a24 24 0 0 0-8-26m0 7l0-7 7 1')}}),
  /* 다리 앞뒤 스윙 — 옆모습: 다리를 앞 → 뒤로 시계추처럼 (벽은 설명 글로) */
  legswingA:SS({h:[50,13],n:[48,24],p:[46,52],R:[0,0],L:[62,58],A:[-30,-15],B:[35,20],x:{arr:AR('M24 88q24 12 52-4m-6-2l6 2-4 5')}}),
  legswingB:SS({h:[54,13],n:[52,24],p:[50,52],R:[0,0],L:[-38,-30],A:[30,15],B:[-35,-20],x:{arr:AR('M80 84q-26 16-52 4m6-4l-6 4 6 3')}}),
  /* 다리 좌우 스윙 — 앞모습: 팔 벌려 균형, 다리를 몸 앞에서 바깥 → 안쪽으로 */
  sideswingA:FS({A:[-70,-70],B:[70,70],L:[-35,-35],x:{arr:AR('M20 80q12 12 34 10m-5-4l5 4-5 3')}}),
  sideswingB:FS({A:[-70,-70],B:[70,70],L:[22,22],x:{arr:AR('M60 90q-22 6-38-8m1 6l-1-6 6 0')}}),
  /* 고관절 열기·닫기 — 앞모습: 무릎 앞으로 → 옆으로 90° */
  gateOpenA:FS({A:HIPS.A,B:HIPS.B,R:{pts:[[58,43],[58,63]]},x:{arr:AR('M62 44q14 2 18 14m-6-5l6 5-6 2')}}),
  gateOpenB:FS({A:HIPS.A,B:HIPS.B,R:[90,0],x:{arr:AR('M62 44q14 2 18 14m-6-5l6 5-6 2')}}),
  gateCloseA:FS({A:HIPS.A,B:HIPS.B,R:[90,0],x:{arr:AR('M80 58q-4-12-18-14m6 5l-6-5 6-2')}}),
  gateCloseB:FS({A:HIPS.A,B:HIPS.B,R:{pts:[[58,43],[58,63]]},x:{arr:AR('M80 58q-4-12-18-14m6 5l-6-5 6-2')}}),
  /* 워킹 런지 — 옆모습: 앞 무릎 90°, 뒷무릎 바닥 가까이 */
  lungeA:SS({h:[46,31],n:[44,42],p:[44,70],L:[88,0],R:[-40,-92],A:{ik:[42,68],bend:1},B:{ik:[46,68],bend:-1},x:{arr:AR('M28 60v14m-4-4l4 4 4-4')}}),
  lungeB:SS({h:[52,13],n:[50,24],p:[50,52],L:[25,5],R:[-20,-15],A:[30,30],B:[-30,-30]}),
  /* 제자리 뛰기 — 옆모습: 무릎 번갈아, 팔 90° */
  /* 햄스트링 스윕 — 옆모습: 앞발 뒤꿈치만 대고 무릎 편 채, 뒷무릎 굽히며 엉덩이 뒤로 → 두 손으로 바닥을 쓸 듯 → 일어나 반대 발 */
  sweepA:SS({h:[81,54],n:[71,57],p:[44,64],L:{ik:[73,93]},R:{ik:[28,93],bend:-1},A:{ik:[74,86],bend:1},B:{ik:[70,87],bend:1},x:{arr:AR('M44 88q14 4 30-2m-6-3l6 3-5 4')}}),
  sweepB:SS({h:[54,13],n:[52,24],p:[50,52],L:{ik:[64,93]},R:{ik:[40,93],bend:-1},A:[150,160],B:[145,155],x:{arr:AR('M80 40q4-14-2-24m-3 6l3-6 5 4')}}),
  jogA:SS({h:[52,11],n:[50,22],p:[50,50],L:[75,10],R:[-8,-8],A:[40,115],B:[-40,-120],x:{arr:AR('M18 92v-10m-4 4l4-4 4 4')+AR('M82 92v-10m-4 4l4-4 4 4')}}),
  jogB:SS({h:[52,12],n:[50,23],p:[50,51],L:[-8,-8],R:[75,10],A:[-40,-120],B:[40,115],x:{arr:AR('M18 92v-10m-4 4l4-4 4 4')+AR('M82 92v-10m-4 4l4-4 4 4')}}),
  /* ── 정적 ── */
  calf:SS({h:[72,21],n:[66,31],p:[50,58],L:{ik:[62,93],bend:-1},R:{ik:[26,93]},A:{ik:[85,33],bend:1},B:{ik:[85,38],bend:1},x:{wall:1,arr:AR('M22 80l0 10m-4-4l4 4 4-4')}}),
  ham:SS({h:[71,20],n:[66,29],p:[50,52],L:{ik:[70,91]},R:[0,0],A:{ik:[64,66],bend:1},B:{ik:[62,68],bend:1},x:{arr:AR('M36 44l0 14m-4-4l4 4 4-4')}}),
  quad:SS({h:[52,13],n:[50,24],p:[50,52],L:[0,0],R:[-25,-170],A:{ik:[85,34],bend:1},B:{ik:[44,56],bend:-1},x:{wall:1,arr:AR('M30 74a14 14 0 0 1 3-16m-5 3l5-3 2 6')}}),
  glute:SS({h:[52,13],n:[50,24],p:[50,52],L:[0,0],R:[118,0],A:{ik:[66,44],bend:1},B:{ik:[64,46],bend:1},x:{arr:AR('M80 56l-8-10m8 2l0-8-8 1')}}),
  hip:SS({h:[47,27],n:[46,38],p:[46,66],L:[75,0],R:[-40,-60],A:[-30,50],B:[30,-50],x:{arr:AR('M30 66l10 0m-4-4l4 4-4 4')}}),
  side:FS({h:[60,13],n:[55,25],p:[50,52],A:[168,168],B:[10,10],L:[-4,0],R:[4,0],x:{arr:AR('M78 24a26 26 0 0 1-8 20m0-7l0 7 7-1')}}),
  /* ── 근력 (옆모습, 오른쪽을 본다: 팔·무릎은 +방향이 앞) ── */
  squatA:SS({h:[52,13],n:[50,24],p:[50,52],L:[0,0],R:[0,0],A:[88,88],B:[88,88]}),
  squatB:SS({h:[58,29],n:[52,39],p:[36,62],L:{ik:[50,94],bend:-1},R:{ik:[52,94],bend:-1},A:[90,90],B:[90,90],x:{arr:AR('M22 48v14m-4-4l4 4 4-4')}}),   /* 발은 그대로(50·52) · 엉덩이만 뒤로 */
  /* 루마니안 데드리프트: 선 자세(손에 바) → 무릎 살짝만, 엉덩이 뒤로 빼며 등 편 채 숙이기, 팔은 늘어뜨려 바가 정강이 앞 */
  rdlA:SS({h:[52,13],n:[50,24],p:[50,52],L:[0,0],R:[0,0],A:[10,10],B:[10,10],x:{arr:'<path d="M48.5 51.5h11" stroke="#444" stroke-width="3.2" stroke-linecap="round"/>'}}),
  rdlB:SS({h:[77,45],n:[67,49],p:[40,56],L:{ik:[50,94],bend:-1},R:{ik:[52,94],bend:-1},A:{ik:[58,76]},B:{ik:[56,76]},x:{arr:'<path d="M51.5 76h11" stroke="#444" stroke-width="3.2" stroke-linecap="round"/>'+AR('M30 56h-10m4-4l-4 4 4 4')}}),
  /* 종아리 들기: 벽 짚고 선 자세 → 뒤꿈치 들어 발끝으로 */
  calfraiseA:SS({h:[52,13],n:[50,24],p:[50,52],L:[0,0],R:[0,0],A:{ik:[85,50],bend:1},B:{ik:[85,50],bend:1},x:{wall:1}}),
  calfraiseB:SS({h:[52,7],n:[50,18],p:[50,46],L:[0,0],R:[0,0],A:{ik:[85,44],bend:1},B:{ik:[85,44],bend:1},x:{wall:1,toes:1,arr:AR('M30 78v-12m-4 4l4-4 4 4')}}),
  /* 힙 브릿지: 등 대고 누워 무릎 세움(정강이 수직) → 골반 올려 어깨-골반-무릎 일직선 */
  bridgeA:SS({h:[11,88],n:[22,87],p:[50,86],L:{pts:[[66,75],[66,94]]},R:{pts:[[68,75],[68,94]]},A:{pts:[[33,91],[45,93]]},B:{pts:[[35,91],[47,93]]}}),
  bridgeB:SS({h:[11,88],n:[22,85],p:[48.5,78],L:{pts:[[68,73],[68,94]]},R:{pts:[[70,73],[70,94]]},A:{pts:[[33,91],[45,93]]},B:{pts:[[35,91],[47,93]]},x:{arr:AR('M50 70v-12m-4 4l4-4 4 4')}}),
  /* 플랭크: 팔꿈치 바닥(어깨 바로 아래) · 어깨-골반-발목 일직선 · 발끝 */
  plank:SS({h:[86,72],n:[76,77],p:[48,85],L:{pts:[[32,88.5],[16,92]]},R:{pts:[[34,88],[18,91.5]]},A:{pts:[[76,92],[88,92]]},B:{pts:[[78,92],[90,92]]},x:{toes:1}}),
  sideplank:SS({h:[86,72],n:[76,77],p:[48,85],L:{pts:[[32,88.5],[16,92]]},R:{pts:[[33,87],[17,90.5]]},A:{pts:[[76,92],[88,92]]},B:[180,180],x:{toes:1}}),
  /* 버드독: 네발 — 손은 어깨 아래, 무릎은 골반 아래, 정강이는 바닥에 */
  birddogA:SS({h:[80,60],n:[70,64.5],p:[44,72],L:{pts:[[44,90],[24,90]]},R:{pts:[[46,90],[26,90]]},A:{pts:[[70,79.5],[70,92]]},B:{pts:[[72,79.5],[72,92]]}}),
  birddogB:SS({h:[80,60],n:[70,64.5],p:[44,72],L:{pts:[[44,90],[24,90]]},R:[-90,-90],A:[92,92],B:{pts:[[72,79.5],[72,92]]},x:{arr:AR('M24 66h-10m4-4l-4 4 4 4')+AR('M84 74h10m-4-4l4 4-4 4')}}),
};
/* 사람 그림 — 앞모습(front: 어깨·골반 두 점) / 옆모습 */
function figSVG(P,col){
  /* 선 그림 — 한 색 선 + 관절 점. 앞쪽 팔다리는 진하게, 뒤쪽은 옅게 */
  const f1=x=>x.toFixed(1), W=3.4;
  const seg=(a,b,w,o)=>`<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${o?` opacity="${o}"`:''}/>`;
  const limb=(o,j,op)=>seg(o,j[0],W,op)+seg(j[0],j[1],W,op);
  const dot=(q,op)=>`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="2" fill="#fff" stroke="${col}" stroke-width="1.6"${op?` opacity="${op}"`:''}/>`;
  const foot=(j,op)=>{ const k=j[0], f=j[1]; const dx=f[0]-k[0], dy=f[1]-k[1], L=Math.hypot(dx,dy)||1; const d=(P.face||1); let t=[f[0]+dy/L*5.5*d, f[1]-dx/L*5.5*d];   /* 발끝은 정강이에 직각, 보는 방향 쪽으로 */
      if(P.toes) t=[f[0]+4.5*d, 94];   /* 뒤꿈치 들고 발끝으로 바닥 */
      return P.front?seg([f[0]-3,f[1]+1.5],[f[0]+3,f[1]+1.5],W,op):seg(f,t,W,op); };
  let S1,S2,H1,H2;
  if(P.front){ S1=[P.n[0]-9.5,P.n[1]+2]; S2=[P.n[0]+9.5,P.n[1]+2]; H1=[P.p[0]-6,P.p[1]]; H2=[P.p[0]+6,P.p[1]]; }
  else { S1=S2=[P.n[0],P.n[1]+2.5]; H1=H2=P.p; }
  const r=6.2, head=`<circle cx="${f1(P.h[0])}" cy="${f1(P.h[1])}" r="${r}" fill="none" stroke="${col}" stroke-width="${W}"/>`;
  const torso=P.front?`<path d="M${f1(S1[0])} ${f1(S1[1])}L${f1(S2[0])} ${f1(S2[1])}L${f1(H2[0])} ${f1(H2[1])}L${f1(H1[0])} ${f1(H1[1])}Z" fill="none" stroke="${col}" stroke-width="${W}" stroke-linejoin="round"/>`:seg(P.n,P.p,W);
  const neck=seg(P.n,[P.n[0]+(P.h[0]-P.n[0])*.4,P.n[1]+(P.h[1]-P.n[1])*.4],W);
  const back=P.front?'':limb(H2,P.lb,.42)+foot(P.lb,.42)+limb(S2,P.ab,.42);
  const frontL=limb(H1,P.la)+foot(P.la)+limb(S1,P.aa)+(P.front?limb(H2,P.lb)+foot(P.lb)+limb(S2,P.ab):'');
  const joints=[S1,P.aa[0],P.aa[1],H1,P.la[0]].concat(P.front?[S2,P.ab[0],P.ab[1],H2,P.lb[0]]:[]).map(q=>dot(q)).join('')+(P.front?'':[P.ab[0],P.lb[0]].map(q=>dot(q,.42)).join(''));
  return `${P.wall?'<rect x="86" y="8" width="6" height="86" rx="2" fill="#E4DCEB"/>':''}<line x1="10" y1="94" x2="90" y2="94" stroke="#E4DCEB" stroke-width="2"/>
    ${back}${torso}${frontL}${neck}${head}${joints}${P.arr||''}`; }
/* 동작마다 하는 법 · 주의 */
const STEPS={
  neck:[['어깨 힘 빼기','턱 당기고 천천히 큰 원','오른쪽 5바퀴 → 왼쪽 5바퀴'],'빠르게 돌리지 않기'],
  shoulder:[['손끝 어깨에','팔꿈치로 큰 원','앞으로 10번 → 뒤로 10번'],'어깨 들지 않기'],
  arm:[['팔 옆으로 어깨 높이','작은 원 → 점점 큰 원','앞으로 10번 → 뒤로 10번'],'허리를 젖히지 않기'],
  waist:[['발 어깨너비, 손 허리','골반으로 큰 원','오른쪽 → 왼쪽 같은 수'],'상체 고정'],
  quad:[['한 손 벽·기둥 잡기','발목 잡아 엉덩이로','무릎끼리 모으고 15~20초'],'배에 힘 · 허리 꺾지 않기'],
  fold:[['발 골반너비, 무릎 살짝','엉덩이 빼며 숙이기','손을 발등 쪽으로 15~20초'],'반동 주지 않기'],
  calf:[['벽을 두 손으로 밀기','한 발 뒤로 크게, 뒤꿈치 바닥','앞 무릎 굽히며 15~20초'],'뒤 발끝은 정면'],
  lunge:[['크게 한 걸음 앞으로','뒷무릎 바닥 가까이','일어나며 반대 발로'],'앞무릎 발끝 안쪽'],
  legswing:[['벽·기둥을 한 손으로 잡고 서기','다리를 앞뒤로 시계추처럼','10번 → 반대 다리'],'상체는 곧게 · 점점 크게'],
  sideswing:[['벽을 마주 보고 두 손 짚기','다리를 몸 앞에서 좌우로','10번 → 반대 다리'],'골반이 따라 돌지 않게'],
  toekick:[['한 팔 앞으로 뻗기','반대 다리 펴서 차올리기','손끝-발끝 터치 → 반대쪽'],'무릎 펴고 높이는 되는 만큼'],
  gateOpen:[['무릎 굽혀 들기','옆으로 90° 돌리기','내린 뒤 반대쪽 다리'],'상체가 따라 돌지 않게'],
  gateClose:[['무릎을 굽혀 옆 90°로 들기','정면으로 모으기','내린 뒤 반대쪽 다리'],'골반은 정면 유지'],
  sweep:[['한 발 앞 · 발끝 들기','엉덩이 뒤로 · 등 곧게','바닥 쓸기 → 반대 발'],'앞무릎 펴고 당김'],
  jog:[['제자리 가볍게 뛰기','발 앞쪽으로 착지','팔 앞뒤 자연스럽게'],'점점 빠르게 · 마지막 10초 경쾌히'],
  ham:[['한 발 앞 · 발끝 들기','엉덩이 뒤로 빼기','등 편 채 상체 숙여 30초'],'등을 둥글게 말지 않기'],
  glute:[['한 무릎 들기','두 손으로 무릎 아래 감싸기','가슴 쪽으로 당겨 30초'],'다리 곧게 · 벽 짚기'],
  hip:[['크게 한 걸음 · 런지 자세','뒷꿈치 들고 손 허리','골반을 앞으로 밀며 30초'],'허리 젖히지 않기'],
  side:[['한 팔을 머리 위로 뻗기','반대쪽으로 천천히 기울이기','옆구리 당김 느끼며 30초'],'앞으로 숙이지 않기'],
  squat:[['발 어깨너비 · 팔 앞으로','엉덩이 뒤로 빼며 앉기','허벅지 수평까지 → 일어서기'],'무릎은 발끝 방향 · 뒤꿈치 바닥'],
  rdl:[['선 자세 · 무릎 살짝만','엉덩이 뒤로 빼며 상체 숙이기','등 편 채 손이 정강이까지 → 일어서기'],'등 둥글게 말지 않기'],
  calfraise:[['벽 짚고 발 골반너비','뒤꿈치 천천히 올리기','맨 위 1초 → 천천히 내리기'],'발목 바깥으로 꺾지 않기'],
  bridge:[['누워 무릎 세우기 · 발 골반너비','골반 올리기','어깨-골반-무릎 일직선 1초 → 내리기'],'허리 젖히지 않기'],
  plank:[['팔꿈치 어깨 아래 · 발끝','몸 일직선','배·엉덩이 힘 · 버티기'],'엉덩이 올리거나 떨어뜨리지 않기'],
  sideplank:[['옆으로 · 팔꿈치 어깨 아래','골반 들기','몸 일직선 · 버티기 → 반대쪽'],'골반 처지지 않기'],
  birddog:[['네발 · 손 어깨 아래 · 무릎 골반 아래','반대 팔·다리 뻗기','2초 → 바꾸기'],'허리 흔들리지 않게']
};
/* 동작: [자세, 이름, 효과 한 줄, 하는 법, 양쪽?] */
const STR={
  dyn:{en:'WARM-UP',ko:'운동 전 준비운동',when:'훈련 전',sec:30,key:'짧게 깨우고 가볍게 출발',
    desc:'데우기(Behm 2016 — 동적 준비운동은 기록에 작은 도움, B) · 첫 1km 천천히',
    chk:['8가지 · 4분','멈추지 않고 움직이며','아프지 않은 범위'],
    tips:['끝나면 첫 1km 천천히','추운 날엔 더 길게'],
    moves:[['arm','팔 돌리기','팔·가슴·어깨','팔 뻗어 앞 · 뒤로',false],
           ['waist','허리 돌리기','코어 안정','손 허리, 골반 원',false],
           ['legswing','다리 앞뒤 스윙','고관절 앞뒤 풀기','시계추처럼 앞뒤 · 10번씩',false],
           ['sideswing','다리 좌우 스윙','허벅지 안쪽·엉덩이 옆','몸 앞에서 좌우 · 10번씩',false],
           ['toekick','토 터치 킥','햄스트링 풀기','차올려 반대 손 터치',false],
           ['gateOpen','고관절 열기·닫기','고관절 돌리기','무릎 들어 옆 90° · 교대',false],
           ['lunge','워킹 런지','엉덩이·허벅지 깨우기','큰 걸음 · 골반 낮게',false],
           ['sweep','햄스트링 스윕','허벅지 뒤 길게 풀기','무릎 펴고 쓸기 · 교대',false]]},
  stat:{en:'COOL-DOWN',ko:'운동 후 정적 스트레칭',when:'훈련 후',sec:30,key:'정지 자세로 늘리기',
    desc:'굳음 풀기 · 예방 근거 약함(Herbert 2011·Behm 2016 — 효과 작거나 없음) · 선 자세',chk:['훈련 후','반동 없이 30초','양쪽'],tips:[],
    moves:[['calf','종아리','가장 많이 쓴 곳','벽 밀며 뒤꿈치 누르기',true],['ham','햄스트링','허벅지 뒤 풀기','뒤꿈치 대고 숙이기',true],
           ['quad','허벅지 앞','무릎 앞 풀기','발목 잡고 무릎 모으기',true],['glute','엉덩이','골반 주변 풀기','무릎 가슴으로',true],
           ['hip','고관절 앞','오래 앉는 사람','런지로 골반 앞으로',true],['side','옆구리','몸통 늘리기','팔 뻗어 옆 기울이기',true]]}
};
STR.str={en:'STRENGTH',ko:'근력 운동 — 쉬는 날',when:'근력 가능한 쉬는 날',sec:50,rounds:3,key:'무겁게 적게 · 3세트',
    desc:'러닝 이코노미 2~8%↑(Blagrove 2018 · B) · 부상 1/3↓(Lauersen 2014 · A) · 대회 3주 전부터 절반, 대회 주 0',
    chk:['6동작 × 3세트','동작마다 50초','세트 사이 숨 고르기'],tips:['처음엔 맨몸 · 4주마다 횟수 +2 또는 무게 추가','힘든 날 다음 날은 코어만'],
    moves:[['squat','스쿼트','허벅지·엉덩이','발 어깨너비 · 무릎 발끝 방향 · 10회',false],
           ['lunge','런지','한 다리 힘 · 균형','큰 걸음 · 뒷무릎 바닥 가까이 · 8회씩',true],
           ['rdl','루마니안 데드','햄스트링·엉덩이','무릎은 살짝만 · 엉덩이 뒤로 빼며 등 편 채 숙이기 · 손은 정강이 앞 · 8회',false],
           ['calfraise','종아리 들기','종아리·아킬레스','벽 짚고 천천히 올라갔다 내려오기 · 15회',false],
           ['bridge','힙 브릿지','엉덩이·허리','누워 무릎 세우고 골반 올리기 · 12회',false],
           ['plank','플랭크','코어','팔꿈치 · 몸 일직선 · 30초',false]]};
STR.core={en:'CORE · MOBILITY',ko:'코어·가동성 — 쉬는 날 · 회복',when:'힘든 날 다음 날',sec:40,rounds:2,key:'가볍게 · 숨 편하게',
    desc:'무거운 근력은 회복을 깎는다(Rønnestad 2014 · B) · 코어·가동성만',chk:['4동작 × 2바퀴','아프면 중단'],tips:[],
    moves:[['plank','플랭크','코어','팔꿈치 · 몸 일직선',false],['sideplank','사이드 플랭크','옆구리·골반','팔꿈치 · 골반 들기',true],
           ['birddog','버드독','허리·균형','네발 · 반대 팔다리 뻗기',true],['gateOpen','고관절 열기','고관절 가동','무릎 들어 옆 90°',true]]};
STR_COL.str='#7A4CC2'; STR_COL.core='#3B82C4';
/* 동작을 소리로 안내하는 문장 — 화면 글('팔 뻗어 앞 · 뒤로')을 그대로 읽으면 낱말만 들린다(2026-11-18). 내용은 화면 글과 같다 */
const MOVE_SAY={
  'dyn:arm':'팔을 곧게 뻗어 앞으로, 그리고 뒤로 크게 돌리세요.','dyn:waist':'손을 허리에 올리고 골반으로 원을 그리세요.',
  'dyn:legswing':'다리를 시계추처럼 앞뒤로 흔드세요. 한쪽에 열 번씩 합니다.','dyn:sideswing':'몸 앞에서 다리를 좌우로 흔드세요. 한쪽에 열 번씩 합니다.',
  'dyn:toekick':'다리를 차올려 반대쪽 손으로 발끝을 터치하세요.','dyn:gateOpen':'무릎을 들어 옆으로 90도 열었다 닫으세요. 양쪽을 번갈아 합니다.',
  'dyn:lunge':'큰 걸음으로 나가며 골반을 낮추세요.','dyn:sweep':'무릎을 편 채 손으로 바닥을 쓸듯이 숙이세요. 양쪽을 번갈아 합니다.',
  'stat:calf':'벽을 밀며 뒤꿈치를 바닥에 누르세요.','stat:ham':'뒤꿈치를 바닥에 대고 몸을 앞으로 숙이세요.','stat:quad':'발목을 잡고 두 무릎을 모으세요.',
  'stat:glute':'무릎을 가슴 쪽으로 당기세요.','stat:hip':'런지 자세에서 골반을 앞으로 미세요.','stat:side':'팔을 위로 뻗어 옆으로 기울이세요.',
  'str:squat':'발을 어깨너비로 벌리고, 무릎은 발끝 방향으로 앉았다 일어나세요. 10회 합니다.','str:lunge':'큰 걸음으로 나가 뒷무릎을 바닥 가까이 내리세요. 한쪽에 8회씩 합니다.',
  'str:rdl':'무릎은 살짝만 굽히고, 엉덩이를 뒤로 빼며 등을 편 채 숙이세요. 손은 정강이 앞까지 내립니다. 8회 합니다.','str:calfraise':'벽을 짚고 천천히 뒤꿈치를 올렸다 내리세요. 15회 합니다.',
  'str:bridge':'누워서 무릎을 세우고 골반을 들어 올리세요. 12회 합니다.','str:plank':'팔꿈치로 받치고 몸을 일직선으로 유지하세요. 30초 버팁니다.',
  'core:plank':'팔꿈치로 받치고 몸을 일직선으로 유지하세요.','core:sideplank':'옆으로 누워 팔꿈치로 받치고 골반을 들어 올리세요.',
  'core:birddog':'네발 자세에서 반대쪽 팔과 다리를 곧게 뻗으세요.','core:gateOpen':'무릎을 들어 옆으로 90도 여세요.'};
const mvSec=(kind,m)=>STR[kind].sec*(m[4]?2:1);
function moveSVG(kind,id,col,big){ const A=POSE[id+'A']||POSE[id], B=POSE[id+'B']; const cls=big?'st-fig big':'st-fig';
  if(!B) return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${figSVG(A,col)}</svg>`;
  return `<svg class="${cls} anim" viewBox="0 0 100 100" aria-hidden="true"><g class="pa">${figSVG(A,col)}</g><g class="pb">${figSVG(B,col)}</g></svg>`; }
GJ.MV={STR,STR_COL,STEPS,MOVE_SAY,POSE,figSVG,moveSVG,mvSec};
})();
/* 운동법 글 — 나안(한 동작씩 따라 하기, 2026-12-14 사용자 선택). 앱과 같은 그림·하는 법·소리 안내 문장 */
GJ.movePlayer=(el,kinds)=>{ const M=GJ.MV; let k=kinds[0], i=0;
  const sets=kinds.map(x=>[x,M.STR[x]]);
  const draw=()=>{ const S=M.STR[k], col=M.STR_COL[k], m=S.moves[i], st=M.STEPS[m[0]], say=M.MOVE_SAY[k+':'+m[0]], n=S.moves.length, sec=S.sec*(m[4]?2:1);
    el.innerHTML=(kinds.length>1?`<div class="mvt">${sets.map(([x,s])=>`<button type="button" data-k="${x}" class="${x===k?'on':''}" style="--oc:${M.STR_COL[x]}">${s.ko}<small>${s.moves.length}가지${s.rounds?' × '+s.rounds:''}</small></button>`).join('')}</div>`:'')+
    `<div class="pl" style="--oc:${col}">${M.moveSVG(k,m[0],col,true)}<div><div class="plc">${i+1} / ${n} · ${sec}초${m[4]?' (양쪽 '+S.sec+'초씩)':''}${S.rounds?' · '+S.rounds+'바퀴':''}</div><h3>${m[1]}</h3><div class="ef">${m[2]} · ${m[3]}</div><div class="bar"><i style="width:${((i+1)/n*100).toFixed(0)}%"></i></div>
    ${st?`<ol class="mstep">${st[0].map(x=>`<li>${x}</li>`).join('')}</ol><div class="warn2">주의 · ${st[1]}</div>`:''}${say?`<div class="say">${say}</div>`:''}
    <div class="nav2"><button type="button" data-d="-1"${i?'':' disabled'}>‹ 이전</button><button type="button" class="go" data-d="1"${i<n-1?'':' disabled'}>다음 동작 ›</button></div></div></div>
    <div class="thumbs">${S.moves.map((x,j)=>`<button type="button" data-i="${j}" class="${j===i?'on':''}" style="--oc:${col}">${M.moveSVG(k,x[0],col)}<span>${j+1}. ${x[1]}</span></button>`).join('')}</div>`; };
  el.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||b.disabled)return; if(b.dataset.k){ k=b.dataset.k; i=0; } else if(b.dataset.d){ i+=+b.dataset.d; } else if(b.dataset.i){ i=+b.dataset.i; } draw(); });
  el.tabIndex=0; el.addEventListener('keydown',e=>{ const n=M.STR[k].moves.length; if(e.key==='ArrowRight'&&i<n-1){ i++; draw(); } if(e.key==='ArrowLeft'&&i>0){ i--; draw(); } });
  draw(); };
