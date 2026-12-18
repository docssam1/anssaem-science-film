'use strict';
const el=id=>document.getElementById(id);
const video=el('film'), deck=el('deck'), play=el('play'), links=[...document.querySelectorAll('[data-key]')];
const setCurrent=(node,current)=>current?node.setAttribute('aria-current','page'):node.removeAttribute('aria-current');
const preferWide=matchMedia('(min-width: 900px) and (orientation: landscape)').matches;
const initial=preferWide?'wide':'reel';
let key='',number=1,timer;
const notify=text=>{clearTimeout(timer);el('toast').textContent=text;timer=setTimeout(()=>el('toast').textContent='',2300)};
const cardNo=()=>Math.max(1,Math.min(5,Number(new URLSearchParams(location.search).get('n'))|0));
function markCard(n){
  number=n;
  el('count').textContent=n+' / 5';
  el('prev').disabled=n<=1;
  el('next').disabled=n>=5;
  el('single').href='cards/'+n+'.png?v=26';
}
function jump(n,animate=true){
  const step=Math.max(1,Math.min(5,n))-1;
  deck.scrollTo({left:deck.getBoundingClientRect().width*step,behavior:animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
}
deck.addEventListener('scroll',()=>{
  if(el('cards').hidden||!deck.clientWidth)return;
  const n=Math.max(1,Math.min(5,1+Math.round(deck.scrollLeft/deck.getBoundingClientRect().width)));
  if(n!==number){markCard(n);history.replaceState(null,'','?view=cards'+(n>1?'&n='+n:''))}
},{passive:true});
el('prev').onclick=()=>jump(number-1);
el('next').onclick=()=>jump(number+1);
deck.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(number+(e.key==='ArrowLeft'?-1:1))}};
window.addEventListener('resize',()=>{if(!el('cards').hidden)jump(number,false)});
function changeVideo(next){
  if(key===next)return;
  key=next;
  video.pause();video.controls=false;play.hidden=false;
  const url=key+'.mp4?v=26';
  el('stage').classList.toggle('wide',key==='wide');
  video.poster=key==='wide'?'wide.jpg?v=26':'cover.jpg?v=26';
  video.src=url;
  video.querySelector('track').src=key==='reel'?'quick.vtt':'long.vtt';
  el('direct').href=url;
  for(const a of links){
    const active=a.dataset.key===key;
    setCurrent(a,active);
    if(active){video.setAttribute('aria-label',a.textContent);play.setAttribute('aria-label',a.textContent+' 재생')}
  }
  el('videosLink').href='?view='+key;
}
function show(){
  const view=new URLSearchParams(location.search).get('view');
  const isArt=view==='poster';
  const isCard=!isArt&&view!=='video'&&!links.some(a=>a.dataset.key===view);
  el('art').hidden=!isArt;setCurrent(el('artLink'),isArt);
  el('cards').hidden=!isCard;
  el('videos').hidden=isCard||isArt;
  setCurrent(el('cardsLink'),isCard);setCurrent(el('videosLink'),!isCard&&!isArt);
  if(isArt){video.pause();return}
  if(isCard){
    video.pause();markCard(cardNo());jump(number,false);
  }else changeVideo(links.some(a=>a.dataset.key===view)?view:key||initial);
}
for(const a of [...document.querySelectorAll('nav a'),...links])a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
  if(a.href===location.href)return;
  history.pushState(null,'',a.href);show();
});
window.addEventListener('popstate',show);
play.onclick=async()=>{
  play.hidden=true;
  video.controls=true;
  try{await video.play()}catch(err){if(err.name!=='AbortError')notify('재생 버튼을 한 번 더 눌러 주세요.')}
};
video.addEventListener('ended',()=>{video.controls=false;play.hidden=false});
video.addEventListener('play',()=>{video.controls=true;play.hidden=true});
el('share').onclick=async()=>{
  try{
    if(navigator.share){await navigator.share({title:document.title,url:location.href});return}
    await navigator.clipboard.writeText(location.href);notify('링크를 복사했습니다.');
  }catch(e){if(e.name!=='AbortError')prompt('링크 복사',location.href)}
};
show();
