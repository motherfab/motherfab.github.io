// The word mother: 34 pieces of 4 parts, placed one after the other when the word comes into view.
// each piece: letter, part (0 the bend, 1 to 3 the bars), middle x, middle y, turn
const PIECES=[[0,0,18,18,0],[0,2,8,78,90],[0,1,58,8,0],[0,3,88,58,90],[0,1,118,8,0],[0,0,158,18,90],[0,2,168,78,90],[1,0,220,18,0],[1,1,260,8,0],[1,0,300,18,90],[1,1,210,58,90],[1,1,310,58,90],[1,0,220,98,270],[1,1,260,108,0],[1,0,300,98,180],[2,1,354,8,0],[2,3,384,18,90],[2,1,414,8,0],[2,0,394,98,270],[3,2,458,-2,90],[3,2,458,78,90],[3,1,488,8,0],[3,0,528,18,90],[3,2,538,78,90],[4,0,590,18,0],[4,1,630,8,0],[4,0,670,18,90],[4,1,580,58,90],[4,2,650,48,0],[4,0,590,98,270],[4,2,650,108,0],[5,0,732,18,0],[5,2,722,78,90],[5,1,772,8,0]];
const PART=['M-18 18A36 36 0 0 1 18 -18V-2A20 20 0 0 0 -2 18z',...[36,76,116].map(n=>`M${-n/2} -8h${n}v16h${-n}z`)];
const MIDDLE=[88,260,376,490,622,744];                          // of each letter
const at=(x,y,r)=>`translate(${x}px,${y}px) rotate(${r}deg)`;
function drawWord(box){
  box.innerHTML=`<svg viewBox="0 -40 790 156">${PIECES.map(([,k,x,y,r])=>`<path d="${PART[k]}" style="transform:${at(x,y,r)}"/>`).join('')}</svg>`;
  return[...box.querySelectorAll('path')]}
// the side a piece comes from: away from the middle of its own letter
function side([l,k,x,y,r]){
  if(k===0)return[[-.7,-.7],[.7,-.7],[.7,.7],[-.7,.7]][r/90];
  if(r===0)return y<20?[0,-1]:y>80?[0,1]:[1,0];
  if(Math.abs(x-MIDDLE[l])<12)return y<30?[0,-1]:[0,1];
  return y<20?[0,-1]:x<MIDDLE[l]?[-1,0]:[1,0]}
// left to right, faster and faster; each piece lands orange and cools down. Gives back how long it takes
function placeWord(paths){
  let t=0;const order=PIECES.map((p,i)=>[p[0]*1000+p[2]-p[3]*.25,i]).sort((a,b)=>a[0]-b[0]);
  order.forEach(([,i],n)=>{const p=paths[i],[,,x,y,r]=PIECES[i],[a,b]=side(PIECES[i]);
    p.animate([{transform:at(x+a*120,y+b*120,r)},{transform:at(x,y,r)}],{duration:420,delay:t,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'});
    p.animate([{opacity:0},{opacity:1}],{duration:130,delay:t,fill:'both'});
    p.animate([{fill:'#ff542c'},{fill:'#ff542c',offset:.3},{fill:'#f5f3eb'}],{duration:850,delay:t,easing:'ease-in-out',fill:'both'});
    t+=52*.92**n+7});
  return t+450}
