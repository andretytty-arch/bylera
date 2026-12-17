'use strict';
// All paths are relative so the portfolio can run locally and in a GitHub Pages subfolder.
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const file=n=>'assets/photos/'+String(n).padStart(2,'0')+'.webp';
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
const stories=[
 {id:'garnet',name:['Гранатовый цвет','Garnet in Bloom'],tag:['Арт-дирекшн · Дизайн карточек','Art direction · Product cards'],ids:[17,18,19,20,15,16],
 idea:['Мне хотелось передать глубину красного камня. Для главного кадра я выбрала бордовую каллу. Изгиб лепестка повторяет форму подвески, а на его матовой поверхности особенно хорошо видны блики на гранях.','I wanted to capture the depth of the red stone. For the opening frame I chose a burgundy calla lily. Its curve echoes the drop, and the matte petal makes the facets stand out.'],
 detail:['Для обложки оставила место под название вверху слева. Пробу серебра вынесла вправо, чтобы надписи не перекрывали серьги. На следующих кадрах можно рассмотреть застёжку и закрепку камня.','I kept the upper left clear for the title and placed the silver fineness to the right, clear of the earrings. The following frames show the clasp and the prongs up close.']},
 {id:'emerald',name:['Зелёный свет','Green Light'],tag:['Арт-дирекшн · Предметная съёмка','Art direction · Still life'],ids:[11,10,12,13,14],
 idea:['Как показать одно кольцо и в вечернем, и в повседневном образе? Я оставила в центре внимания цвет камня и построила серию на смене света.','How can one ring feel right for both evening and everyday wear? I kept the colour of the stone central and varied the light around it.'],
 detail:['На тёмном стекле узкий луч очерчивает тонкую шинку. В светлых кадрах изгиб каллы и лепестки розы повторяют форму кольца, а зелёный стебель поддерживает оттенок камня.','On dark glass, a narrow beam traces the slender band. In the lighter images, the curves of the calla lily and rose petals echo the ring, while the green stem picks up the colour of the stone.']},
 {id:'topaz',name:['Состояния воды','States of Water'],tag:['AI-визуализация · Съёмка на модели','AI imagery · On-model photography'],ids:[3,7,4,5,1,2,6],
 idea:['Для серёг с голубыми топазами я выбрала два состояния воды. На льду видна геометрия огранки, а подвижные блики на воде подхватывают цвет камней.','I chose two states of water for a pair of blue topaz earrings. Ice echoes the geometry of the cut, while shifting reflections on water pick up the colour of the stones.'],
 detail:['В карточке товара у каждого кадра своя задача. На белом фоне можно рассмотреть оправу сбоку. На модели видны размер серьги и то, как она сочетается с кольцом.','Each frame answers a different question on the product page. The white background reveals the setting in profile. The on-model view shows the scale of the earring and how it pairs with the ring.']},
 {id:'links',name:['Золотые звенья','Golden Links'],tag:['Дизайн карточек · Маркетплейсы','Product page design · Marketplaces'],ids:[9,8],
 idea:['Как устроена маленькая серьга с цепочкой? Для карточки товара я разделила рассказ на два кадра и выбрала для каждого свой фон.','How does a tiny chain earring work? I split the story across two frames, choosing a different background for each.'],
 detail:['На светлой ткани хорошо виден путь цепочки от кольца к застёжке. На чёрном стекле контраст подчёркивает рельеф плетения и блики на металле.','Against pale fabric you can follow the chain from the hoop to the fastening. On black glass, contrast brings out the twisted surface and highlights on the metal.']}
];
const groups=[['Все','All',stories.flatMap(s=>s.ids)],['Предметная съёмка','Still life',[17,20,19,11,12,13,10,14,1,2,5,6]],['На модели','On model',[4]],['AI-сцены','AI scenes',[3,7]],['Карточки','Product cards',[18,15,16,9,8,7]]];
const get=k=>{try{return localStorage.getItem('vm-'+k)}catch{return null}};
const save=(k,v)=>{try{localStorage.setItem('vm-'+k,v)}catch{}};
let en=get('lang')==='en',dark=get('theme')==='dark',group=0,slide=0,scene=3;
const t=(ru,english)=>en?english:ru, tr=a=>a[+en];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let playing=!reduced.matches, timer;
const hero=$('.hero'), project=$('#case'), viewer=$('#viewer'), summary=$('#summary');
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
function updateCaption(){
 const s=stories[slide];
 $('#now').href='#'+s.id;
 $('#caption').textContent=tr(s.name);
 $('#number').textContent=two(slide+1);
}
const duration=9500;
let remaining=duration, started=null;
function schedule(){
 if(started!==null){
  remaining=Math.max(0,remaining-(performance.now()-started));
  started=null;
 }
 clearTimeout(timer);
 const run=playing&&!document.hidden&&!$('dialog[open]')&&!$('.head.open')&&hero.getBoundingClientRect().bottom>0;
 hero.classList.toggle('paused',!run);
 if(run){
  started=performance.now();
  timer=setTimeout(()=>changeSlide(slide+1), remaining);
 }
}
function changeSlide(n){
 if(n===slide){schedule();return}
 const dir=n<slide?-1:1,old=$('.slide.active');
 slide=(n+stories.length)%stories.length;
 const next=$$('.slide')[slide];
 $$('.slide').forEach(e=>{
  e.getAnimations().forEach(a=>a.cancel());
  e.querySelector('.lens').getAnimations().filter(a=>!('transitionProperty' in a)).forEach(a=>a.cancel());
  e.classList.toggle('active',e===next);
  e.classList.toggle('leaving',e===old&&next!==old);
 });
 if(!reduced.matches&&next!==old){
  const opts={duration:1250,easing:'cubic-bezier(.76,0,.16,1)'};
  next.animate([{clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:'scale(1.09)'},{clipPath:'inset(0 0 0 0)',transform:'scale(1)'}],opts)
    .onfinish=()=>old.classList.remove('leaving');
  old.querySelector('.lens').animate([{transform:'translateX(0)'},{transform:'translateX('+(-dir*6)+'%)'}],opts);
  animateIn($('#caption'),250);animateIn($('#number'),250);
 }else old.classList.remove('leaving');
 press('[data-slide]',$$('[data-slide]')[slide]);
 $('.progress div').style.transform='translateX('+100*slide+'%)';
 started=null;remaining=duration;updateCaption();schedule()
}
function paintPlay(){
 const b=$('#play');
 b.setAttribute('aria-label',playing?t('Пауза','Pause'):t('Продолжить показ','Play slides'));
 b.innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="2"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
}
$('#play').onclick=()=>{playing=!playing;paintPlay();schedule()};
$$('[data-slide]').forEach(b=>b.onclick=()=>{playing=false;paintPlay();changeSlide(+b.dataset.slide)});
document.addEventListener('visibilitychange',schedule);
new IntersectionObserver(schedule).observe(hero);
let sx,sy;
hero.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
hero.addEventListener('touchend',e=>{
 const x=e.changedTouches[0].clientX-sx,y=e.changedTouches[0].clientY-sy;
 if(Math.abs(x)>55&&Math.abs(y)<Math.abs(x)*.6&&!$('.head.open'))changeSlide(slide-Math.sign(x));
},{passive:true});
const indicator=$('#reading');
let pending=false;
function syncScroll(){
 pending=false;
 const scroll=Math.max(scrollY,0),height=hero.offsetHeight;
 indicator.style.transform='scaleX('+scroll/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')';
 const progress=reduced.matches?0:Math.min(1,scroll/height);
 hero.style.setProperty('--pan',progress*height*.19+'px');
 hero.style.setProperty('--float',progress*height*.10+'px');
 hero.style.setProperty('--veil',progress*.7);
}
function queueScroll(){if(!pending){pending=true;requestAnimationFrame(syncScroll)}}
window.addEventListener('scroll',queueScroll,{passive:true});
window.addEventListener('resize',queueScroll);
hero.onpointermove=e=>{
 if(e.pointerType!=='mouse'||reduced.matches)return;
 hero.style.setProperty('--px',(e.clientX/innerWidth-.5)*-22+'px');
 hero.style.setProperty('--py',(e.clientY/innerHeight-.5)*-14+'px');
};
hero.onpointerleave=()=>{hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px')};
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  observer.unobserve(target);
  if(!reduced.matches){
   if(target.matches('.project,.compare,#about figure')){
    const photo=target.querySelector('figure')||target;
    photo.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],{duration:1000,easing:'cubic-bezier(.65,0,.12,1)',fill:'backwards',delay:target.offsetLeft>innerWidth/2?100:0});
   }else animateIn(target);
  }
 }
},{threshold:.04});
function observeSections(){
 $$('.heading,.project,.labcopy,.compare,.bio,#about figure,footer h2,.address').forEach(e=>observer.observe(e));queueScroll()
}
function menu(on){
 $('.head').classList.toggle('open',on);for(const el of $$('.headline,.reel,main>section:not(.hero),footer')) el.inert=on;$('#hamb').setAttribute('aria-expanded',on);schedule()
}
$('#hamb').onclick=()=>menu(!$('.head.open'));
$$('nav a,.head .logo').forEach(a=>a.onclick=()=>menu(false));
window.addEventListener('resize',()=>{if(innerWidth>760&&$('.head.open'))menu(false)});
function gallery(ids){
 return ids.map(n=>'<button class="still" data-image="'+n+'"><img loading="lazy" width="768" height="1024" alt="'+tr(photos[n])+'" src="'+file(n)+'"></button>').join('')
}
function renderGrid(){
 $('#tiles').innerHTML=gallery(groups[group][2]);
 press('[data-filter]',$$('[data-filter]')[group]);
 $$('#tiles .still').forEach((tile,i)=>animateIn(tile,Math.min(i,7)*48));
 queueScroll()
}
function renderWork(){
 $('#projects').innerHTML=stories.map((s,i)=>`
 <a class="project" href="#${s.id}" data-story="${s.id}">
  <figure><img loading="lazy" src="${file(s.ids[0])}" alt="${tr(photos[s.ids[0]])}"><img class="alternate" loading="lazy" src="${file([20,12,4,8][i])}" alt="">
   <span class="serial">${two(i+1)} / 04</span>
  </figure>
  <div class="legend"><div><h3>${tr(s.name)}</h3><p>${tr(s.tag)}</p></div>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21 21 3M4 3h17v17"/></svg>
  </div>
 </a>`).join('');
 $('#filters').innerHTML=groups.map((a,i)=>'<button data-filter="'+i+'">'+tr(a)+'</button>').join('');
 $$('[data-filter]').forEach(b=>b.onclick=()=>{group=+b.dataset.filter;renderGrid()});
 renderGrid();
 $$('.project').forEach(el=>observer.observe(el));
}
$$('[data-mode]').forEach(b=>b.onclick=()=>{
 press('[data-mode]',b);$('#projects').hidden=b.dataset.mode==='all';$('#all').hidden=!$('#projects').hidden;
 if($('#projects').hidden)renderGrid();else animateIn($('#projects'));
 queueScroll()
});
const briefs={
 3:['Вода чуть прикрывает серьги. Я оставляю рябь у краёв камней, чтобы блики не скрывали огранку.','The earrings sit just below the surface. I keep the ripples near the edges of the topaz so each facet stays visible.'],
 7:['Лёд тает неравномерно. Капли на поверхности ловят боковой свет, а контур серёг остаётся чётким.','The ice melts unevenly. Droplets catch the side light while the outline of each earring stays clear.'],
 4:['На модели важен масштаб. Сверяю длину серьги с мочкой уха и сохраняю естественную текстуру кожи.','Scale matters on a model. I check the drop against the earlobe and preserve the natural texture of the skin.']
};
function renderScene(){
 $('#sceneNote').textContent=tr(briefs[scene]);
 animateIn($('#sceneNote'));
 const b=$('[data-scene="'+scene+'"]');
 $('#outlabel').textContent=b.textContent;
 $('#result').src=file(scene);$('#result').alt=tr(photos[scene]);$('.base').alt=tr(photos[5]);
 press('[data-scene]',b);
 const y=scene===7?1.37:1.22;
 $('#result').style.transform='scale('+y+')';
}
$$('[data-scene]').forEach(b=>b.onclick=()=>{
 scene=+b.dataset.scene;renderScene();
 $('#range').value=42;$('#range').oninput();
 if(innerWidth<=760) $('.labcopy .switch').scrollIntoView({block:'start'});
 if(!reduced.matches)$('#result').animate([{clipPath:'inset(0 90% 0 0)'},{clipPath:'inset(0)'}],{duration:720,easing:ease});
});
$('#range').oninput=()=>$('.split').style.setProperty('--x',$('#range').value+'%');
$('#quick').onclick=()=>{summary.showModal();schedule()};
$('#summary .close').onclick=()=>summary.close();
// A product story built out of real images from the same series.
let phase=0;
const phases=[
 [5,'Форма','Shape','Сначала показываю серьгу в профиль, чтобы было видно, как закреплён квадратный камень.','A profile view shows how the square stone sits in its setting.'],
 [4,'Посадка','Fit','На модели можно оценить длину серьги и увидеть, как она выглядит рядом с кольцом.','The model shows the length of the earring and its relationship to the ring.'],
 [3,'Сюжет','Concept','Рябь и блики повторяют рисунок граней. Так появился сюжет для голубых топазов.','Ripples and reflected light echo the facets, setting the scene for blue topaz.'],
 [7,'Карточка','Listing','Для обложки оставляю свободное место над серьгами. Надпись читается даже в миниатюре.','I leave space above the earrings for a short headline that reads at thumbnail size.']
];
function phaseChange(n){
 phase=n;
 const p=phases[n],btn=$('.path .still');animateIn(btn);animateIn($('#phaseText'));
 btn.dataset.image=p[0];btn.firstChild.src=file(p[0]);btn.firstChild.alt=tr(photos[p[0]]);
 $('#phaseText').textContent=t(p[3],p[4]);
 press('[data-phase]',$$('[data-phase]')[n]);
}
function journey(){
 return '<section class="path"><button class="still"><img alt=""></button><div><h3>'+t('Путь одной пары','One pair, four frames')+'</h3><div class="switch">'+phases.map((p,i)=>'<button data-phase="'+i+'">'+t(p[1],p[2])+'</button>').join('')+'</div><p id="phaseText" aria-live="polite"></p></div></section>'
}
function artwork(){
 return `<section class="path artwork">
 <div class="split">
 <img src="${file(18)}" alt="${tr(photos[18])}">
 <img class="base" src="${file(17)}" alt="${tr(photos[17])}">
 <span class="divider">${$('.divider').innerHTML}</span>
 <input type="range" min="0" max="100" value="0" aria-label="${t('Сравнить кадр и обложку','Compare image and cover')}">
 </div>
 <div><span class="label">Samorodki Jewelry</span><h3>${t('От кадра к обложке','From shot to cover')}</h3>
 <p>${t('Потяните за разделитель, чтобы сравнить фотографию и обложку для маркетплейса.','Slide the divider to compare the photograph with the marketplace cover.')}</p>
 <div class="switch"><button data-pos="100">${t('Кадр','Photo')}</button><button data-pos="0">${t('Обложка','Cover')}</button></div>
 </div></section>`
}
let closing=null;
function route(){
 const i=stories.findIndex(s=>'#'+s.id===location.hash),s=stories[i];
 if(viewer.open)viewer.close();
 if(closing){closing.cancel();closing=null}
 if(!s){if(project.open){closeCase();if(location.hash==='#home')window.scrollTo({top:0,behavior:'instant'})}return}
 if(summary.open)summary.close();
 const follow=stories[(i+1)%stories.length];
 const wasOpen=project.open;
 project.innerHTML=`<div class="casebar"><a class="logo" href="#home">by Lera</a><span>Samorodki Jewelry</span><button class="close" aria-label="${t('Закрыть','Close')}"></button></div>
 <div class="casecontent"><div class="caseintro"><div><span class="label">${two(i+1)} &nbsp; / &nbsp; ${tr(s.tag)}</span><h2 id="caseTitle">${tr(s.name)}</h2></div><div><p>${tr(s.idea)}</p><p>${tr(s.detail)}</p></div></div>
 ${s.id==='topaz'?journey():s.id==='garnet'?artwork():''}
 <div class="gallery">${gallery(s.ids)}</div>
 <a class="casefoot" href="#${follow.id}"><img loading="lazy" src="${file(follow.ids[0])}" alt=""><div><span class="label">${t('Следующий проект','Next project')}</span><h3>${tr(follow.name)} ↗</h3></div></a></div>`;
 if(s.id==='topaz'){phaseChange(0);$$('[data-phase]').forEach(b=>b.onclick=()=>phaseChange(+b.dataset.phase))}
 if(s.id==='garnet'){
  const slider=$('.artwork input');
  slider.oninput=()=>{slider.parentElement.classList.toggle('edge',+slider.value===0||+slider.value===100);slider.parentElement.style.setProperty('--x',slider.value+'%');press('[data-pos]',$('[data-pos="'+slider.value+'"]'))};
  slider.oninput();slider.onpointerdown=()=>slider.parentElement.classList.remove('changing');
  $$('[data-pos]').forEach(b=>b.onclick=()=>{slider.parentElement.classList.add('changing');slider.value=b.dataset.pos;slider.oninput()})
 }
 $('#case .close').onclick=exitProject;
 if(!wasOpen)project.showModal();
 project.scrollTop=0;
 $('#case .close').focus({preventScroll:true});
 if(!reduced.matches){
  if(!wasOpen)project.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:680,easing:'cubic-bezier(.65,0,.16,1)'});
  animateIn($('.caseintro'),wasOpen?0:180);animateIn($('#case .path')||$('#case .gallery'),wasOpen?90:290);
 }
 schedule();
}
function closeCase(){
 if(reduced.matches){project.close();return}
 closing=project.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:430,easing:'cubic-bezier(.65,0,.3,1)'});
 closing.onfinish=()=>{project.close();closing=null};
}
function exitProject(){
 if(closing)return;
 history.replaceState(null,'',location.pathname+location.search+'#work');
 if($('#work').getBoundingClientRect().top>=innerHeight-5||$('#work').getBoundingClientRect().bottom<0)$('#work').scrollIntoView({behavior:'instant'});
 closeCase()
}
project.oncancel=e=>{e.preventDefault();exitProject()};
window.addEventListener('hashchange',route);
[summary,viewer,project].forEach(d=>d.addEventListener('close',schedule));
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
 const n=list[idx];frame.src=file(n);frame.alt=tr(photos[n]);$('#desc').textContent=tr(photos[n]);$('#count').textContent=two(idx+1)+' / '+two(list.length);
 $('#prev').hidden=$('#next').hidden=list.length===1;
 if(!first&&!reduced.matches){
  track.getAnimations().forEach(a=>a.cancel());
  track.animate([{transform:'translateX('+dir*14+'%)',opacity:.1},{transform:'translateX(0)',opacity:1}],{duration:500,easing:ease});animateIn($('#desc'));
 }
 for(const k of [-1,1]){const buf=new Image();buf.src=file(list[(idx+k+list.length)%list.length])}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-image]');if(!b)return;
 list=b.closest('.gallery')?Array.from(b.parentElement.children).map(v=>+v.dataset.image):b.closest('.path')?phases.map(p=>p[0]):[4,3,7,1,2,5,6];
 origin=b;viewer.showModal();display(list.indexOf(+b.dataset.image),true);fly();schedule()
});
$('#prev').onclick=()=>display(idx-1);$('#next').onclick=()=>display(idx+1);
function hideViewer(){
 if(exitAnim)return;
 if(reduced.matches){viewer.close();return}
 if(+origin.dataset.image===list[idx]&&zoom===1)fly(true);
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
 if(viewer.open&&['ArrowRight','ArrowLeft'].includes(e.key))display(idx+(e.key==='ArrowRight'?1:-1))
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
 renderWork();renderScene();applyTheme();updateCaption();paintPlay()
}
$$('[data-lang]').forEach(b=>b.onclick=()=>{en=b.dataset.lang==='en';save('lang',b.dataset.lang);language()});
language();route();schedule();
observeSections();
reduced.addEventListener('change',()=>{playing=!reduced.matches;paintPlay();schedule();syncScroll()});
