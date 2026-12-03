import {originals} from './originals.js';
import {newA} from './new-a.js';
import {newB} from './new-b.js';
const games=[...originals,...newA,...newB];
const by=id=>document.getElementById(id);
const $=Object.fromEntries(['catalog','player','screen','overlay','overlay-title','overlay-copy','score','level','best','controls','game-title','game-genre','back','pause','restart','start','instructions','feature','cards','count','sound','install','install-dialog','offline'].map(id=>[id,by(id)]));
const ctx=$.screen.getContext('2d');
const words={left:'←',right:'→',up:'↑',down:'↓',action:'Пробіл',alt:'X'};
const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'action',KeyZ:'action',KeyX:'alt'};
let current,round,mode='menu',score=0,level=1,best=0,raf=0,previous=0,filter='all',source,particles=[],audio=null;
const keys=new Map(),edges=new Set(),contacts=new Map();
const pointer={x:450,y:270,active:false,down:false,tapped:false};let pointerID=null;
const input={down:a=>[...keys.values(),...contacts.values()].includes(a),tap:a=>edges.has(a),pointer};
function load(key,fallback){try{return localStorage.getItem('night.shift.'+key)??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('night.shift.'+key,String(value))}catch{}}
let sound=load('audio','off')==='on';
function syncSound(){$.sound.textContent='Звук: '+(sound?'увімкн.':'вимкн.');$.sound.setAttribute('aria-pressed',String(sound))}
function unlockAudio(){if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});}catch{}}
$.sound.onclick=()=>{sound=!sound;save('audio',sound?'on':'off');syncSound();unlockAudio();if(sound)beep('coin')};syncSound();
function beep(id){if(!sound||audio?.state!=='running')return;try{const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime,f=({hit:320,coin:760,win:910,lose:130,shoot:230,jump:480,level:650})[id]||375;osc.type='triangle';osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(id==='lose'?65:f*1.35,t+.09);gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.14);osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.15);}catch{}}
function enter(action){if(!input.down(action))edges.add(action)}
function resetInput(){keys.clear();edges.clear();contacts.clear();pointer.down=pointer.active=pointer.tapped=false;pointerID=null;updateControls()}
function updateControls(){for(const b of $.controls.children)b.setAttribute('aria-pressed',String(input.down(b.dataset.action)))}
function text(id,v){if($[id].textContent!==String(v))$[id].textContent=v}
function panel(title,copy,button){text('overlay-title',title);text('overlay-copy',copy);text('start',button);$.overlay.hidden=false}
function addFX(x,y,color,n=8){if(!Number.isFinite(x)||!Number.isFinite(y))return;for(let i=0;i<Math.min(n,25)&&particles.length<180;i++){const a=Math.random()*Math.PI*2,s=50+Math.random()*180;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,color:typeof color==='string'?color:'#fff',age:.28+Math.random()*.38})}}
function draw(dt=0){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,900,540);ctx.save();try{round?.draw(ctx)}finally{ctx.restore()}if(!matchMedia('(prefers-reduced-motion: reduce)').matches){ctx.save();for(const p of particles){p.age-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.max(0,Math.min(1,p.age*2));ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,5,5)}ctx.restore();}particles=particles.filter(p=>p.age>0)}
const api={score(n){if(!Number.isFinite(n))return;score=Math.max(0,Math.floor(n));text('score',score);if(score>best){best=score;text('best',best);save('best.'+current.id,best)}},level(n){if(Number.isFinite(n)){level=Math.max(1,Math.floor(n));text('level',level)}},end(won,msg){if(mode!=='play')return;mode='ended';$.pause.disabled=true;resetInput();panel(won?'ПЕРЕМОГА!':'ГРУ ЗАКІНЧЕНО',typeof msg==='string'&&msg?msg:'Бали: '+score,'Ще раз');$.start.focus({preventScroll:true});beep(won?'win':'lose')},fx:addFX,sound:beep};
function breakGame(error){console.error(error);mode='ended';$.pause.disabled=true;resetInput();panel('Гра зупинилась','Сталася помилка. Спробуй перезапустити цю гру або повернись до каталогу.','Ще раз');$.start.focus({preventScroll:true})}
function frame(now){raf=0;if(mode!=='play')return;const dt=Math.min(.034,Math.max(0,(now-previous)/1000));previous=now;try{round.update(dt,input);edges.clear();pointer.tapped=false;draw(dt)}catch(e){breakGame(e)}if(mode==='play')raf=requestAnimationFrame(frame)}
function resume(){unlockAudio();mode='play';$.overlay.hidden=true;$.pause.disabled=false;text('pause','Пауза');$.screen.focus({preventScroll:true});previous=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
function start(){if(!current)return;cancelAnimationFrame(raf);resetInput();score=0;level=1;particles=[];text('score',0);text('level',1);try{round=current.create(api);if(!round?.update||!round?.draw)throw Error('Missing game methods');draw();resume()}catch(e){breakGame(e)}}
function pause(){if(mode==='paused'){resume();return}if(mode!=='play')return;mode='paused';cancelAnimationFrame(raf);resetInput();text('pause','Продовжити');panel('ПАУЗА','Продовж, коли будеш готовий.','Продовжити');$.start.focus({preventScroll:true})}
function makeControl(action,label){const b=document.createElement('button');b.type='button';b.className='control';b.textContent=label;b.dataset.action=action;b.setAttribute('aria-pressed','false');
b.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();enter(action);contacts.set(e.pointerId,action);b.setPointerCapture(e.pointerId);updateControls()});
const clear=e=>{contacts.delete(e.pointerId);updateControls()};b.addEventListener('pointerup',clear);b.addEventListener('pointercancel',clear);b.addEventListener('lostpointercapture',clear);
b.addEventListener('keydown',e=>{if(mode!=='play'||!['Enter',' '].includes(e.key))return;e.preventDefault();e.stopPropagation();if(e.repeat)return;enter(action);keys.set('touch-'+e.code,action);updateControls()});
b.addEventListener('keyup',e=>{keys.delete('touch-'+e.code);updateControls()});b.addEventListener('blur',()=>{keys.delete('touch-Space');keys.delete('touch-Enter');updateControls()});return b;}
function openGame(g,trigger){source=trigger;current=g;round=null;mode='ready';best=Number(load('best.'+g.id,0))||0;cancelAnimationFrame(raf);resetInput();particles=[];text('score',0);text('level',1);text('best',best);text('game-title',g.title);text('game-genre',g.genre);text('pause','Пауза');$.pause.disabled=true;$.catalog.hidden=true;$.player.hidden=false;$.controls.replaceChildren(...g.controls.map(([a,l])=>makeControl(a,l)));text('instructions',g.controls.length?'Клавіатура: '+g.controls.map(([a,l])=>words[a]+' '+l).join(' · ')+' · Esc — пауза. На телефоні використовуй екран або кнопки.':'Торкнися ігрового поля або клацни мишею. Esc — пауза.');ctx.fillStyle='#14102c';ctx.fillRect(0,0,900,540);panel(g.title,g.description,'Грати');window.scrollTo(0,0);$.start.focus({preventScroll:true})}
function closeGame(){cancelAnimationFrame(raf);resetInput();mode='menu';round=current=null;$.player.hidden=true;$.catalog.hidden=false;source?.focus();source=null}
function enablePointer(e){const r=$.screen.getBoundingClientRect();pointer.x=(e.clientX-r.left)*900/r.width;pointer.y=(e.clientY-r.top)*540/r.height;pointer.active=true}
$.screen.addEventListener('pointerdown',e=>{if(mode!=='play'||pointerID!==null)return;enablePointer(e);pointerID=e.pointerId;pointer.down=true;pointer.tapped=true;$.screen.setPointerCapture(e.pointerId)});
$.screen.addEventListener('pointermove',e=>{if(mode==='play'&&(pointerID===e.pointerId||pointerID===null&&e.pointerType==='mouse'))enablePointer(e)});
$.screen.addEventListener('pointerleave',()=>{if(pointerID===null)pointer.active=false});
function releasePointer(e,final){if(pointerID===e.pointerId){if(final)enablePointer(e);pointerID=null;pointer.down=false;if(e.pointerType!=='mouse')pointer.active=false}}
$.screen.addEventListener('pointerup',e=>releasePointer(e,true));$.screen.addEventListener('pointercancel',e=>releasePointer(e,false));$.screen.addEventListener('lostpointercapture',e=>releasePointer(e,false));
$.pause.onclick=pause;$.restart.onclick=start;$.back.onclick=closeGame;$.start.onclick=()=>mode==='paused'?resume():start();
$.feature.onclick=e=>openGame(games[0],e.currentTarget);
window.addEventListener('keydown',e=>{if(!current||e.ctrlKey||e.altKey||e.metaKey)return;if(e.code==='Escape'&&(mode==='play'||mode==='paused')&&!e.repeat){e.preventDefault();pause();return}
const action=bindings[e.code];if(mode!=='play'||!action||(e.code==='Space'&&e.target.closest?.('button,a')))return;e.preventDefault();if(!e.repeat){enter(action);keys.set(e.code,action);updateControls()}});
window.addEventListener('keyup',e=>{keys.delete(e.code);updateControls()});
window.addEventListener('blur',()=>{if(mode==='play')pause();else resetInput()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
function makeCard(g,i){const b=document.createElement('button');b.className='card';b.style.setProperty('--accent',g.accent||'#e3d8ff');b.type='button';b.dataset.game=g.id;const img=new Image();img.className='card-art';img.alt='';img.src='./assets/game-'+(i+1)+'.svg';img.loading='lazy';const copy=document.createElement('span');copy.className='card-body';for(const [c,s] of [['card-meta',(i<5?'ОНОВЛЕНО':'НОВЕ')+' · '+g.genre],['card-name',g.title],['card-sub',g.description]]){const el=document.createElement('span');el.className=c;el.textContent=s;copy.append(el)}b.append(img,copy);b.onclick=()=>openGame(g,b);return b}
const cards=games.map(makeCard);$.cards.append(...cards);
for(const button of document.querySelectorAll('[data-filter]'))button.onclick=()=>{filter=button.dataset.filter;for(const b of document.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',String(b===button));let count=0;cards.forEach((card,i)=>{card.hidden=filter!=='all'&&(filter==='classic'?i>=originals.length:i<originals.length);count+=!card.hidden});text('count',count+' з '+games.length+' ігор')};
$.install.onclick=()=>{if($.install===undefined)return;const d=$['install-dialog'];if(d.showModal)d.showModal();else d.setAttribute('open','')};
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>text('offline','Доступно офлайн')).catch(()=>{});}
