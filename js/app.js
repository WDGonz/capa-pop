/* Capa Pop · lógica del sitio: carrito, catálogo, formularios, modo oscuro y escena 3D (Three.js) */
{
const P=window.PRODUCTOS;
const CAT={ll:'LLAVEROS',ob:'OBJETOS ÚTILES',mf:'MINI FIGURAS',an:'ANIME Y CHIBI',he:'HÉROES'};
const FIL=[['all','Todo'],['ll','Llaveros'],['ob','Objetos útiles'],['mf','Mini figuras'],['an','Anime'],['he','Héroes']];
const byId=Object.fromEntries(P.map(p=>[p.id,p]));
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const money=v=>'$ '+v.toLocaleString('es-AR');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- cart state ---------- */
let cart={};
try{cart=JSON.parse(localStorage.getItem('capapop-cart')||'{}')||{}}catch(e){cart={}}
for(const k in cart)if(!byId[k])delete cart[k];
const save=()=>{try{localStorage.setItem('capapop-cart',JSON.stringify(cart))}catch(e){}};
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const subtotal=()=>Object.entries(cart).reduce((a,[k,q])=>a+byId[k].p*q,0);
function syncCount(bump){$('#cartN').textContent=count();if(bump){const b=$('#cartBtn');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}}

/* ---------- product cards ---------- */
const card=p=>`<article class="prod reveal"><div class="pic" data-tilt><img src="assets/img/${p.id}.jpg" alt="${p.n}, impresión 3D" loading="lazy"><span class="tag">Impreso en PLA</span></div><div class="meta"><div><div class="cat">${CAT[p.c]}</div><h3>${p.n}</h3><div class="price">${money(p.p)}</div></div><button class="add" data-add="${p.id}" aria-label="Agregar ${p.n} al carrito">+</button></div></article>`;
const chips=(sel)=>FIL.map(([k,l])=>`<button class="chip${k===sel?' on':''}" data-f="${k}">${l}</button>`).join('');

let homeF='all';
function renderHome(){
 $('[data-chips=home]').innerHTML=chips(homeF);
 const list=P.filter(p=>homeF==='all'||p.c===homeF).slice(0,3);
 $('#homeGrid').innerHTML=list.map(card).join('');
 hook($('#homeGrid'));
}
let catF='all',page=1,sort='dest';
function renderCat(){
 $('[data-chips=cat]').innerHTML=chips(catF);
 let list=P.filter(p=>catF==='all'||p.c===catF);
 if(sort==='asc')list=[...list].sort((a,b)=>a.p-b.p);
 if(sort==='desc')list=[...list].sort((a,b)=>b.p-a.p);
 if(sort==='az')list=[...list].sort((a,b)=>a.n.localeCompare(b.n,'es'));
 const pages=Math.max(1,Math.ceil(list.length/6));page=Math.min(page,pages);
 const show=list.slice((page-1)*6,page*6);
 $('#catGrid').innerHTML=show.length?show.map(card).join(''):'<p class="empty">No hay piezas en esta categoría.</p>';
 $('#catCount').textContent=pages>1?`PÁGINA ${page} · ${show.length} PIEZAS`:`${show.length} PIEZAS PARA DESCUBRIR`;
 let h=`<button data-pg="${page-1}" ${page<=1?'disabled':''}>← Anterior</button>`;
 for(let i=1;i<=pages;i++)h+=`<button data-pg="${i}" class="${i===page?'on':''}" aria-label="Página ${i}">${i}</button>`;
 h+=`<button data-pg="${page+1}" ${page>=pages?'disabled':''}>Siguiente →</button>`;
 $('#pager').innerHTML=h;
 hook($('#catGrid'));
}
document.addEventListener('click',e=>{
 const f=e.target.closest('[data-f]');
 if(f){const k=f.dataset.f;if(f.parentNode.dataset.chips==='home'){homeF=k;renderHome()}else{catF=k;page=1;renderCat()}return}
 const pg=e.target.closest('[data-pg]');
 if(pg&&!pg.disabled){page=+pg.dataset.pg;renderCat();$('#v-catalogo').scrollIntoView({behavior:reduce?'auto':'smooth'});return}
 const a=e.target.closest('[data-add]');
 if(a){addToCart(a.dataset.add,a);return}
 const q=e.target.closest('[data-q]');
 if(q){const id=q.dataset.id;cart[id]=Math.max(1,Math.min(20,(cart[id]||1)+(+q.dataset.q)));save();syncCount();renderCart();return}
 const d=e.target.closest('[data-del]');
 if(d){const id=d.dataset.del;const it=d.closest('.item');it.classList.add('bye');setTimeout(()=>{delete cart[id];save();syncCount();renderCart()},reduce?0:330);return}
});
$('#sortSel').addEventListener('change',e=>{sort=e.target.value;page=1;renderCat()});

function addToCart(id,btn){
 cart[id]=(cart[id]||0)+1;save();
 btn.classList.add('ok');btn.textContent='✓';
 setTimeout(()=>{btn.classList.remove('ok');btn.textContent='+'},1100);
 const img=btn.closest('.prod').querySelector('img');
 const target=$('#cartBtn').getBoundingClientRect();
 if(!reduce&&img){
  const r=img.getBoundingClientRect();
  const fl=img.cloneNode();fl.className='flyer';
  Object.assign(fl.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  document.body.appendChild(fl);
  const dx=target.left+target.width/2-(r.left+r.width/2),dy=target.top+target.height/2-(r.top+r.height/2);
  fl.animate([{transform:'translate(0,0) scale(1) rotate(0)',opacity:1},{transform:`translate(${dx*.45}px,${dy-140}px) scale(.45) rotate(-12deg)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.06) rotate(20deg)`,opacity:.6}],{duration:850,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish=()=>{fl.remove();syncCount(true)};
 }else syncCount(true);
 toast(`${byId[id].n} se sumó al carrito. <a href="#carrito">Ver carrito</a>`);
}
let tt;function toast(h){const t=$('#toast');t.innerHTML=h;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}

/* tilt + reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vis');io.unobserve(e.target)}}),{threshold:.12});
function hook(root){
 root.querySelectorAll('.reveal').forEach((el,i)=>{el.style.transitionDelay=(i%3)*90+'ms';io.observe(el)});
 root.querySelectorAll('[data-tilt]').forEach(tilt);
}
function tilt(el){
 if(reduce||matchMedia('(hover:none)').matches)return;
 el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.style.transform=`rotateY(${(x-.5)*16}deg) rotateX(${(.5-y)*14}deg) translateZ(10px)`;el.style.setProperty('--gx',x*100+'%');el.style.setProperty('--gy',y*100+'%')});
 el.addEventListener('pointerleave',()=>{el.style.transform=''});
}
$$('.side.reveal').forEach(el=>io.observe(el));

/* hero 3D cards */
$$('.stage').forEach(st=>{
 const c=st.querySelector('.card3d');
 const hero=st.closest('.hero');
 if(reduce)return;
 hero.addEventListener('pointermove',e=>{const r=st.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  c.style.transform=`rotateY(${x*14}deg) rotateX(${-y*12}deg)`;c.style.setProperty('--gx',(x+.5)*100+'%');c.style.setProperty('--gy',(y+.5)*100+'%');
  c.querySelector('.ly1').style.transform=`translateZ(-60px) translate(${x*-30}px,${y*-30}px)`;
  c.querySelector('.ly2').style.transform=`translateZ(-30px) translate(${x*-15}px,${y*-15}px)`});
 hero.addEventListener('pointerleave',()=>{c.style.transform='';c.querySelector('.ly1').style.transform='';c.querySelector('.ly2').style.transform=''});
});
const resting=()=>$$('.card3d').forEach(c=>{c.querySelector('.ly1').style.transform='translateZ(-60px) translate(18px,18px)';c.querySelector('.ly2').style.transform='translateZ(-30px) translate(9px,9px)'});
resting();
$$('.hero').forEach(h=>h.addEventListener('pointerleave',()=>setTimeout(resting,10)));

/* ---------- cart & checkout views ---------- */
function summary(withItems){
 const n=count(),s=subtotal();
 const items=withItems?Object.entries(cart).map(([k,q])=>`<div class="mini"><img src="assets/img/${k}.jpg" alt=""><div><h4>${byId[k].n}</h4><small>Cantidad: ${q}</small></div><b>${money(byId[k].p*q)}</b></div>`).join('')+'<div class="sep"></div>':'';
 return `<h2>${withItems?'Tu pedido':'Resumen'}</h2>${items}<div class="line"><span>Subtotal${withItems?'':' · '+n+(n===1?' producto':' productos')}</span><b>${money(s)}</b></div><div class="line"><span>Envío</span><b style="font-size:16px">A calcular</b></div><div class="sep"></div><div class="tot"><span>Total parcial</span><b>${money(s)}</b></div><p class="note">${withItems?'El costo de envío se confirmará después de ingresar tus datos.':'El envío se calcula en el siguiente paso.'}</p>${withItems?'':`<a class="btn full" style="margin-top:36px" href="#entrega">Continuar con la compra <span aria-hidden="true">→</span></a><p class="note" style="margin-top:18px">Podés revisar tus datos antes de pagar.</p>`}`;
}
function renderCart(){
 const n=count();
 $('#cartSub').textContent=n+(n===1?' producto':' productos');
 $('#cartList').innerHTML=n?Object.entries(cart).map(([k,q])=>{const p=byId[k];return `<div class="item"><img src="assets/img/${k}.jpg" alt="${p.n}"><div class="info"><div class="cat">${CAT[p.c]}</div><h3>${p.n}</h3><div class="price">${money(p.p)}</div><div class="row"><button class="del" data-del="${k}">Eliminar</button><div class="qty"><button data-q="-1" data-id="${k}" aria-label="Quitar uno">−</button><output>${q}</output><button data-q="1" data-id="${k}" aria-label="Sumar uno">+</button></div></div></div></div>`}).join(''):`<div class="emptycart"><h3>Tu carrito está vacío</h3><p class="sub" style="margin:0 0 24px">Sumá tu primera pieza desde el catálogo.</p><a class="btn" href="#catalogo">Ir al catálogo →</a></div>`;
 $('#cartSum').innerHTML=summary(false);
 $('#cartSum').style.display=n?'':'none';
}
function renderShip(){$('#shipSum').innerHTML=count()?summary(true):'<h2>Tu pedido</h2><p>No hay productos todavía.</p><a class="btn full" href="#catalogo" style="margin-top:20px">Ir al catálogo</a>'}

/* forms */
const emailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
function validate(form){
 let ok=true,first;
 form.querySelectorAll('.f').forEach(f=>{const i=f.querySelector('input,textarea');const v=i.value.trim();let m='';
  if(!v)m='Completá este campo.';else if(i.type==='email'&&!emailOk(v))m='Revisá el correo, falta algo.';
  f.classList.toggle('bad',!!m);f.querySelector('.err').textContent=m;if(m){ok=false;first=first||i}});
 if(first)first.focus();return ok;
}
document.addEventListener('input',e=>{const f=e.target.closest('.f.bad');if(f){f.classList.remove('bad');f.querySelector('.err').textContent=''}});
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function done(form,title,txt,link){
 const box=document.createElement('div');box.className='ok-box';box.innerHTML=`<h2>${title}</h2><p>${txt}</p>${link}`;
 form.replaceWith(box);confetti();
}
$('#shipForm').addEventListener('submit',e=>{e.preventDefault();if(!count()){toast('Tu carrito está vacío.');return}if(!validate(e.target))return;
 const nom=esc($('#s-nom').value.trim());done(e.target,`¡Listo, ${nom}!`,`Guardamos tus datos de entrega. En la tienda real, el próximo paso sería el pago. Esta vista previa no cobra ni envía nada.`,`<a class="btn" href="#inicio" style="margin-top:18px">Volver al inicio</a>`)});
$('#persForm').addEventListener('submit',e=>{e.preventDefault();if(!validate(e.target))return;done(e.target,'¡Idea recibida!','En el sitio real te escribiríamos para empezar a darle forma. Esta vista previa no envía el formulario.','<a class="btn" href="#catalogo" style="margin-top:18px">Mientras tanto, mirá el catálogo</a>')});
$('#contForm').addEventListener('submit',e=>{e.preventDefault();if(!validate(e.target))return;done(e.target,'¡Gracias por escribir!','En el sitio real este mensaje llegaría a Capa Pop. Esta vista previa no lo envía.','<a class="btn" href="#inicio" style="margin-top:18px">Volver al inicio</a>')});

/* confetti cubes (DOM 3D) */
function confetti(){
 if(reduce)return;
 const cols=['#9461ff','#d9ff53','#c4a5ff','#191720','#ffd23f','#ff6b9a'];
 for(let i=0;i<46;i++){const d=document.createElement('i');const s=8+Math.random()*12;
  Object.assign(d.style,{position:'fixed',left:'50%',top:'45%',width:s+'px',height:s+'px',background:cols[i%cols.length],zIndex:130,borderRadius:'3px',pointerEvents:'none'});
  document.body.appendChild(d);const a=Math.random()*Math.PI*2,v=160+Math.random()*320;
  d.animate([{transform:'translate(-50%,-50%) rotate3d(1,1,0,0deg)'},{transform:`translate(${Math.cos(a)*v}px,${Math.sin(a)*v-120}px) rotate3d(1,1,0,${360+Math.random()*540}deg)`,offset:.55},{transform:`translate(${Math.cos(a)*v*1.2}px,${Math.sin(a)*v+380}px) rotate3d(1,.4,0,${900}deg)`,opacity:0}],{duration:1600+Math.random()*700,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>d.remove()}
}

/* marquee */
const mq=['ANIME Y CHIBI','✦','LLAVEROS','✦','OBJETOS ÚTILES','✦','MINI FIGURAS','✦','PERSONALIZADOS','✦','CAPA POR CAPA','✦'];
$$('.marq div').forEach(d=>d.innerHTML=mq.map(t=>`<span>${t}</span>`).join(''));

/* header shadow */
addEventListener('scroll',()=>$('#hdr').classList.toggle('sc',scrollY>8),{passive:true});

/* ---------- Three.js voxel scene ---------- */
const PAL={X:0x191720,R:0xef3d48,W:0xffffff,Y:0xffd23f,E:0x191720,P:0xff8fb1,L:0xd9ff53,V:0x9461ff,C:0xffffff,B:0x7cc4ff,G:0x5fd17a};
const MODELS={
 heart:['.XX...XX.','XRRX.XRRX','XRWRXRRRX','XRRRRRRRX','.XRRRRRX.','..XRRRX..','...XRX...','....X....'],
 star:['.....Y.....','....YYY....','....YYY....','YYYYYYYYYYY','.YYYYYYYYY.','..YYEYEYY..','..YYYPYYY..','.YYYY.YYYY.','.YYY...YYY.','YY.......YY'],
 bolt:['...YYYY','..YYYY.','.YYYY..','YYYYYYY','...YYY.','..YYY..','..YY...','.YY....','.Y.....'],
 cloud:['....BBBB....','..BBCCCCBB..','.BCCCCCCCCB.','BCCECCCCECCB','BCPCCEECCPCB','BCCCCCCCCCCB','.BBBBBBBBBB.'],
 ghost:['...CCCCC...','.CCCCCCCCC.','.CCECCCECC.','CCCECCCECCC','CCPCCXCCPCC','CCCCCCCCCCC','VVVVVVVVVVC','CCCCCVVCCCC','CCCCCVVCCCC','C.CCC.CCC.C']
};
const SCENES={
 inicio:[{m:'heart',x:.07,y:-.2,s:.034,r:-.25},{m:'star',x:.37,y:.33,s:.022,r:.2},{m:'bolt',x:.42,y:-.27,s:.026,r:-.15}],
 pers:[{m:'cloud',x:.06,y:-.22,s:.03,r:.15},{m:'ghost',x:.38,y:.3,s:.026,r:-.2},{m:'star',x:.42,y:-.28,s:.022,r:.3}],
 cont:[{m:'heart',x:-.02,y:.18,s:.032,r:.25},{m:'bolt',x:.1,y:-.22,s:.03,r:-.2},{m:'star',x:.2,y:.28,s:.02,r:.1}]
};
const G3={ok:typeof THREE!=='undefined'};
if(G3.ok){
 try{
 const R=new THREE.WebGLRenderer({antialias:true,alpha:true});
 R.setPixelRatio(Math.min(devicePixelRatio,2));
 const scene=new THREE.Scene();
 const cam=new THREE.PerspectiveCamera(32,1,.1,100);cam.position.set(0,0,20);
 scene.add(new THREE.HemisphereLight(0xffffff,0xb59cf0,.85));
 const dl=new THREE.DirectionalLight(0xffffff,.75);dl.position.set(4,8,10);scene.add(dl);
 const geo=new THREE.BoxGeometry(.9,.9,.9);
 const mat=new THREE.MeshStandardMaterial({roughness:.55,metalness:0});
 let objs=[],bits=[],host=null,t0=0,mx=0,my=0,running=false,visH=0,visW=0;
 const dummy=new THREE.Object3D(),col=new THREE.Color();
 function build(rows){
  const cells=[];const h=rows.length,w=Math.max(...rows.map(r=>r.length));
  rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.')for(let z=0;z<2;z++)cells.push({x:i-(w-1)/2,y:(h-1)/2-j,z:z-.5,c:PAL[ch],row:h-1-j})}));
  const im=new THREE.InstancedMesh(geo,mat,cells.length);
  cells.forEach((c,i)=>{im.setColorAt(i,col.setHex(c.c))});
  im.instanceColor.needsUpdate=true;
  const g=new THREE.Group();g.add(im);
  // print-bed glow plane
  const bed=new THREE.Mesh(new THREE.PlaneGeometry(w+2,2.6),new THREE.MeshBasicMaterial({color:0xd9ff53,transparent:true,opacity:.0,side:THREE.DoubleSide,depthWrite:false}));
  bed.rotation.x=-Math.PI/2;g.add(bed);
  return {g,im,cells,h,w,bed};
 }
 function load(name,el){
  objs.forEach(o=>{scene.remove(o.g);o.im.dispose()});bits.forEach(b=>scene.remove(b));objs=[];bits=[];
  host=el;el.appendChild(R.domElement);
  SCENES[name].forEach((d,k)=>{const o=build(MODELS[d.m]);Object.assign(o,d,{delay:.25+k*.45});scene.add(o.g);objs.push(o)});
  const bc=[0x9461ff,0xd9ff53,0xffffff,0x191720];
  for(let i=0;i<14;i++){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:bc[i%4],roughness:.5}));m.userData={fx:Math.random()*.9-.1,fy:Math.random()-.5,sp:.3+Math.random()*.6,ph:Math.random()*6,s:.18+Math.random()*.28};scene.add(m);bits.push(m)}
  t0=performance.now();size();
 }
 function size(){if(!host)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();visH=2*cam.position.z*Math.tan(cam.fov*Math.PI/360);visW=visH*cam.aspect}
 const ro=new ResizeObserver(size);
 const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
 const bounce=t=>{if(t<=0)return 0;if(t>=1)return 1;const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
 function frame(now){
  if(!running)return;requestAnimationFrame(frame);
  const t=reduce?99:(now-t0)/1000;
  const narrow=visW<visH*1.3;
  objs.forEach((o,k)=>{
   let unit=visH*o.s,px=o.x*visW,py=o.y*visH;
   if(narrow){unit=visW*o.s*1.1;px=(o.x-.22)*visW*1.5;py=-visH*.22+o.y*visH*.45}
   o.g.position.set(px+mx*(.4+k*.15),py+Math.sin(t*.9+k*2)*unit*.8+my*(.3+k*.1),k*.6);
   o.g.scale.setScalar(unit);
   o.g.rotation.set(.18+my*.04+Math.sin(t*.6+k)*.08,o.r+Math.sin(t*.5+k*1.7)*.35+mx*.05,o.r*.4);
   const lt=t-o.delay,rowDur=.11,total=o.h*rowDur+.6;
   for(let i=0;i<o.cells.length;i++){const c=o.cells[i];const pr=lt-c.row*rowDur-(c.z>0?.04:0);const e=bounce(pr/.45);
    dummy.position.set(c.x,c.y+(1-ease(pr/.45))*4,c.z);dummy.scale.setScalar(Math.max(.001,e));dummy.updateMatrix();o.im.setMatrixAt(i,dummy.matrix)}
   o.im.instanceMatrix.needsUpdate=true;
   const prog=Math.min(1,Math.max(0,lt/(o.h*rowDur)));
   o.bed.position.y=-o.h/2+prog*o.h;o.bed.material.opacity=lt>0&&lt<total?.55*(1-Math.max(0,(lt-o.h*rowDur)/.6)):0;
  });
  bits.forEach(b=>{const u=b.userData;b.position.set(narrow?(u.fx-.4)*visW:u.fx*visW*.55,(narrow?-.25+u.fy*.45:u.fy*.9)*visH+Math.sin(t*u.sp+u.ph)*.5,-2);b.rotation.set(t*u.sp,t*u.sp*.7,0);b.scale.setScalar(u.s*visH*.05*ease((t-.8)/.6))});
  R.render(scene,cam);
 }
 G3.show=(name,el)=>{load(name,el);ro.disconnect();ro.observe(el);if(!running){running=true;requestAnimationFrame(frame)}};
 G3.hide=()=>{running=false};
 G3.replay=()=>{t0=performance.now()};
 addEventListener('pointermove',e=>{if(!host)return;const r=host.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5)*1.2;my=-((e.clientY-r.top)/r.height-.5)*1.2},{passive:true});
 const vo=new IntersectionObserver(es=>es.forEach(e=>{if(e.target!==host)return;if(e.isIntersecting){if(!running){running=true;requestAnimationFrame(frame)}}else running=false}));
 $$('.hero .gl').forEach(g=>vo.observe(g));
 $$('.hero').forEach(h=>h.addEventListener('dblclick',()=>G3.replay()));
 }catch(err){G3.ok=false}
}


/* dark mode toggle */
{const r=document.documentElement,b=$('#modeBtn');
 const lab=()=>{const d=r.dataset.mode==='dark';b.setAttribute('aria-label',d?'Activar modo claro':'Activar modo oscuro');b.title=d?'Modo claro':'Modo oscuro'};lab();
 b.addEventListener('click',()=>{
  const next=r.dataset.mode==='dark'?'light':'dark';
  const apply=()=>{r.dataset.mode=next;lab();try{localStorage.setItem('capapop-mode',next)}catch(e){}};
  if(!document.startViewTransition||reduce){apply();return}
  const k=b.getBoundingClientRect(),x=k.left+k.width/2,y=k.top+k.height/2,rad=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  document.startViewTransition(apply).ready.then(()=>r.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${rad}px at ${x}px ${y}px)`]},{duration:650,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
 });}

/* ---------- router ---------- */
const VIEWS=['inicio','catalogo','carrito','entrega','personalizados','contacto'];
function route(){
 let v=location.hash.slice(1);if(!VIEWS.includes(v))v='inicio';
 $$('.view').forEach(el=>el.classList.remove('on','in'));
 const el=$('#v-'+v);el.classList.add('on');void el.offsetWidth;el.classList.add('in');
 $$('nav a').forEach(a=>a.classList.toggle('on',a.dataset.n===v));
 if(v==='inicio')renderHome();
 if(v==='catalogo')renderCat();
 if(v==='carrito')renderCart();
 if(v==='entrega')renderShip();
 const hero=el.querySelector('.hero');
 if(G3.ok){if(hero)G3.show(hero.dataset.scene,hero.querySelector('.gl'));else G3.hide()}
 scrollTo({top:0,behavior:'auto'});
 document.title=({inicio:'Capa Pop · Tienda 3D',catalogo:'Catálogo · Capa Pop',carrito:'Tu carrito · Capa Pop',entrega:'Datos de entrega · Capa Pop',personalizados:'Personalizados · Capa Pop',contacto:'Contacto · Capa Pop'})[v];
}
addEventListener('hashchange',route);
syncCount();route();
setTimeout(()=>document.body.classList.remove('intro'),1500);
}
