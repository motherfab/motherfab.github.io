if(document.querySelector('#ring')){
const $=q=>document.querySelector(q),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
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

}
if(document.querySelector('.sea')){
const $=q=>document.querySelector(q),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// ---- one light over thousands of robots: it follows the pointer, or wanders by itself
const sea=$('.sea'),night=$('#night');let lx=.62,ly=.68,tx=lx,ty=ly,held=0,seaOn=false;
const point=e=>{const r=sea.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;held=performance.now()};
sea.addEventListener('pointermove',point);sea.addEventListener('pointerdown',point);
new IntersectionObserver(E=>{const o=E[0].isIntersecting;if(o&&!seaOn&&!calm){seaOn=true;requestAnimationFrame(drift)}seaOn=o}).observe(sea);
function drift(t){
  if(!seaOn)return;if(t-held>2600){tx=.5+.34*Math.sin(t/3900);ty=.74+.1*Math.sin(t/2700+1)}
  lx+=(tx-lx)*.06;ly+=(ty-ly)*.06;night.style.setProperty('--x',lx*100+'%');night.style.setProperty('--y',ly*100+'%');requestAnimationFrame(drift);
}

}
