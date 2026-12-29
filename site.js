{
const all=(q,o=document)=>[...o.querySelectorAll(q)],$=(q,o=document)=>o.querySelector(q);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const seen=(el,f,o={})=>new IntersectionObserver(E=>f(E[E.length-1].isIntersecting),o).observe(el);

// ---- words made of the four parts; each piece comes from the side it belongs to and lands orange
const PART=['M-18 18A36 36 0 0 1 18 -18V-2A20 20 0 0 0 -2 18z',...[36,76,116].map(n=>`M${-n/2} -8h${n}v16h${-n}z`)];
const at=(x,y,r)=>`translate(${x}px,${y}px) rotate(${r}deg)`;
const side=(w,[l,k,x,y,r])=>k===0?[[-.7,-.7],[.7,-.7],[.7,.7],[-.7,.7]][r/90]:r===0?y<20?[0,-1]:y>80?[0,1]:[1,0]:Math.abs(x-w.mid[l])<12?y<30?[0,-1]:[0,1]:y<0?[0,-1]:x<w.mid[l]?[-1,0]:[1,0];
all('.word').forEach(el=>{
  const w=WORDS[el.dataset.word];el.innerHTML=`<svg viewBox="0 ${w.top} ${w.w} ${w.h}" aria-hidden="true">${w.p.map(([,k,x,y,r])=>`<path d="${PART[k]}" style="transform:${at(x,y,r)}"/>`).join('')}</svg>`;
  if(calm)return;
  const P=all('path',el);el.style.visibility='hidden';let done=false;
  seen(el,on=>{
    if(!on||done)return;done=true;el.style.visibility='';let t=0;const ink=getComputedStyle(el).color;
    w.p.map((p,i)=>[p[0]*1000+p[2]-p[3]*.25,i]).sort((a,b)=>a[0]-b[0]).forEach(([,i],n)=>{const[,,x,y,r]=w.p[i],[a,b]=side(w,w.p[i]);
      P[i].animate([{transform:at(x+a*120,y+b*120,r)},{transform:at(x,y,r)}],{duration:420,delay:t,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
      P[i].animate([{opacity:0},{opacity:1}],{duration:130,delay:t,fill:'backwards'});
      P[i].animate([{fill:'#ff542c'},{fill:'#ff542c',offset:.3},{fill:ink}],{duration:850,delay:t,easing:'ease-in-out',fill:'backwards'});
      t+=52*.92**n+7});
  },{threshold:.55});
});

// ---- the links on top: light on dark pictures, dark on light ones; gone while reading down, back when going up
const nav=$('nav'),tones=all('[data-tone]');let last=scrollY;
function tone(){
  let t=document.body.classList.contains('dark')?'dark':'light';for(const s of tones){const r=s.getBoundingClientRect();if(r.top<=34&&r.bottom>34)t=s.dataset.tone}
  nav.classList.toggle('on-dark',t==='dark');if(Math.abs(scrollY-last)>6){nav.classList.toggle('away',scrollY>last&&scrollY>90);last=scrollY}}
addEventListener('scroll',tone,{passive:true});addEventListener('resize',tone);tone();

// ---- how far a section has been scrolled through, 0 to 1
const through=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight))};
const caps=(el,u)=>{const h=$('.title[data-fade]',el);if(h)h.style.opacity=1-clamp((u-.06)/.2);all('.cap',el).forEach(c=>c.classList.toggle('on',u>=+(c.dataset.from||0)&&u<=+(c.dataset.to||1)))};
// runs f(progress) on every picture while the section is on the screen, a little behind the finger
function follow(el,f,soft=.16){
  let on=false,u=null;const step=()=>{if(!on)return;const v=through(el);u=u===null||calm?v:Math.abs(v-u)<.0004?v:u+(v-u)*soft;f(u);requestAnimationFrame(step)};
  seen(el,o=>{if(o&&!on){on=true;requestAnimationFrame(step)}on=o},{rootMargin:'10% 0px'})}

// ---- a run of pictures on a canvas; coarse ones first, so that there is always something to show
class Run{
  constructor(canvas,path,n,fit='cover',x=.5,y=.5){Object.assign(this,{canvas,path,n,fit,x,y,I:[],k:-1,want:0,wide:1});this.g=canvas.getContext('2d')}
  load(){
    if(this.busy)return;this.busy=true;const order=[0,this.n-1],has=new Set(order);
    for(let s=this.n/2;s>=.5;s/=2)for(let i=s;i<this.n;i+=s){const k=Math.round(i);if(k<this.n&&!has.has(k)){has.add(k);order.push(k)}}
    let j=0;const more=()=>{if(j>=order.length)return;const k=order[j++],im=new Image;im.src=`${this.path}${String(k).padStart(2,'0')}.webp`;
      im.decode().then(()=>{this.I[k]=im;if(this.k<0||Math.abs(k-this.want)<Math.abs(this.k-this.want))this.draw(this.want,true)},()=>{}).finally(more)};
    for(let i=0;i<6;i++)more()}
  draw(want,force){
    this.want=want;let k=-1,d=1e9;this.I.forEach((im,i)=>{const e=Math.abs(i-want);if(e<d){d=e;k=i}});if(k<0)return;
    const c=this.canvas,q=Math.min(2,devicePixelRatio||1),W=Math.round(c.clientWidth*q),H=Math.round(c.clientHeight*q);
    if(k===this.k&&c.width===W&&c.height===H&&!force)return;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    const im=this.I[k],s=this.fit==='cover'?Math.max(W/im.width,H/im.height):Math.min(W/im.width*(W<H?this.wide:1),H/im.height),w=im.width*s,h=im.height*s;
    this.g.clearRect(0,0,W,H);this.g.drawImage(im,(W-w)*this.x,(H-h)*this.y,w,h);this.k=k;c.dataset.shown=k}}
all('.seq').forEach(el=>{
  const d=el.dataset;if(!d.path)return;const tall=innerWidth/innerHeight<.8&&d.tall;
  const r=new Run($('canvas',el),tall||d.path,+d.n,tall?'cover':d.fit||'cover',+(d.x||.5),+(d.y||.5));r.wide=+(d.wide||1);if(innerWidth<innerHeight&&d.wide)r.fit='contain';
  seen(el,o=>o&&r.load(),{rootMargin:'160% 0px'});
  const a=+(d.start||.04),b=+(d.end||.86);follow(el,u=>{r.draw(Math.round(clamp((u-a)/(b-a))*(r.n-1)));caps(el,u)})});

// ---- films without sound: AV1 where a chip decodes it, H.264 elsewhere; they run only while they can be seen
const av1=navigator.mediaCapabilities?navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="av01.0.08M.10"',width:1920,height:1080,bitrate:4e6,framerate:24}}).then(r=>r.powerEfficient,()=>false):Promise.resolve(false);
all('video[data-film]').forEach(v=>{
  v.muted=true;let near=false;const go=()=>{if(near&&!calm&&v.src)v.play().catch(()=>{})};
  seen(v,async o=>{if(o&&!v.src){const a=await av1;v.src='media/'+(a?'av1/':'')+v.dataset.film+'.mp4';if(calm)v.controls=true;go()}},{rootMargin:'120% 0px'});
  seen(v,o=>{near=o;o?go():v.pause()},{threshold:.1})});

// ---- notes beside a tall picture
all('.note').forEach(n=>seen(n,o=>n.classList.toggle('on',o||calm),{rootMargin:'-12% 0px -18% 0px'}));

// ---- the shell turns clear from the top down
all('.wipe').forEach(el=>{const b=$('.b',el),line=$('.line',el);follow(el,u=>{
  const v=clamp((u-.12)/.62),r=b.getBoundingClientRect();b.style.clipPath=`inset(0 0 ${(1-v)*100}% 0)`;line.style.top=r.top+r.height*v-$('.stick',el).getBoundingClientRect().top+'px';line.style.opacity=v>.002&&v<.998?1:0;caps(el,u)})});

// ---- the robot that can be turned
all('.spin').forEach(el=>{
  const r=new Run($('canvas',el),el.dataset.path,+el.dataset.n,'contain');let a=0,v=calm?0:.085,held=false,x=0,on=false;seen(el,o=>o&&r.load(),{rootMargin:'120% 0px'});
  const step=()=>{if(!on)return;if(!held){a+=v;v+=((el.touched||calm?0:.085)-v)*.05}r.draw(((Math.round(a)%r.n)+r.n)%r.n);requestAnimationFrame(step)};
  seen(el,o=>{if(o&&!on){on=true;requestAnimationFrame(step)}on=o});
  el.addEventListener('pointerdown',e=>{held=true;el.touched=true;x=e.clientX;v=0;el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!held)return;const d=(e.clientX-x)/el.clientWidth*r.n*.62;x=e.clientX;a+=d;v=d});
  ['pointerup','pointercancel'].forEach(k=>el.addEventListener(k,()=>held=false));
  el.addEventListener('keydown',e=>{const d={ArrowLeft:-2,ArrowRight:2}[e.key];if(d){el.touched=true;v=0;a+=d;e.preventDefault()}})});

// ---- the line of machines goes past
all('.strip').forEach(el=>{const im=$('img',el);follow(el,u=>{im.style.transform=`translate3d(${(innerWidth*.06)-(im.clientWidth-innerWidth*.88)*u}px,0,0)`;caps(el,u)})});

// ---- one robot, followed through the factory
all('.plan').forEach(el=>{
  const map=$('.map',el),hole=$('.hole',map),B=all('.steps button',el);let auto=0;
  const show=(b,by)=>{const[x,y,w,h]=b.dataset.at.split(',').map(Number);Object.assign(hole.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});map.classList.add('on');B.forEach(q=>q.setAttribute('aria-pressed',q===b));if(by)clearInterval(auto),auto=-1};
  B.forEach(b=>{b.addEventListener('click',()=>show(b,1));b.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&show(b,1))});
  seen(map,o=>{if(o&&!auto&&!calm){let i=0;show(B[0]);auto=setInterval(()=>show(B[++i%B.length]),2600)}},{threshold:.45})});
}
