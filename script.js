'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer=matchMedia('(pointer: fine)').matches;
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function href(url,text,cls,external=false){const a=el('a',cls,text);a.href=url;if(external){a.target='_blank';a.rel='noopener noreferrer';}return a;}
function btn(text,cls,action){const b=el('button',cls,text);b.type='button';if(action)b.addEventListener('click',action);return b;}
function tags(items){const t=el('div','tag-list');items.forEach(item=>t.append(el('span','',item)));return t;}
function detailUrl(p){return 'project.html?project='+encodeURIComponent(p.slug);}
const menu=$('.menu-toggle'),navigation=$('#navigation');
menu?.addEventListener('click',()=>{const open=navigation.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navigation.classList.contains('open')){navigation.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');menu.focus();}});
function tilt(card){if(reduced||!finePointer)return;card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform='perspective(900px) rotateX('+(-y*5)+'deg) rotateY('+(x*6)+'deg) translateY(-3px)';});card.addEventListener('pointerleave',()=>card.style.transform='');}
$$('.tilt').forEach(tilt);
const scene=$('[data-hero-scene]');
if(scene){
  if(finePointer&&!reduced){scene.addEventListener('pointermove',e=>{const r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;scene.style.setProperty('--px',x*14+'px');scene.style.setProperty('--py',y*7+'px');scene.style.setProperty('--dx',x*-22+'px');scene.style.setProperty('--dy',y*-12+'px');});scene.addEventListener('pointerleave',()=>['--px','--py','--dx','--dy'].forEach(p=>scene.style.removeProperty(p)));}
  const canvas=$('#orbit-canvas'),ctx=canvas.getContext('2d');
  if(ctx){
    let w=0,h=0,dpr=1,visible=true,frame=0;
    const rotate=(p,ay,ax,az)=>{let[x,y,z]=p;let q=x*Math.cos(ay)+z*Math.sin(ay);z=-x*Math.sin(ay)+z*Math.cos(ay);x=q;q=y*Math.cos(ax)-z*Math.sin(ax);z=y*Math.sin(ax)+z*Math.cos(ax);y=q;q=x*Math.cos(az)-y*Math.sin(az);y=x*Math.sin(az)+y*Math.cos(az);return[q,y,z];};
    function resize(){dpr=Math.min(devicePixelRatio||1,2);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);if(reduced)draw(0);}
    function draw(t){
      if(!w||!h)return;ctx.clearRect(0,0,w,h);
      const size=Math.min(w,h)*.38,cx=w*.5,cy=h*.42;
      const project=p=>{const f=3.6/(3.6+p[2]);return[cx+p[0]*size*f,cy+p[1]*size*f,p[2]];};
      function ring(ry,rx,rz,radius,width,phase){
        ctx.beginPath();for(let i=0;i<=96;i++){const a=i/96*Math.PI*2;const p=project(rotate([radius*Math.cos(a),radius*Math.sin(a),0],ry,rx,rz));if(!i)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}
        ctx.strokeStyle='rgba(143,191,253,'+(width===2?.52:.25)+')';ctx.lineWidth=width;ctx.shadowBlur=width===2?13:3;ctx.shadowColor='#72adff';ctx.stroke();ctx.shadowBlur=0;
        const a=t*.0014+phase,p=project(rotate([radius*Math.cos(a),radius*Math.sin(a),0],ry,rx,rz));ctx.beginPath();ctx.fillStyle='#d0e6ff';ctx.shadowColor='#70a8ff';ctx.shadowBlur=14;ctx.arc(p[0],p[1],3.2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      }
      const a=t*.00022;
      ring(.55+a,.16,-.53,1.13,2,1.1);ring(-.6-a*.7,1.05,.16,1.19,1,3);ring(.18+a*.65,-.7,.94,1.23,1,5);
      // Small projected 3D particles, moving in fixed orbital paths.
      for(let i=0;i<25;i++){const phi=i*2.399,a1=phi+a*(i%2===0?1:-1);const r=1.29;const p=project(rotate([r*Math.cos(a1)*Math.sin(phi),r*Math.cos(phi),r*Math.sin(a1)*Math.sin(phi)],a*.6,.32,0));ctx.beginPath();ctx.arc(p[0],p[1],i%6===0?2.2:1.05,0,Math.PI*2);ctx.fillStyle=i%6===0?'rgba(165,213,255,.8)':'rgba(137,179,231,.44)';ctx.fill();}
    }
    function tick(time){if(!visible||document.hidden){frame=0;return;}draw(time);frame=requestAnimationFrame(tick);}
    function restart(){if(!frame&&visible&&!document.hidden&&!reduced)frame=requestAnimationFrame(tick);}
    new ResizeObserver(resize).observe(canvas);resize();if(!reduced){const obs=new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)restart();});obs.observe(scene);document.addEventListener('visibilitychange',restart);restart();}
  }
}
const grid=$('#project-grid');
if(grid){
  const search=$('#project-search'),count=$('#results-count'),filters=$$('.filter');let category='All';
  function makeCard(p){
    const card=el('article','project-card reveal');
    const media=href(detailUrl(p),'','project-media');media.setAttribute('aria-label','View '+p.name+' project details');
    const im=el('img');im.src='images/'+p.images[0];im.alt=p.name+' original showcase artwork';im.loading='lazy';im.decoding='async';media.append(im,el('span','media-overlay',p.images.length+' '+(p.images.length===1?'image':'images')));
    im.addEventListener('error',()=>{media.replaceChildren(el('span','media-overlay',p.name));},{once:true});card.append(media);
    const body=el('div','project-body'),meta=el('div','project-meta');meta.append(el('span','',p.category),el('span','status'+(p.status==='Live'?' live':''),p.status));
    const h=el('h2');h.append(href(detailUrl(p),p.name));body.append(meta,h,el('p','',p.desc),tags(p.tech));
    const actions=el('div','card-actions');actions.append(href(detailUrl(p),'View project','card-primary'));if(p.repo)actions.append(href(p.repo,'GitHub','card-link',true));if(p.live)actions.append(href(p.live,p.slug==='shoppos'?'Explore & download':'Live website','card-link',true));body.append(actions);card.append(body);tilt(card);return card;
  }
  function render(){
    let q=search.value.trim().toLowerCase();
    const shown=projects.filter(p=>(category==='All'||p.category===category)&&(!q||[p.name,p.status,p.category,p.desc,...p.tech].join(' ').toLowerCase().includes(q)));
    grid.replaceChildren(...shown.map(makeCard));count.textContent='Showing '+shown.length+' of '+projects.length+' projects';
    if(!shown.length){const empty=el('div','empty');empty.append(el('strong','','No matching projects'),el('p','','Try another search or choose All projects.'));grid.append(empty);}
  }
  filters.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;filters.forEach(f=>{const on=f===b;f.classList.toggle('active',on);f.setAttribute('aria-pressed',String(on));});render();}));search.addEventListener('input',render);render();
}
const detail=$('#project-detail');
if(detail){
  const slug=new URLSearchParams(location.search).get('project');const index=projects.findIndex(p=>p.slug===slug),p=projects[index];
  if(!p){const empty=el('div','empty');empty.append(el('h1','','Project not found'),href('projects.html','Browse projects','btn primary'));detail.append(empty);}else{
    document.title=p.name+' | Hassan Chand';
    $('meta[name="description"]').content=p.desc;
    $('meta[property="og:title"]').content=p.name+' | Hassan Chand';
    $('meta[property="og:description"]').content=p.desc; $('meta[property="og:image"]').content='images/'+p.images[0];
    const layout=el('div','detail-layout reveal'),media=el('div','detail-media'),info=el('div','detail-info');
    const mainImage=btn('','detail-main-image');mainImage.setAttribute('aria-label','Enlarge '+p.name+' showcase image');const image=el('img');mainImage.append(image);const thumbs=el('div','thumbs'),caption=el('p','gallery-caption');media.append(mainImage,thumbs,caption);
    const status=el('span','status'+(p.status==='Live'?' live':''),p.status);
    info.append(el('p','label',p.category),el('h1','detail-title',p.name),status,el('p','',p.desc),el('h3','',p.slug==='shoppos'?'Platforms':'Technology'),tags(p.tech));
    const buttons=el('div','buttons');if(p.repo)buttons.append(href(p.repo,'View on GitHub','btn primary',true));if(p.live)buttons.append(href(p.live,p.slug==='shoppos'?'Explore & download':'Open live website','btn '+(p.repo?'secondary':'primary'),true));if(p.download)buttons.append(href(p.download,'Shared download link','btn secondary',true));info.append(buttons);if(p.features){info.append(el('h3','','Key features'));const list=el('ul','detail-features');p.features.forEach(f=>list.append(el('li','',f)));info.append(list);}if(p.note)info.append(el('p','detail-note',p.note));
    layout.append(media,info);detail.append(layout);
    let current=0;const dialog=el('dialog','lightbox'),dialogHeader=el('div','lightbox-header'),dialogImg=el('img'),lightControls=el('div','lightbox-controls'),number=el('span');
    const close=btn('Close','',()=>dialog.close());dialogHeader.append(el('h2','',p.name),close);const prev=btn('Previous','',()=>select(current-1)),next=btn('Next','',()=>select(current+1));lightControls.append(prev,number,next);dialog.append(dialogHeader,dialogImg,lightControls);dialog.setAttribute('aria-label',p.name+' image gallery');document.body.append(dialog);
    function select(i){current=Math.min(p.images.length-1,Math.max(0,i));const path='images/'+p.images[current];image.src=path;image.alt=p.name+' showcase image '+(current+1);dialogImg.src=path;dialogImg.alt=image.alt;caption.textContent='Showcase image '+(current+1)+' of '+p.images.length+' · Click to enlarge';number.textContent=(current+1)+' / '+p.images.length;prev.disabled=current===0;next.disabled=current===p.images.length-1;$$('.thumb',thumbs).forEach((b,j)=>{b.classList.toggle('active',j===current);b.setAttribute('aria-pressed',String(j===current));});}
    p.images.forEach((src,i)=>{const b=btn('','thumb',()=>select(i));b.setAttribute('aria-label','Show image '+(i+1));const thumb=el('img');thumb.src='images/'+src;thumb.alt='';b.append(thumb);thumbs.append(b);});
    mainImage.addEventListener('click',()=>{dialog.showModal();close.focus();});dialog.addEventListener('close',()=>mainImage.focus());dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')select(current-1);if(e.key==='ArrowRight')select(current+1);});select(0);
    const related=el('div','detail-related');
    if(index>0){const a=href(detailUrl(projects[index-1]),'');a.append(el('small','','Previous project'),el('strong','',projects[index-1].name));related.append(a);}
    if(index<projects.length-1){const a=href(detailUrl(projects[index+1]),'');a.append(el('small','','Next project'),el('strong','',projects[index+1].name));related.append(a);}detail.append(related);
  }
}
$$('.copy-btn').forEach(button=>button.addEventListener('click',async()=>{const feedback=$('#copy-feedback');try{await navigator.clipboard.writeText(button.dataset.copy);feedback.textContent='Copied to clipboard.';button.textContent='Copied';setTimeout(()=>button.textContent='Copy',1600);}catch(e){feedback.textContent='Copy is unavailable in this browser. You can select and copy the contact text manually.';}}));

// Home showcase: an interactive three-poster stack with grounded product artwork.
const feature=$('[data-flagship]');
if(feature){
  const slides=[
    {img:'shoppos-1.webp',alt:'ShopPOS 1.5 launch artwork showing desktop and mobile point of sale'},
    {img:'shoppos-2.webp',alt:'ShopPOS features artwork showing products, stock, reports and receipt layouts'},
    {img:'shoppos-3.webp',alt:'ShopPOS local data artwork showing account creation and backup functionality'}
  ];
  const tabs=$$('.feature-tab',feature),deck=$('#shoppos-deck'),main=$('#shoppos-main'),left=$('.poster-left img',deck),right=$('.poster-right img',deck);
  let selected=0;
  function selectPreview(i){
    selected=i;main.src='images/'+slides[i].img;main.alt=slides[i].alt;
    left.src='images/'+slides[(i+1)%slides.length].img;right.src='images/'+slides[(i+2)%slides.length].img;
    tabs.forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',String(i===j));});
    if(!reduced)main.animate([{opacity:.4,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],{duration:260,easing:'ease-out'});
  }
  tabs.forEach((b,i)=>{b.addEventListener('click',()=>selectPreview(i));b.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();selectPreview((selected+(e.key==='ArrowRight'?1:2))%3);tabs[selected].focus();}});});
  if(finePointer&&!reduced){deck.addEventListener('pointermove',e=>{const r=deck.getBoundingClientRect();deck.style.setProperty('--deck-x',((e.clientX-r.left)/r.width-.5)*12+'deg');deck.style.setProperty('--deck-y',((e.clientY-r.top)/r.height-.5)*-7+'deg');});deck.addEventListener('pointerleave',()=>{deck.style.setProperty('--deck-x','0deg');deck.style.setProperty('--deck-y','0deg');});}
}
const homeGrid=$('#home-showcases');
if(homeGrid){
  ['hospital-hms','ilmora-nextjs','crave-street-website'].forEach(slug=>{
    const p=projects.find(x=>x.slug===slug);if(!p)return;
    const card=el('article','home-project-card scroll-reveal');const art=href(detailUrl(p),'','home-project-art');art.setAttribute('aria-label','View '+p.name+' project');const image=el('img');image.src='images/'+p.images[0];image.alt=p.name+' showcase artwork';image.loading='lazy';image.decoding='async';art.append(image);
    const body=el('div','home-project-content');const meta=el('div','home-project-meta');meta.append(el('span','',p.category),el('span','status',p.status));const title=el('h3');title.append(href(detailUrl(p),p.name));body.append(meta,title,el('p','',p.desc),href(detailUrl(p),'View project','card-primary'));card.append(art,body);homeGrid.append(card);tilt(card);
  });
}
if(!reduced&&'IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target)}},{threshold:.10});
 $$('.scroll-reveal').forEach(node=>{node.classList.add('observe');observer.observe(node);});
}
