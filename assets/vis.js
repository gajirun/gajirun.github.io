/* 실시간 자료 그래프 (2026-12-14) — 사전 글의 그래프와 같은 모양을 브라우저에서 실제 자료로 그림 */
GJ.VC={P:'#5B2D86',PL:'#B9A6CC',PB:'#EFE8F5',INK:'#24132F',INK2:'#5E4A6E',Y:'#F5C400'};
GJ.svgT=(x,y,s,size,fill,w,anchor)=>`<text x="${x}" y="${y}" font-size="${Math.max(size||14,13.5)}" font-weight="${w||700}" fill="${fill||GJ.VC.INK}" text-anchor="${anchor||'start'}">${GJ.esc(String(s))}</text>`;
/* 세로 막대: cols=[[라벨, 값, 표시글, 아래글, 색]] */
GJ.vbars=(cols,label)=>{ const C=GJ.VC, n=cols.length||1, cw=400/n, bh=130, mx=Math.max(1,...cols.map(c=>c[1])); let b='';
  cols.forEach(([l,v,t,s,c],i)=>{ const x=i*cw+cw*0.14, w=cw*0.72, hh=bh*v/mx, y=10+bh-hh;
    b+=`<rect x="${x.toFixed(1)}" y="10" width="${w.toFixed(1)}" height="${bh}" rx="7" fill="${C.PB}"/><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="7" fill="${c||C.P}"/>`;
    b+=GJ.svgT(x+w/2,hh>30?y+22:y-6,t,14,hh>30?'#fff':C.INK,800,'middle')+GJ.svgT(x+w/2,bh+30,l,13.5,C.INK,800,'middle')+(s?GJ.svgT(x+w/2,bh+47,s,12,C.INK2,500,'middle'):''); });
  return `<svg viewBox="0 0 400 ${bh+60}" role="img" aria-label="${GJ.esc(label)}" style="width:100%;height:auto;display:block">${b}</svg>`; };
/* 가로 막대: rows=[[라벨, 값, 표시글, 색]] */
GJ.hbars=(rows,label,lw)=>{ const C=GJ.VC; lw=lw||96; const mx=Math.max(1,...rows.map(r=>r[1])); let b='';
  rows.forEach(([l,v,t,c],i)=>{ const y=6+i*44, w=Math.max(2,(400-lw-70)*v/mx); b+=GJ.svgT(0,y+22,l,14)+`<rect x="${lw}" y="${y+4}" width="${w.toFixed(1)}" height="28" rx="6" fill="${c||C.P}"/>`+GJ.svgT(lw+w+6,y+23,t,14); });
  return `<svg viewBox="0 0 400 ${rows.length*44+6}" role="img" aria-label="${GJ.esc(label)}" style="width:100%;height:auto;display:block">${b}</svg>`; };
GJ.vfig=(svg,cap,small)=>`<figure class="vfig">${svg}<figcaption>${cap}${small?`<small>${small}</small>`:''}</figcaption></figure>`;
