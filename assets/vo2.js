/* VO₂max — 앱(훈련 기준)과 같은 식·같은 표 (2026-12-29)
   쓴 산소 = Daniels 식, 쓴 힘 = (심박 ÷ 최대 심박 × 100 − 37) ÷ 64 (Swain 1994)
   평균·단계 = 건강한 한국 성인 2,646명의 평균·표준편차 (Jang 외 2019, J Clin Med 8(12):2191 표 2). 단계 경계는 40·60·80·95번째 */
(function(){
const R={m:[[42.3,6.3],[42,5],[41.4,5.6],[38,5.7],[32.4,6.2],[27.2,5.6]],f:[[34.3,4.3],[32.2,4.5],[30.8,4.6],[28.3,4.6],[26,5.7],[23.9,4.4]]}, KN=['19~29세','30대','40대','50대','60대','70대'];
const cut=r=>[-.2533,.2533,.8416,1.6449].map(z=>Math.round((r[0]+z*r[1])*10)/10), T={m:R.m.map(cut),f:R.f.map(cut)}, K={m:R.m.map(r=>r[0]),f:R.f.map(r=>r[0])};
const npct=z=>{ const t=1/(1+.2316419*Math.abs(z)),p=Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429)))); return (z>0?1-p:p)*100; };
const NM=['낮음','보통','좋음','아주 좋음','최고'], BG=['#E5A3A0','#EBC480','#A9D3A6','#9CC4E8','#C3ABE0'], FG=['#B3402E','#7A5200','#16794A','#1F5FA0','#5B2D86'];
const f1=n=>n.toFixed(1), sx=s=>s==='f'?'여성':'남성';
const ix=a=>a<19||a>79||!(a>0)?-1:a<30?0:Math.floor(a/10)-2, lev=(s,a)=>ix(a)<0?null:T[s][ix(a)], avg=(s,a)=>ix(a)<0?null:{v:K[s][ix(a)],n:KN[ix(a)]+' '+sx(s)};
const step=(t,x)=>{ let i=0; while(i<4&&x>=t[i])i++; return i; };
const rank=(s,a,x)=>{ const r=R[s][ix(a)]; return x<cut(r)[0]?'하위 40%':'상위 '+Math.min(60,Math.max(5,Math.round(100-npct((x-r[0])/r[1]))))+'%'; };
const hrmax=a=>Math.round(208-.7*a);
/* o={km,sec,hr,max} → {o,f,v} 또는 {err} */
const calc=q=>{ const p=q.sec/q.km; if(!(q.km>0&&q.sec>0&&q.hr>0&&q.max>0))return {err:'숫자를 모두 넣어 주세요.'};
  if(p<150||p>600)return {err:'1km 2분 30초~10분 사이로 달린 기록만 계산할 수 있어요.'};
  if(q.hr>q.max)return {err:'평균 심박이 최대 심박보다 높아요. 숫자를 다시 확인해 주세요.'};
  if(q.hr<q.max*.7)return {err:'심박이 최대의 70%보다 낮으면 계산이 맞지 않아요. 최대 심박 '+q.max+'이면 '+Math.ceil(q.max*.7)+' 이상이어야 해요.'};
  if(q.sec<600)return {err:'10분 넘게 달린 기록을 넣어 주세요.'};
  const w=60000/p, o=-4.6+.182258*w+.000104*w*w, f=(q.hr/q.max*100-37)/64; return {o,f,v:o/f,p}; };
/* 단계 막대 — 내 자리와 평균선 */
const bar=(s,a,x)=>{ const t=lev(s,a), m=avg(s,a); if(!t)return ''; const lo=Math.min(t[0]-9,x-2), hi=Math.max(t[3]+5,x+2), W=400, X=v=>(v-lo)/(hi-lo)*W, E=[lo,...t,hi], i=step(t,x); let g='';
  for(let k=0;k<5;k++)g+=`<rect x="${X(E[k])+1}" y="34" width="${Math.max(0,X(E[k+1])-X(E[k])-2)}" height="20" rx="4" fill="${BG[k]}"/><text x="${(X(E[k])+X(E[k+1]))/2}" y="74" text-anchor="middle" font-size="12.5" font-weight="${k===i?800:600}" fill="${k===i?'#24132F':'#5E4A6E'}">${NM[k]}</text>`;
  if(m)g+=`<line x1="${X(m.v)}" x2="${X(m.v)}" y1="29" y2="59" stroke="#24132F" stroke-width="2" stroke-dasharray="4 3"/>`;
  const px=Math.min(W-24,Math.max(24,X(x))); g+=`<rect x="${px-24}" y="1" width="48" height="23" rx="8" fill="#3A1B55"/><text x="${px}" y="18" text-anchor="middle" font-size="14.5" font-weight="800" fill="#fff">${f1(x)}</text><circle cx="${X(x)}" cy="44" r="8" fill="#5B2D86" stroke="#fff" stroke-width="3"/>`;
  return `<svg viewBox="0 0 400 80" class="svw" role="img" aria-label="VO₂max ${f1(x)}, ${NM[i]}" font-family="inherit">${g}</svg>`; };
/* 예시 기록 1년 — 40대 남성, 지어낸 기록이지만 계산은 진짜 식 */
const demo=()=>{ let r=11,c=null; const R=()=>(r=r*16807%2147483647)/2147483647-.5,P=[],M=179,KM=[5,6,8,12,7]; for(let i=0;i<150;i++){ const z=i/149,t=36.4+7*z+.9*Math.sin(z*11)+R()*2.6,p=Math.round(402-44*z+R()*26),w=60000/p,o=-4.6+.182258*w+.000104*w*w,hr=Math.round(M*(64*o/t+37)/100); if(hr<M*.7||hr>M*.95)continue; const q=calc({km:1,sec:p,hr,max:M}),f=(hr/M*100-37)/64,v=o/f; c=c==null?v:c*.7+v*.3; P.push({d:new Date(Date.UTC(2026,11,27)-Math.round((149-i)*2.43)*864e5),km:KM[i%5],p,hr,o,f,raw:v,v:c}); } return P; };
const graph=(el,opt)=>{ opt=opt||{}; const P=demo(), t=lev('m',45), A=avg('m',45).v, W=opt.w||400, H=opt.h||240, x0=66, x1=W-34, y0=30, y1=H-24, D=864e5, T1=Date.UTC(2026,11,27); let wk=opt.wk||8, sel=P.length-1, X, Q; const lo=33.5, hi=49, Y=v=>y1-(v-lo)/(hi-lo)*(y1-y0), ar=n=>{ const r=Math.round(n*10)/10; return `<i style="color:${r>0?'#16794A':r<0?'#B3402E':'#5E4A6E'}">${r>0?'▲ ':r<0?'▼ ':''}${f1(Math.abs(r))}</i>`; };
  const cur=()=>{ const q=P[sel], b=P[sel-1], i=step(t,q.v), x=X(+q.d), tx=Math.min(x1-21,Math.max(x0+21,x)), m=P.filter(k=>+k.d<=+q.d-28*D).pop();
    el.querySelector('.v2t').innerHTML=`<b>${f1(q.v)}</b><em style="color:${FG[i]}">${rank('m',45,q.v)}</em>${m?`<span>${ar(+f1(q.v)-+f1(m.v))} 4주</span>`:''}`;
    el.querySelectorAll('[data-k]').forEach(e=>{ const on=+e.dataset.k===i; e.setAttribute('font-weight',on?800:600); e.setAttribute('fill',on?'#24132F':'#5E4A6E'); });
    el.querySelector('.v2c').innerHTML=`<line x1="${x}" x2="${x}" y1="${y0-4}" y2="${y1}" stroke="#5B2D86" stroke-width="1.8"/><circle cx="${x}" cy="${Y(q.raw)}" r="4" fill="#fff" stroke="#5B2D86" stroke-width="2"/><circle cx="${x}" cy="${Y(q.v)}" r="7" fill="#5B2D86" stroke="#fff" stroke-width="2.5"/><rect x="${tx-21}" y="3" width="42" height="22" rx="8" fill="#3A1B55"/><text x="${tx}" y="19" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${f1(q.v)}</text>`;
    const d=el.querySelector('.v2d'); if(d)d.innerHTML=`<div class="h"><b>${q.d.getUTCMonth()+1}월 ${q.d.getUTCDate()}일 달리기</b><b>${f1(q.raw)}</b></div><div class="g"><span>거리<b>${f1(q.km)}km</b></span><span>1km<b>${GJ.mmss(q.p)}</b></span><span>평균 심박<b>${q.hr}</b></span></div><div><span>쓴 산소 ${f1(q.o)} ÷ 쓴 힘 ${Math.round(q.f*100)}%</span><span>= ${f1(q.raw)}</span></div>${b?`<div><span>그래프 ${f1(b.v)} → ${f1(q.v)}</span>${ar(+f1(q.v)-+f1(b.v))}</div>`:''}`; };
  const draw=()=>{ const T0=T1-wk*7*D; X=d=>x0+(d-T0)/(T1-T0)*(x1-x0); Q=P.map((q,i)=>i).filter(i=>+P[i].d>=T0); if(!Q.includes(sel))sel=P.length-1; const E=[lo,...t.slice(0,3),hi]; let g='';
    for(let k=0;k<4;k++)g+=`<rect x="${x0}" width="${x1-x0}" y="${Y(E[k+1])}" height="${Y(E[k])-Y(E[k+1])}" fill="${BG[k]}" opacity=".34"/><text data-k="${k}" x="${x0-8}" y="${(Y(E[k])+Y(E[k+1]))/2+5}" text-anchor="end" font-size="13">${NM[k]}</text>`+(k?`<text x="${x1+7}" y="${Y(E[k])+4}" font-size="12.5" fill="#5E4A6E">${Math.round(E[k])}</text>`:'');
    g+=`<line x1="${x0}" x2="${x1}" y1="${Y(A)}" y2="${Y(A)}" stroke="#24132F" stroke-width="2" stroke-dasharray="6 4"/>`+Q.map(i=>`<circle cx="${X(+P[i].d)}" cy="${Y(P[i].raw)}" r="${wk>8?1.8:3}" fill="#5B2D86" opacity=".3"/>`).join('')+`<polyline points="${Q.map(i=>X(+P[i].d).toFixed(1)+','+Y(P[i].v).toFixed(1)).join(' ')}" fill="none" stroke="#5B2D86" stroke-width="${wk>8?2.4:3.2}" stroke-linejoin="round" stroke-linecap="round"/><g class="v2c"></g>`;
    for(let k=0;k<=4;k++){ const d=new Date(T0+(T1-T0)*k/4); g+=`<text x="${x0+(x1-x0)*k/4}" y="${H-5}" text-anchor="middle" font-size="12.5" fill="#5E4A6E">${d.getUTCMonth()+1}.${d.getUTCDate()}</text>`; }
    el.innerHTML=`<div class="v2h"><b>VO₂max</b><small><svg width="22" height="6" aria-hidden="true"><line x1="0" x2="22" y1="3" y2="3" stroke="#24132F" stroke-width="2" stroke-dasharray="5 3"/></svg>40대 남성 평균 ${A}</small></div><div class="v2t"></div><div class="v2s">${[[4,'4주'],[8,'8주'],[52,'1년']].map(k=>`<button type="button" data-w="${k[0]}" aria-pressed="${wk===k[0]}">${k[1]}</button>`).join('')}</div><div class="v2g" tabindex="0" role="slider" aria-label="날짜 고르기" aria-valuemin="1" aria-valuemax="${P.length}"><svg viewBox="0 0 ${W} ${H}" font-family="inherit">${g}</svg></div>${opt.short?'':'<div class="v2d"></div>'}`; cur(); aria(); };
  const aria=()=>{ const s=el.querySelector('.v2g'), q=P[sel]; s.setAttribute('aria-valuenow',sel+1); s.setAttribute('aria-valuetext',`${q.d.getUTCMonth()+1}월 ${q.d.getUTCDate()}일 ${f1(q.v)}`); };
  const pick=e=>{ const r=el.querySelector('.v2g').getBoundingClientRect(), x=(e.clientX-r.left)/r.width*W; sel=Q.reduce((a,i)=>Math.abs(X(+P[i].d)-x)<Math.abs(X(+P[a].d)-x)?i:a,Q[0]); cur(); aria(); }; let on=false;
  el.onclick=e=>{ const b=e.target.closest('[data-w]'); if(b){ wk=+b.dataset.w; draw(); el.querySelector(`[data-w="${wk}"]`).focus(); } };
  el.onpointerdown=e=>{ const s=e.target.closest('.v2g'); if(!s)return; on=true; try{ s.setPointerCapture(e.pointerId); }catch(_){} pick(e); }; el.onpointermove=e=>{ if(on)pick(e); }; el.onpointerup=el.onpointercancel=()=>{ on=false; };
  el.onkeydown=e=>{ if(!e.target.closest('.v2g'))return; const k={ArrowLeft:-1,ArrowRight:1}[e.key]; if(!k)return; e.preventDefault(); const n=Q.indexOf(sel)+k; if(n>=0&&n<Q.length){ sel=Q[n]; cur(); aria(); } };
  draw(); };
GJ.VO2={T,K,KN,NM,BG,FG,lev,avg,step,rank,hrmax,calc,bar,graph,f1};
})();
