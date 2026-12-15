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
  // The icy pages ("Who's playing?" and each girl's page) also get a few soft snowflakes.
  if(/\b(who|kid)\b/.test(document.body.className))for(var j=0;j<16;j++){var x=(r()*100).toFixed(1),y=(r()*100).toFixed(1),z=(8+r()*14).toFixed(0),o=(0.25+r()*0.35).toFixed(2);
    st+='<svg x="'+x+'%" y="'+y+'%" width="'+z*2+'" height="'+z*2+'" viewBox="-12 -12 24 24" overflow="visible" opacity="'+o+'"><path d="M0-10V10M-8.7-5L8.7 5M-8.7 5L8.7-5M0-6l-3-3M0-6l3-3M0 6l-3 3M0 6l3 3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>'}
  document.getElementById('sky').innerHTML=st;
  try{if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register(ROOT+'sw.js',{scope:ROOT}).catch(function(){})}catch(e){}
}};
})();
