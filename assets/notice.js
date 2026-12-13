/* 공지사항 — 관리자가 site_notices에 게시한 글. 그림은 site_img/{id}(줄인 jpeg 글자값) */
GJ.NCAT={gen:['일반공지','c-gen'],feat:['기능추가','c-feat'],evt:['이벤트','c-evt']};
GJ.notices=async()=>{ const t=GJ.today();
  const L=(await GJ.col('site_notices')).filter(n=>n&&n.title&&(n.to==='web'||n.to==='both'||!n.to)&&(!n.from||n.from<=t)&&(!n.until||n.until>=t));
  L.forEach(n=>{ n.id=n._id; n.d=String(n.from||n.at||'').slice(0,10).replace(/-/g,'.'); if(!GJ.NCAT[n.cat])n.cat='gen'; });
  return L.sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||String(b.from||b.at||'').localeCompare(String(a.from||a.at||''))); };
/* 그림 — 한 번 받은 것은 다시 받지 않는다 */
GJ._img={};
GJ.img=id=>GJ._img[id]||(GJ._img[id]=GJ.doc('site_img/'+encodeURIComponent(id)).then(o=>o&&/^data:image\/(jpeg|png|webp);base64,/.test(o.d)?o.d:'').catch(()=>''));
GJ.imgFill=root=>{ (root||document).querySelectorAll('img[data-img]').forEach(async im=>{ if(im.dataset.done)return; im.dataset.done=1; const s=await GJ.img(im.dataset.img); if(s)im.src=s; else im.remove(); }); };
/* 본문 — 허용한 꼴만 남긴다(관리자 글이라도 스크립트·이벤트 속성은 지움) */
GJ.clean=html=>{ const OK={P:1,H3:1,B:1,STRONG:1,I:1,EM:1,U:1,UL:1,OL:1,LI:1,A:1,IMG:1,HR:1,BR:1,FIGURE:1,FIGCAPTION:1,BLOCKQUOTE:1,DIV:1,SPAN:1};
  const doc=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html'), root=doc.body.firstChild;
  const walk=el=>{ [...el.children].forEach(c=>{ if(!OK[c.tagName]){ if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|FORM|INPUT|BUTTON|SVG|MATH)$/.test(c.tagName)){ c.remove(); return; } c.replaceWith(...c.childNodes); return; }
      [...c.attributes].forEach(a=>{ const n=a.name.toLowerCase(), keep=(c.tagName==='A'&&n==='href'&&(/^https:\/\//.test(a.value)||/^\/[^\/]/.test(a.value)))||(c.tagName==='A'&&n==='class'&&a.value==='bt')||(c.tagName==='IMG'&&(n==='data-img'||n==='alt')); if(!keep)c.removeAttribute(a.name); });
      if(c.tagName==='A'&&/^https:\/\//.test(c.getAttribute('href')||''))c.setAttribute('rel','noopener');   /* 새 창은 열지 않는다(운영 원칙) */
      if(c.tagName==='IMG'&&!c.getAttribute('data-img')){ c.remove(); return; }
      walk(c); }); };
  root.querySelectorAll('script,style,iframe,object,embed,form,input,button,svg,math,link,meta,base,frame,frameset,template').forEach(x=>x.remove());
  for(let k=0;k<6;k++){ const before=root.innerHTML; walk(root); if(root.innerHTML===before)break; }   /* 벗겨 낸 속 태그도 다시 검사 */
  return root.innerHTML; };
