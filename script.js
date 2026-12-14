'use strict';
/* ===== Данные: единый источник правды для карты, списка и карточек ===== */
const W=1600,H=1000,KEY='eldaria-map-v1';
const CATS={inn:{n:'Постоялый двор',c:'#c98a3c',p:'M6 4h9v9a4 4 0 0 1-4 4h-1a4 4 0 0 1-4-4zM15 7h2a2 2 0 0 1 0 5h-2M7 21h8'},cottage:{n:'Домик',c:'#5d8f5a',p:'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6'},tower:{n:'Башня',c:'#6a7fb5',p:'M7 21V9L5 7V3h3v2h2V3h4v2h2V3h3v4l-2 2v12zM10 21v-5h4v5'},camp:{n:'Лагерь',c:'#b8694e',p:'M2 20L12 4l10 16zM12 4v16M9 20l3-6 3 6'}};
const icon=(k,z=22)=>`<svg class="gi" viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${CATS[k].p}"/></svg>`;
const scene=o=>`<svg viewBox="0 0 320 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27406b"/><stop offset=".62" stop-color="${CATS[o.cat].c}" stop-opacity=".85"/><stop offset="1" stop-color="#f3dfb0"/></linearGradient></defs><rect width="320" height="170" fill="url(#sk)"/><circle cx="255" cy="46" r="20" fill="#fff6d8" opacity=".9"/><path d="M0 122L60 72l50 40 50-55 70 70 90-50v93H0z" fill="#3c4a63" opacity=".75"/><path d="M0 142q80-40 160-10t160-10v48H0z" fill="#4c7a47"/><path d="M0 158q90-22 180-6t140-6v24H0z" fill="#3b6740"/><g transform="translate(124 52) scale(3.2)" fill="none" stroke="#fff8e6" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="${CATS[o.cat].p}"/></g></svg>`;
function countTo(el,to){const from=parseInt(el.dataset.v)||0;el.dataset.v=to;if(matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=to+' ✦';return}const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/350);el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-p,3)))+' ✦';if(p<1)requestAnimationFrame(f)})(t0)}
const LBL={free:'Свободен',sel:'Выбран',busy:'Занят'};
const OBJ=[
{id:1,name:'Очаг Серебряной Долины',cat:'inn',x:300,y:720,price:120,cap:6,desc:'Тёплый постоялый двор с камином и вечерними балладами бардов.'},
{id:2,name:'Кедровый домик',cat:'cottage',x:420,y:560,price:60,cap:2,desc:'Уютная хижина в кедровой роще, пахнет смолой и свежим хлебом.'},
{id:3,name:'Башня Ветров',cat:'tower',x:480,y:240,price:200,cap:3,busy:true,desc:'Древняя башня среди туманных гор. Отсюда видно всю Эльдарию.'},
{id:4,name:'Приозёрная хижина',cat:'cottage',x:1010,y:490,price:90,cap:4,desc:'Домик на берегу озера Лунного Света: рыбалка прямо с крыльца.'},
{id:5,name:'Таверна у моста',cat:'inn',x:740,y:430,price:80,cap:5,desc:'Шумная таверна у Моста Трёх Звёзд. Лучшее рагу на тракте.'},
{id:6,name:'Лагерь Следопытов',cat:'camp',x:620,y:790,price:30,cap:8,desc:'Просторные палатки, костёр и истории бывалых путников.'},
{id:7,name:'Дозорная башня Севера',cat:'tower',x:900,y:200,price:150,cap:2,desc:'Тихая каменная башня высоко в горах, идеальная для уединения.'},
{id:8,name:'Вишнёвый приют',cat:'cottage',x:1230,y:330,price:110,cap:3,desc:'Домик в цветущем саду: весной лепестки укрывают крыльцо.'},
{id:9,name:'Гавань Лунного Света',cat:'inn',x:1200,y:800,price:180,cap:8,busy:true,desc:'Портовый дом с видом на море и ароматом солёного ветра.'},
{id:10,name:'Лагерь Древнего Леса',cat:'camp',x:330,y:430,price:40,cap:6,desc:'Поляна среди вековых деревьев, где шепчутся духи леса.'},
{id:11,name:'Дом Старого Мельника',cat:'cottage',x:880,y:700,price:70,cap:4,desc:'Добротный дом у мельницы, к завтраку подают тёплые лепёшки.'},
{id:12,name:'Скальный маяк',cat:'tower',x:1330,y:540,price:170,cap:2,desc:'Маяк на утёсе: шторм за окном и уют внутри.'}];
const $=s=>document.querySelector(s),byId=id=>OBJ.find(o=>o.id===id),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const S={bookings:[],sel:null,q:'',cat:'all',max:250,cap:1,legend:true,form:{guests:1,nights:1},v:{x:0,y:0,k:1},k0:1,touched:false};
const svg=$('#svg'),world=$('#world'),mapEl=$('#map');

/* ===== Хранилище (только наш ключ) ===== */
function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||'{}'),seen=new Set();
 if(Array.isArray(d.bookings))S.bookings=d.bookings.filter(b=>{const o=byId(b&&b.id);if(!o||o.busy||seen.has(b.id))return false;seen.add(b.id);return true});
 if(typeof d.legend==='boolean')S.legend=d.legend}catch(e){}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({bookings:S.bookings,legend:S.legend}))}catch(e){}};
const bookingOf=id=>S.bookings.find(b=>b.id===id);
const isBusy=o=>!!o.busy||!!bookingOf(o.id);
const status=o=>isBusy(o)?'busy':S.sel===o.id?'sel':'free';

/* ===== Процедурная фэнтези-карта (SVG) ===== */
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const LAND='M180 300C250 120 560 80 800 110C1100 60 1400 150 1450 380C1520 600 1380 860 1100 910C850 960 600 920 380 860C190 800 120 520 180 300Z';
function buildMap(){const r=rng(11);let s=`<defs><radialGradient id="sea" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#4a93a8"/><stop offset="1" stop-color="#173f5e"/></radialGradient>
<linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a3bd78"/><stop offset="1" stop-color="#6f975b"/></linearGradient>
<filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="28"/></filter><clipPath id="lc"><path d="${LAND}"/></clipPath><filter id="sh"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-opacity=".55"/></filter></defs>
<rect x="-1500" y="-1500" width="4600" height="4000" fill="url(#sea)"/>`;
 for(let i=0;i<70;i++){const x=r()*1900-150,y=r()*1300-150;s+=`<path d="M${x} ${y}q10-7 20 0t20 0" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>`}
 s+=`<path d="${LAND}" fill="none" stroke="#8fd0cf" stroke-width="46" opacity=".34" filter="url(#bl)"/>`;
 s+=`<path d="M180 300C250 120 560 80 800 110C1100 60 1400 150 1450 380C1520 600 1380 860 1100 910C850 960 600 920 380 860C190 800 120 520 180 300Z" fill="url(#land)" stroke="#eadfb0" stroke-width="6" filter="url(#sh)"/>`;
 s+=`<g clip-path="url(#lc)" filter="url(#bl)" opacity=".8"><ellipse cx="420" cy="760" rx="220" ry="110" fill="#b3cb82"/><ellipse cx="900" cy="650" rx="200" ry="120" fill="#bccf88"/><ellipse cx="1180" cy="330" rx="170" ry="100" fill="#d2dc98"/><ellipse cx="480" cy="250" rx="230" ry="130" fill="#93976a"/><ellipse cx="900" cy="200" rx="170" ry="90" fill="#93976a"/><ellipse cx="1300" cy="800" rx="160" ry="100" fill="#dcd3a2"/><ellipse cx="700" cy="760" rx="170" ry="100" fill="#56864f"/><ellipse cx="360" cy="480" rx="130" ry="90" fill="#56864f"/></g>`;
 const forest=(cx,cy,rad,n)=>{let o='';for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r())*rad,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.7,z=8+r()*6,g=['#3d7347','#4a8650','#356a40'][i%3];o+=`<circle cx="${x}" cy="${y+3}" r="${z}" fill="#1f4a2a" opacity=".5"/><circle cx="${x}" cy="${y}" r="${z}" fill="${g}"/>`}return o};
 [[360,490,110,45],[690,740,130,55],[1160,210,110,40],[1260,640,100,38],[560,360,70,20],[800,330,80,25],[260,600,60,22]].forEach(f=>s+=forest(...f));
 const mount=(cx,cy,n,sp)=>{const a=[];for(let i=0;i<n;i++)a.push([cx+(r()-.5)*sp*2,cy+(r()-.5)*sp*.8,40+r()*40]);a.sort((p,q)=>p[1]-q[1]);return a.map(([x,y,w])=>{const h=w*1.2;return`<polygon points="${x-w},${y} ${x},${y-h} ${x+w},${y}" fill="#a39a8e"/><polygon points="${x},${y-h} ${x+w},${y} ${x+w*.1},${y}" fill="#756c64"/><polygon points="${x-w*.28},${y-h*.72} ${x},${y-h} ${x+w*.28},${y-h*.72} ${x+w*.1},${y-h*.6} ${x-w*.05},${y-h*.7}" fill="#f4f6fa"/>`}).join('')};
 s+=mount(470,240,10,120)+mount(900,190,6,90);
 s+=`<ellipse cx="1010" cy="565" rx="120" ry="75" fill="#3b86a8" stroke="#a8dbec" stroke-width="5"/><ellipse cx="990" cy="550" rx="60" ry="25" fill="#fff" opacity=".1"/>`;
 const river=['M470 300C520 420 700 430 780 520S960 580 1000 570','M1100 590C1200 690 1130 800 1170 940'];
 river.forEach(d=>s+=`<path d="${d}" fill="none" stroke="#2f7ea5" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6ec0e0" stroke-width="5" stroke-linecap="round"/>`);
 ['M300 720C480 660 620 560 740 482S1000 380 1150 330L1230 330','M740 482C800 620 840 660 880 700C1000 760 1100 790 1200 800','M740 482C700 400 620 330 480 240','M880 700C800 740 700 770 620 790','M300 720C340 640 380 600 420 560','M420 560C380 500 350 470 330 430','M1150 330C1250 420 1300 480 1330 540'].forEach(d=>s+=`<path d="${d}" fill="none" stroke="#6b4a2a" stroke-width="9" stroke-linecap="round" opacity=".7"/><path d="${d}" fill="none" stroke="#d9bf86" stroke-width="5" stroke-linecap="round" stroke-dasharray="14 5"/>`);
 s+=`<g transform="translate(740 482) rotate(-35)"><rect x="-26" y="-10" width="52" height="20" rx="4" fill="#8a5a35" stroke="#3c2410" stroke-width="2"/><path d="M-18-10v20M-9-10v20M0-10v20M9-10v20M18-10v20" stroke="#3c2410" stroke-width="1.5"/></g>`;
 const village=(x,y,n,big)=>{let o='';for(let i=0;i<n;i++){const hx=x+(i%3)*(big?22:18)+r()*6,hy=y+Math.floor(i/3)*(big?20:15),w=big?18:13;o+=`<rect x="${hx}" y="${hy}" width="${w}" height="${w*.7}" fill="#efdcb0" stroke="#5b4326"/><polygon points="${hx-3},${hy} ${hx+w/2},${hy-w*.6} ${hx+w+3},${hy}" fill="${i%2?'#b0523f':'#8c3f3a'}"/>`}return o};
 s+=village(335,690,5)+village(1195,350,4)+village(765,448,4)+village(1150,770,9,1)+village(855,720,3)+village(1285,555,2);
 s+=`<rect x="1140" y="745" width="100" height="70" rx="8" fill="none" stroke="#c9b98c" stroke-width="3" stroke-dasharray="10 4"/>`;
 [['Горы Туманного Края',420,150],['Серебряная долина',330,850],['Озеро Лунного Света',1010,660],['Лес Шёпота',690,830],['Бухта Заката',1200,980]].forEach(([t,x,y])=>s+=`<text class="reg" x="${x}" y="${y}" text-anchor="middle">${t}</text>`);
 s+=OBJ.map(o=>`<g class="mk" data-id="${o.id}"><g class="in"><circle class="pulse" r="19"/><circle class="burst" r="19"/><path class="pin" d="M-5 21L0 29L5 21Z"/><circle class="ring" r="20"/><circle class="bg" r="16"/><g class="mi" transform="translate(-9 -9) scale(.75)"><path d="${CATS[o.cat].p}"/></g></g><g class="lock" transform="translate(15 -15)"><circle r="7"/><path d="M-2.5 0h5v4h-5zM-1.5 0v-1.8a1.5 1.5 0 0 1 3 0V0"/></g><text class="lbl" y="34" text-anchor="middle">${o.name}</text></g>`).join('');
 world.innerHTML=s}

/* ===== Вид: перемещение, масштаб ===== */
function applyView(){const v=S.v;world.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.k})`;
 const sc=clamp(Math.pow(S.k0/v.k,.6),.55,1.6);
 world.querySelectorAll('.mk').forEach(m=>{const o=byId(+m.dataset.id);m.setAttribute('transform',`translate(${o.x} ${o.y}) scale(${sc})`)});
 svg.classList.toggle('zoomed',v.k>S.k0*1.7);$('#zv').textContent=Math.round(v.k/S.k0*100)+'%'}
function fit(){const r=mapEl.getBoundingClientRect();S.k0=Math.min(r.width/W,r.height/H);S.v={k:S.k0,x:(r.width-W*S.k0)/2,y:(r.height-H*S.k0)/2};applyView()}
function resetView(){world.classList.add('anim');fit();setTimeout(()=>world.classList.remove('anim'),700);S.touched=false}
function zoomAt(mx,my,nk){const v=S.v;nk=clamp(nk,S.k0*.9,S.k0*5);v.x=mx-(mx-v.x)*nk/v.k;v.y=my-(my-v.y)*nk/v.k;v.k=nk;S.touched=true;applyView()}
function zoomBtn(f){const r=mapEl.getBoundingClientRect();world.classList.add('anim');zoomAt(r.width/2,r.height/2,S.v.k*f);setTimeout(()=>world.classList.remove('anim'),700)}
function flyTo(o){const r=mapEl.getBoundingClientRect(),k=Math.max(S.v.k,S.k0*2.2),cx=r.width>800?r.width*.4:r.width/2,cy=innerWidth<=800?r.height*.33:r.height/2;
 world.classList.add('anim');S.v={k,x:cx-o.x*k,y:cy-o.y*k};S.touched=true;applyView();setTimeout(()=>world.classList.remove('anim'),700)}
const P=new Map();let moved=false,pd=0;
const pts=()=>[...P.values()],pdist=()=>{const [a,b]=pts();return Math.hypot(a.x-b.x,a.y-b.y)||1};
svg.addEventListener('pointerdown',e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;world.classList.remove('anim');if(P.size===2)pd=pdist()});
svg.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(P.size===1){if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;try{svg.setPointerCapture(e.pointerId)}catch(_){}S.v.x+=dx;S.v.y+=dy;p.x=e.clientX;p.y=e.clientY;S.touched=true;applyView();hideTip()}
 else if(P.size===2){p.x=e.clientX;p.y=e.clientY;const d=pdist(),[a,b]=pts(),r=mapEl.getBoundingClientRect();moved=true;zoomAt((a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top,S.v.k*d/pd);pd=d}});
['pointerup','pointercancel'].forEach(t=>svg.addEventListener(t,e=>{P.delete(e.pointerId);if(P.size===1)pd=0}));
svg.addEventListener('wheel',e=>{e.preventDefault();world.classList.remove('anim');const r=mapEl.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,S.v.k*Math.exp(-e.deltaY*.0015))},{passive:false});
svg.addEventListener('click',e=>{if(moved)return;const m=e.target.closest('.mk');if(m)select(+m.dataset.id,false)});
const tip=$('#tip'),hideTip=()=>tip.style.opacity=0;
svg.addEventListener('mousemove',e=>{const m=e.target.closest('.mk');if(!m||moved){hideTip();return}const o=byId(+m.dataset.id);
 tip.innerHTML=`<b>${o.name}</b> · ${CATS[o.cat].n}<br>${o.price} ✦/ночь · до ${o.cap} гост. · ${LBL[status(o)]}`;tip.style.left=e.clientX+14+'px';tip.style.top=e.clientY+14+'px';tip.style.opacity=1});
svg.addEventListener('mouseleave',hideTip);

/* ===== Фильтры и отрисовка ===== */
const filtered=()=>OBJ.filter(o=>o.name.toLowerCase().includes(S.q.trim().toLowerCase())&&(S.cat==='all'||o.cat===S.cat)&&o.price<=S.max&&o.cap>=S.cap);
function refresh(anim){const f=filtered();const act={q:S.q!=='',fcat:S.cat!=='all',fmax:S.max<250,fcap:S.cap>1};for(const k in act)$('#'+k).classList.toggle('act',act[k]);
 world.querySelectorAll('.mk').forEach(m=>{const o=byId(+m.dataset.id),st=status(o);m.classList.remove('free','sel','busy');m.classList.add(st);m.classList.toggle('on',S.sel===o.id);m.classList.toggle('hide',!f.includes(o))});
 $('#list').innerHTML=f.length?f.map((o,i)=>{const st=status(o);return`<button style="--i:${i}" class="it ${S.sel===o.id?'active':''}" data-id="${o.id}"><span class="ico">${icon(o.cat)}</span><span class="nm">${o.name}<small>${CATS[o.cat].n} · до ${o.cap} гост.</small></span><span class="pr">${o.price} ✦<em class="dot ${st}" title="${LBL[st]}"></em></span></button>`}).join(''):'<div class="empty">Ничего не найдено. Измените фильтры.</div>';
 if(anim){const l=$('#list');l.classList.remove('fa');void l.offsetWidth;l.classList.add('fa')}$('#cnt').textContent=f.length;$('#mcnt').textContent=S.bookings.length;
 $('#mine').innerHTML=S.bookings.length?S.bookings.map(b=>{const o=byId(b.id);return`<div class="bk" data-id="${o.id}"><div><b>${icon(o.cat)} ${o.name}</b></div><div><span>${b.guests} гост. · ${b.nights} ноч.</span><b>${b.total} ✦</b></div><div><small>${new Date(b.at).toLocaleDateString('ru-RU')}</small><button class="btn small danger" data-cancel="${o.id}">Отменить</button></div></div>`}).join(''):'<div class="empty">Бронирований пока нет.<br>Выберите свободный объект на карте.</div>'}
function renderCard(){const o=byId(S.sel),el=$('#card');if(!o){el.classList.remove('open');return}
 const st=status(o),b=bookingOf(o.id),c=CATS[o.cat];
 let tail;if(b)tail=`<p>Ваша бронь: ${b.guests} гост., ${b.nights} ноч.<br><b>Итого: ${b.total} ✦</b></p><button class="btn danger" data-cancel="${o.id}" style="width:100%">Отменить бронь</button>`;
 else if(o.busy)tail='<p><i>Этот объект занят другим путешественником — бронирование недоступно.</i></p>';
 else tail=`<div class="form"><div class="row"><label for="fg">Гости, 1–${o.cap}</label><input id="fg" type="number" min="1" max="${o.cap}" value="${S.form.guests}"></div><div class="row"><label for="fn">Ночи, 1–30</label><input id="fn" type="number" min="1" max="30" value="${S.form.nights}"></div><div class="total"><span>${o.price} × <span id="fnn">${S.form.nights}</span></span><b id="ft" data-v="${o.price*S.form.nights}">${o.price*S.form.nights} ✦</b></div><button id="bk" class="btn gold">Подтвердить бронь</button></div>`;
 el.innerHTML=`<button class="x" id="cx" aria-label="Закрыть">✕</button><div class="art">${scene(o)}</div><div class="kind">${icon(o.cat,16)}${c.n}</div><h2>${o.name}</h2><div class="orn"></div><span class="tag ${st}">${LBL[st]}</span><p>${o.desc}</p><div class="stats"><div><small>Вместимость</small><b>${o.cap}</b></div><div><small>За ночь</small><b>${o.price} ✦</b></div><div><small>Статус</small><b>${LBL[st]}</b></div></div>${tail}`;
 el.classList.add('open');$('#cx').onclick=()=>select(null);
 const g=$('#fg'),n=$('#fn');if(g){const upd=()=>{S.form.guests=clamp(parseInt(g.value)||1,1,o.cap);S.form.nights=clamp(parseInt(n.value)||1,1,30);countTo($('#ft'),o.price*S.form.nights);$('#fnn').textContent=S.form.nights};
  g.oninput=n.oninput=upd;g.onchange=n.onchange=()=>{upd();g.value=S.form.guests;n.value=S.form.nights};$('#bk').onclick=()=>book(o.id)}}
function select(id,fly){S.sel=id;const o=byId(id);if(o)S.form={guests:1,nights:1};refresh();renderCard();if(!o)return;
 const m=world.querySelector(`.mk[data-id="${id}"]`);m.classList.add('pop');setTimeout(()=>m.classList.remove('pop'),600);
 if(fly){flyTo(o);if(innerWidth<=800)closeSide()}
 const it=$(`#list [data-id="${id}"]`);if(it)it.scrollIntoView({block:'nearest',behavior:'smooth'})}

/* ===== Бронирование ===== */
function book(id){const o=byId(id);if(!o||isBusy(o)){toast('Объект уже занят','warn');return}
 const g=clamp(parseInt(S.form.guests)||1,1,o.cap),n=clamp(parseInt(S.form.nights)||1,1,30);
 S.bookings.push({id,guests:g,nights:n,total:o.price*n,at:Date.now()});save();refresh();renderCard();
 toast(`«${o.name}» · ${n} ноч. · ${o.price*n} ✦`,'ok','Бронь подтверждена')}
function cancel(id){const b=bookingOf(id);if(!b)return;S.bookings=S.bookings.filter(x=>x.id!==id);save();refresh();renderCard();toast(`Бронь «${byId(id).name}» отменена, объект снова свободен`,'info')}
function toast(m,t='ok',ti){const d=document.createElement('div');d.className='toast '+t;d.innerHTML=(ti?`<b>${ti}</b>`:'')+`<span>${m}</span>`;$('#toasts').append(d);setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)},3400)}

/* ===== Интерфейс ===== */
const side=$('#side'),closeSide=()=>side.classList.remove('open');
function resetFilters(){S.q='';S.cat='all';S.max=250;S.cap=1;$('#q').value='';$('#fcat').value='all';$('#fmax').value=250;$('#fcap').value=1;$('#pv').textContent='250 ✦'}
function init(){load();buildMap();
 $('#fcat').innerHTML='<option value="all">Все категории</option>'+Object.entries(CATS).map(([k,c])=>`<option value="${k}">${c.n}</option>`).join('');
 $('#fcap').innerHTML=[1,2,3,4,5,6,8].map(n=>`<option value="${n}">${n===1?'Любая':'от '+n+' гостей'}</option>`).join('');
 $('#lb').innerHTML=Object.keys(CATS).map(k=>`<div class="lg">${icon(k,16)}${CATS[k].n}</div>`).join('')+'<div class="lg"><b style="background:#2b6b45"></b>Свободен</div><div class="lg"><b style="background:#a8791f"></b>Выбран</div><div class="lg"><b style="background:#7a2d33"></b>Занят</div><div class="lg"><i class="rd"></i>Дорога и мост</div>';
 $('#legend').classList.toggle('min',!S.legend);$('#lt').textContent=S.legend?'Легенда ▾':'Легенда ▸';
 $('#q').oninput=e=>{S.q=e.target.value;refresh(1)};$('#fcat').onchange=e=>{S.cat=e.target.value;refresh(1)};
 $('#fmax').oninput=e=>{S.max=+e.target.value;$('#pv').textContent=S.max+' ✦';refresh(1)};$('#fcap').onchange=e=>{S.cap=+e.target.value;refresh(1)};
 $('#freset').onclick=()=>{resetFilters();refresh(1);toast('Фильтры сброшены','info')};
 document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$('#list').hidden=b.dataset.t!=='list';$('#mine').hidden=b.dataset.t!=='mine'});
 $('#list').onclick=e=>{const it=e.target.closest('.it');if(it)select(+it.dataset.id,true)};
 const cancelOrSel=e=>{const c=e.target.closest('[data-cancel]');if(c){e.stopPropagation();cancel(+c.dataset.cancel);return}const b=e.target.closest('.bk');if(b)select(+b.dataset.id,true)};
 $('#mine').onclick=cancelOrSel;$('#card').addEventListener('click',e=>{const c=e.target.closest('[data-cancel]');if(c)cancel(+c.dataset.cancel)});
 $('#zin').onclick=()=>zoomBtn(1.5);$('#zout').onclick=()=>zoomBtn(1/1.5);$('#zreset').onclick=resetView;$('#compass').onclick=resetView;
 $('#lt').onclick=()=>{S.legend=!S.legend;save();$('#legend').classList.toggle('min',!S.legend);$('#lt').textContent=S.legend?'Легенда ▾':'Легенда ▸'};
 $('#stoggle').onclick=()=>side.classList.add('open');$('#sclose').onclick=closeSide;
 $('#rdemo').onclick=()=>{if(!confirm('Сбросить демо: удалить все брони и настройки этой карты? Остальные данные браузера не затрагиваются.'))return;
  try{localStorage.removeItem(KEY)}catch(e){}S.bookings=[];S.legend=true;S.sel=null;resetFilters();$('#legend').classList.remove('min');$('#lt').textContent='Легенда ▾';refresh();renderCard();resetView();toast('Демо сброшено','info')};
 addEventListener('keydown',e=>{if(e.key==='Escape')select(null)});
 addEventListener('resize',()=>{const r=mapEl.getBoundingClientRect();if(!S.touched)fit();else{S.k0=Math.min(r.width/W,r.height/H);applyView()}});
 resetFilters();fit();refresh();renderCard();setTimeout(()=>$('#boot').classList.add('done'),600)}
init();
