import * as THREE from 'three';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Loader ----------
const loader = document.querySelector('.page-loader');
const loaderBar = document.querySelector('.loader-line span');
const loaderPercent = document.querySelector('.loader-percent');
let progress = { value: 0 };

function finishLoader(){
  if (prefersReducedMotion) {
    loader?.remove();
    document.body.classList.add('loaded');
    return;
  }
  gsap.to(progress, {
    value: 100,
    duration: 1.15,
    ease: 'power2.inOut',
    onUpdate: () => {
      const n = Math.floor(progress.value);
      loaderPercent.textContent = String(n).padStart(3,'0');
      gsap.set(loaderBar,{scaleX:n/100});
    },
    onComplete: () => {
      const tl = gsap.timeline();
      tl.to('.loader-mark',{y:-30,opacity:0,duration:.45,ease:'power3.in'})
        .to('.loader-line,.loader-percent',{opacity:0,duration:.25},'<')
        .to(loader,{clipPath:'inset(0 0 100% 0)',duration:.9,ease:'power4.inOut'})
        .set(loader,{display:'none'})
        .add(() => initEntrance(),'-=.45');
    }
  });
}

// ---------- Splitting ----------
if (window.Splitting) Splitting();

// ---------- Smooth scroll ----------
let lenis;
if (!prefersReducedMotion && window.Lenis){
  lenis = new Lenis({
    autoRaf:false,
    duration:1.15,
    smoothWheel:true,
    anchors:true,
    syncTouch:false
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time)=>lenis.raf(time*1000));
  gsap.ticker.lagSmoothing(0);
}

gsap.registerPlugin(ScrollTrigger);

// ---------- Cursor ----------
const cursor = document.querySelector('.cursor');
const cursorDot = document.querySelector('.cursor-dot');
if (window.matchMedia('(pointer:fine)').matches){
  const cx = gsap.quickTo(cursor,'x',{duration:.45,ease:'power3'});
  const cy = gsap.quickTo(cursor,'y',{duration:.45,ease:'power3'});
  const dx = gsap.quickTo(cursorDot,'x',{duration:.12,ease:'power2'});
  const dy = gsap.quickTo(cursorDot,'y',{duration:.12,ease:'power2'});
  window.addEventListener('mousemove',(e)=>{
    cx(e.clientX-21); cy(e.clientY-21); dx(e.clientX-2.5); dy(e.clientY-2.5);
  });
  document.querySelectorAll('a,button,.tilt-card,.project-slide').forEach(el=>{
    el.addEventListener('mouseenter',()=>cursor.classList.add('is-hover'));
    el.addEventListener('mouseleave',()=>cursor.classList.remove('is-hover'));
  });
}

// ---------- Magnetic UI ----------
document.querySelectorAll('.magnetic').forEach(el=>{
  if (!window.matchMedia('(pointer:fine)').matches) return;
  el.addEventListener('mousemove',(e)=>{
    const r = el.getBoundingClientRect();
    const x = e.clientX-r.left-r.width/2;
    const y = e.clientY-r.top-r.height/2;
    gsap.to(el,{x:x*.22,y:y*.22,duration:.35,ease:'power2.out'});
  });
  el.addEventListener('mouseleave',()=>gsap.to(el,{x:0,y:0,duration:.55,ease:'elastic.out(1,.45)'}));
});

// ---------- Menu ----------
const menuButton = document.querySelector('.menu-toggle');
const menuPanel = document.querySelector('.menu-panel');
let menuOpen = false;

function toggleMenu(force){
  menuOpen = typeof force === 'boolean' ? force : !menuOpen;
  document.body.classList.toggle('menu-open',menuOpen);
  menuButton.classList.toggle('active',menuOpen);
  menuButton.setAttribute('aria-expanded',String(menuOpen));
  menuPanel.setAttribute('aria-hidden',String(!menuOpen));
  if (lenis) menuOpen ? lenis.stop() : lenis.start();
  if(menuOpen){
    gsap.set(menuPanel,{visibility:'visible'});
    const tl=gsap.timeline();
    tl.to(menuPanel,{clipPath:'inset(0 0 0% 0)',duration:.7,ease:'power4.inOut'})
      .fromTo('.menu-link',{y:45,opacity:0},{y:0,opacity:1,stagger:.055,duration:.55,ease:'power3.out'},'-=.25');
  } else {
    gsap.to(menuPanel,{clipPath:'inset(0 0 100% 0)',duration:.58,ease:'power4.inOut',onComplete:()=>gsap.set(menuPanel,{visibility:'hidden'})});
  }
}
menuButton.addEventListener('click',()=>toggleMenu());
document.querySelectorAll('.menu-link').forEach(link=>link.addEventListener('click',()=>toggleMenu(false)));

// ---------- Header + scroll progress ----------
const header = document.querySelector('.site-header');
const progressBar = document.querySelector('.scroll-progress span');
window.addEventListener('scroll',()=>{
  header.classList.toggle('scrolled',window.scrollY>30);
  const max = document.documentElement.scrollHeight-innerHeight;
  gsap.set(progressBar,{scaleX:max>0?window.scrollY/max:0});
},{passive:true});

// ---------- Three.js hero ----------
const canvas = document.querySelector('#webgl');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,100);
camera.position.set(0,0,6.4);
const renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const group = new THREE.Group();
scene.add(group);

const geometry = new THREE.IcosahedronGeometry(1.7,5);
const material = new THREE.MeshPhysicalMaterial({
  color:0x171923,
  roughness:.22,
  metalness:.72,
  transmission:.08,
  clearcoat:1,
  clearcoatRoughness:.18,
  iridescence:1,
  iridescenceIOR:1.35,
  iridescenceThicknessRange:[150,700]
});
const mesh = new THREE.Mesh(geometry,material);
mesh.position.set(2.15,.2,0);
group.add(mesh);

const wire = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.76,2),
  new THREE.MeshBasicMaterial({color:0x8389a8,wireframe:true,transparent:true,opacity:.085})
);
wire.position.copy(mesh.position);
group.add(wire);

const ringMat = new THREE.MeshBasicMaterial({color:0xc8ff3d,transparent:true,opacity:.17,side:THREE.DoubleSide});
for(let i=0;i<3;i++){
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.12+i*.22,.006,8,160),ringMat.clone());
  ring.rotation.set(Math.PI/2+i*.25,.2*i,.35*i);
  ring.position.copy(mesh.position);
  group.add(ring);
}

scene.add(new THREE.AmbientLight(0xffffff,1.15));
const lightA = new THREE.PointLight(0x8f73ff,18,12); lightA.position.set(3,2.5,4); scene.add(lightA);
const lightB = new THREE.PointLight(0x5de5ff,14,10); lightB.position.set(-3,-1,3); scene.add(lightB);
const lightC = new THREE.PointLight(0xc8ff3d,8,8); lightC.position.set(1,-3,2); scene.add(lightC);

// star field
const starGeo = new THREE.BufferGeometry();
const starCount = 900;
const positions = new Float32Array(starCount*3);
for(let i=0;i<starCount;i++){
  positions[i*3]=(Math.random()-.5)*18;
  positions[i*3+1]=(Math.random()-.5)*11;
  positions[i*3+2]=(Math.random()-.5)*8-1;
}
starGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
const stars = new THREE.Points(starGeo,new THREE.PointsMaterial({size:.012,color:0xffffff,transparent:true,opacity:.44}));
scene.add(stars);

const mouse={x:0,y:0};
window.addEventListener('pointermove',(e)=>{
  mouse.x=(e.clientX/innerWidth-.5)*2;
  mouse.y=(e.clientY/innerHeight-.5)*2;
},{passive:true});

const clock=new THREE.Clock();
function render(){
  const t=clock.getElapsedTime();
  if(!prefersReducedMotion){
    mesh.rotation.x=t*.13+mouse.y*.12;
    mesh.rotation.y=t*.17+mouse.x*.16;
    wire.rotation.x=-t*.09;
    wire.rotation.y=t*.11;
    stars.rotation.y=t*.007;
    group.rotation.z=Math.sin(t*.32)*.035;
  }
  renderer.render(scene,camera);
  requestAnimationFrame(render);
}
render();

window.addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
});

if(innerWidth<760){
  mesh.position.set(1.2,.2,0); wire.position.copy(mesh.position);
  group.children.filter(o=>o.geometry?.type==='TorusGeometry').forEach(r=>r.position.copy(mesh.position));
  camera.position.z=7.1;
}

// ---------- Animations ----------
function initEntrance(){
  if(prefersReducedMotion) return;
  const chars = document.querySelectorAll('.hero-title .char');
  gsap.fromTo(chars,{y:'110%'},{y:'0%',duration:1.05,stagger:.011,ease:'power4.out'});
  gsap.fromTo('.reveal-up',{y:22,opacity:0},{y:0,opacity:1,duration:.75,stagger:.09,ease:'power3.out',delay:.18});
  gsap.fromTo(group.scale,{x:.5,y:.5,z:.5},{x:1,y:1,z:1,duration:1.4,ease:'expo.out'});
}

if(prefersReducedMotion) finishLoader(); else window.addEventListener('load',finishLoader,{once:true});

if(!prefersReducedMotion){
  document.querySelectorAll('.display-copy,.contact-title').forEach(title=>{
    const chars=title.querySelectorAll('.char');
    gsap.from(chars,{y:'115%',opacity:0,duration:.9,stagger:.007,ease:'power4.out',scrollTrigger:{trigger:title,start:'top 82%'}});
  });

  gsap.utils.toArray('.reveal-card').forEach((card,i)=>{
    gsap.from(card,{y:70,opacity:0,scale:.97,duration:.9,delay:(i%2)*.06,ease:'power3.out',scrollTrigger:{trigger:card,start:'top 88%'}});
  });

  gsap.to(group.rotation,{y:1.25,x:.28,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.2}});
  gsap.to(group.position,{y:-.8,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.2}});

  gsap.utils.toArray('.manifesto-line').forEach((line,i)=>{
    gsap.fromTo(line,{x:i===1?'10vw':'-10vw'},{x:i===1?'-2vw':'2vw',ease:'none',scrollTrigger:{trigger:'.manifesto',start:'top bottom',end:'bottom top',scrub:1.2}});
  });

  gsap.to('.manifesto-orb',{scale:1.45,opacity:.55,ease:'none',scrollTrigger:{trigger:'.manifesto',start:'top bottom',end:'bottom top',scrub:true}});

  document.querySelectorAll('.process-item').forEach((item,i)=>{
    gsap.from(item,{x:i%2?-25:25,opacity:0,duration:.65,ease:'power3.out',scrollTrigger:{trigger:item,start:'top 90%'}});
  });
}

// ---------- Counters ----------
document.querySelectorAll('[data-count]').forEach(el=>{
  const target=Number(el.dataset.count);
  const obj={n:0};
  gsap.to(obj,{n:target,duration:1.8,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 90%',once:true},onUpdate:()=>el.textContent=Math.round(obj.n)});
});

// ---------- Swiper ----------
const swiper = new Swiper('.work-swiper',{
  slidesPerView:'auto',
  spaceBetween:14,
  speed:900,
  grabCursor:true,
  freeMode:{enabled:true,sticky:false,momentumRatio:.65},
  mousewheel:{forceToAxis:true,releaseOnEdges:true},
  scrollbar:{el:'.swiper-scrollbar',draggable:true},
  on:{
    slideChange(s){
      document.querySelector('.current-slide').textContent=String(s.realIndex+1).padStart(2,'0');
    }
  }
});

// ---------- Tilt ----------
if(window.VanillaTilt && window.matchMedia('(pointer:fine)').matches && !prefersReducedMotion){
  VanillaTilt.init(document.querySelectorAll('.tilt-card'),{
    max:5,
    speed:700,
    perspective:1200,
    scale:1.008,
    glare:true,
    'max-glare':.08
  });
}

// ---------- Demo switch interaction ----------
document.querySelector('.demo-switch')?.addEventListener('click',(e)=>e.currentTarget.classList.toggle('active'));

// ---------- Visibility performance ----------
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) renderer.setAnimationLoop(null);
});
