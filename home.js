// Shared by the "Who's playing?" page and each kid's own page (marcella/, frankie/).
// Load it right after the #loading box, with data-root pointing at the top folder ("./" or "../").
(function(){
var ROOT=document.currentScript.getAttribute('data-root')||'./';
// Loading screen: shows the moment a link to another page is tapped.
var L=document.getElementById('loading'),img=L.querySelector('img'),txt=L.querySelector('p'),t;
function hide(){L.classList.remove('on');clearTimeout(t)}
window.ldShow=function(msg,pic){if(pic)img.src=pic;txt.textContent=msg;L.classList.add('on');clearTimeout(t);t=setTimeout(hide,15000)};
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');
  if(!a||e.defaultPrevented||a.target||e.metaKey||e.ctrlKey||e.shiftKey)return;
  var u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname)return;
  ldShow(a.getAttribute('data-loading')||'Getting ready…',a.getAttribute('data-loading-pic')||null);
});
// Coming back with the Back gesture shows the saved page: take the loading screen off it.
window.addEventListener('pageshow',function(e){if(e.persisted)hide()});
// After a phone turns, iOS can leave the page scrolled: snap it back to the top (now and once the turn settles).
function unscroll(){if(scrollY||document.documentElement.scrollTop||document.body.scrollTop){scrollTo(0,0);document.body.scrollTop=0}}
['resize','orientationchange'].forEach(function(ev){addEventListener(ev,function(){unscroll();setTimeout(unscroll,300)})});
// The app is played sideways. iOS can't lock the screen sideways from a web app, so these pages cover themselves
// with a "turn sideways" message when an iPhone or iPad is upright (see #sideways in home.css).
document.addEventListener('DOMContentLoaded',function(){var u=document.createElement('div');u.id='sideways';u.setAttribute('role','status');
  u.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#bfeaff" stroke-width="6" stroke-linejoin="round"><rect x="28" y="12" width="44" height="76" rx="8" fill="#123a78"/><circle cx="50" cy="78" r="3" fill="#bfeaff"/></svg><p>Turn your screen sideways</p>';
  document.body.appendChild(u)});
// Buttons look pressed the moment a finger touches them (iPad needs this line for that).
document.addEventListener('touchstart',function(){},{passive:true});

var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
// Fills the page: cards is a list of {href, img, name, loading, cls}.
window.Home={show:function(cards){
  document.getElementById('cards').innerHTML=cards.map(function(c){
    return '<a class="card '+esc(c.cls||'')+'" href="'+esc(c.href)+'" data-loading="'+esc(c.loading||('Opening '+c.name+'…'))+'" data-loading-pic="'+esc(c.img)+'"><img src="'+esc(c.img)+'" alt=""><h2>'+esc(c.name)+'</h2></a>';
  }).join('');
  var st='',s=7,r=function(){return(s=(s*16807)%2147483647)/2147483647};
  for(var i=0;i<70;i++)st+='<circle cx="'+(r()*100).toFixed(1)+'%" cy="'+(r()*100).toFixed(1)+'%" r="'+(0.6+r()*1.8).toFixed(1)+'" fill="#fff" opacity="'+(0.3+r()*0.6).toFixed(2)+'"/>';
  document.getElementById('sky').innerHTML=st;
  // Games open from the saved copy, so ask for a newer sw.js on every open: that is how updates arrive.
  try{if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register(ROOT+'sw.js',{scope:ROOT}).then(function(r){r.update()}).catch(function(){})}catch(e){}
}};
})();
