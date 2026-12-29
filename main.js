{
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,u)=>a+(b-a)*u;
// value on a line through the points [x, y, y2 ...]
const along=(K,x)=>{let i=1;while(i<K.length-1&&x>K[i][0])i++;const a=K[i-1],b=K[i],u=clamp((x-a[0])/(b[0]-a[0]),0,1);return a.slice(1).map((v,j)=>mix(v,b[j+1],u))};

// ---- the film, 24 pictures a second, in pieces that each hold pictures a to b
const PIECES=[
  {src:'media/one.mp4',a:100,b:676,size:8.6e6,cam:'#cam'},
  {src:'media/two.mp4',a:676,b:1376,size:13e6,cam:'#cam'},
  {src:'media/three.mp4',a:1376,b:1700,size:9.4e6,cam:'#cam'},
  {src:'media/dark.mp4',a:1690,b:1845,size:2.1e6,cam:'#cam2'}];
// a phone gets a lighter copy of the same pieces
if(Math.min(innerWidth,innerHeight)<=600)PIECES.forEach((p,i)=>{p.src=p.src.replace('media/','media/small-');p.size=[4.46e6,6.79e6,5e6,.97e6][i]});
// scrolled heights of the window -> picture of the film
const WAY=[[0,100],[.7,150],[2.3,365],[3.7,560],[4.6,676],[6.1,930],[7.9,1250],[8.5,1366],[10.3,1580],[11.1,1700],[12,1700]];
const WAY2=[[0,1700],[.15,1712],[1.9,1829],[2.05,1845],[3.2,1845]];
// on a tall window only part of the picture shows: where to look (0 left, 1 right) and how much of it (1 fills the height, 0 the whole width)
const LOOK=[[100,.5,1],[134,.47,1],[160,.37,1],[340,.4,1],[380,.5,1],[440,.42,1],[500,.45,1],[620,.5,1],[690,.5,1],[780,.5,1],[860,.52,1],[940,.46,1],[1000,.47,1],[1080,.62,1],[1160,.6,1],[1250,.5,1],[1350,.48,1],[1420,.5,1],[1700,.5,0],[1845,.5,0]];
const MOMENTS=[100,290,620,800,1300,1500,1698];               // pictures that also exist as stills, one for each sentence

async function load(p){
  if(p.on||calm)return;p.on=true;
  try{
    const r=await fetch(p.src);if(!r.ok)throw 0;
    const R=r.body.getReader(),parts=[];let n=0;
    for(;;){const{done,value}=await R.read();if(done)break;parts.push(value);n+=value.length;p.got=Math.min(1,n/p.size);tell()}
    const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';
    v.addEventListener('loadeddata',()=>{v.play().then(()=>v.pause()).catch(()=>{});p.v=v},{once:true});
    v.addEventListener('seeked',()=>{p.ok=true});
    v.src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));$(p.cam).append(v);
  }catch{p.on=false}
}
const go=$('#go');
function tell(){const g=PIECES[0].got??0;go.style.setProperty('--got',g*100+'%');go.lastChild.textContent=g<1&&!calm?`Loading ${Math.round(g*100)}%`:'Scroll'}
(async()=>{for(const p of PIECES)await load(p)})();

function aim(p,f){                                              // puts a piece on picture f; one jump at a time
  if(!p.v||p.v.seeking)return;
  const t=(clamp(f,p.a,p.b)-p.a+.5)/24;
  if(Math.abs(p.v.currentTime-t)>.02||!p.ok)p.v.currentTime=t;
}
function place(cam,f,W,H){
  const[x,z]=along(LOOK,f),full=Math.max(W,H*16/9),tall=W/H<1.5;
  let w=full;
  if(tall)w=mix(W*1.02,Math.max(W,Math.min(full,H*.74*16/9)),z);
  const h=w*9/16,left=clamp(W/2-x*w,W-w,0),top=tall?Math.max(0,(H*.8-h)*.42):(H-h)/2;
  cam.style.width=w+'px';cam.style.height=h+'px';cam.style.transform=`translate(${left}px,${top}px)`;
  const m=tall&&h<H?'linear-gradient(#0000,#000 9%,#000 84%,#0000)':'none';
  if(cam.m!==m){cam.m=m;cam.style.maskImage=m;cam.style.webkitMaskImage=m}
}

// ---- first part: one robot, two lights, every light
const build=$('#build'),cam=$('#cam'),still=$('#still'),intro=$('#intro'),says=all('#build .say'),lamps=$('#lamps');
const START=says.map((s,i)=>i?+s.dataset.from:100);
const scrollOf=f=>{let i=1;while(i<WAY.length-1&&f>WAY[i][1])i++;const a=WAY[i-1],b=WAY[i];return mix(a[0],b[0],(f-a[1])/(b[1]-a[1]))};
const jump=k=>{const f=k?MOMENTS[k]-40:100;scrollTo({top:build.offsetTop+(k?scrollOf(f):0)*innerHeight,behavior:calm?'auto':'smooth'})};
lamps.innerHTML=says.map((s,i)=>`<button type="button" aria-label="${s.textContent}"><i></i></button>`).join('');
[...lamps.children].forEach((b,i)=>b.addEventListener('click',()=>jump(i)));
go.addEventListener('click',()=>jump(1));
const light=()=>intro.play().catch(()=>intro.classList.remove('on'));
if(calm)intro.remove();else{intro.classList.add('on');intro.addEventListener('error',()=>intro.classList.remove('on'))}

// ---- the opening: the word is put together, fades, and the robot comes out of the dark
const born=$('#born'),state=document.documentElement.classList;
if(!state.contains('opening')||scrollY>40){state.remove('opening');born.remove();if(!calm)light()}
else{
  const wait=[],then=(f,ms)=>wait.push(setTimeout(f,ms)),HINTS=['wheel','touchmove','keydown','pointerdown','scroll'];
  let done=false;
  const end=()=>{if(done)return;done=true;wait.forEach(clearTimeout);HINTS.forEach(h=>removeEventListener(h,skip));if(!state.contains('lit'))light();state.remove('opening','lit')};
  const skip=()=>{if(done)return;end();born.animate([{opacity:1},{opacity:0}],{duration:250,fill:'forwards'}).finished.then(()=>born.remove())};
  const t=placeWord(drawWord(born))+130;
  then(()=>born.animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease-in',fill:'forwards'}),t);
  then(()=>{state.add('lit');light()},t+200);
  then(()=>{end();born.remove()},t+640);
  HINTS.forEach(h=>addEventListener(h,skip,{passive:true}));
}

let f1=100,f2=1700,was=0,shown=-1;
const dark=$('#dark'),cam2=$('#cam2'),last=$('#last');
const soften=(now,to,dt)=>calm||Math.abs(to-now)>420?to:now+(to-now)*(1-Math.exp(-dt*7));
function frame(t){
  const dt=Math.min(.1,(t-was)/1000);was=t;const W=document.documentElement.clientWidth,H=innerHeight;
  const a=build.getBoundingClientRect(),b=dark.getBoundingClientRect();
  if(a.bottom>-H){
    f1=soften(f1,along(WAY,-a.top/H)[0],dt);place(cam,f1,W,H);
    const here=PIECES.slice(0,3).find(p=>f1<=p.b)||PIECES[2],first=f1<100.6;
    PIECES.slice(0,3).forEach(p=>aim(p,f1));
    if(!here.on)load(here);
    PIECES.slice(0,3).forEach(p=>p.v?.classList.toggle('on',p===here&&!!p.ok&&!(first&&!calm)));
    if(!calm)intro.style.opacity=first||(here===PIECES[0]&&!here.ok&&f1<135)?1:0;
    const k=START.filter(s=>f1>=s-1).length-1;
    if(k!==shown){shown=k;still.src=`media/s${Math.max(0,k)}.webp`}
    says.forEach(s=>s.classList.toggle('on',f1>=+s.dataset.from&&f1<=+s.dataset.to));
    [...lamps.children].forEach((l,i)=>l.classList.toggle('lit',f1>=START[i]-1));
    go.classList.toggle('off',f1>112);
  }
  if(b.top<H*1.5&&b.bottom>-H){
    f2=soften(f2,along(WAY2,-b.top/H)[0],dt);place(cam2,1700,W,H);const p=PIECES[3];
    if(!p.on)load(p);aim(p,f2);p.v?.classList.toggle('on',!!p.ok);
    cam2.style.opacity=calm?clamp((1829-f2)/100,0,1):1;last.classList.toggle('on',f2>1716);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- short clips run while they are in sight
const seen=new IntersectionObserver(E=>E.forEach(e=>{const v=e.target;if(e.isIntersecting&&!calm){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}),{threshold:.2});
all('.three video').forEach(v=>seen.observe(v));

// ---- a light runs round the ring; it passes behind the robot, the machine and the motor
const ring=$('#ring'),pc=$('#pulse'),g=pc.getContext('2d'),name={robots:100,machines:-5,parts:195};
const C=[.15,-12.6,7.2],F=[0,.8922,-.4516],U=[0,.4516,.8922];
const spot=a=>{const r=a*Math.PI/180,d=[2.9*Math.cos(r)-C[0],2.9*Math.sin(r)-C[1],.012-C[2]],z=d[1]*F[1]+d[2]*F[2];return[.5+d[0]/z*47/36,.5-(d[1]*U[1]+d[2]*U[2])/z*47/36*16/9]};
const HID=[[94,108],[-36,43],[157,184],[206,227]];
const free=a=>{a=((a+36)%360+360)%360-36;let v=1;for(const[l,h]of HID)v=Math.min(v,clamp(Math.max(l-a,a-h)/3+.0,0,1));return v};
let ringOn=false,turn=0,rt=0;
new IntersectionObserver(E=>{const o=E[0].isIntersecting;if(o&&!ringOn&&!calm){ringOn=true;rt=performance.now();requestAnimationFrame(run)}ringOn=o}).observe(ring);
function run(t){
  if(!ringOn)return;const dt=Math.min(.1,(t-rt)/1000);rt=t;turn=(turn+dt*52)%360;
  const w=pc.clientWidth,h=pc.clientHeight,q=Math.min(2,devicePixelRatio||1);if(pc.width!==Math.round(w*q)){pc.width=Math.round(w*q);pc.height=Math.round(h*q)}
  g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';g.lineCap='round';
  const head=100-turn;
  for(let i=0;i<46;i++){const a=head+i*1.1,b=a+1.1,k=(1-i/46)**2*free(a);if(k<.01)continue;const[x,y]=spot(a),[u,v]=spot(b);g.strokeStyle=`rgba(255,226,196,${k})`;g.lineWidth=w*.0032;g.beginPath();g.moveTo(x*w,y*h);g.lineTo(u*w,v*h);g.stroke()}
  const k=free(head),[x,y]=spot(head);if(k>.01){const R=w*.045,s=g.createRadialGradient(x*w,y*h,0,x*w,y*h,R);s.addColorStop(0,`rgba(255,240,222,${.95*k})`);s.addColorStop(.12,`rgba(255,150,96,${.5*k})`);s.addColorStop(1,'rgba(255,84,44,0)');g.fillStyle=s;g.fillRect(x*w-R,y*h-R,2*R,2*R)}
  for(const n in name){const d=Math.abs(((head-name[n])%360+540)%360-180);ring.querySelector('.'+n).classList.toggle('on',d<48)}
  requestAnimationFrame(run);
}

// ---- one light over thousands of robots: it follows the pointer, or wanders by itself
const sea=$('.sea'),night=$('#night');let lx=.62,ly=.68,tx=lx,ty=ly,held=0,seaOn=false;
const point=e=>{const r=sea.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;held=performance.now()};
sea.addEventListener('pointermove',point);sea.addEventListener('pointerdown',point);
new IntersectionObserver(E=>{const o=E[0].isIntersecting;if(o&&!seaOn&&!calm){seaOn=true;requestAnimationFrame(drift)}seaOn=o}).observe(sea);
function drift(t){
  if(!seaOn)return;if(t-held>2600){tx=.5+.34*Math.sin(t/3900);ty=.74+.1*Math.sin(t/2700+1)}
  lx+=(tx-lx)*.06;ly+=(ty-ly)*.06;night.style.setProperty('--x',lx*100+'%');night.style.setProperty('--y',ly*100+'%');requestAnimationFrame(drift);
}

// ---- the film with its sound
const theatre=$('#theatre'),film=$('#film');
all('[data-film]').forEach(b=>b.addEventListener('click',()=>{if(!film.src)film.src='media/film.mp4';theatre.showModal();film.play().catch(()=>{})}));
$('#shut').addEventListener('click',()=>theatre.close());theatre.addEventListener('close',()=>film.pause());

// ---- links inside the page
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const y=a.hash==='#top'?0:$(a.hash).getBoundingClientRect().top+scrollY;scrollTo({top:y,behavior:calm||Math.abs(y-scrollY)>innerHeight*3?'auto':'smooth'})}));
}
