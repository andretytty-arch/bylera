'use strict';
(()=>{
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const $in=(el,s)=>el.querySelector(s);
const mix=(a,b,k)=>a+(b-a)*k;
const remap=(v,a,b)=>clamp((v-a)/(b-a));
const smooth=(v,a,b)=>{const x=remap(v,a,b);return x*x*(3-2*x)};
const opacity=(el,a)=>{el.style.opacity=clamp(a)};
const move=(el,v)=>{el.style.transform=v};
const px=x=>x.toFixed(2)+'px';
const landscape=matchMedia('(orientation:landscape) and (max-height:520px)');
const pinProgress=(rect,pin)=>clamp(-rect.top/Math.max(1,rect.height-pin.offsetHeight));
// Short foley cues. No AudioContext is created until the visitor opts in.
let audio=null,lastSound=0;
const sound=$('#sound');
window.foley=(type)=>{
 if(!audio||sound.getAttribute('aria-pressed')!=='true'||document.hidden)return;
 const ts=audio.currentTime;
 if(ts-lastSound<.06)return;
 lastSound=ts;
 const length=type==='shutter'?.074:type==='key'?.035:.21;
 const buf=audio.createBuffer(1,Math.floor(audio.sampleRate*length),audio.sampleRate);
 const samples=buf.getChannelData(0);
 let y=0;
 for(let i=0;i<samples.length;i++){
  const a=i/samples.length;
  y=y*(type==='open'?.958:.47)+(Math.random()-.5)*.56;
  samples[i]=y*(type==='open'?Math.sin(Math.PI*a)**2*.04:Math.exp(-a*9)*(type==='key'?.14:.25))
 }
 const src=audio.createBufferSource();src.buffer=buf;src.connect(audio.destination);src.start();
 if(type==='shutter'){const tail=audio.createBufferSource();tail.buffer=buf;tail.playbackRate.value=.7;tail.connect(audio.destination);tail.start(ts+.08)}
};
sound.onclick=async()=>{
 const enable=sound.getAttribute('aria-pressed')!=='true';
 if(enable){
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume()}
  catch{sound.hidden=true;return}
 }
 sound.setAttribute('aria-pressed',enable);
 if(enable)window.foley('shutter')
};
// AI Lab — the whole scene, including the text and brush, is a function of scroll position.
const story=$('#lab'),stageFilm=$('.pinned'),intro=$('.introLab'),board=$('.board'),water=$('.waterlight');
const chat=$('.chatwindow'),hello=$('.hello'),compose=$('.compose'),field=$('.field'),attach=$('.attach');
const plus=$('#plus'),send=$('#send'),sent=$('.sent'),feed=$('.feed'),slot=$('.answer-slot');
const fx=$('.processing'),cursor=$('.arrow-cursor'),edit=$('.editor'),art=$('.ps-slot');
const media=$('.develop'),photo=$('.film-photo'),tone=$('.tone'),finished=$('.polished'),sheen=$('.sheen'),brush=$('.brush');
const notes=$('.stage-note'),cap=$('#caption'),meter=$('.thinbar i'),layers=$$('.layer');
const script=[
 [0,'Листайте, чтобы увидеть процесс','Scroll to follow the process'],
 [.14,'Прикрепляю снимок серёг из каталога.','I attach the catalogue photograph.'],
 [.229,'Задаю направление света и цвет фона.','I specify the lighting and backdrop.'],
 [.392,'GPT Image готовит первый вариант.','GPT Image develops the first draft.'],
 [.493,'Хочу, чтобы свет проходил сквозь топазы. Меняю фон.','I want the light to pass through the topaz. I change the setting.'],
 [.613,'Сверяю огранку и форму оправы с оригиналом.','I compare the cut and the setting with the original.'],
 [.708,'Переношу кадр в Photoshop для ручной ретуши.','I bring the image into Photoshop for hand retouching.'],
 [.779,'Уточняю контур оправы вокруг каждого камня.','I refine the setting around each stone.'],
 [.824,'Убираю с металла синий оттенок воды.','I remove the blue cast from the gold.'],
 [.87,'Возвращаю топазам естественный оттенок.','I restore the natural colour of the topaz.'],
 [.908,'Оставляю блики там, где они подчёркивают огранку.','I keep the highlights that bring out the facets.']
];
let prevP=-1,prevTyped=0;
function sceneAt(p){
 const S=(a,b)=>smooth(p,a,b);
 const start=S(.038,.135),load=S(.166,.224),first=S(.356,.402),draft=S(.421,.486),revision=S(.50,.53);
 const second=S(.585,.624),waterfall=S(.618,.692),transfer=S(.712,.784),done=S(.927,.989);
 const short=landscape.matches;
 opacity(intro,1-S(.008,.085));move(intro,'scale('+mix(1,1.07,start)+')');
 opacity(water,.18+start*.41+waterfall*.25+done*.16);
 opacity($('.lab-header'),1-S(.927,.96));
 opacity(notes,start*(1-S(.928,.965)));move(meter,'scaleX('+p+')');
 const line=script.filter(s=>p>=s[0]).pop();
 const caption=t(line[1],line[2]);
 if(cap.textContent!==caption)cap.textContent=caption;
 opacity(chat,start*(1-S(.708,.759)));
 move(chat,'translateY('+(1-start)*12+'%) scale('+(mix(.83,1,start)-transfer*.09)+')');
 opacity(hello,1-S(.225,.335));
 move(hello,'translateY('+(-S(.18,.365)*26)+'%)');
 const requests=[
  t('Покажи эти серьги на графитовом фоне. Узкий луч света слева.','Place these earrings on graphite. A narrow beam of light from the left.'),
  t('Теперь положи их в прозрачную воду. Сохрани квадратную огранку топазов.','Now lay them in clear water. Keep the square cut of the blue topaz.')
 ];
 const typing=p<.49?remap(p,.222,.337):remap(p,.504,.572);
 const sentK=p<.49?first:second;
 const typed=requests[Number(p>=.49)].slice(0,Math.ceil(typing*requests[Number(p>=.49)].length));
 const empty=(p<.222||p>.388&&p<.504||p>.612);
 const text=empty?t('Написать сообщение','Message ChatGPT'):typed;
 const textSpan=$in(field,'span');
 if(textSpan.textContent!==text)textSpan.textContent=text;
 field.classList.toggle('empty',empty);
 opacity($in(field,'i'),empty?0:1-sentK);
 opacity(field,empty?1:1-S(p<.49?.361:.59,p<.49?.388:.612));
 const attached=load*(1-first);
 opacity(attach,attached);
 attach.style.height=(4.28*attached)+'em';
 move(attach,'scale('+(.8+attached*.2)+')');
 const lift=short?0:-(1-first)*board.offsetHeight*.145;
 move(compose,'translateY('+px(lift)+')');
 const press1=Math.sin(Math.PI*S(.349,.38)),press2=Math.sin(Math.PI*S(.58,.61));
 opacity(send,empty?.42:1);move(send,'scale('+(1-(press1+press2)*.18)+')');
 const plusK=Math.sin(Math.PI*S(.162,.194));move(plus,'scale('+(1-.2*plusK)+')');
 const resubmitted=p>.601;
 const bubble=$in(sent,'span');
 if(bubble.textContent!==requests[+resubmitted])bubble.textContent=requests[+resubmitted];
 $in(sent,'img').hidden=resubmitted;
 const travel=resubmitted?second:first;
 opacity(sent,first*(1-S(.578,.601)+S(.601,.631)));
 move(sent,'translateY('+px((1-travel)*board.offsetHeight*.38)+') scale('+mix(.9,1,travel)+')');
 const busy1=S(.39,.42)*(1-S(.419,.451)),busy2=S(.597,.619)*(1-S(.632,.672));
 opacity(fx,busy1+busy2);
 move($in(fx,'b'),'scale('+(1+.35*Math.sin(p*249))+')');
 opacity(edit,S(.727,.785)*(1-S(.931,.973)));
 move(edit,'scale('+mix(.94,1,transfer)+')');
 // Fit the generated photograph between the response bubble and the message field.
 const box=board.getBoundingClientRect(),w=box.width,h=box.height;
 const rect=e=>{const r=e.getBoundingClientRect();return [r.left-box.left,r.top-box.top,r.width,r.height]};
 const center=e=>{const [x,y,a,b]=rect(e);return [x+a*.5,y+b*.5]};
 const f=rect(slot),g=rect(art),edge=rect(compose)[1];
 const size=Math.max(1,Math.min(f[2],edge-f[1]-10));
 const place=[f[0],f[1],size,size];
 const vp=stageFilm.getBoundingClientRect(),vh=vp.height,vw=vp.width;
 const portrait=vh/vw>1.22;
 const finalW=portrait?Math.min(vw,vh*.75):Math.min(vw,vh*1.44);
 const finalH=portrait?Math.min(vh,vw*4/3):Math.min(vh,vw*1.025);
 const magnify=portrait?mix(1.05,1,done):1.05;
 finished.style.transform='scale('+magnify+')';
 const finalBox=[(w-finalW)*.5,(h-finalH)*.5+.01*vh,finalW,finalH];
 const [left,top,width,height]=place.map((v,i)=>mix(mix(v,g[i],transfer),finalBox[i],done));
 media.style.width=px(width);media.style.height=px(height);
 move(media,'translate('+px(left)+','+px(top-34*Math.sin(transfer*Math.PI))+') scale('+(mix(.91,1,draft)-Math.sin(transfer*Math.PI)*.05)+')');
 media.style.borderRadius=px((1-transfer)*14);
 opacity(media,draft*(1-.67*busy2));
 const reveal=Math.max(draft<1?1-draft:0,Math.sin(waterfall*Math.PI));
 photo.style.filter=reveal>.01?'blur('+px(13*reveal)+')':'none';
 opacity(sheen,reveal*.9);move(sheen,'translateX('+mix(-100,100,p<.55?draft:waterfall)+'%)');
 opacity(tone,waterfall);
 const retouch=S(.781,.937);
 tone.style.filter='saturate('+mix(.57,1,retouch)+') hue-rotate('+mix(22,0,retouch)+'deg) brightness('+mix(.84,1,retouch)+') contrast('+mix(.88,1,retouch)+')';
 const bx=.545+Math.sin(retouch*11)*.112,by=.66-retouch*.359+.048*Math.sin(retouch*20);
 brush.style.left=bx*100+'%';brush.style.top=by*100+'%';
 opacity(brush,S(.775,.793)*(1-S(.913,.932)));
 finished.style.clipPath='circle('+(retouch*retouch*110)+'% at 52% 58%)';
 opacity(finished,retouch>0?1:0);
 layers.forEach((el,i)=>{
  const time=[.91,.87,.824,.78,.728][i];
  const show=S(time-.01,time+.012);
  opacity(el,show);move(el,'translateY('+(1-show)*8+'px)');
  el.classList.toggle('active',p>=time&&(i===0||p<[.91,.87,.824,.78][i-1]))
 });
 // The animated pointer is just a drawing. It cannot consume scroll or taps.
 const a=center(plus),b=center(send),c=center($in(attach,'img')),j=[left+width*.5,top+height*.5];
 const keys=[[0,[w*.78,h*.4]],[.127,[w*.67,h*.46]],[.164,a],[.183,a],[.216,c],[.259,[w*.49,h*.7]],[.32,[w*.74,h*.67]],[.352,b],[.377,b],[.454,[w*.8,h*.67]],[.492,[w*.72,h*.68]],[.543,[w*.5,h*.79]],[.578,b],[.605,b],[.649,[w*.65,h*.71]],[.71,j],[1,j]];
 const k=Math.max(0,keys.findLastIndex?keys.findLastIndex(pair=>pair[0]<=p):keys.filter(pair=>pair[0]<=p).length-1);
 const next=keys[k+1]||keys[k],q=k===keys.length-1?0:S(keys[k][0],next[0]);
 const [cx,cy]=keys[k][1].map((v,i)=>mix(v,next[1][i],q));
 const click=press1+press2+plusK;
 move(cursor,'translate('+px(cx)+','+px(cy)+') scale('+(1-.22*click)+')');
 opacity(cursor,S(.108,.128)*(1-S(.757,.779))*(1-.8*S(.231,.254)+.8*S(.297,.329)));
 if(prevP>=0&&p>prevP&&p-prevP<.06){
  if(!empty&&typed.length!==prevTyped)window.foley('key');
  if([.173,.362,.594,.726].some(v=>prevP<v&&p>=v))window.foley('open')
 }
 prevP=p;prevTyped=typed.length
}
// Polaroid strip and credits. No wheel listeners or forced smooth scrolling.
const rail=$('.turntable'),strip=$('.filmstrip'),plate=$('.film-stage'),labels=['Rubis','Azur','Noir'];
const titles=$('#titles'),screen=$('.screen'),credit=$('.credit'),roles=$$('.titles-roles i');
rail.innerHTML=gallery(editions);
const cells=Array.from(rail.children);
let run=false;
function showFilm(p){
 const pos=smooth(p,.065,.435)+smooth(p,.555,.925);
 const span=cells[4].offsetLeft-cells[0].offsetLeft;
 const offset=(plate.clientWidth-span+parseFloat(getComputedStyle(rail).columnGap))*.5;
 rail.style.left=px(offset);
 plate.style.clipPath='inset(0 '+px(Math.max(offset-2,0))+')';
 move(rail,'translate3d('+px(-span*pos)+',0,0)');
 move($('.filmline i'),'scaleX('+((pos+1)/3)+')');
 const index=Math.round(pos);
 if($('#edition').textContent!==labels[index]){
  $('#edition').textContent=labels[index];$('#filmcount').textContent=two(index+1)+' / 03'
 }
 cells.forEach((cell,i)=>{cell.tabIndex=Math.floor(i/4)===index?0:-1});
}
rail.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||reduced.matches)return;
 e.preventDefault();
 const i=clamp(cells.indexOf(e.target)+(e.key==='ArrowRight'?1:-1),0,11);
 const p=[0,.5,1][Math.floor(i/4)];
 window.scrollTo({top:strip.getBoundingClientRect().top+scrollY+p*(strip.offsetHeight-plate.offsetHeight),behavior:'instant'});
 showFilm(p);cells[i].focus({preventScroll:true})
});
function showCredits(v){
 const reveal=smooth(v,-.44,.22);
 const from=smooth(v,.51,.74);
 screen.style.clipPath='inset('+(1-reveal)*15+'% 0)';
 move($('.screen img'),'scale('+(1.13-.13*clamp(v))+')');
 opacity($('.screen img'),.38+.62*reveal);
 roles.forEach((el,i)=>{
  const q=v-.185*i;
  const alpha=smooth(q,-.138,.015)*(1-smooth(q,.063,.182));
  opacity(el,alpha);el.style.letterSpacing=(-.045+.065*(1-alpha))+'em';
  move(el,'translateY('+px((.036-q)*90)+')')
 });
 opacity(credit,from);
 move(credit,'translateY('+px((1-from)*24)+')');
 $('.credit div').style.letterSpacing=(-.045+(1-from)*.055)+'em';
 $('.signature path').style.strokeDashoffset=1-smooth(v,.691,.957)
}
function redraw(){
 run=false;
 const a=story.getBoundingClientRect(),b=strip.getBoundingClientRect(),c=titles.getBoundingClientRect();
 const near=r=>r.top<innerHeight+100&&r.bottom>-100;
 if(reduced.matches){
  showCredits(1);cells.forEach(el=>el.tabIndex=0);rail.style.removeProperty('left');plate.style.removeProperty('clip-path');
  opacity($('.lab-header'),1);return
 }
 if(near(a))sceneAt(pinProgress(a,stageFilm));
 if(near(b))showFilm(pinProgress(b,plate));
 if(near(c))showCredits(clamp(-c.top/Math.max(c.height-screen.offsetHeight,1),-.6,1))
}
function scrub(){if(!run){run=true;requestAnimationFrame(redraw)}}
addEventListener('scroll',scrub,{passive:true});
addEventListener('resize',scrub);
reduced.addEventListener('change',scrub);
const sizes=new ResizeObserver(scrub);[document.body,story,strip,titles].forEach(el=>sizes.observe(el));
document.fonts.ready.then(scrub);
window.onLocale=()=>{
 $('.book').href=en?'assets/ByLera-EN.pdf':'assets/ByLera-RU.pdf';
 cells.forEach((c,i)=>c.firstChild.alt=tr(photos[i+21]));
 scrub()
};
window.onLocale();
$$('.career details').forEach(d=>d.ontoggle=()=>{if(d.open)$$('.career details').forEach(a=>{if(a!==d)a.open=false})});
// Viewer gestures. Long press or hover for a loupe, pinch to scale.
const glass=document.createElement('div');glass.id='glass';stage.append(glass);glass.hidden=true;
let hold,inspecting=false,pinching=false,initial=1;const pts=new Map();
function hide(){clearTimeout(hold);glass.hidden=true;stage.classList.remove('inspect')}
function inspect(e){
 if(zoom!==1||pinching||!viewer.open||!frame.naturalWidth)return hide();
 const r=stage.getBoundingClientRect(),w=Math.min(r.width,r.height*frame.naturalWidth/frame.naturalHeight),h=w*frame.naturalHeight/frame.naturalWidth;
 const u=e.clientX-r.left-(r.width-w)/2,v=e.clientY-r.top-(r.height-h)/2;
 if(u<0||u>w||v<0||v>h)return hide();
 const size=Math.min(230,r.width*.43);
 stage.classList.add('inspect');glass.hidden=false;
 glass.style.cssText='width:'+size+'px;height:'+size+'px;left:'+(e.clientX-r.left)+'px;top:'+clamp(e.clientY-r.top-(e.pointerType==='mouse'?0:68),size/2,r.height-size/2)+'px;background-image:url("'+frame.src+'");background-size:'+w*2.5+'px '+h*2.5+'px;background-position:'+(size/2-u*2.5)+'px '+(size/2-v*2.5)+'px';
}
function dist(){const [a,b]=[...pts.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
const grab=stage.onpointerdown,drag=stage.onpointermove,drop=stage.onpointerup;
stage.onpointerdown=e=>{
 hide();pts.set(e.pointerId,e);stage.setPointerCapture(e.pointerId);
 if(pts.size>1){pinching=true;inspecting=false;down=null;track.style.transform='';initial=dist()/zoom;return}
 grab(e);
 if(e.pointerType!=='mouse'&&zoom===1)hold=setTimeout(()=>{inspecting=true;down=null;track.style.transform='';inspect(e)},380)
};
stage.onpointermove=e=>{
 if(pts.has(e.pointerId))pts.set(e.pointerId,e);
 if(pinching){if(pts.size===2){zoom=clamp(dist()/Math.max(1,initial),1,4);transform()}return}
 if(inspecting||(!down&&e.pointerType==='mouse'))return inspect(e);
 if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)hide();
 drag(e)
};
stage.onpointerleave=hide;
stage.onpointercancel=stage.onpointerup=e=>{
 hide();pts.delete(e.pointerId);
 if(pinching||inspecting||e.type==='pointercancel'){down=null;track.style.transform='';if(!pts.size)pinching=inspecting=false;return}
 drop(e)
};
frame.onload=hide;viewer.onclose=()=>{hide();pts.clear();pinching=inspecting=false;down=null};
stage.oncontextmenu=e=>e.preventDefault();
// Sharing and email
async function copy(s){
 try{await navigator.clipboard.writeText(s);return true}catch{return false}
}
$('#share').onclick=async ()=>{
 const url='https://bylera.press/#photo-'+two(list[idx]),title=tr(photos[list[idx]])+' · by Lera';
 if(navigator.share){try{await navigator.share({title,url});return}catch(err){if(err.name==='AbortError')return}}
 const b=$('#share');
 if(await copy(url)){const old=b.innerHTML;b.disabled=true;b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 12l5 5L21 5"/></svg>';setTimeout(()=>{b.innerHTML=old;b.disabled=false},1600)}
 else prompt(t('Ссылка на кадр','Photo link'),url)
};
const brief=$('#brief'),form=$('#brief form'),out=$('#brief output');
$('#compose').onclick=()=>{brief.showModal();out.textContent='';schedule()};
$('#brief .close').onclick=()=>brief.close();brief.onclose=schedule;
function message(){return [$('#brief select').value,$('#brief input').value.trim(),$('#brief textarea').value.trim()].join('\n\n')}
form.onsubmit=e=>{e.preventDefault();location.href='mailto:weekend2@ya.ru?subject='+encodeURIComponent('by Lera · '+$('#brief select').value)+'&body='+encodeURIComponent(message())};
$('#brief [type=button]').onclick=async()=>{if(form.reportValidity())out.textContent=await copy(message())?t('Бриф скопирован','Brief copied'):message()};
// Optional analytics. Zero disables the counter, including all network requests.
const metrikaId=0;
if(metrikaId>0&&location.hostname==='bylera.press'&&navigator.doNotTrack!=='1'&&!navigator.globalPrivacyControl){
 const stats=$('#stats');
 function activate(){
  window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};
  window.ym.l=Date.now();
  const tag=document.createElement('script');tag.async=true;tag.src='https://mc.yandex.ru/metrika/tag.js';document.head.append(tag);
  window.ym(metrikaId,'init',{webvisor:false,clickmap:false,trackLinks:false});
  window.countVisit=id=>window.ym(metrikaId,'reachGoal','photo_view',{photo:id})
 }
 stats.hidden=!!get('stats');
 if(get('stats')==='yes')activate();
 $('#allow').onclick=()=>{save('stats','yes');stats.hidden=true;activate()};
 $('#decline').onclick=()=>{save('stats','no');stats.hidden=true};
 $('#choices').hidden=false;$('#choices').onclick=()=>{save('stats','');location.reload()};
}
})();
