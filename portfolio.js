'use strict';
// All paths are relative so the portfolio can run locally and in a GitHub Pages subfolder.
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const file=n=>'assets/photos/'+String(n).padStart(2,'0')+'.webp';
const thumb=n=>n>20?file(n):file(n).replace('assets/photos/','assets/small/');
const photos=[
 null,
 ['Топазы на белой керамике','Topaz on white ceramic'],
 ['Серьги на графитовом фоне','Earrings on graphite'],
 ['Блики воды и голубые топазы','Blue topaz and water reflections'],
 ['Серьги и кольцо на модели','Matching earrings and ring on a model'],
 ['Форма серьги и оправа камня','Earring profile and stone setting'],
 ['Серьги на тёмной подставке','Earrings on a dark stand'],
 ['Топазы на тающем льду','Topaz on melting ice'],
 ['Пусеты с цепочкой на чёрном стекле','Chain studs on black glass'],
 ['Крепление цепочки на пусетах','Chain and clasp detail'],
 ['Зелёный камень в луче света','Green stone in a beam of light'],
 ['Кольцо на белой калле','Ring on a white calla lily'],
 ['Отражение кольца на тёмном фоне','Ring reflected on a dark surface'],
 ['Кольцо на лепестках белой розы','Ring on white rose petals'],
 ['Грани камня в боковом свете','Facets in side light'],
 ['Капли граната на чёрной коже','Garnet drops on black leather'],
 ['Закрепка камня крупным планом','A close look at the setting'],
 ['Серьги с гранатом на бордовой калле','Garnet earrings on a burgundy calla lily'],
 ['Обложка карточки серёг с гранатом','Garnet earring product cover'],
 ['Гранаты на светлом камне','Garnets on pale stone'],
 ['Гранаты в направленном свете','Garnets under a spotlight']
];
photos.push(...[
['Вишня и золото','Cherries and gold'],['Серьга с гранатом на модели','Garnet earring on a model'],['Кольцо на антуриуме','Ring on an anthurium'],['Бархат','Velvet'],
['Серебро на льду','Silver on ice'],['Преломление','Refraction'],['Подвеска-капля','Drop pendant'],['Жидкий металл','Liquid metal'],
['Скульптура','Sculpture'],['Жемчуг и камень','Pearls on stone'],['Роса','Dew'],['Невесомость','Weightless']
].map(pair=>pair.map(v=>v+' · AI')));
// Pictures open directly. Existing inbound links still lead to the relevant photograph.
const favourites=[3,4,12,17,1,11];
const inventory=[3,4,12,17,1,11,20,13,2,19,10,5,14,6,18,8,7,15,9,16];
const groups=[
 ['Избранное','Selection',favourites],['Все кадры','All photos',inventory],
 ['Предметная съёмка','Still life',[3,12,17,1,11,20,13,2,19,10,5,14,6]],['Карточки товаров','Product cards',[18,15,16,8,9,7]]
];
const legacy={garnet:17,topaz:3,emerald:11,links:9};
const editions=Array.from({length:12},(_,i)=>21+i);
const get=k=>{try{return localStorage.getItem('vm-'+k)}catch{return null}};
const save=(k,v)=>{try{localStorage.setItem('vm-'+k,v)}catch{}};
let en=get('lang')==='en',dark=get('theme')==='dark',group=0;
const t=(ru,english)=>en?english:ru, tr=a=>a[+en];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

const hero=$('.hero'), viewer=$('#viewer'), summary=$('#summary');
const press=(s,active)=>$$(s).forEach(b=>b.setAttribute('aria-pressed',String(b===active)));
function applyTheme(){
 document.documentElement.classList.toggle('dark',dark);
 $('#theme').textContent=dark?t('Светлая тема','Light theme'):t('Тёмная тема','Dark theme');
 $('#theme').setAttribute('aria-pressed',dark);
}
$('#theme').onclick=()=>{
 const swap=()=>{dark=!dark;save('theme',dark?'dark':'light');applyTheme()};
 if(!document.startViewTransition||reduced.matches){swap();return}
 document.startViewTransition(swap);
};
const ease='cubic-bezier(.19,1,.22,1)';
const two=n=>String(n).padStart(2,'0');
function animateIn(el, delay=0){
 if(!reduced.matches) el.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:660,delay,fill:'backwards',easing:ease})
}
// One cover. Parallax is limited to the photo, and stops outside the viewport.
let pending=false,lastY=0;
const headBar=$('.head');
function schedule(){hero.classList.toggle('paused',document.hidden||!!$('dialog[open]')||!!$('.head.open')||scrollY>hero.offsetHeight)}
document.addEventListener('visibilitychange',schedule);
new IntersectionObserver(schedule).observe(hero);
function syncScroll(){
 pending=false;
 const sy=Math.max(scrollY,0),height=hero.offsetHeight;
 if(!headBar.classList.contains('open')&&!$('dialog[open]')){
  headBar.classList.toggle('floating',sy>70);
  if(Math.abs(sy-lastY)>5||sy<65){
   headBar.classList.toggle('away',sy>70&&sy>lastY);
   lastY=sy
  }
 }
 if(sy<=height*1.25){
  const progress=reduced.matches?0:Math.min(1,sy/height);
  hero.style.setProperty('--pan',progress*height*.26+'px');
  hero.style.setProperty('--zoom',1+progress*progress*.32);
  hero.style.setProperty('--float',progress*height*.08+'px');
  hero.style.setProperty('--veil',Math.min(1,progress*1.05));
 }
}
function queueScroll(){if(!pending){pending=true;requestAnimationFrame(syncScroll)}}
window.addEventListener('scroll',queueScroll,{passive:true});
window.addEventListener('resize',queueScroll);
hero.onpointermove=e=>{
 if(e.pointerType!=='mouse'||reduced.matches)return;
 hero.style.setProperty('--px',(e.clientX/innerWidth-.5)*-12+'px');
 hero.style.setProperty('--py',(e.clientY/innerHeight-.5)*-8+'px');
};
hero.onpointerleave=()=>{hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px')};
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  observer.unobserve(target);
  if(!reduced.matches){
   if(target.matches('#tiles .still,#about figure')){
    const photo=target.querySelector('figure')||target;
    photo.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],{duration:1000,easing:'cubic-bezier(.65,0,.12,1)',fill:'backwards',delay:target.offsetLeft>innerWidth/2?100:0});
   }else animateIn(target);
  }
 }
},{threshold:.04});
function observeSections(){
 $$('.heading,.edHead,.bio,#about figure,footer h2,.address').forEach(e=>observer.observe(e));queueScroll()
}
const head=$('.head'),nav=$('#nav'),hamb=$('#hamb');
function menu(on){
 if(on===head.classList.contains('open'))return;
 head.classList.toggle('open',on);$('#main').inert=on;
 nav.inert=!on;hamb.setAttribute('aria-expanded',on);
 if(on){head.classList.remove('away');nav.querySelector('a').focus({preventScroll:true});window.foley?.('open')}
 else hamb.focus({preventScroll:true});
 schedule()
}
hamb.onclick=()=>menu(!head.classList.contains('open'));
$$('nav a,.head .logo').forEach(a=>a.onclick=()=>menu(false));
head.addEventListener('focusin',()=>head.classList.remove('away'));
window.addEventListener('hashchange',()=>menu(false));
function gallery(ids){
 return ids.map(n=>'<button class="still" data-image="'+n+'"><img loading="lazy" width="768" height="1024" alt="'+tr(photos[n])+'" src="'+thumb(n)+'"></button>').join('')
}
function renderGrid(){
 const area=$('#tiles'),picks=groups[group][2];
 area.querySelectorAll('.still').forEach(el=>observer.unobserve(el));
 area.classList.toggle('curated',group===0);
 area.innerHTML=gallery(picks);
 press('[data-filter]',$$('[data-filter]')[group]);
 $$('#tiles .still').forEach(el=>observer.observe(el));
 queueScroll();
}
function renderWork(){
 $('#filters').innerHTML=groups.map((a,i)=>'<button data-filter="'+i+'">'+tr(a)+'</button>').join('');
 $$('[data-filter]').forEach(b=>b.onclick=()=>{
  if(group===+b.dataset.filter)return;
  group=+b.dataset.filter;renderGrid()
 });
 renderGrid()
}
$('#quick').onclick=()=>{summary.showModal();schedule()};
$('#summary .close').onclick=()=>summary.close();
[summary,viewer].forEach(d=>d.addEventListener('close',schedule));
let list=[],idx=0,x=0,y=0,zoom=1;
const stage=$('.stage'),frame=$('#frame');
function transform(){
 const w=stage.clientWidth,h=stage.clientHeight;
 const ax=Math.max(0,Math.min(w,h*.75)*zoom-w)/2,ay=Math.max(0,Math.min(h,w/.75)*zoom-h)/2;
 x=Math.min(ax,Math.max(-ax,x));y=Math.min(ay,Math.max(-ay,y));
 frame.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';
 stage.classList.toggle('zoomed',zoom>1);
 $('#zoom').textContent=zoom===1?t('Увеличить','Zoom in'):t('Уменьшить','Zoom out');
}
const track=$('#track');
let origin=null,down=null,exitAnim=null;
function fly(reverse=false){
 if(reduced.matches||!origin||!origin.isConnected)return;
 const r=origin.getBoundingClientRect(),s=stage.getBoundingClientRect();
 if(r.bottom<0||r.top>innerHeight)return;
 const dx=r.left+r.width/2-s.left-s.width/2,dy=r.top+r.height/2-s.top-s.height/2;
 const ratio=Math.min(r.width/Math.min(s.width,s.height*.75),r.height/Math.min(s.height,s.width/.75));
 const from={transform:'translate('+dx+'px,'+dy+'px) scale('+ratio+')',opacity:.38},to={transform:'translate(0,0) scale(1)',opacity:1};
 track.animate(reverse?[to,from]:[from,to],{duration:reverse?315:570,easing:reverse?'ease-in':ease});
}
function display(i,first=false){
 const dir=Math.sign(i-idx);
 idx=(i+list.length)%list.length;x=y=0;zoom=1;transform();
 window.foley?.('shutter');
 const n=list[idx];
 compare(false);compareBtn.hidden=![3,7,4,17,18].includes(n);
 window.countVisit?.(n);frame.src=file(n);frame.alt=tr(photos[n]);$('#desc').textContent=tr(photos[n]);$('#count').textContent=two(idx+1)+' / '+two(list.length);
 $('#prev').hidden=$('#next').hidden=list.length===1;
 if(!first&&!reduced.matches){
  track.getAnimations().forEach(a=>a.cancel());
  track.animate([{transform:'translateX('+dir*14+'%)',opacity:.1},{transform:'translateX(0)',opacity:1}],{duration:500,easing:ease});animateIn($('#desc'));
 }
 for(const k of [-1,1]){const buf=new Image();buf.src=file(list[(idx+k+list.length)%list.length])}
}
// A native range input sits on top of the current photograph, with the same aspect ratio.
const comparison=$('#compareFrame'),base=$('#reference'),range=$('#range'),compareBtn=$('#compareBtn');
function fitCompare(){
 if(comparison.hidden||!viewer.open)return;
 const h=Math.min(stage.clientHeight,stage.clientWidth*4/3);
 Object.assign(comparison.style,{width:h*.75+'px',height:h+'px',left:(stage.offsetLeft+stage.clientWidth/2)+'px',top:(stage.offsetTop+stage.clientHeight/2)+'px'});
}
new ResizeObserver(()=>{if(viewer.open){fitCompare();transform()}}).observe(stage);
function compare(on){
 compareBtn.setAttribute('aria-pressed',on);
 comparison.hidden=!on;
 if(on){
  const n=list[idx],ref=n===17?18:n===18?17:5;
  base.src=file(ref);base.alt=tr(photos[ref]);
  $('#refName').textContent=ref===5?t('Каталог','Catalogue'):ref===17?t('Фото','Photo'):t('Карточка','Cover');
  $('#liveName').textContent=n===18?t('Карточка','Cover'):t('Фото','Photo');
  fitCompare();range.value=47;range.oninput();zoom=1;x=y=0;transform();
  $('#zoom').disabled=true;$('#glass').hidden=true;
  if(!reduced.matches)comparison.animate([{opacity:0},{opacity:1}],{duration:300})
 }else $('#zoom').disabled=false;
}
range.oninput=()=>comparison.style.setProperty('--x',range.value+'%');
compareBtn.onclick=()=>compare(comparison.hidden);
viewer.addEventListener('close',()=>compare(false));
function openPicture(n,from){
 origin=from||null;
 list=from?.closest('#tiles')?groups[group][2]:n>20?editions:inventory;
 if(!viewer.open)viewer.showModal();
 display(list.indexOf(n),true);fly();schedule();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-image]');if(!b)return;
 openPicture(+b.dataset.image,b);
});
function route(){
 const id=location.hash.slice(1), n=legacy[id]||Number(/^photo-(\d{1,2})$/.exec(id)?.[1]);
 if(Number.isInteger(n)&&photos[n]){
  const area=n>20?$('#studies'):$('#work');
  if(!viewer.open)area.scrollIntoView({behavior:'instant'});
  openPicture(n,null)
 }else if(viewer.open)viewer.close()
}
window.addEventListener('hashchange',route);
$('#prev').onclick=()=>display(idx-1);$('#next').onclick=()=>display(idx+1);
function hideViewer(){
 if(exitAnim)return;
 if(reduced.matches){viewer.close();return}
 if(origin&&+origin.dataset.image===list[idx]&&zoom===1)fly(true);
 exitAnim=viewer.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-in'});
 exitAnim.onfinish=()=>{viewer.close();exitAnim=null}
}
$('#viewer .close').onclick=hideViewer;
viewer.oncancel=e=>{e.preventDefault();hideViewer()};
function toggleZoom(cx=innerWidth/2,cy=innerHeight/2){
 const before=frame.style.transform;
 zoom=zoom===1?2.25:1;x=(innerWidth/2-cx)*(zoom-1);y=(innerHeight/2-cy)*(zoom-1);transform();
 if(!reduced.matches)frame.animate([{transform:before},{transform:frame.style.transform}],{duration:370,easing:ease})
}
$('#zoom').onclick=()=>toggleZoom();
stage.onpointerdown=e=>{
 if(!e.isPrimary)return;
 down=[e.clientX,e.clientY,x,y];stage.setPointerCapture(e.pointerId)
};
stage.onpointermove=e=>{
 if(!down||!e.isPrimary)return;
 const dx=e.clientX-down[0],dy=e.clientY-down[1];
 if(zoom>1){x=down[2]+dx;y=down[3]+dy;transform()}
 else if(!reduced.matches)track.style.transform='translate('+dx*.62+'px,'+Math.max(dy*.48,0)+'px)'
};
stage.onpointercancel=()=>{down=null;track.style.transform=''};
stage.onpointerup=e=>{
 if(!down||!e.isPrimary)return;
 const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
 const from=track.style.transform;track.style.transform='';
 if(Math.hypot(dx,dy)<9)toggleZoom(e.clientX,e.clientY);
 else if(zoom===1&&Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy))display(idx-Math.sign(dx));
 else if(zoom===1&&dy>90)hideViewer();
 else if(from&&!reduced.matches)track.animate([{transform:from},{transform:'translate(0)'}],{duration:260,easing:ease})
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('.head.open')){menu(false);$('#hamb').focus()}
 if(viewer.open&&e.target!==range&&['ArrowRight','ArrowLeft'].includes(e.key))display(idx+(e.key==='ArrowRight'?1:-1))
});
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText('weekend2@ya.ru');$('#status').textContent=t('Почта скопирована','Email copied')}
 catch{const sel=window.getSelection();sel.selectAllChildren($('.address a'));$('#status').textContent=t('Скопируйте выделенный адрес','Copy the selected address')}
 setTimeout(()=>$('#status').textContent='',3000)
};
function language(){
 document.documentElement.lang=en?'en':'ru';
 document.title=t('Валерия Мохнаткина — бренд-менеджер и креативный продюсер','Valeria Mokhnatkina — Brand Manager & Creative Producer');
 for(const [key,attr] of [['en','textContent'],['alt','alt'],['label','aria-label']]){
  for(const el of $$('[data-'+key+']')){
   if(!el.hasAttribute('data-ru'))el.dataset.ru=attr==='textContent'?el.textContent:el.getAttribute(attr);
   const val=en?el.dataset[key]:el.dataset.ru;
   if(attr==='textContent')el.textContent=val;else el.setAttribute(attr,val);
  }
 }
 press('[data-lang]',$('[data-lang="'+document.documentElement.lang+'"]'));
 $$('.cv').forEach(a=>a.href='assets/Valeria-Mokhnatkina-'+(en?'EN':'RU')+'.pdf');
 renderWork();applyTheme();window.onLocale?.()
}
$$('[data-lang]').forEach(b=>b.onclick=()=>{en=b.dataset.lang==='en';save('lang',b.dataset.lang);language()});
language();route();schedule();
viewer.addEventListener('close',()=>{
 if(!viewer.open&&(/#photo-/.test(location.hash)||Object.hasOwn(legacy,location.hash.slice(1)))){
  try{history.replaceState(null,'',location.pathname+location.search+(list===editions?'#studies':'#work'))}catch{}
 }
});
observeSections();
reduced.addEventListener('change',()=>{schedule();syncScroll()});
