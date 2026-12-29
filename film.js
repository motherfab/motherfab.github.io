{
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,u)=>a+(b-a)*u;
// value on a line through the points [x, y, y2 ...]
const along=(K,x)=>{let i=1;while(i<K.length-1&&x>K[i][0])i++;const a=K[i-1],b=K[i],u=clamp((x-a[0])/(b[0]-a[0]),0,1);return a.slice(1).map((v,j)=>mix(v,b[j+1],u))};

// ---- the film: it starts by itself without sound and goes round; with sound it plays once, from the beginning
const box=$('#film'),cam=$('#cam'),film=$('#video'),keys={pause:$('#pause'),sound:$('#sound'),fill:$('#fill')},seek=$('#seek');
// AV1 where the device has a chip that decodes it, H.264 everywhere else
const source=navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="av01.0.08M.10"',width:1920,height:1080,bitrate:4e6,framerate:24}}).then(r=>r.powerEfficient?'media/av1/film.mp4':'media/film.mp4');
// on a tall window only part of the picture shows: where to look (0 left, 1 right) and how much of it (1 fills the height, 0 the whole width)
const LOOK=[[100,.5,1],[134,.47,1],[160,.37,1],[340,.4,1],[380,.5,1],[440,.42,1],[500,.45,1],[620,.5,1],[690,.5,1],[780,.5,1],[860,.52,1],[940,.46,1],[1000,.47,1],[1080,.62,1],[1160,.6,1],[1250,.5,1],[1350,.48,1],[1420,.5,1],[1700,.5,0],[1845,.5,0]];
function place(f){
  const W=box.clientWidth,H=box.clientHeight,whole=document.fullscreenElement===box;
  const[x,z]=along(LOOK,f),full=Math.max(W,H*16/9),tall=W/H<1.5;
  let w=full;
  if(tall)w=mix(W*1.02,Math.max(W,Math.min(full,H*.74*16/9)),z);
  if(whole)w=Math.min(W,H*16/9);
  const h=w*9/16,left=whole?(W-w)/2:clamp(W/2-x*w,W-w,0),top=whole?(H-h)/2:tall?Math.max(0,(H*.8-h)*.42):(H-h)/2;
  cam.style.width=w+'px';cam.style.height=h+'px';cam.style.transform=`translate(${left}px,${top}px)`;
  const m=tall&&h<H&&!whole?'linear-gradient(#0000,#000 9%,#000 84%,#0000)':'none';
  if(cam.m!==m){cam.m=m;cam.style.maskImage=m;cam.style.webkitMaskImage=m}
}

let near=true,stopped=calm,heard=false,idle=0;               // stopped: by the person, not because the film is out of sight
const say=(key,text)=>{key.ariaLabel=key.title=text};
const show=()=>{
  box.classList.toggle('still',film.paused);box.classList.toggle('hush',film.muted);box.classList.toggle('heard',heard);
  say(keys.pause,film.paused?'Play':'Pause');say(keys.sound,film.muted?'Sound on':'Sound off');say(keys.fill,document.fullscreenElement?'Leave full screen':'Full screen');
};
const play=()=>film.play().then(()=>film.classList.add('on'),()=>{});
const toggle=()=>{stopped=!film.paused;stopped?film.pause():play()};
// without sound the film goes round; with sound it plays once. The first time the sound goes on, it starts from the beginning
const listen=on=>{film.muted=!on;film.loop=!on;if(on&&!heard){heard=true;film.currentTime=0}if(on){stopped=false;play()}};
listen(false);show();source.then(s=>{film.src=s;if(!calm)play()});
['play','pause','volumechange'].forEach(e=>film.addEventListener(e,show));document.addEventListener('fullscreenchange',show);
keys.pause.addEventListener('click',toggle);
keys.sound.addEventListener('click',()=>listen(film.muted));
if(box.requestFullscreen&&!document.fullscreenEnabled)keys.fill.remove();
keys.fill.addEventListener('click',()=>document.fullscreenElement?document.exitFullscreen():box.requestFullscreen?box.requestFullscreen().catch(()=>{}):film.webkitEnterFullscreen());
cam.addEventListener('click',e=>{if(e.pointerType==='mouse')toggle()});
document.querySelectorAll('.again').forEach(k=>k.addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:'instant'});heard=false;listen(true)}));
$('#go').addEventListener('click',()=>box.nextElementSibling.scrollIntoView({behavior:calm?'auto':'smooth'}));
seek.addEventListener('input',()=>{film.currentTime=seek.value/1000*film.duration;film.classList.add('on')});
const stir=()=>{idle=performance.now();box.classList.remove('quiet')};['pointermove','pointerdown','keydown'].forEach(e=>addEventListener(e,stir));
film.addEventListener('ended',()=>{listen(false);stir();film.currentTime=0;if(!calm)play()});
new IntersectionObserver(([e])=>{const o=e.isIntersecting;if(o===near)return;near=o;if(o){if(!stopped)play();requestAnimationFrame(frame)}else film.pause()},{threshold:.15}).observe(box);
function frame(t){
  if(!near)return;const s=film.currentTime,u=s/film.duration*1000||0,full=!!document.fullscreenElement;
  place(s*24);box.classList.toggle('open',film.muted&&!full&&(s<7||!film.classList.contains('on')));
  seek.style.setProperty('--at',u/10+'%');if(!seek.matches(':active'))seek.value=u;
  if((!film.muted||full)&&!film.paused&&t-idle>2600&&!box.contains(document.activeElement?.closest(':focus-visible')))box.classList.add('quiet');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

}
