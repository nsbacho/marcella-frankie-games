// Shared engine for the Secret Beauty Room games. Each game folder has an index.html and a theme.js.
// The theme calls BeautyRoom.start({name, saveKey, welcome, look}): name shows in the titles, saveKey keeps
// each game's crowns, portraits and password separate on the iPad, and look sets the starting outfit.
window.BeautyRoom={start(T){
// The app is played sideways; on an upright iPhone or iPad, cover the room with a "turn sideways" message (see #sideways in beauty.css).
document.body.insertAdjacentHTML('beforeend','<div id="sideways" role="status"><svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#bfeaff" stroke-width="6" stroke-linejoin="round"><rect x="28" y="12" width="44" height="76" rx="8" fill="#123a78"/><circle cx="50" cy="78" r="3" fill="#bfeaff"/></svg><p>Turn your screen sideways</p></div>');
// T.home is the kid's own page that the house buttons go back to.
const HOME=`href="${T.home||'../'}" data-loading="Back to ${T.homeLabel||'all games'}…" data-loading-pic="${T.homePic||'../apple-touch-icon.png'}"`;
document.body.insertAdjacentHTML('afterbegin',`<div id="door">
  <a class="ib doorHome" ${HOME} aria-label="Home"><svg viewBox="0 0 24 24"><path d="M3 11L12 3l9 8v10h-6v-6H9v6H3Z" style="fill:var(--plum)"/></svg></a>
  <svg class="big" id="doorArt" viewBox="0 0 400 500" aria-hidden="true"></svg>
  <div class="dpanel" id="dpanel">
    <h1>${T.name}</h1>
    <div id="dmsg">Loading the castle…</div>
    <div id="dots"></div>
    <div class="keys" id="keys"></div>
    <button class="link" id="forgot">Forgot the password? Grown-up help</button>
  </div>
</div>
<div id="app">
  <header>
    <h1>${T.name}</h1>
    <a class="ib" id="homeBtn" ${HOME} aria-label="Home"><svg viewBox="0 0 24 24"><path d="M3 11L12 3l9 8v10h-6v-6H9v6H3Z" style="fill:var(--plum)"/></svg></a>
    <button class="pill" id="crowns" aria-label="Crowns"></button>
    <button class="ib" id="mute" aria-label="Sound on or off"></button>
    <button class="ib" id="lockBtn" aria-label="Close the castle door"></button>
  </header>
  <main>
    <section id="stage">
      <svg id="scene" viewBox="0 0 600 790" preserveAspectRatio="xMidYMid meet" aria-label="Your princess"></svg>
      <div class="sbar">
        <button class="soft" id="surprise"></button>
        <button class="soft" id="fresh"></button>
        <span class="sp"></span>
        <button class="snap" id="snap"></button>
      </div>
    </section>
    <section id="panel">
      <div class="tabs" id="tabs" role="tablist"></div>
      <div class="rhead"><h2 id="rname"></h2><p id="rtip"></p></div>
      <div class="chips" id="chips"></div>
      <div class="grid" id="grid"></div>
    </section>
  </main>
</div>
<div class="modal" id="help" hidden>
  <div class="mcard">
    <h3>Grown-up help</h3>
    <p>Press and hold the button for 3 seconds to choose a new picture password. Saved looks and crowns stay safe.</p>
    <button class="hold" id="hold"><i></i><b>Hold to reset password</b></button>
    <button class="link" id="helpClose">Never mind</button>
  </div>
</div>
<div id="toast"></div><div id="flash"></div><div id="fx"></div>`);

/* ---------- shapes ---------- */
const f1=n=>+n.toFixed(1);
const star=(x,y,r,f,o='')=>{let p='';for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,q=i%2?r*.45:r;p+=(i?'L':'M')+f1(x+q*Math.cos(a))+' '+f1(y+q*Math.sin(a))}return `<path d="${p}Z" fill="${f}" ${o}/>`};
const heart=(x,y,s,f,o='')=>`<path d="M${x} ${f1(y+s*.9)}C${f1(x-s*1.4)} ${y} ${f1(x-s*.7)} ${f1(y-s)} ${x} ${f1(y-s*.35)}C${f1(x+s*.7)} ${f1(y-s)} ${f1(x+s*1.4)} ${y} ${x} ${f1(y+s*.9)}Z" fill="${f}" ${o}/>`;
const flower=(x,y,r,f,c='#ffe27a')=>{let s='';for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2;s+=`<circle cx="${f1(x+r*Math.cos(a))}" cy="${f1(y+r*Math.sin(a))}" r="${f1(r*.75)}" fill="${f}"/>`}return s+`<circle cx="${x}" cy="${y}" r="${f1(r*.6)}" fill="${c}"/>`};
const bfly=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-9" cy="-6" rx="10" ry="8" fill="${c}"/><ellipse cx="9" cy="-6" rx="10" ry="8" fill="${c}"/><ellipse cx="-7" cy="7" rx="7" ry="6" fill="${c}" opacity=".8"/><ellipse cx="7" cy="7" rx="7" ry="6" fill="${c}" opacity=".8"/><rect x="-2" y="-12" width="4" height="22" rx="2" fill="#5b3a6b"/></g>`;
const snowf=(x,y,r,c='#fff',w=1.6)=>{let p='';for(let i=0;i<3;i++){const a=i*Math.PI/3,dx=f1(r*Math.cos(a)),dy=f1(r*Math.sin(a));p+=`M${f1(x-dx)} ${f1(y-dy)}L${f1(x+dx)} ${f1(y+dy)}`}for(let i=0;i<6;i++){const a=i*Math.PI/3,bx=x+r*.6*Math.cos(a),by=y+r*.6*Math.sin(a);for(const s of[-1,1]){const b2=a+s*.9;p+=`M${f1(bx)} ${f1(by)}l${f1(r*.3*Math.cos(b2))} ${f1(r*.3*Math.sin(b2))}`}}return `<path d="${p}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`};
const mir=s=>`<g transform="translate(400 0) scale(-1 1)">${s}</g>`;
const mirP=s=>`<g transform="translate(730 0) scale(-1 1)">${s}</g>`;
const qp=(a,b,c,t)=>[(1-t)**2*a[0]+2*(1-t)*t*b[0]+t*t*c[0],(1-t)**2*a[1]+2*(1-t)*t*b[1]+t*t*c[1]];
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const CROWN='<svg viewBox="0 0 24 24" width="24" height="24"><path d="M3 19L2 7l5 4 5-7 5 7 5-4-1 12Z" fill="#f2b53f" stroke="#c98a12" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const RAIN=['#ff7aa8','#ffb36b','#ffe170','#8fe0a0','#7cc0f5','#b996f2'];

/* ---------- items ---------- */
const DRESS=[
{id:'snowlayers',name:'Snowflake Layers',top:'#a9b8ee',sk:'#7d3fd0',trim:'#e9e4ff',pant:'#f6d6e6',st:'skirtpants',sl:'long',fern:1},
{id:'lavfrost',name:'Frosty Lavender',top:'#ddd2f7',sk:'#b7a1ea',trim:'#efe9ff',st:'aline',sl:'long',deco:'snow',fern:1},
{id:'lace',name:'Blue Lace Dress',top:'#bfe5f8',sk:'#bfe5f8',trim:'#ffffff',st:'aline',sl:'cap',deco:'lace'},
{id:'frost',name:'Frost Sparkle Gown',top:'#a9dcf7',sk:'frost',trim:'#ffffff',st:'ball',sl:'sheer',deco:'snow'},
{id:'rose',name:'Rose Ball Gown',top:'#f590b8',sk:'#f7a3c4',trim:'#fff0f6',st:'ball',sl:'puff',deco:'flowers'},
{id:'lavender',name:'Lavender Dream',top:'#bb9cf0',sk:'#c9b0f5',trim:'#ffffff',st:'ball',sl:'puff',deco:'dots'},
{id:'snow',name:'Snowflake Gown',top:'#9fd4f2',sk:'#b8e2fa',trim:'#ffffff',st:'ball',sl:'long',deco:'stars'},
{id:'sun',name:'Golden Sun Gown',top:'#ffcf5c',sk:'#ffdc80',trim:'#fff6d6',st:'ball',sl:'none',deco:'stars'},
{id:'garden',name:'Garden Party',top:'#8fdcb9',sk:'#a8e8cb',trim:'#ffffff',st:'aline',sl:'puff',deco:'flowers'},
{id:'party',name:'Party Dress',top:'#ff8a7a',sk:'#ff9d8f',trim:'#ffe0db',st:'short',sl:'cap',deco:'dots'},
{id:'tutu',name:'Ballet Tutu',top:'#ffb3d1',sk:'#ffc9df',trim:'#ffffff',st:'tutu',sl:'none'},
{id:'jeans',name:'Jeans and Tee',top:'#ffffff',sk:'#5b8fd6',trim:'#ff7fb0',st:'pants',sl:'cap',deco:'tee'},
{id:'pjs',name:'Cozy Pajamas',top:'#d9c6f7',sk:'#d9c6f7',trim:'#ffffff',st:'pants',sl:'long',deco:'stars'},
{id:'ruby',name:'Ruby Royal Gown',top:'#d32f6a',sk:'#e04680',trim:'#f6c453',st:'ball',sl:'long',deco:'dots',lock:2},
{id:'night',name:'Starry Night Gown',top:'#3d3a9e',sk:'#4a46b5',trim:'#f6d77a',st:'ball',sl:'puff',deco:'stars',lock:4},
{id:'rainbow',name:'Rainbow Gown',top:'#ff8fc0',sk:'rainbow',trim:'#ffffff',st:'ball',sl:'puff',lock:7},
{id:'peppermint',name:'Peppermint Twirl',top:'#ffffff',sk:'#ffffff',stripes:'#e8344e',trim:'#e8344e',st:'short',sl:'puff',lock:9},
{id:'butterfly',name:'Butterfly Garden',top:'#c9b6f2',sk:'#d8c9f7',trim:'#ffffff',st:'aline',sl:'cap',deco:'bflies',lock:10},
{id:'mermaid',name:'Ocean Mermaid',top:'#2fb3b0',sk:'#3cc2c0',grad:['#5fd8d0','#2b9fb8','#3a6fc4'],trim:'#bff3ee',st:'mermaid',sl:'none',deco:'scales',lock:11},
{id:'sunset',name:'Sunset Ombre',top:'#ffb27a',sk:'#ff9db0',grad:['#ffc983','#ff8fae','#b77ee0'],trim:'#fff3e6',st:'ball',sl:'none',deco:'stars',lock:12},
{id:'blossom',name:'Cherry Blossom',top:'#fff2f6',sk:'#ffe3ec',trim:'#ff9cbf',st:'aline',sl:'cap',deco:'flowers',lock:13},
{id:'icetiers',name:'Ice Crystal Tiers',top:'#cdeeff',sk:'#b9e4fb',trim:'#ffffff',st:'ball',sl:'sheer',tiers:1,deco:'snow',lock:14},
{id:'hearts',name:'Sweetheart Dress',top:'#ff86b4',sk:'#ff9cc2',trim:'#ffffff',st:'short',sl:'cap',deco:'hearts',lock:15},
{id:'emerald',name:'Emerald Forest Gown',top:'#2f9d68',sk:'#3cb47a',trim:'#f6c443',st:'ball',sl:'long',deco:'leaves',lock:17},
{id:'moonlight',name:'Silver Moonlight',top:'#c9cfe0',sk:'#d7dcea',grad:['#eef1f8','#c6cde0','#9aa3c4'],trim:'#e9c95a',st:'ball',sl:'sheer',deco:'moons',lock:18},
{id:'lemonade',name:'Lemonade Sundress',top:'#ffe36e',sk:'#ffe98a',trim:'#ffffff',st:'aline',sl:'none',deco:'dots',lock:19},
{id:'aurora',name:'Northern Lights',top:'#5a4fb8',sk:'#5a4fb8',grad:['#7ff0c4','#5fb8f0','#8a6be0','#3c2f8f'],trim:'#d6fff0',st:'ball',sl:'long',deco:'stars',lock:21},
{id:'crownjewel',name:'Crown Jewel Gown',top:'#6a2fa8',sk:'#7d3cc0',trim:'#f6c443',st:'ball',sl:'puff',deco:'gems',tiers:1,lock:24}];
const CAPE=[{id:'none',name:'No cape'},{id:'icecape',name:'Icicle Cape',c:'#cdeeff',t:'#ffffff',sp:1,sheer:1},{id:'velvet',name:'Purple Velvet',c:'#8e44ad',t:'#f6c453'},{id:'pink',name:'Pink Sparkle',c:'#f78fc0',t:'#fff',sp:1},{id:'snowc',name:'Snowy White',c:'#ffffff',t:'#a9dcf5',sp:1,lock:3},{id:'gold',name:'Golden Cape',c:'#f2c14e',t:'#fff3c4',lock:6},
{id:'starry',name:'Starry Night Cape',big:1,c:'#1f2a6b',grad:['#33449a','#141c4d'],t:'#f6c443',hem:'round',collar:1,deco:'stars',lock:4},
{id:'ermine',name:'Royal Ermine Cape',big:1,c:'#b8233a',grad:['#d8344a','#8e1428'],t:'#ffffff',hem:'round',collar:1,fur:1,lock:8},
{id:'bflycape',name:'Butterfly Wing Cape',big:1,c:'#c9a0f0',grad:['#ffb3e0','#c49af2','#8ccfff'],t:'#ffffff',hem:'wing',deco:'eyes',lock:10},
{id:'frostcape',name:'Frost Crystal Cape',big:1,c:'#cdeeff',grad:['#eefaff','#bfe6fb','#8fcdf2'],t:'#ffffff',hem:'points',collar:'ice',sheer:1,deco:'snow',lock:13},
{id:'rainbowc',name:'Rainbow Ribbon Cape',big:1,c:'#ff9cc2',bands:['#ff6b7f','#ffa24d','#ffd84d','#6fd88a','#5cb8f0','#9b7cf0'],t:'#ffffff',hem:'scallop',lock:16},
{id:'phoenix',name:'Phoenix Flame Cape',big:1,c:'#ff7a2f',grad:['#ffd54d','#ff8a2f','#d8283a'],t:'#ffe680',hem:'flame',collar:'feather',deco:'sparks',lock:20}];
const SHOES=[{id:'pearl',name:'Pearl Slippers'},{id:'ballet',name:'Ballet Flats'},{id:'glass',name:'Glass Slippers'},{id:'sneak',name:'Sneakers'},{id:'goldh',name:'Gold High Heels'},{id:'pinkh',name:'Pink Party Heels'},{id:'iceh',name:'Ice Crystal Heels'},{id:'boots',name:'Sparkle Boots',lock:5},
{id:'rainbows',name:'Rainbow Sneakers',lock:4},{id:'maryj',name:'Red Mary Janes',lock:6},{id:'bflysand',name:'Butterfly Sandals',lock:8},{id:'cowgirl',name:'Pink Cowgirl Boots',lock:10},
{id:'bunnysl',name:'Bunny Slippers',lock:12},{id:'emeraldh',name:'Emerald Gem Heels',lock:14},{id:'snowb',name:'Fluffy Snow Boots',lock:16},{id:'wingh',name:'Winged Gold Heels',lock:18}];
const NECK=[{id:'none',name:'None'},{id:'pearls',name:'Pearls'},{id:'locket',name:'Heart Locket'},{id:'gem',name:'Gem Pendant'},{id:'starn',name:'Star Necklace',lock:3},
{id:'diacollar',name:'Diamond Collar',big:1,lock:4},{id:'rubyheart',name:'Ruby Heart Pendant',big:1,lock:6},{id:'rainbowbib',name:'Rainbow Gem Bib',big:1,lock:8},{id:'sapflake',name:'Sapphire Snowflake',big:1,lock:10},
{id:'sunmed',name:'Golden Sun Medallion',big:1,lock:12},{id:'pearlfall',name:'Pearl Waterfall',big:1,lock:15},{id:'royaljewels',name:'Royal Crown Jewels',big:1,lock:18}];
const STYLE=[{id:'shoulder',name:'Side Part Shoulder'},{id:'long',name:'Long and Silky'},{id:'pony',name:'Ponytail'},{id:'braids',name:'Two Braids'},{id:'bun',name:'Royal Bun'},{id:'curls',name:'Bouncy Curls'},{id:'pigtails',name:'Pigtails'},{id:'bob',name:'Short Bob'},{id:'waves',name:'Mermaid Waves',lock:1},{id:'xl',name:'Super Long Sparkle',lock:6},
{id:'spacebuns',name:'Space Buns',lock:3},{id:'mohawk',name:'Mohawk',lock:5},{id:'pixie',name:'Spiky Pixie',lock:7},{id:'sideshave',name:'Side Shave Swoop',lock:9},{id:'shag',name:'Neon Streak Shag',lock:11},{id:'libspikes',name:'Liberty Spikes',lock:13}];
const HAIRC={choc:['#4b2c1e','#6e4632'],chestnut:['#6b3a22','#a0643e'],midnight:['#211a1d','#463a40'],honey:['#a5713d','#cf9a60'],ocean:['#4f9fe0','#8cc5f2'],pinkh:['#ee86b8','#f8b3d4'],lavh:['#a98be8','#cbb5f5'],
rainbowh:['#c85fe0','#ff9ad2',{stops:['#ff5a6e','#ff9f43','#ffd84d','#5fd38a','#4fb0f0','#8a6cf0']}],cottonc:['#e889c8','#ffc2e6',{stops:['#ffb3d9','#ee86c8','#a9b8f5','#7fc8ff']}],
sunseth:['#d86a3a','#ffb36b',{stops:['#5a3424','#a8562e','#ff8a3d','#ff6f9a']}],mermaidh:['#2fb3b0','#7fe8d8',{stops:['#3fc8c0','#2b9fb8','#6a7fe0','#a86be0']}],
platinum:['#d9dfe8','#ffffff',{stops:['#ffffff','#e4e9f2','#c3cde0']}],galaxyh:['#2c2a6e','#6a5ad8',{stops:['#4b3fb0','#2c2a6e','#1a1640'],dots:1}],
pinkstreak:['#4b2c1f','#6e4633',{streak:'#ff5fa8'}],goldstreak:['#6b3a23','#a0643f',{streak:'#f2c46b'}],fireh:['#d8283a','#ff7a4d',{stops:['#e8283a','#ff5a2f','#ff9a2f','#ffd84d']}]};
const HC=[{id:'choc',name:'Chocolate'},{id:'chestnut',name:'Chestnut'},{id:'midnight',name:'Midnight'},{id:'honey',name:'Honey'},{id:'ocean',name:'Ocean Blue'},{id:'pinkh',name:'Bubblegum',lock:2},{id:'lavh',name:'Lavender',lock:3},
{id:'rainbowh',name:'Rainbow',lock:4},{id:'pinkstreak',name:'Pink Streaks',lock:5},{id:'cottonc',name:'Cotton Candy',lock:6},{id:'goldstreak',name:'Golden Highlights',lock:7},{id:'fireh',name:'Fire Ombre',lock:9},
{id:'mermaidh',name:'Mermaid Ombre',lock:10},{id:'sunseth',name:'Sunset Ombre',lock:12},{id:'platinum',name:'Platinum Ice',lock:14},{id:'galaxyh',name:'Galaxy',lock:16}];
const ACC=[{id:'none',name:'None'},{id:'tiara',name:'Silver Tiara'},{id:'snowtiara',name:'Snowflake Tiara'},{id:'bow',name:'Pink Bow'},{id:'flowers',name:'Flower Crown'},{id:'stars',name:'Star Clips'},{id:'headband',name:'Headband'},{id:'butterfly',name:'Butterflies'},{id:'heartband',name:'Heart Band',lock:1},{id:'crown',name:'Gold Crown',lock:4},{id:'rainbow',name:'Rainbow Tiara',lock:8},
{id:'bigbow',name:'Giant Satin Bow',lock:3},{id:'catears',name:'Sparkle Cat Ears',lock:5},{id:'punkband',name:'Punk Spike Band',lock:6},{id:'unihorn',name:'Unicorn Horn',lock:7},{id:'bolts',name:'Lightning Clips',lock:9},
{id:'halo',name:'Star Halo',lock:11},{id:'peacock',name:'Peacock Fascinator',lock:13},{id:'icespire',name:'Ice Spire Crown',lock:15},{id:'empress',name:'Empress Tiara',lock:18}];
const SHADOW=[{id:'none',name:'None'},{id:'lilac',name:'Lilac',c:'#c9a7f5'},{id:'pinks',name:'Pink',c:'#f7a8cc'},{id:'oceans',name:'Ocean',c:'#8cc8f2'},{id:'golds',name:'Gold',c:'#f4cf6a'},{id:'rains',name:'Rainbow',lock:3},
{id:'galaxye',name:'Galaxy Glitter',glam:1,c:'#5a3fc0',c2:'#c08aff',sp:'#fff',lock:3},{id:'neoncat',name:'Neon Cat Eye',glam:1,c:'#3fe08a',c2:'#b8ffd8',wing:1,lock:5},{id:'goldglam',name:'Gold Glitter Glam',glam:1,c:'#e0a92c',c2:'#ffe680',sp:'#fff6c8',wing:1,lock:7},
{id:'sunsete',name:'Sunset Smoky',glam:1,c:'#ff5a3d',c2:'#ff8fc0',wing:1,lock:9},{id:'bflye',name:'Butterfly Wings',glam:1,c:'#7cc8f5',c2:'#ff9ad2',bf:1,lock:11},{id:'diva',name:'Rhinestone Diva',glam:1,c:'#9b4dea',c2:'#e0b8ff',wing:1,gems:1,lock:13}];
const BLUSH=[{id:'none',name:'None'},{id:'pink',name:'Pink',c:'#ff8fb3'},{id:'peach',name:'Peach',c:'#ffab85'},{id:'rosy',name:'Rosy',c:'#f06292'},{id:'sparkle',name:'Sparkle Pink',c:'#ff8fb3',sp:1,lock:2},
{id:'lavglow',name:'Lavender Glow',c:'#b07cf0',lock:3},{id:'icefrost',name:'Ice Blue Frost',c:'#5fb8f0',sp:1,lock:4},{id:'mintb',name:'Mint Fizz',c:'#3fd8a0',lock:6},{id:'neoncoral',name:'Neon Coral',c:'#ff5a3d',lock:8},
{id:'goldshim',name:'Gold Shimmer',c:'#f2b53f',sp:1,lock:10},{id:'holo',name:'Holographic',c:'#ff8fd8',c2:'#7fd8ff',sp:1,lock:12},{id:'rainbowb',name:'Rainbow Stripes',rain:1,lock:14}];
const LIPS=[{id:'natural',name:'Natural',c:'#d9817f'},{id:'gloss',name:'Pink Gloss',c:'#ff6fa5'},{id:'berry',name:'Berry',c:'#b0305a'},{id:'coral',name:'Coral',c:'#ff7f66'},{id:'lilacl',name:'Lilac',c:'#b57be0'},{id:'glitter',name:'Glitter Red',c:'#e3263f',sp:1,lock:4},
{id:'blueras',name:'Blue Raspberry',c:'#3f7fe0',lock:3},{id:'mintpop',name:'Mint Pop',c:'#2fc890',lock:5},{id:'tangerine',name:'Neon Tangerine',c:'#ff7a1a',lock:7},{id:'goldlip',name:'Gold Glitter',c:'#d9a22c',sp:1,lock:9},
{id:'blackcherry',name:'Black Cherry',c:'#4a0f24',lock:11},{id:'galaxylip',name:'Galaxy Purple',c:'#6a2fc0',sp:1,lock:13}];
const GEMS=[{id:'none',name:'None'},{id:'freckles',name:'Freckles'},{id:'hearts',name:'Hearts'},{id:'stars',name:'Stars'},{id:'pearls',name:'Pearls'},{id:'dots',name:'Rainbow Dots'},{id:'bflies',name:'Butterflies',lock:5},
{id:'crystalc',name:'Crystal Constellation',lock:3},{id:'rubyh',name:'Ruby Hearts',lock:6},{id:'pearlp',name:'Pearl Princess',lock:9},{id:'rainbowg',name:'Rainbow Gems',lock:12},{id:'moonstars',name:'Moon and Stars',lock:15}];
const NAILS=[{id:'none',name:'Natural'},{id:'pinkn',name:'Pink',c:'#ff5c9a'},{id:'purplen',name:'Purple',c:'#9b5de5'},{id:'mintn',name:'Mint',c:'#5fd3a5'},{id:'goldn',name:'Gold',c:'#f2b53f'},{id:'rainn',name:'Rainbow',lock:2},
{id:'blackn',name:'Punk Black',c:'#1d1a24',dot:'#cfd6e6',lock:3},{id:'limen',name:'Neon Lime',c:'#9cf03f',lock:4},{id:'silvern',name:'Silver Glitter',c:'#bfc8da',glit:1,lock:6},
{id:'galaxyn',name:'Galaxy Glitter',c:'#3a2f8f',glit:1,lock:8},{id:'candyn',name:'Candy Stripes',alt:['#ff5c9a','#ffffff','#ff5c9a'],lock:10},{id:'holon',name:'Holo Sparkle',alt:['#ff9ad2','#9fd8ff','#c9a7f5'],glit:1,lock:12}];
const PET=[{id:'none',name:'No pet'},{id:'kitten',name:'Kitten'},{id:'bunny',name:'Bunny'},{id:'puppy',name:'Puppy'},{id:'deeters',name:'Deeters',only:1},{id:'babyfox',name:'Baby Fox',only:1},{id:'unicorn',name:'Baby Unicorn',lock:3},{id:'hedgehog',name:'Hedgie',lock:5},{id:'dragon',name:'Baby Dragon',lock:8},
{id:'panda',name:'Baby Panda',lock:4},{id:'penguin',name:'Penguin',lock:5},{id:'koala',name:'Koala',nc:'gray',lock:6},{id:'axolotl',name:'Axolotl',nc:'pinkp',lock:7},{id:'tiger',name:'Tiger Cub',nc:'ginger',lock:9},
{id:'redpanda',name:'Red Panda',lock:10},{id:'sloth',name:'Baby Sloth',nc:'cocoa',lock:12},{id:'elephant',name:'Baby Elephant',nc:'gray',lock:14},{id:'owl',name:'Snowy Owl',nc:'snow',lock:16}];
const PETCOL={cream:['#fbe7c6','#eccb9a'],snow:['#ffffff','#e3dcec'],gray:['#c3bed2','#9f99b2'],ginger:['#f7b26e','#e08e47'],pinkp:['#ffc4dd','#f59cc3'],cocoa:['#9a6646','#76492f'],
mintp:['#b8f0d8','#7fd8b4'],skyp:['#bfe3ff','#8cc5f2'],lavp:['#d9c6ff','#b49af0'],sunp:['#ffe88a','#f2c94e'],midp:['#4a4466','#2f2a45'],
rainp:['#ffd84d','#c49af2',{lg:['#ff8a9a','#ffbf6b','#ffe680','#8ee6a8','#8cc8ff','#c9a7ff']}],leopard:['#f6d9a8','#d9a45e',{spots:'#7a4a24'}],
candyp:['#ffc4dd','#f59cc3',{stripes:'#ffffff'}],calico:['#ffffff','#f2a65a',{patch:['#f2a65a','#3a3038']}],galaxyp:['#3a3480','#24205a',{stars:1}]};
const PETC=[{id:'cream',name:'Cream'},{id:'snow',name:'Snowy'},{id:'gray',name:'Silver'},{id:'ginger',name:'Ginger'},{id:'pinkp',name:'Pink'},{id:'cocoa',name:'Cocoa'},
{id:'mintp',name:'Mint',lock:2},{id:'skyp',name:'Sky Blue',lock:3},{id:'lavp',name:'Lavender',lock:4},{id:'sunp',name:'Sunny Yellow',lock:5},{id:'midp',name:'Midnight',lock:6},
{id:'rainp',name:'Rainbow',lock:7},{id:'leopard',name:'Leopard Spots',lock:8},{id:'candyp',name:'Candy Stripes',lock:10},{id:'calico',name:'Calico Patches',lock:12},{id:'galaxyp',name:'Galaxy',lock:14}];
const PETACC=[{id:'none',name:'None'},{id:'bow',name:'Bow'},{id:'tiara',name:'Mini Tiara'},{id:'scarf',name:'Scarf'},{id:'wings',name:'Fairy Wings',lock:2},
{id:'shades',name:'Cool Sunglasses',lock:2},{id:'partyhat',name:'Party Hat',lock:3},{id:'herocape',name:'Superhero Cape',lock:4},{id:'witchhat',name:'Witch Hat',lock:5},{id:'pirate',name:'Pirate',lock:6},
{id:'spikecollar',name:'Punk Spike Collar',lock:7},{id:'tutu',name:'Ballet Tutu',lock:8},{id:'sweater',name:'Cozy Sweater',lock:9},{id:'astro',name:'Astronaut Helmet',lock:10},{id:'beesuit',name:'Bumblebee Costume',lock:11},{id:'royalrobe',name:'Royal Robe',lock:13}];
const BG=[{id:'palace',name:'Lavender Ice Hall'},{id:'tealhall',name:'Teal Ice Hall'},{id:'castle',name:'Castle Room'},{id:'ballroom',name:'Ballroom'},{id:'garden',name:'Rose Garden'},{id:'night',name:'Starry Night'},{id:'clouds',name:'Rainbow Sky',lock:3},{id:'sea',name:'Under the Sea',lock:6},
{id:'candy',name:'Candy Land',lock:4},{id:'beach',name:'Sunset Beach',lock:5},{id:'space',name:'Outer Space',lock:7},{id:'forest',name:'Enchanted Forest',lock:8},
{id:'concert',name:'Rock Concert',lock:9},{id:'aurora',name:'Northern Lights',lock:11},{id:'blossom',name:'Blossom Lake',lock:12},{id:'disco',name:'Rainbow Disco',lock:14}];
const CATS={dress:{label:'Dresses',items:DRESS,vb:'50 250 320 430'},cape:{label:'Capes',items:CAPE,vb:'40 250 340 430'},shoes:{label:'Shoes',items:SHOES,vb:'140 585 120 105',pre:{dress:'party'}},neck:{label:'Jewels',items:NECK,vb:'138 252 124 116',pre:{style:'pony'}},
style:{label:'Hairstyles',items:STYLE,vb:'40 30 320 470'},hc:{label:'Hair color',items:HC,vb:'80 50 240 240'},acc:{label:'Tiaras and bows',items:ACC,vb:'90 -24 220 200'},
shadow:{label:'Eyes',items:SHADOW,vb:'118 134 164 86'},blush:{label:'Cheeks',items:BLUSH,vb:'120 160 160 100'},lips:{label:'Lips',items:LIPS,vb:'165 208 70 46'},gems:{label:'Face gems',items:GEMS,vb:'110 110 180 136'},nails:{label:'Nails',items:NAILS,vb:'102 428 64 56'},
pet:{label:'Pets',items:PET.filter(i=>!i.only||(T.pets||[]).includes(i.id)),vb:'285 515 160 175'},petc:{label:'Color',items:PETC,vb:'285 515 160 175'},petacc:{label:'Pet style',items:PETACC,vb:'285 515 160 175'},bg:{label:'Backdrops',items:BG}};
const ROOMS=[{id:'wardrobe',name:'Royal Wardrobe',tab:'Wardrobe',tip:'Pick a gown, a cape, shoes and jewels.',cats:['dress','cape','shoes','neck']},
{id:'salon',name:'Hair Salon',tab:'Hair Salon',tip:'Choose a hairstyle, a color and something sparkly for your hair.',cats:['style','hc','acc']},
{id:'vanity',name:'Sparkle Vanity',tab:'Vanity',tip:'Add eye shadow, blush, lip gloss, face gems and nail polish.',cats:['shadow','blush','lips','gems','nails']},
{id:'pets',name:'Pet Pals',tab:'Pet Pals',tip:'Choose a pet friend and dress them up too!',cats:['pet','petc','petacc']},
{id:'gallery',name:'Royal Portrait Gallery',tab:'Gallery',tip:'Pick a backdrop, then tap Take a Portrait to save your look.',cats:['bg','saved']}];
const DEF={dress:'lavfrost',cape:'none',shoes:'pearl',neck:'none',style:'shoulder',hc:'choc',acc:'none',shadow:'none',blush:'pink',lips:'natural',gems:'none',nails:'none',pet:'kitten',petc:'cream',petacc:'none',bg:'palace'};
Object.assign(DEF,T.look||{});
const find=(k,id)=>CATS[k].items.find(i=>i.id===id)||CATS[k].items[0];

/* ---------- state ---------- */
const KEY=T.saveKey;
let S={pw:null,crowns:0,look:{...DEF},gallery:[],keys:[],muted:false,room:'wardrobe',cat:{}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')S={...S,...s,look:{...DEF,...(s.look||{})},cat:s.cat||{}}}catch(e){}
for(const k in DEF)if(!CATS[k].items.some(i=>i.id===S.look[k]))S.look[k]=DEF[k];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
if(T.migrate&&T.migrate(S))save();
const locked=it=>it.lock&&S.crowns<it.lock;

/* ---------- sound ---------- */
let AC=null;
const ac=()=>{if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC};
const tone=(f,d=.12,type='sine',v=.12,dl=0)=>{if(S.muted)return;const a=ac();if(!a)return;const t=a.currentTime+dl,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.05)};
const SFX={tap:()=>tone(740,.09,'sine',.09),pick:()=>{tone(880,.1,'triangle',.09);tone(1320,.16,'sine',.07,.06)},
sparkle:()=>[1047,1319,1568,2093].forEach((f,i)=>tone(f,.28,'sine',.08,i*.08)),no:()=>{tone(392,.14,'triangle',.1);tone(311,.24,'triangle',.1,.12)},
door:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.4,'sine',.09,i*.12)),
snap:()=>{if(S.muted)return;const a=ac();if(!a)return;const b=a.createBuffer(1,a.sampleRate*.18,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3;const n=a.createBufferSource(),g=a.createGain();g.gain.value=.25;n.buffer=b;n.connect(g);g.connect(a.destination);n.start();tone(1568,.3,'sine',.06,.15)}};
document.addEventListener('pointerdown',ac,{passive:true});

/* ---------- character ---------- */
const SKIN='#f8dcc8',SKIN2='#eebfa2',LINE='#3a2016';
const bp=h=>{const by=360+275*h,bw=30+85*h,cx=60+60*h;return `M170 360Q${200-cx} ${360+150*h} ${200-bw} ${by}Q200 ${by+30*h} ${200+bw} ${by}Q${200+cx} ${360+150*h} 230 360Z`};
const tutu=(w,y)=>{const n=6,sg=2*w/n;let d=`M170 360L${200-w} ${y}`;for(let i=0;i<n;i++)d+=`q${sg/2} 14 ${sg} 0`;return d+'L230 360Z'};
const SK={mermaid:'M172 360C166 430 172 500 182 548C160 590 124 618 108 642Q200 664 292 642C276 618 240 590 218 548C228 500 234 430 228 360Z',aline:'M172 360L128 585Q200 605 272 585L228 360Z',short:'M172 360L140 470Q200 485 260 470L228 360Z',pants:'M170 360L168 640L198 640L200 430L202 640L232 640L230 360Z'};
const HEM={mermaid:'M108 642Q200 664 292 642',ball:'M85 635Q200 665 315 635',aline:'M128 585Q200 605 272 585',short:'M140 470Q200 485 260 470'};
const DPOS={mermaid:[[188,400],[212,420],[190,450],[210,480],[192,510],[208,540],[170,590],[200,600],[230,590],[140,622],[260,622]],ball:[[185,410],[215,410],[160,462],[200,466],[240,462],[135,515],[180,522],[222,522],[265,515],[112,578],[156,588],[200,592],[244,588],[288,578]],aline:[[190,400],[212,412],[175,452],[222,456],[160,502],[200,508],[240,502],[150,552],[192,562],[234,558]],short:[[188,392],[214,396],[170,432],[202,442],[232,432],[158,460],[244,460]],pants:[[184,420],[216,452],[184,502],[216,540],[185,585],[215,610]]};
function deco(t,x,y,c){if(t==='stars')return star(x,y,7,c);if(t==='dots')return `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/>`;if(t==='flowers')return flower(x,y,4.5,c);if(t==='snow')return snowf(x,y,7,'#fff',1.8);if(t==='hearts')return heart(x,y,6,c);if(t==='bflies')return bfly(x,y,.42,c);if(t==='moons')return `<path d="M${x+3} ${y-7}A7 7 0 1 0 ${x+3} ${y+7}A5.5 5.5 0 1 1 ${x+3} ${y-7}Z" fill="${c}"/>`;if(t==='gems')return `<path d="M${x} ${y-6}L${x+5} ${y}L${x} ${y+6}L${x-5} ${y}Z" fill="${c}" stroke="#fff" stroke-width="1"/>`;if(t==='leaves')return `<path d="M${x-6} ${y+4}Q${x-4} ${y-6} ${x+6} ${y-5}Q${x+4} ${y+5} ${x-6} ${y+4}Z" fill="${c}"/>`;if(t==='scales')return `<path d="M${x-7} ${y}a7 7 0 0 0 14 0" stroke="${c}" stroke-width="1.8" fill="none" opacity=".8"/>`;if(t==='lace')return `<g opacity=".9">${flower(x,y,4,'#fff','#e6f6ff')}<circle cx="${x+9}" cy="${y+12}" r="2" fill="#fff"/><circle cx="${x-10}" cy="${y+9}" r="1.6" fill="#fff"/></g>`;return ''}
function outfitLower(d){let s='';
 const gid='dg_'+d.id,fillOf=()=>d.grad?`url(#${gid})`:d.stripes?`url(#${gid})`:d.sk;
 if(d.grad)s+=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">${d.grad.map((c,i)=>`<stop offset="${f1(i/(d.grad.length-1))}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
 else if(d.stripes)s+=`<defs><pattern id="${gid}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="22" height="22" fill="${d.sk}"/><rect width="10" height="22" fill="${d.stripes}"/></pattern></defs>`;
 if(d.grad||d.stripes)d={...d,sk:fillOf()};
 if(d.st==='ball'){if(d.sk==='frost'){s+=`<path d="${bp(1)}" fill="url(#frostG)"/><path d="${bp(.75)}" fill="#fff" opacity=".18"/><path d="M178 362Q150 470 140 620M222 362Q250 470 260 620" stroke="#fff" stroke-width="5" opacity=".35" fill="none" stroke-linecap="round"/>`;[[150,600],[250,605],[120,560],[280,560]].forEach(([x,y])=>s+=star(x,y,3,'#fff'))}else if(d.sk==='rainbow'){[1,.85,.7,.55,.4,.25].forEach((h,i)=>s+=`<path d="${bp(h)}" fill="${RAIN[5-i]}"/>`)}else s+=`<path d="${bp(1)}" fill="${d.sk}"/><path d="M178 362Q150 470 140 620" stroke="#fff" stroke-width="6" opacity=".25" fill="none" stroke-linecap="round"/>`}
 else if(d.st==='tutu')s+=`<path d="${tutu(92,452)}" fill="${d.sk}"/><path d="${tutu(78,430)}" fill="#fff" opacity=".45"/><path d="${tutu(64,408)}" fill="${d.sk}"/>`;
 else if(d.st==='skirtpants'){s+=`<path d="M170 360L146 634q9 9 18 0q9 9 18 0L199 452L201 452L218 634q9 9 18 0q9 9 18 0L230 360Z" fill="${d.pant}"/><path d="M168 372L152 630M232 372L248 630" stroke="#d9a9c4" stroke-width="3" opacity=".5"/>`+snowf(166,610,6,'#fff',1.4)+snowf(236,612,6,'#fff',1.4)+`<path d="${tutu(78,488)}" fill="${dk(d.sk,.18)}"/><path d="${tutu(64,452)}" fill="${d.sk}"/><path d="${tutu(64,452)}" fill="url(#shadeH)"/>`;[[150,470],[175,478],[200,480],[225,478],[250,470],[160,440],[190,446],[214,446],[240,440],[180,420],[220,422]].forEach(([x,y],i)=>s+=i%3?`<circle cx="${x}" cy="${y}" r="1.6" fill="#fff" opacity=".85"/>`:snowf(x,y,5,'#fff',1.3))}
 else s+=`<path d="${SK[d.st]}" fill="${d.sk}"/>`;
 if(d.tiers&&d.st==='ball')[.72,.46].forEach(h=>{s+=`<path d="${bp(h)}" fill="${d.sk}"/><path d="${bp(h)}" fill="#fff" opacity=".18"/>`;const by=360+275*h,bw=30+85*h;s+=`<path d="M${200-bw} ${f1(by)}Q200 ${f1(by+30*h)} ${200+bw} ${f1(by)}" stroke="${d.trim}" stroke-width="5" fill="none" stroke-linecap="round"/>`});
 const skp=d.st==='ball'?bp(1):SK[d.st];if(skp&&d.st!=='pants'){s+=`<path d="${skp}" fill="url(#shadeH)"/>`;if(d.st!=='short')s+=`<path d="M186 380C176 450 162 540 152 610M214 380C224 450 238 540 248 610M200 392V620" stroke="#2a1030" stroke-width="5" opacity=".08" filter="url(#sb1)" fill="none"/>`}
 if(d.deco&&DPOS[d.st]&&d.deco!=='tee')DPOS[d.st].forEach(([x,y])=>s+=deco(d.deco,x,y,d.st==='pants'?'#fff':d.trim));
 if(HEM[d.st])s+=`<path d="${HEM[d.st]}" stroke="${d.trim}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
 if(d.st==='pants')s+=`<rect x="166" y="630" width="34" height="10" rx="5" fill="${d.trim}" opacity=".8"/><rect x="200" y="630" width="34" height="10" rx="5" fill="${d.trim}" opacity=".8"/>`;
 return s}
function bodice(d){const bd='M150 292Q172 284 184 289Q200 314 216 289Q228 284 250 292L234 366L166 366Z';let s=`<path d="${bd}" fill="${d.top}"/><path d="${bd}" fill="url(#shadeH)"/>`;if(d.st==='skirtpants'){s+=`<path d="M166 362L160 394q10 7 20 0q10 7 20 0q10 7 20 0q10 7 20 0L234 362Z" fill="${d.top}"/><path d="M160 394q10 7 20 0q10 7 20 0q10 7 20 0q10 7 20 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>`+snowf(200,318,9,'#fff',1.6)}
 if(d.fern)s+='<path d="M200 304V352M200 314l-10 -8M200 314l10 -8M200 326l-12 -9M200 326l12 -9M200 338l-12 -9M200 338l12 -9M200 350l-9 -7M200 350l9 -7" stroke="#8fcff2" stroke-width="2" stroke-linecap="round" fill="none"/>';
 if(d.deco==='tee')s+=heart(200,334,13,d.trim);else if(d.deco==='lace')s+=deco('lace',184,326)+deco('lace',214,340);
 if(d.st!=='pants'&&d.st!=='skirtpants')s+=`<rect x="164" y="355" width="72" height="13" rx="6.5" fill="${d.trim}"/>`;if(d.st!=='pants'&&d.st!=='tutu'&&d.st!=='skirtpants')s+=flower(200,361,5,d.trim==='#ffffff'?'#ffd1e4':d.trim,'#fff');return s}
function sleeves(d){const t=d.top;let o='';
 if(d.sl==='puff')o=`<ellipse cx="154" cy="301" rx="24" ry="19" fill="${t}"/><path d="M134 312Q154 322 172 310" stroke="${d.trim}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
 else if(d.sl==='cap')o=`<ellipse cx="156" cy="299" rx="17" ry="13" fill="${t}"/>`;
 else if(d.sl==='sheer')o=`<path d="M158 300Q131 372 130.5 434" stroke="#dff4ff" stroke-width="28" stroke-linecap="round" fill="none" opacity=".6"/><ellipse cx="154" cy="301" rx="18" ry="14" fill="${t}"/>${snowf(140,380,5,'#fff',1.4)}`;
 else if(d.sl==='long')o=`<path d="M158 300Q131 372 130.5 430" stroke="${t}" stroke-width="29" stroke-linecap="round" fill="none"/><ellipse cx="130.5" cy="434" rx="16" ry="6" fill="${d.trim}"/>`;
 return o?o+mir(o):''}
function capeHem(k){const L=44,R=356,W=R-L,Y=x=>f1(650+22*Math.sin(Math.PI*(x-L)/W));let s='';
 const seg=(n,fn)=>{for(let i=0;i<n;i++){const a=L+W*i/n,b=L+W*(i+1)/n,m=(a+b)/2;s+=fn(a,b,m)}};
 if(k==='scallop')seg(8,(a,b,m)=>`Q${f1(m)} ${f1(+Y(m)+22)} ${f1(b)} ${Y(b)}`);
 else if(k==='points')seg(9,(a,b,m)=>`L${f1(m)} ${f1(+Y(m)+28)}L${f1(b)} ${Y(b)}`);
 else if(k==='wing')seg(4,(a,b,m)=>`C${f1(a+8)} ${f1(+Y(a)+46)} ${f1(b-8)} ${f1(+Y(b)+46)} ${f1(b)} ${Y(b)}`);
 else if(k==='flame')seg(7,(a,b,m)=>`Q${f1(a+(b-a)*.15)} ${f1(+Y(m)+30)} ${f1(m-4)} ${f1(+Y(m)+40)}Q${f1(m+6)} ${f1(+Y(m)+14)} ${f1(b)} ${Y(b)}`);
 else s='Q200 694 356 650';return s}
function bigCape(c){const id='cp_'+c.id,hem=capeHem(c.hem);
 const body=`M150 294C110 380 64 500 44 650${hem}C336 500 290 380 250 294Q200 280 150 294Z`;
 let d='<defs>';
 if(c.bands)d+=`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${c.bands.map((b,i)=>`<stop offset="${f1(i/c.bands.length)}" stop-color="${b}"/><stop offset="${f1((i+1)/c.bands.length)}" stop-color="${b}"/>`).join('')}</linearGradient>`;
 else d+=`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.grad.map((g,i)=>`<stop offset="${f1(i/(c.grad.length-1))}" stop-color="${g}"/>`).join('')}</linearGradient>`;
 d+=`<clipPath id="${id}c"><path d="${body}"/></clipPath></defs>`;
 let s=d;
 if(c.collar==='ice')s+=`<path d="M154 300L76 226L122 238L104 188L150 224L160 176L182 222L200 196L218 222L240 176L250 224L296 188L278 238L324 226L246 300Z" fill="#dff4ff" opacity=".95" stroke="#6fbbe8" stroke-width="3"/>`;
 else if(c.collar==='feather')s+=[[-1,1],[1,1]].map(([m])=>[3,2,1,0].map(i=>`<path d="M${200+m*44} 300Q${200+m*(90+i*22)} ${262-i*10} ${200+m*(96+i*28)} ${196+i*16}Q${200+m*(60+i*12)} ${250-i*4} ${200+m*44} 300Z" fill="${['#ffd54d','#ffad3a','#ff7a2f','#e8443a'][i]}"/>`).join('')).join('');
 else if(c.collar)s+=`<path d="M152 302C120 282 92 252 80 218Q200 252 320 218C308 252 280 282 248 302Z" fill="${c.fur?'#ffffff':`url(#${id})`}" stroke="${c.t}" stroke-width="${c.fur?0:4}"/>`+(c.fur?[[96,236],[120,256],[280,256],[304,236],[104,224],[296,224]].map(([x,y])=>`<path d="M${x} ${y}l-2 7h4Z" fill="#222"/>`).join(''):'');
 s+=`<path d="${body}" fill="url(#${id})" opacity="${c.sheer?.75:1}"/><g clip-path="url(#${id}c)">`;
 s+=[['M176 300Q150 470 108 660',.16],['M224 300Q250 470 292 660',.16],['M200 296Q198 480 200 680',.1],['M160 300Q110 460 70 660',.12],['M240 300Q290 460 330 660',.12]].map(([p,o])=>`<path d="${p}" stroke="#000" stroke-width="10" fill="none" opacity="${o}"/>`).join('');
 s+=`<path d="M150 294C110 380 64 500 44 650" stroke="#fff" stroke-width="8" fill="none" opacity=".25"/>`;
 const P=[[96,520],[300,520],[74,600],[326,600],[124,450],[276,450],[110,620],[290,620],[150,560],[250,560],[60,640],[340,640]];
 if(c.deco==='stars'){P.forEach(([x,y],i)=>s+=star(x,y,i%3?5:8,i%2?'#ffffff':'#f6c443'));s+=`<path d="M92 470a16 16 0 1 0 16 22a12 12 0 1 1 -16 -22Z" fill="#f6c443"/>`}
 if(c.deco==='snow')P.forEach(([x,y],i)=>s+=snowf(x,y,i%3?7:11,'#ffffff',1.8));
 if(c.deco==='sparks')P.forEach(([x,y],i)=>s+=star(x,y,i%3?4:6,'#fff3a0'));
 if(c.deco==='eyes')[[92,560],[308,560],[150,630],[250,630]].forEach(([x,y],i)=>s+=`<circle cx="${x}" cy="${y}" r="${i<2?22:15}" fill="#fff" opacity=".85"/><circle cx="${x}" cy="${y}" r="${i<2?14:9}" fill="#7a4fd0"/><circle cx="${x}" cy="${y}" r="${i<2?6:4}" fill="#ffd84d"/>`)+`<path d="M200 300V680" stroke="#7a4fd0" stroke-width="4" opacity=".5"/>`;
 s+='</g>';
 if(c.fur){s+=`<path d="M44 650${hem}" stroke="#fff" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M150 294C110 380 64 500 44 650M250 294C290 380 336 500 356 650" stroke="#fff" stroke-width="20" fill="none"/>`;
  [[70,592],[90,520],[118,440],[330,592],[310,520],[282,440],[100,664],[150,676],[200,680],[250,676],[300,664],[56,646],[344,646]].forEach(([x,y])=>s+=`<path d="M${x} ${y-5}l-3 9h6Z" fill="#222"/>`)}
 else s+=`<path d="M44 650${hem}" stroke="${c.t}" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
 return s}
function capeSvg(id){const c=find('cape',id);if(id==='none')return '';if(c.big)return bigCape(c);let s=`<path d="M152 294C116 400 86 520 66 645Q200 680 334 645C314 520 284 400 248 294Q200 280 152 294Z" fill="${c.c}" opacity="${c.sheer?.65:1}"/><path d="M66 645Q200 680 334 645" stroke="${c.t}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
 if(c.sp)[[100,560],[90,610],[300,560],[312,610],[120,500],[282,500]].forEach(([x,y])=>s+=c.sheer?snowf(x,y,8):star(x,y,6,c.t));return s}
const capeClasp='<circle cx="164" cy="296" r="7" fill="#f6c443" stroke="#d39a1c" stroke-width="2"/><circle cx="236" cy="296" r="7" fill="#f6c443" stroke="#d39a1c" stroke-width="2"/>';
const FLAT='M9 -9C11 -2 11 6 8 11L-22 13C-33 13 -35 2 -26 -2C-17 -6 -6 -7 9 -9Z';
const HEEL='M10 -16C12 -6 11 0 9 3C0 6 -10 12 -18 18C-22 21 -26 22 -30 22C-36 22 -36 15 -30 13C-22 9 -12 1 -4 -6C1 -11 6 -14 10 -16Z';
const SPIKE=(c)=>`<path d="M4 3L10.5 2L9.6 25L7.2 25Z" fill="${c}"/>`;
function shoe(id){const hi=(o=.6)=>`<path d="M-26 1C-20 -3 -12 -5 -4 -6" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="${o}"/>`;
 switch(id){
 case 'glass':return `<path d="${FLAT}" fill="#d9f2ff" opacity=".85" stroke="#8fcdf2" stroke-width="1.8"/><path d="M8 11L-22 13" stroke="#8fcdf2" stroke-width="3" stroke-linecap="round"/>${hi(.9)}<path d="M-14 4L-4 -2M-8 8L4 2" stroke="#fff" stroke-width="1.5" opacity=".7"/>${star(-18,2,4,'#fff')}`;
 case 'ballet':return `<path d="M-2 -6L12 -40M10 -6L-4 -36" stroke="#ff9cc4" stroke-width="3" stroke-linecap="round"/><path d="${FLAT}" fill="#ffa8cb" stroke="#f07aab" stroke-width="1.5"/><path d="M8 -8C0 -3 -10 -3 -18 -1" stroke="#e0628f" stroke-width="2" fill="none" opacity=".7"/><path d="M-16 -3q-6 -6 -9 0q5 3 9 0q4 -6 9 -1q-5 4 -9 1Z" fill="#ff7fb0"/><path d="M8 11L-22 13" stroke="#f07aab" stroke-width="3" stroke-linecap="round"/>${hi()}`;
 case 'goldh':return SPIKE('#c98e17')+`<path d="${HEEL}" fill="#f6c443" stroke="#d39a1c" stroke-width="1.5"/><path d="M6 -12L-10 -1" stroke="#d39a1c" stroke-width="3.5" stroke-linecap="round"/><path d="M-7 -4l3 -4l3 4l-3 4Z" fill="#fff6c8"/><path d="M-28 15C-20 11 -12 5 -4 -1" stroke="#fff3b0" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/>`;
 case 'pinkh':return SPIKE('#d9578f')+`<path d="${HEEL}" fill="#ff8fc0" stroke="#e0628f" stroke-width="1.5"/>${[[-24,15],[-16,10],[-8,4],[-20,18],[-12,12],[0,-4],[4,-10]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('')}<path d="M-6 -6q-6 -8 -10 -1q6 3 10 1q3 -8 10 -4q-5 5 -10 4Z" fill="#ff5c9a"/>`;
 case 'iceh':return SPIKE('#9fd6f5')+`<path d="${HEEL}" fill="#dff4ff" opacity=".9" stroke="#8fcdf2" stroke-width="1.6"/><path d="M-28 15C-20 11 -12 5 -4 -1" stroke="#fff" stroke-width="2.5" fill="none" opacity=".9" stroke-linecap="round"/>`+snowf(-12,6,5,'#7cc8f5',1.3);
 case 'sneak':return `<path d="M10 -12C13 -2 12 8 10 12L-24 13C-35 13 -37 2 -28 -3C-18 -8 -6 -11 10 -12Z" fill="#fff" stroke="#d6cfe0" stroke-width="1.5"/><path d="M11 10L-26 12C-34 12 -36 16 -30 18L10 18Z" fill="#ff7fb0"/><path d="M4 -4C-4 0 -14 4 -22 6" stroke="#ff7fb0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-2 -10l-5 4M-7 -9l-5 4M-12 -7l-5 4" stroke="#b9a9d0" stroke-width="1.6" stroke-linecap="round"/>`;
 case 'boots':return `<path d="M-8 -64H10C12 -30 12 -6 10 6L-6 6C-14 10 -22 14 -28 14C-35 14 -35 6 -29 3C-20 -2 -12 -6 -9 -12Z" fill="#9b5de5"/><path d="M-9 -64H11" stroke="#c9a7ff" stroke-width="6" stroke-linecap="round"/><path d="M4 5L10 5L10 16L5 16Z" fill="#6b3bb5"/>${[[0,-48],[4,-30],[-2,-16],[-18,6]].map(([x,y])=>star(x,y,3,'#fff')).join('')}`;
 case 'rainbows':return `<path d="M10 -12C13 -2 12 8 10 12L-24 13C-35 13 -37 2 -28 -3C-18 -8 -6 -11 10 -12Z" fill="#fff" stroke="#d6cfe0" stroke-width="1.5"/>`+['#ff6b7f','#ffa24d','#ffd84d','#6fd88a','#5cb8f0','#9b7cf0'].map((c,i)=>`<path d="M${11-i*.2} ${10+i*1.6}L-30 ${11.5+i*1.6}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`).join('')+`<path d="M4 -4C-4 0 -14 4 -22 6" stroke="#9b7cf0" stroke-width="3" fill="none" stroke-linecap="round"/>${star(-2,2,4.5,'#ffd84d')}`;
 case 'maryj':return `<path d="${FLAT}" fill="#d8283a" stroke="#9e1424" stroke-width="1.5"/><path d="M8 -6C0 -10 -8 -8 -12 -3" stroke="#9e1424" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="-12" cy="-3" r="2.6" fill="#f6c443"/><path d="M8 11L-22 13" stroke="#6e0d18" stroke-width="3" stroke-linecap="round"/>${hi(.8)}`;
 case 'bflysand':return `<path d="M9 8C9 11 8 12 6 12L-24 13C-32 13 -33 8 -27 7Z" fill="#f2b6d0" stroke="#e0628f" stroke-width="1.5"/><path d="M8 -8L-6 8M2 -10L10 6M-14 2L-22 8" stroke="#ff7fb0" stroke-width="3" stroke-linecap="round"/>${bfly(-6,-2,.55,'#9b6cf0')}`;
 case 'cowgirl':return `<path d="M-10 -62H12C14 -30 13 -6 11 6L-6 8C-16 12 -26 14 -32 13C-37 12 -36 6 -30 3C-22 -2 -14 -6 -11 -14Z" fill="#ff7fb0" stroke="#d9578f" stroke-width="1.5"/><path d="M-12 -62L-8 -54L-4 -62L0 -54L4 -62L8 -54L12 -62" stroke="#d9578f" stroke-width="2.5" fill="none"/><path d="M4 6L11 6L12 15L5 15Z" fill="#a8456e"/><path d="M-30 13H8" stroke="#a8456e" stroke-width="3" stroke-linecap="round"/>${star(1,-34,7,'#fff','stroke="#d9578f" stroke-width="1"')}<path d="M-2 -18q6 -6 10 0" stroke="#fff" stroke-width="2" fill="none"/>`;
 case 'bunnysl':return `<path d="M-14 -6C-20 -26 -12 -34 -8 -20Z" fill="#fff" stroke="#e8c4d6" stroke-width="1.5"/><path d="M-4 -8C-4 -30 6 -34 4 -16Z" fill="#fff" stroke="#e8c4d6" stroke-width="1.5"/><path d="M-12 -10C-15 -22 -12 -24 -10 -16ZM-2 -10C-1 -26 4 -26 2 -14Z" fill="#ffb3cf"/><path d="M12 -10C14 -2 13 8 10 13L-26 14C-38 14 -40 0 -30 -6C-18 -12 -4 -12 12 -10Z" fill="#fff" stroke="#e8c4d6" stroke-width="1.5"/><circle cx="-26" cy="0" r="2.2" fill="#222"/><circle cx="-34" cy="4" r="2.4" fill="#ff8fb5"/><path d="M-28 6q4 3 8 0" stroke="#e0628f" stroke-width="1.2" fill="none"/>`;
 case 'emeraldh':return SPIKE('#1f7a4f')+`<path d="${HEEL}" fill="#2f9d68" stroke="#1f7a4f" stroke-width="1.5"/><path d="M-6 -12l6 -7l6 7l-6 9Z" fill="#7ff0c4" stroke="#fff" stroke-width="1.5"/><path d="M-28 15C-20 11 -12 5 -4 -1" stroke="#bff3dc" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/>${[[-20,14],[-14,10],[2,-6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4" fill="#f6c443"/>`).join('')}`;
 case 'snowb':return `<path d="M-8 -44H12C13 -24 12 -6 10 8L-26 12C-38 12 -38 0 -28 -4C-18 -8 -10 -10 -9 -18Z" fill="#9fd6f5" stroke="#6fbbe8" stroke-width="1.5"/><path d="M11 9L-28 12C-36 12 -38 17 -32 18L11 18Z" fill="#5a7fa8"/>${[-10,-5,0,5,10,15].map(x=>`<circle cx="${x-1}" cy="-46" r="6" fill="#fff"/>`).join('')}${[-34,-28,-22].map(x=>`<circle cx="${x}" cy="-2" r="4" fill="#fff"/>`).join('')}${snowf(2,-22,6,'#fff',1.6)}`;
 case 'wingh':return SPIKE('#c98e17')+`<path d="M8 -14C18 -26 30 -26 28 -18C34 -18 34 -10 26 -8C30 -4 24 0 14 -4Z" fill="#fff" stroke="#e0c27a" stroke-width="1.5"/><path d="M14 -12C20 -16 24 -18 26 -16M14 -8C20 -10 24 -10 26 -9" stroke="#e0c27a" stroke-width="1.2" fill="none"/><path d="${HEEL}" fill="#f6c443" stroke="#d39a1c" stroke-width="1.5"/>${star(-8,-2,4.5,'#fff6c8')}<path d="M-28 15C-20 11 -12 5 -4 -1" stroke="#fff3b0" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/>`;
 default:return `<path d="${FLAT}" fill="#fff" stroke="#e8c4d6" stroke-width="1.5"/><path d="M8 -8C0 -3 -10 -3 -18 -1" stroke="#f2b6d0" stroke-width="2" fill="none"/><path d="M8 11L-22 13" stroke="#f2b6d0" stroke-width="3" stroke-linecap="round"/>${[-22,-18,-14].map((x,i)=>`<circle cx="${x}" cy="${-1-i}" r="2.6" fill="#fff" stroke="#e0d2e6" stroke-width="1"/>`).join('')}${hi(.4)}`}}
function shoes(id){const o=`<g transform="translate(187 656)">${shoe(id)}</g>`;return o+mir(o)}
function neckl(id){const n=NECK.find(n=>n.id===id),j=necklOne(id);return n&&n.big?`<g transform="translate(200 290) scale(1.25) translate(-200 -290)">${j}</g>`:j}
function necklOne(id){const ch='<path d="M180 290Q200 320 220 290" stroke="#e0b44a" stroke-width="2" fill="none"/>';
 switch(id){case 'pearls':{let s='';for(let i=0;i<=8;i++){const t=i/8;s+=`<circle cx="${f1(180+40*t)}" cy="${f1(292+24*Math.sin(Math.PI*t))}" r="3.6" fill="#fff" stroke="#d9cfe0"/>`}return s}
 case 'locket':return ch+heart(200,316,9,'#ff5c9a','stroke="#e0b44a" stroke-width="2"');
 case 'gem':return ch+'<path d="M200 304l9 10l-9 15l-9-15Z" fill="#9b6cf0" stroke="#fff" stroke-width="1.5"/>';
 case 'starn':return ch+star(200,316,11,'#ffd34d','stroke="#e0a91c" stroke-width="1.5"');
 case 'diacollar':return `<path d="M174 290Q200 342 226 290" stroke="#dfe8f0" stroke-width="3" fill="none"/>`+arcN(9,174,226,290,26).map(([x,y],i)=>dia(x,y,i%2?5:6.5,'#e9f6ff')+(i%2?'':`<path d="M${x} ${y+7}V${y+13}" stroke="#cfe6f5" stroke-width="1.2"/>`+dia(x,y+17,4.5,'#e9f6ff'))).join('')+glint(186,296,5)+glint(214,320,6)+glint(200,330,4);
 case 'rubyheart':return gch(3)+`<ellipse cx="200" cy="322" rx="17" ry="16" fill="#f6c443" stroke="#d39a1c" stroke-width="1.5"/>`+arcRing(200,322,15.5,12).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#fff" stroke="#cfe6f5" stroke-width=".6"/>`).join('')+heart(200,322,9,'#d8203a','stroke="#8e1428" stroke-width="1.5"')+`<path d="M195 317q2 -2 4 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>`+glint(214,312,6)+glint(188,334,4);
 case 'rainbowbib':{const C=['#ff4d6d','#ff9a3c','#ffd23f','#3ccf7a','#3fa9f5','#8a5cf0','#ff6fc0'];return gch(2)+arcN(7,178,222,292,24).map(([x,y],i)=>dia(x,y,6,C[i])).join('')+arcN(5,186,214,304,22).map(([x,y],i)=>`<path d="M${x} ${y-3}V${y+4}" stroke="#e0b44a" stroke-width="1.2"/>`+drop(x,y+10,5,C[(i*2+1)%7])).join('')+dia(200,334,8,'#ff4d6d')+glint(180,302,5)+glint(220,302,5)+glint(206,338,5)}
 case 'sapflake':return gch(2)+`<circle cx="200" cy="324" r="15" fill="#1d4fb8" opacity=".25"/>`+snowf(200,324,15,'#2f6fe0',3.2)+snowf(200,324,15,'#bfe0ff',1.2)+dia(200,324,6,'#2f6fe0')+arcRing(200,324,15,6).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#fff"/>`).join('')+glint(216,314,6)+glint(186,336,4);
 case 'sunmed':return gch(3.5)+Array.from({length:16},(_,i)=>{const a=i*Math.PI/8,r=i%2?19:23;return `<path d="M${f1(200+9*Math.cos(a-.2))} ${f1(326+9*Math.sin(a-.2))}L${f1(200+r*Math.cos(a))} ${f1(326+r*Math.sin(a))}L${f1(200+9*Math.cos(a+.2))} ${f1(326+9*Math.sin(a+.2))}Z" fill="#f6c443" stroke="#d39a1c" stroke-width=".8"/>`}).join('')+`<circle cx="200" cy="326" r="12" fill="#f6c443" stroke="#d39a1c" stroke-width="1.5"/><circle cx="200" cy="326" r="8" fill="#ffe680"/>`+dia(200,326,5,'#ff7a2f')+glint(218,312,6)+glint(184,340,5);
 case 'pearlfall':{let o='';[[20,3],[30,3.4],[40,3.8]].forEach(([d,r],k)=>{o+=arcN(10+k*2,176-k*2,224+k*2,290,d).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#d9cfe0" stroke-width=".8"/><circle cx="${f1(x-r*.35)}" cy="${f1(y-r*.35)}" r="${f1(r*.3)}" fill="#fff" opacity=".9"/>`).join('')});return o+`<ellipse cx="200" cy="341" rx="5.5" ry="7.5" fill="#fff" stroke="#d9cfe0"/>`+dia(200,330,3.5,'#ffb3cf')+glint(212,338,5)+glint(184,318,4)}
 case 'royaljewels':{let o=gch(3)+`<path d="M174 292Q200 326 226 292L230 300Q200 344 170 300Z" fill="#f6c443" stroke="#d39a1c" stroke-width="1.5"/>`;
  o+=arcN(7,176,224,296,22).map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="1.6" fill="#fff6c8"/>`).join('');
  o+=[[180,312,'#2fb36a'],[190,322,'#2f6fe0'],[210,322,'#2f6fe0'],[220,312,'#2fb36a']].map(([x,y,c])=>`<path d="M${x} ${y-4}V${y+2}" stroke="#d39a1c" stroke-width="1.4"/>`+drop(x,y+8,5,c)).join('');
  return o+`<path d="M200 318V326" stroke="#d39a1c" stroke-width="2"/><path d="M188 330h24l-4 6h-16Z" fill="#f6c443" stroke="#d39a1c" stroke-width="1"/>`+dia(200,346,10,'#9b4dea')+`<circle cx="200" cy="346" r="3" fill="#fff" opacity=".7"/>`+[[192,330],[200,330],[208,330]].map(([x,y])=>`<circle cx="${x}" cy="${y-2}" r="2" fill="#d8203a"/>`).join('')+glint(214,340,7)+glint(184,306,5)+glint(224,300,4)}}return ''}
const arcN=(n,x0,x1,y0,d)=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return [f1(x0+(x1-x0)*t),f1(y0+d*Math.sin(Math.PI*t))]});
const arcRing=(cx,cy,r,n)=>Array.from({length:n},(_,i)=>[f1(cx+r*Math.cos(i*2*Math.PI/n)),f1(cy+r*Math.sin(i*2*Math.PI/n))]);
const dia=(x,y,r,c)=>`<path d="M${x} ${f1(y-r)}L${f1(+x+r*.8)} ${y}L${x} ${f1(+y+r)}L${f1(x-r*.8)} ${y}Z" fill="${c}" stroke="#fff" stroke-width="1"/><path d="M${x} ${f1(y-r)}L${f1(x-r*.3)} ${y}L${x} ${f1(+y+r)}" fill="#fff" opacity=".35"/>`;
const drop=(x,y,r,c)=>`<path d="M${x} ${f1(y-r*1.6)}C${f1(+x+r)} ${f1(y-r*.4)} ${f1(+x+r)} ${f1(+y+r)} ${x} ${f1(+y+r)}C${f1(x-r)} ${f1(+y+r)} ${f1(x-r)} ${f1(y-r*.4)} ${x} ${f1(y-r*1.6)}Z" fill="${c}" stroke="#fff" stroke-width="1"/><circle cx="${f1(x-r*.3)}" cy="${y}" r="${f1(r*.3)}" fill="#fff" opacity=".7"/>`;
const glint=(x,y,r)=>`<path d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z" fill="#fff"/>`;
const gch=w=>`<path d="M178 290Q200 324 222 290" stroke="#e0b44a" stroke-width="${w}" fill="none"/>`;
const dk=(h,a)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*(1-a)).toString(16).padStart(2,'0')).join('');
const TOP='M200 80C164 78 122 98 114 152';
const INNER='C136 166 148 132 170 119C184 111 194 109 200 109Z';
const LOCK={long:TOP+'C108 196 110 260 114 310C116 346 122 372 136 388C144 378 148 352 148 322C148 276 140 236 138 200'+INNER,
waves:TOP+'C108 192 126 230 114 272C102 312 128 344 118 384C124 396 136 400 144 394C148 370 136 342 144 312C152 280 138 240 138 200'+INNER,
bob:TOP+'C108 198 110 240 118 262C124 274 140 278 154 270C146 262 140 250 138 236C136 222 138 210 138 200'+INNER,
braid:TOP+'C113 160 114 166 117 171'+INNER,
pig:TOP+'C96 140 70 196 74 262C76 296 86 318 98 314C104 300 98 270 102 240C106 214 120 196 134 188C136 182 136 176 136 170'+INNER,
tuck:TOP+'C112 164 116 174 124 180C130 178 134 172 136 164'+INNER};
const BACK={long:'M200 76C142 76 106 114 104 176C102 250 98 340 106 432C118 446 140 446 156 438C172 448 228 448 244 438C260 446 282 446 294 432C302 340 298 250 296 176C294 114 258 76 200 76Z',
waves:'M200 76C142 76 106 114 104 176C102 226 118 260 104 306C92 352 120 394 106 440C130 456 270 456 294 440C280 394 308 352 296 306C282 260 298 226 296 176C294 114 258 76 200 76Z',
xl:'M200 76C142 76 104 114 102 176C98 320 96 500 108 652Q200 676 292 652C304 500 302 320 298 176C296 114 258 76 200 76Z',
bob:'M200 76C146 76 108 112 106 170C104 220 108 254 120 268L280 268C292 254 296 220 294 170C292 112 254 76 200 76Z',
dome:'M200 76C146 76 110 112 110 168C110 186 116 198 124 200L276 200C284 198 290 186 290 168C290 112 254 76 200 76Z',
pony:'M250 104C326 112 346 222 320 306C312 336 290 342 297 304C308 244 300 180 246 156Z'};
function braidSvg(c,y0,y1,g,d,h,step=9){ // tight 3-strand plait: slanted strands alternate sides; drawn bottom-up so each tucks under the one above
 const f=v=>(+v).toFixed(1),segs=[];
 for(let y=y0,i=0;y<=y1-2.2*step;y+=step,i++){
  const w=31-(y-y0)*.045,sd=i%2?1:-1,X=t=>f(c+sd*t*w),Y=t=>f(y+t*step);
  const seg=`M${X(.52)} ${Y(0)}C${X(.25)} ${Y(-.2)} ${X(-.05)} ${Y(.6)} ${X(-.2)} ${Y(1.4)}C${X(-.28)} ${Y(1.9)} ${X(-.2)} ${Y(2.35)} ${X(-.05)} ${Y(2.3)}C${X(.15)} ${Y(2.2)} ${X(.38)} ${Y(1.7)} ${X(.52)} ${Y(1.2)}C${X(.62)} ${Y(.8)} ${X(.62)} ${Y(.25)} ${X(.52)} ${Y(0)}Z`;
  segs.push(`<path d="${seg}" fill="${d}" opacity=".45" transform="translate(0 2)"/><path d="${seg}" fill="${g}" stroke="${d}" stroke-width=".8" stroke-opacity=".6"/>`+
   `<path d="M${X(.48)} ${Y(.4)}C${X(.28)} ${Y(.35)} ${X(.05)} ${Y(1)} ${X(-.1)} ${Y(1.75)}" stroke="${h}" stroke-width="2.2" fill="none" opacity=".95" stroke-linecap="round"/>`+
   `<path d="M${X(.52)} ${Y(.95)}C${X(.32)} ${Y(.95)} ${X(.12)} ${Y(1.5)} ${X(.02)} ${Y(2.05)}" stroke="${d}" stroke-width=".9" fill="none" opacity=".45" stroke-linecap="round"/>`+
   `<path d="M${X(.38)} ${Y(.15)}C${X(.2)} ${Y(.25)} ${X(-.02)} ${Y(.8)} ${X(-.14)} ${Y(1.35)}" stroke="${d}" stroke-width=".8" fill="none" opacity=".3" stroke-linecap="round"/>`);
 }
 return segs.reverse().join('');
}
function hair(st,c,h){const d=dk(c,.3),g=`url(#hg${c.slice(1)})`,F=(p,f=g)=>`<path d="${p}" fill="${f}"/>`;
 const shine=`<path d="M140 124Q162 94 192 89Q166 106 150 134Z" fill="${h}" opacity=".8"/><path d="M146 122Q166 102 190 96" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>`;
 const strand={long:'M126 190C122 240 124 300 132 360',waves:'M126 196C118 240 132 280 124 330',bob:'M124 190C120 220 122 244 128 262'};
 const neckShade=`<path d="M152 206Q200 236 248 206L250 300L150 300Z" fill="${d}" opacity=".55"/>`;
 const side=k=>F(LOCK[k])+shine+(strand[k]?`<path d="${strand[k]}" stroke="${d}" stroke-width="2.5" fill="none" opacity=".4" stroke-linecap="round"/>`:'');
 const part=`<path d="M200 81V107" stroke="${d}" stroke-width="2.5" stroke-linecap="round"/>`;
 const zz='M200 109L193 103.5L207 97.5L193.5 91.5L206.5 86L194.5 81L205 76.5L196 72.5L200 70';
 const zigzag=`<clipPath id="zzc"><path d="${BACK.dome}"/></clipPath><g clip-path="url(#zzc)"><path d="${zz}" stroke="${d}" stroke-width="3.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${zz}" stroke="#e9b99c" stroke-width="1.3" opacity=".85" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g>`;
 const front=(k,extra='',pt=part)=>side(k)+extra+mir(side(k)+extra)+pt;
 const tie=(x,y)=>`<circle cx="${x}" cy="${y}" r="8" fill="#ff7fb0"/>`;
 switch(st){
 case 'shoulder':{const fr=F('M178 84C150 84 122 102 116 146C110 190 110 250 114 296C124 306 140 306 148 296C142 262 138 228 140 196C141 166 150 136 168 118C172 114 176 112 178 112Z')+F('M178 84C214 78 262 96 276 140C288 180 286 240 292 296C282 306 266 306 256 298C262 262 262 222 256 190C250 160 236 134 214 120C200 112 186 110 176 112C178 104 178 94 178 84Z');
  const st=`<g fill="none" stroke-linecap="round"><path d="M178 86V110" stroke="${d}" stroke-width="3" opacity=".6" filter="url(#sb1)"/><path d="M232 104C258 132 266 200 270 292M250 116C272 154 276 220 282 294M150 104C128 140 124 220 126 294M138 120C120 170 120 240 122 290M214 96C240 112 252 150 258 190" stroke="${d}" stroke-width="2" opacity=".4"/><path d="M190 90C228 90 256 108 266 140M168 92C146 100 130 120 124 150" stroke="${h}" stroke-width="7" opacity=".55" filter="url(#sb1)"/></g>`;
  return [F('M200 76C140 76 104 116 104 180C104 230 108 272 116 300C140 312 260 312 284 300C292 272 296 230 296 180C296 116 260 76 200 76Z')+neckShade,fr+st]}
 case 'waves':return [F(BACK.waves)+neckShade,front('waves')];
 case 'xl':{let sp='';[[116,300],[286,340],[112,460],[290,520],[120,600],[282,620]].forEach(([x,y])=>sp+=star(x,y,6,'#fff','opacity=".85"'));return [F(BACK.xl)+neckShade+sp,front('long')]}
 case 'bob':return [F(BACK.bob),front('bob')];
 case 'pony':return [F(BACK.dome)+F(BACK.pony)+`<path d="M304 180Q316 240 304 300" stroke="${d}" stroke-width="2.5" fill="none" opacity=".45" stroke-linecap="round"/>`,front('tuck')+`<path d="M244 108Q258 112 268 124" stroke="#ff7fb0" stroke-width="9" stroke-linecap="round" fill="none"/>`];
 case 'bun':return [`<circle cx="200" cy="70" r="32" fill="${g}"/>`+F(BACK.dome),front('tuck')+`<path d="M182 68Q200 48 220 68Q205 82 192 74" stroke="${d}" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/><path d="M174 92Q200 82 226 92" stroke="#ff7fb0" stroke-width="7" stroke-linecap="round" fill="none"/>`];
 case 'pigtails':return [F(BACK.dome),front('pig',`<path d="M88 236Q96 272 92 300" stroke="${d}" stroke-width="2.5" fill="none" opacity=".4" stroke-linecap="round"/>`+tie(128,186))];
 case 'braids':{let b=`<path d="M120 158C110 180 114 204 121 222L151 222C152 204 144 180 136 162Z" fill="${g}"/>`+braidSvg(136,208,402,g,d,h);b+=`<path d="M126 406C123 424 129 440 136 446C143 440 149 424 146 406Z" fill="${g}" stroke="${d}" stroke-width="1.4"/><path d="M132 412L131 436M136 412V442M140 412L141 436" stroke="${d}" stroke-width="1" opacity=".45" stroke-linecap="round"/><rect x="122" y="400" width="28" height="10" rx="4.5" fill="#ff7fb0"/>`;return [F(BACK.dome),front('braid','',zigzag),b+mir(b)]}
 case 'curls':{let bk=F(BACK.long),fr='';[[110,176],[102,222],[100,268],[104,314],[102,360],[110,404],[126,438],[160,450],[200,454]].forEach(([x,y])=>bk+=`<circle cx="${x}" cy="${y}" r="21" fill="${g}"/><circle cx="${400-x}" cy="${y}" r="21" fill="${g}"/>`);
  [[118,214],[114,254],[118,294],[122,334],[134,370]].forEach(([x,y])=>fr+=`<circle cx="${x}" cy="${y}" r="15" fill="${g}"/><path d="M${x-7} ${y+2}a7 7 0 0 1 12 -5" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`);return [bk+neckShade,front('long',fr)]}
 case 'spacebuns':{const bun=x=>`<circle cx="${x}" cy="78" r="30" fill="${g}"/><path d="M${x-16} 74Q${x} 52 ${x+16} 74Q${x+2} 90 ${x-8} 80" stroke="${d}" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`;
  return [F(BACK.dome),bun(146)+bun(254)+front('tuck')+`<circle cx="162" cy="100" r="6" fill="#ff7fb0"/><circle cx="238" cy="100" r="6" fill="#ff7fb0"/>`]}
 case 'mohawk':{const scalp=`<path d="M200 74C146 74 114 112 114 170L286 170C286 112 254 74 200 74Z" fill="${SKIN}"/>`;
  const stub=`<path d="M122 174C114 116 150 76 200 76C250 76 286 116 278 174C268 140 242 116 200 113C158 116 132 140 122 174Z" fill="${c}" opacity=".28"/>`;
  const seg=(x0,x1,yb,yt,f)=>{const w=x1-x0;return `<path d="M${x0} ${yb+2}L${x0} ${yt+10}L${f1(x0+w*.2)} ${yt+2}L${f1(x0+w*.38)} ${yt+9}L${f1(x0+w*.55)} ${yt}L${f1(x0+w*.72)} ${yt+8}L${f1(x0+w*.88)} ${yt+1}L${x1} ${yt+10}L${x1} ${yb+2}Q${(x0+x1)/2} ${yb-4} ${x0} ${yb+2}Z" fill="${f}" stroke="${d}" stroke-width="1.6" stroke-linejoin="round"/>`};
  let cr=`<path d="M182 124Q200 118 218 124L214 80Q200 76 186 80Z" fill="${g}" stroke="${d}" stroke-width="1.4"/>`;[[187,213,84,22,d],[186,214,94,44,g],[185,215,106,68,g],[184,216,120,94,g]].forEach(([a,b,yb,yt,f],i)=>{cr+=seg(a,b,yb,yt,f)+`<path d="M${a+2} ${yb}V${yt+12}" stroke="${d}" stroke-width="4" opacity=".45"/><path d="M${(a+b)/2+3} ${yb-4}V${yt+14}M${(a+b)/2-5} ${yb-3}V${yt+16}" stroke="${h}" stroke-width="2" opacity="${.3+i*.12}" stroke-linecap="round"/>`});
  return [scalp,stub+cr]}
 case 'libspikes':{let sp='';for(let i=0;i<9;i++){const a=Math.PI*(1.08+i*.105),b=.13,R=i%2?118:132,cx=200,cy=160;sp+=`<path d="M${f1(cx+70*Math.cos(a-b))} ${f1(cy+70*Math.sin(a-b))}L${f1(cx+R*Math.cos(a))} ${f1(cy+R*Math.sin(a))}L${f1(cx+70*Math.cos(a+b))} ${f1(cy+70*Math.sin(a+b))}Z" fill="${g}" stroke="${d}" stroke-width="1.5" stroke-linejoin="round"/><path d="M${f1(cx+76*Math.cos(a))} ${f1(cy+76*Math.sin(a))}L${f1(cx+(R-12)*Math.cos(a))} ${f1(cy+(R-12)*Math.sin(a))}" stroke="${h}" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>`}
  return [sp+F(BACK.dome),front('tuck')]}
 case 'pixie':{let fr='';[[146,128,16],[164,140,18],[184,146,18],[206,146,18],[226,140,18],[246,128,16]].forEach(([x,y,l],i)=>fr+=`<path d="M${x-14} ${y-30}L${x+(i%2?4:-4)} ${y+l-10}L${x+14} ${y-30}Z" fill="${g}"/>`);
  let top='';[[150,96,-40],[172,80,-20],[200,74,0],[228,80,20],[250,96,40]].forEach(([x,y,r])=>top+=`<path d="M${x-14} ${y+10}L${x+f1(26*Math.sin(r*Math.PI/180))} ${y-f1(30*Math.cos(r*Math.PI/180))}L${x+14} ${y+10}Z" fill="${g}"/>`);
  const tk=F('M140 120Q200 64 260 120Z')+F(LOCK.tuck)+`<path d="M120 170L112 200L132 186Z" fill="${g}"/>`;return [F(BACK.dome)+top,tk+mir(tk)+F('M124 150C130 104 160 86 200 86C240 86 270 104 276 150C262 120 236 108 200 108C164 108 138 120 124 150Z')+fr]}
 case 'sideshave':return [F('M200 76C258 76 294 114 296 176C298 230 300 270 294 300C280 312 262 312 252 302L240 120L200 76Z')+F(BACK.dome),buzz(c,d,1)+mir(side('long'))+F('M138 140C150 92 196 74 240 84C276 94 292 130 290 176C290 200 286 220 280 236C278 196 266 160 244 140C214 116 170 118 138 140Z')+`<path d="M160 120C196 98 244 100 270 140" stroke="${h}" stroke-width="4" opacity=".5" fill="none" stroke-linecap="round"/>`];
 case 'shag':{const jag=`<path d="M106 250L114 286L124 258L134 292L144 262L150 290L158 240Z" fill="${g}"/>`;
  return [F('M200 76C142 76 106 114 104 176C102 220 104 250 108 272L292 272C296 250 298 220 296 176C294 114 258 76 200 76Z')+jag+mir(jag)+neckShade,front('bob')+`<path d="M126 150C116 190 116 230 124 262" stroke="#ff3fa4" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M128 156C120 190 120 226 126 254" stroke="#ff9ad2" stroke-width="3" fill="none" stroke-linecap="round"/>`+F('M150 112L156 150L168 118L180 148L190 114L204 146L214 112L226 144L236 114L246 140L252 108Q200 88 150 112Z')]}
 default:return [F(BACK.long)+neckShade,front('long')]}}
function buzz(c,d,half){const p='M126 176C120 120 152 84 200 82C248 84 280 120 274 176C266 140 240 118 200 116C160 118 134 140 126 176Z';
 const b=`<path d="${p}" fill="${c}" opacity=".55"/>`+[...Array(26)].map((_,i)=>{const x=140+(i%13)*10,y=(i<13?94:104)+Math.abs(x-200)*.3;return `<circle cx="${x}" cy="${f1(y)}" r="1" fill="${d}" opacity=".5"/>`}).join('');
 return half?`<clipPath id="bzh"><rect x="0" y="0" width="200" height="400"/></clipPath><g clip-path="url(#bzh)">${b}</g>`:b}
function accSvg(id){switch(id){
 case 'tiara':return '<path d="M168 94L171 68L185 84L200 58L215 84L229 68L232 94Q200 86 168 94Z" fill="#eef0fb" stroke="#a9acc9" stroke-width="2" stroke-linejoin="round"/><circle cx="200" cy="74" r="5.5" fill="#ff6fa5"/><circle cx="173" cy="76" r="3.5" fill="#7cc8f5"/><circle cx="227" cy="76" r="3.5" fill="#7cc8f5"/>';
 case 'snowtiara':return '<path d="M160 100Q200 78 240 100" stroke="#e8f6ff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M176 92L180 76L188 88M224 92L220 76L212 88" stroke="#cfeeff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+snowf(200,70,16,'#bfe8ff',4)+snowf(200,70,16,'#fff',1.8)+'<circle cx="200" cy="70" r="4" fill="#7cc8f5"/><circle cx="172" cy="94" r="3" fill="#7cc8f5"/><circle cx="228" cy="94" r="3" fill="#7cc8f5"/>';
 case 'crown':return '<path d="M164 96L160 56L182 78L200 44L218 78L240 56L236 96Q200 86 164 96Z" fill="#f6c443" stroke="#d39a1c" stroke-width="2.5" stroke-linejoin="round"/><circle cx="160" cy="56" r="4.5" fill="#f6c443"/><circle cx="200" cy="44" r="4.5" fill="#f6c443"/><circle cx="240" cy="56" r="4.5" fill="#f6c443"/><circle cx="200" cy="74" r="6" fill="#e3263f"/><circle cx="176" cy="84" r="4" fill="#5ec8f2"/><circle cx="224" cy="84" r="4" fill="#5fd3a5"/>';
 case 'bow':return '<g transform="translate(252 104) rotate(15)"><path d="M0 0L-30 -18L-28 20Z" fill="#ff7fb0"/><path d="M0 0L30 -18L28 20Z" fill="#ff7fb0"/><circle r="8" fill="#ff5c9a"/></g>';
 case 'flowers':{let s='',cs=['#ff8fc0','#ffe27a','#c9a7f5','#ff8fc0','#ffe27a','#c9a7f5','#ff8fc0'];for(let i=0;i<7;i++){const [x,y]=qp([126,158],[200,26],[274,158],.08+i*.14);s+=`<ellipse cx="${f1(x-8)}" cy="${f1(y+4)}" rx="6" ry="3" fill="#6cc583"/>`+flower(f1(x),f1(y),6.5,cs[i],i%3===1?'#ff9a5c':'#fff3a8')}return s}
 case 'stars':return star(152,122,10,'#ffd34d','stroke="#e0a91c" stroke-width="1.5"')+star(140,148,8,'#ffd34d','stroke="#e0a91c" stroke-width="1.5"')+star(166,104,7,'#fff1a8');
 case 'headband':{let s='<path d="M126 158Q200 26 274 158" stroke="#b483e8" stroke-width="13" fill="none" stroke-linecap="round"/>';for(let i=1;i<8;i++){const [x,y]=qp([126,158],[200,26],[274,158],i/8);s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="#fff"/>`}return s}
 case 'heartband':return '<path d="M126 158Q200 26 274 158" stroke="#ff8fc0" stroke-width="11" fill="none" stroke-linecap="round"/>'+heart(170,103,9,'#ff4f8f')+heart(200,92,11,'#ff4f8f')+heart(230,103,9,'#ff4f8f');
 case 'butterfly':return bfly(254,116,1,'#7cc8f5')+bfly(148,118,.8,'#c9a7f5');
 case 'bigbow':return '<g transform="translate(200 60)"><path d="M0 0C-30 -46 -84 -40 -78 -4C-74 26 -30 18 0 0Z" fill="#e8283a"/><path d="M0 0C30 -46 84 -40 78 -4C74 26 30 18 0 0Z" fill="#e8283a"/><path d="M-6 4L-40 40L-26 38L-22 50L4 6Z" fill="#c81e30"/><path d="M6 4L40 40L26 38L22 50L-4 6Z" fill="#c81e30"/><path d="M-8 -4C-30 -30 -62 -30 -66 -8M8 -4C30 -30 62 -30 66 -8" stroke="#ff8a96" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M-70 -6C-66 10 -44 14 -22 6M70 -6C66 10 44 14 22 6" stroke="#9e1424" stroke-width="3" fill="none" opacity=".5"/><ellipse rx="13" ry="15" fill="#d8203a"/><path d="M-6 -8q6 -4 12 0" stroke="#ff9aa4" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
 case 'catears':return '<path d="M126 158Q200 26 274 158" stroke="#2a1f3a" stroke-width="9" fill="none" stroke-linecap="round"/>'+[[-1],[1]].map(([m])=>`<path d="M${200+m*44} 96L${200+m*74} 22L${200+m*88} 116Z" fill="#2a1f3a"/><path d="M${200+m*54} 98L${200+m*72} 42L${200+m*80} 108Z" fill="#ff8fc0"/>`+star(200+m*62,64,4.5,'#fff')+star(200+m*76,88,3,'#fff')).join('')+[[160,108],[180,95],[220,95],[240,108]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4" fill="#e9e3ff"/>`).join('');
 case 'punkband':{let s='<path d="M126 158Q200 26 274 158" stroke="#1d1a24" stroke-width="14" fill="none" stroke-linecap="round"/>';for(let i=1;i<10;i++){const [x,y]=qp([126,158],[200,26],[274,158],i/10),[x2,y2]=qp([126,158],[200,26],[274,158],i/10+.01),a=Math.atan2(y2-y,x2-x)-Math.PI/2,L=i%2?26:18;
  s+=`<path d="M${f1(x+7*Math.cos(a+Math.PI/2))} ${f1(y+7*Math.sin(a+Math.PI/2))}L${f1(x+L*Math.cos(a))} ${f1(y+L*Math.sin(a))}L${f1(x-7*Math.cos(a+Math.PI/2))} ${f1(y-7*Math.sin(a+Math.PI/2))}Z" fill="#d8dce6" stroke="#8d93a3" stroke-width="1.2"/>`}
  return s+[.15,.35,.65,.85].map(t=>{const [x,y]=qp([126,158],[200,26],[274,158],t);return `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.5" fill="#ff3fa4"/>`}).join('')}
 case 'unihorn':return '<path d="M126 158Q200 26 274 158" stroke="#ffb3d9" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M184 84L200 -6L216 84Z" fill="#f6c443" stroke="#d39a1c" stroke-width="2" stroke-linejoin="round"/>'+[0,1,2,3,4].map(i=>`<path d="M${186+i*1.8} ${74-i*16}L${214-i*1.8} ${66-i*16}" stroke="#fff3b0" stroke-width="3" stroke-linecap="round"/>`).join('')+flower(166,94,8,'#ff8fc0','#ffe27a')+flower(234,94,8,'#c9a7f5','#ffe27a')+flower(150,108,6,'#7cc8f5','#fff')+flower(250,108,6,'#ff8fc0','#fff')+star(222,30,5,'#fff');
 case 'bolts':{const b=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M4 -22L-10 2H0L-6 22L10 -4H0Z" fill="#ffe14d" stroke="#e0a91c" stroke-width="1.6" stroke-linejoin="round"/></g>`;return b(146,124,-20)+b(160,100,-10)+b(254,124,20)+b(240,100,10)}
 case 'halo':{let s='<ellipse cx="200" cy="40" rx="66" ry="14" fill="none" stroke="#ffe680" stroke-width="5" opacity=".9"/><ellipse cx="200" cy="40" rx="66" ry="14" fill="none" stroke="#fff" stroke-width="1.6"/>';for(let i=0;i<8;i++){const a=i*Math.PI/4;s+=star(f1(200+66*Math.cos(a)),f1(40+14*Math.sin(a)),i%2?5:8,i%2?'#fff':'#ffd34d','stroke="#e0a91c" stroke-width=".8"')}return s}
 case 'peacock':return '<g transform="translate(238 104) rotate(22)"><path d="M0 0Q-4 -50 -2 -96" stroke="#2f7a5a" stroke-width="2.5" fill="none"/><path d="M-2 -96C-26 -100 -26 -62 -2 -50C22 -62 22 -100 -2 -96Z" fill="#2fb3a0"/><ellipse cx="-2" cy="-76" rx="11" ry="14" fill="#2b6fd8"/><ellipse cx="-2" cy="-74" rx="6" ry="8" fill="#1a2f6b"/><circle cx="-4" cy="-78" r="2" fill="#fff"/><path d="M-4 -40C-30 -50 -26 -20 -4 -14M2 -40C28 -50 24 -20 2 -14" fill="#5fd38a" opacity=".85"/><circle r="12" fill="#6a2fa8" stroke="#f6c443" stroke-width="3"/><circle r="4" fill="#fff" opacity=".6" cx="-3" cy="-3"/></g>';
 case 'icespire':{let s='<path d="M150 100Q200 80 250 100L246 92Q200 74 154 92Z" fill="#dff4ff" stroke="#6fbbe8" stroke-width="2"/>';[[156,30],[170,52],[184,10],[200,-14],[216,10],[230,52],[244,30]].forEach(([x,t],i)=>{const by=f1(96-Math.abs(x-200)*.25);s+=`<path d="M${x-9} ${by}L${x} ${t}L${x+9} ${by}Z" fill="#cdeeff" stroke="#6fbbe8" stroke-width="1.6" stroke-linejoin="round" opacity=".95"/><path d="M${x-2} ${by-4}L${x} ${t+10}" stroke="#fff" stroke-width="2" opacity=".8"/>`});return s+snowf(200,62,9,'#fff',1.8)+dia(200,84,6,'#7cc8f5')}
 case 'empress':{let s='<path d="M150 100L146 52L166 74L172 28L190 62L200 8L210 62L228 28L234 74L254 52L250 100Q200 86 150 100Z" fill="#eef0fb" stroke="#a9acc9" stroke-width="2" stroke-linejoin="round"/>';
  s+=[[146,52,'#9b4dea'],[172,28,'#2f6fe0'],[200,8,'#ff4d6d'],[228,28,'#2f6fe0'],[254,52,'#9b4dea']].map(([x,y,c])=>dia(x,y,6,c)).join('');
  return s+dia(200,60,11,'#ff4d6d')+[[166,86],[180,80],[220,80],[234,86],[188,72],[212,72]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.8" fill="#fff" stroke="#cfd3ea" stroke-width=".8"/>`).join('')+glint(214,48,7)+glint(176,40,5)+glint(240,62,5)}
 case 'rainbow':{let s='';RAIN.forEach((c,i)=>{const r=50-i*6;s+=`<path d="M${200-r} 104A${r} ${r} 0 0 1 ${200+r} 104" stroke="${c}" stroke-width="6.5" fill="none"/>`});return s+star(200,50,6,'#fff')}}return ''}
function glamEye(S){let o=`<path d="M-27 3C-20 -40 24 -42 40 -15C20 -25 -14 -21 -27 3Z" fill="${S.c}" opacity=".85" filter="url(#sb1)"/><path d="M-20 -2C-12 -26 6 -28 16 -20C4 -20 -10 -16 -20 -2Z" fill="${S.c2}" opacity=".75" filter="url(#sb1)"/>`;
 if(S.bf)o=`<path d="M22 -10C34 -44 60 -40 54 -18C50 -6 36 -4 26 -6Z" fill="${S.c}" stroke="#fff" stroke-width="1.5" opacity=".9"/><path d="M24 -2C40 -4 52 6 44 16C36 22 28 10 24 2Z" fill="${S.c2}" stroke="#fff" stroke-width="1.5" opacity=".9"/><circle cx="42" cy="-22" r="4" fill="#fff" opacity=".8"/>`+o;
 return o}
function glamTop(S){let o='';if(S.wing)o+=`<path d="M22 -8L46 -24L30 -3Z" fill="#1a0f18"/>`;
 if(S.sp)[[-10,-24],[4,-30],[18,-26],[28,-16],[-18,-12]].forEach(([x,y],i)=>o+=star(x,y,i%2?2.4:3.4,S.sp));
 if(S.gems)[[-12,14],[-2,17],[8,16],[17,12],[25,6]].forEach(([x,y],i)=>o+=`<circle cx="${x}" cy="${y}" r="${i%2?2:2.6}" fill="${i%2?'#ff9ad2':'#e8f6ff'}" stroke="#fff" stroke-width=".8"/>`);
 return o}
function eye(x,dir,sh,hc){const S=find('shadow',sh);if(S.glam)return eyeBase(x,dir,glamEye(S),hc,glamTop(S));const sw=sh==='none'?'':sh==='rains'?['#ff8fc0','#ffe170','#7cc0f5'].map((c,i)=>`<path d="M-22 ${-2-i*5}C-12 ${-22-i*5} 12 ${-24-i*5} 26 ${-8-i*5}" stroke="${c}" stroke-width="4.5" fill="none" opacity=".75" filter="url(#sb1)"/>`).join(''):`<path d="M-25 2C-16 -30 16 -32 30 -6C14 -20 -14 -19 -25 2Z" fill="${find('shadow',sh).c}" opacity=".8" filter="url(#sb1)"/>`;
 return eyeBase(x,dir,sw,hc,'')}
function eyeBase(x,dir,sw,hc,top){
 return `<g transform="translate(${x} ${EYE.y}) scale(${dir*EYE.sx} ${EYE.sy})">${sw}<path d="M-19 -13C-8 -24 12 -24 24 -12" stroke="#c48a70" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/><g clip-path="url(#eyc)"><rect x="-26" y="-24" width="54" height="44" fill="#fffaf7"/><circle cx="1" cy="1" r="14.5" fill="url(#irisG)"/><circle cx="1" cy="1" r="14.2" fill="none" stroke="#2a150b" stroke-width="1.4" opacity=".55"/><circle cx="1" cy="1" r="6.8" fill="#140904"/><path d="M-26 -24H30V-3C14 -14 -12 -14 -26 2Z" fill="#7a4a35" opacity=".3" filter="url(#sb1)"/><circle cx="6" cy="-5" r="4.8" fill="#fff"/><circle cx="-5" cy="7" r="2.2" fill="#fff" opacity=".9"/></g><path d="M-23 4C-15 -15 11 -19 25 -4L29 -7C15 -24 -16 -22 -25 2Z" fill="#2a1610"/><path d="M19 -10q7 -4 11 -12q-2 9 -8 15ZM24 -5q8 -1 12 -8q-2 8 -10 11ZM12 -14q4 -6 6 -13q1 8 -3 15Z" fill="#2a1610"/><path d="M-17 11C-7 17 10 15 21 3" stroke="#6b4030" stroke-width="1.2" fill="none" opacity=".45" stroke-linecap="round"/>${top}<path d="M-20 -29C-8 -38 13 -38 27 -30C13 -33 -6 -32 -20 -26Z" fill="${dk(hc,.05)}"/></g>`}
function face(L){const b=find('blush',L.blush),lp=find('lips',L.lips),hc=(HAIRC[L.hc]||HAIRC.choc)[0];let s='';
 s+=`<path d="M128 190C130 232 160 258 200 262C240 258 270 232 272 190C266 226 238 250 200 252C162 250 134 226 128 190Z" fill="#e3a78a" opacity=".45" filter="url(#sb)"/><ellipse cx="200" cy="132" rx="42" ry="18" fill="#fff" opacity=".25" filter="url(#sb)"/><ellipse cx="169" cy="186" rx="27" ry="15" fill="#e9b49a" opacity=".35" filter="url(#sb)"/><ellipse cx="231" cy="186" rx="27" ry="15" fill="#e9b49a" opacity=".35" filter="url(#sb)"/>`;
 if(b.rain){[[-7,'#ff6b8b'],[0,'#ffd34d'],[7,'#6fb8f5']].forEach(([dy,c])=>{s+=`<path d="M126 ${222+dy}Q148 ${214+dy} 170 ${222+dy}" stroke="${c}" stroke-width="5.5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M230 ${222+dy}Q252 ${214+dy} 274 ${222+dy}" stroke="${c}" stroke-width="5.5" fill="none" stroke-linecap="round" opacity=".8"/>`})}
 else if(L.blush!=='none'){s+=`<ellipse cx="148" cy="222" rx="28" ry="17" fill="url(#bl${L.blush})"/><ellipse cx="252" cy="222" rx="28" ry="17" fill="url(#bl${L.blush})"/>`;if(b.sp)[[143,218],[154,226],[246,218],[257,226]].forEach(([x,y])=>s+=star(x,y,3.5,'#fff'))}
 s+=eye(EYE.l,-1,L.shadow,hc)+eye(EYE.r,1,L.shadow,hc);
 s+=(YOUNG?'<g transform="translate(200 214) scale(.72) translate(-200 -212)">':'<g transform="translate(0 2)">')+`<path d="M205 178Q210 198 208 210" stroke="#dca085" stroke-width="5" fill="none" opacity=".55" filter="url(#sb1)"/><ellipse cx="200" cy="213" rx="10" ry="6" fill="#efb99c" opacity=".7" filter="url(#sb1)"/><path d="M192 216q3 2.5 6 .5M202 216.5q3 2 6 -.5" stroke="#b9775d" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".6"/><circle cx="201" cy="208" r="2.4" fill="#fff" opacity=".6"/>`+'</g>';
 s+=YOUNG?`<path d="M183 237Q200 245 217 237C213 244 207 247.5 200 247.5C193 247.5 187 244 183 237Z" fill="${lp.c}"/><path d="M183 237Q200 245 217 237C213 244 207 247.5 200 247.5C193 247.5 187 244 183 237Z" fill="#7a2a3a" opacity=".12"/><path d="M182 236C187 231 194 229.5 197.5 231Q200 232.6 202.5 231C206 229.5 213 231 218 236Q200 243.5 182 236Z" fill="${lp.c}"/><path d="M182 236Q200 244.5 218 236" stroke="#9c4050" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="200" cy="244" rx="5" ry="1.5" fill="#fff" opacity=".45"/><path d="M176 233q3 2 4 5M224 233q-3 2 -4 5" stroke="#c98770" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55"/>`:'<g transform="translate(0 5)">'+`<path d="M180 232C190 236 210 236 220 232C215 244 207 249 200 249C193 249 185 244 180 232Z" fill="#8a2e3c"/><ellipse cx="200" cy="245" rx="8" ry="3.5" fill="#e07a82"/><path d="M183 233.5C192 237 208 237 217 233.5L215 239C206 241 194 241 185 239Z" fill="#fff"/><path d="M178 232C187 228 194 229 200 231C206 229 213 228 222 232C211 235 189 235 178 232Z" fill="${lp.c}"/><path d="M185 246C193 255 207 255 215 246C207 251 193 251 185 246Z" fill="${lp.c}" opacity=".75"/><path d="M173 229q3 2 4 4.5M227 229q-3 2 -4 4.5" stroke="#c98770" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55"/>`+'</g>';
 if(L.lips!=='natural'&&!YOUNG)s+='<path d="M195 256.5Q200 257.5 206 256" stroke="#fff" stroke-width="2" opacity=".8" fill="none" stroke-linecap="round"/>';if(lp.sp)s+=star(214,240,3.5,'#fff')+star(186,244,2.5,'#fff');
 return s}
function gemsSvg(id){switch(id){case 'freckles':return [[178,212],[184,219],[171,220],[222,212],[216,219],[229,220],[190,205],[210,205],[164,214],[236,214],[176,226],[224,226]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4" fill="#b9785c" opacity=".35"/>`).join('');
 case 'hearts':return heart(144,212,6,'#ff5c9a')+heart(256,212,6,'#ff5c9a');case 'stars':return star(144,212,7,'#ffd34d')+star(256,212,7,'#ffd34d');
 case 'pearls':return [[143,203],[146,211],[151,218]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke="#d9cfe0"/><circle cx="${400-x}" cy="${y}" r="3" fill="#fff" stroke="#d9cfe0"/>`).join('');
 case 'dots':return [[142,203,'#ff6b8b'],[144,211,'#ffd34d'],[148,218,'#6fb8f5']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="${c}"/><circle cx="${400-x}" cy="${y}" r="3.2" fill="${c}"/>`).join('');
 case 'bflies':return bfly(143,213,.5,'#7cc8f5')+bfly(257,213,.5,'#c9a7f5');
 case 'crystalc':{const fy=YOUNG?152:150,cheek=[[136,200,3.2],[142,210,4],[150,219,3.2],[160,226,2.6],[132,190,2.6]];let o=cheek.map(([x,y,r])=>dia(x,y,r*1.5,'#e9f6ff')+dia(400-x,y,r*1.5,'#e9f6ff')).join('');
  return o+[[0,-11],[10,-3],[6,9],[-6,9],[-10,-3]].map(([dx,dy])=>dia(200+dx,fy+dy,3.6,'#cfe8ff')).join('')+dia(200,fy,6,'#ffffff')+glint(212,fy-12,4)+glint(130,182,4)+glint(270,182,4)}
 case 'rubyh':{const fy=YOUNG?152:150;return heart(142,212,8,'#d8203a','stroke="#fff" stroke-width="1.2"')+heart(258,212,8,'#d8203a','stroke="#fff" stroke-width="1.2"')+[[128,200],[154,226],[246,226],[272,200]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#ff9aa4" stroke="#fff" stroke-width=".6"/>`).join('')+heart(200,fy,7,'#d8203a','stroke="#f6c443" stroke-width="1.4"')+`<circle cx="186" cy="${fy+2}" r="1.8" fill="#f6c443"/><circle cx="214" cy="${fy+2}" r="1.8" fill="#f6c443"/>`+glint(208,fy-8,3.5)}
 case 'pearlp':{const fy=YOUNG?152:150,P=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#d9cfe0" stroke-width=".8"/><circle cx="${x-r*.35}" cy="${y-r*.35}" r="${f1(r*.3)}" fill="#fff"/>`;
  return [[128,188,3],[130,198,3.4],[134,208,3.8],[140,217,3.4],[148,224,3]].map(([x,y,r])=>P(x,y,r)+P(400-x,y,r)).join('')+[-16,-8,8,16].map(dx=>P(200+dx,fy-6+Math.abs(dx)*.25,2.4)).join('')+P(200,fy-6,3)+`<ellipse cx="200" cy="${fy+6}" rx="4.5" ry="6" fill="#fff" stroke="#d9cfe0"/>`}
 case 'rainbowg':{const fy=YOUNG?152:150,C=['#ff4d6d','#ff9a3c','#ffd23f','#3ccf7a','#3fa9f5','#8a5cf0'];
  return C.map((c,i)=>dia(134+i*5,196+i*5,4.2,c)+dia(266-i*5,196+i*5,4.2,c)).join('')+C.map((c,i)=>{const t=i/5,x=184+32*t,y=fy+2-10*Math.sin(Math.PI*t);return dia(f1(x),f1(y),3.6,c)}).join('')+glint(200,fy+8,3.5)}
 case 'moonstars':{const fy=YOUNG?152:150;return star(140,210,7,'#ffd34d','stroke="#e0a91c" stroke-width="1"')+star(152,224,4,'#fff')+star(130,196,3.5,'#fff')+star(260,210,7,'#ffd34d','stroke="#e0a91c" stroke-width="1"')+star(248,224,4,'#fff')+star(270,196,3.5,'#fff')+`<path d="M196 ${fy-12}a12 12 0 1 0 12 16a9 9 0 1 1 -12 -16Z" fill="#ffd34d" stroke="#e0a91c" stroke-width="1"/>`+star(212,fy-8,3,'#fff')+star(186,fy+6,2.4,'#fff')}}return ''}
function nails(id){const n=find('nails',id);const tips=[[124,472],[130,476],[137,473]];return tips.map(([x,y],i)=>{const c=id==='rainn'?RAIN[i*2]:n.alt?n.alt[i]:n.c||'#f4b6b0',c2=id==='rainn'?RAIN[i*2+1]:n.alt?n.alt[2-i]:c;
 const fx=X=>(n.glit?`<circle cx="${X-1.2}" cy="${y-1}" r=".8" fill="#fff"/><circle cx="${X+1.1}" cy="${y+.6}" r=".7" fill="#fff"/><circle cx="${X}" cy="${y+1.6}" r=".5" fill="#fff" opacity=".8"/>`:'')+(n.dot?`<circle cx="${X}" cy="${y}" r="1.1" fill="${n.dot}"/>`:'')+(n.alt||n.glit||n.dot?`<circle cx="${X}" cy="${y}" r="3.2" fill="none" stroke="#000" stroke-opacity=".15" stroke-width=".6"/>`:'');
 return `<circle cx="${x}" cy="${y}" r="3.2" fill="${c}"/>${fx(x)}<circle cx="${400-x}" cy="${y}" r="3.2" fill="${c2}"/>${fx(400-x)}`}).join('')}
const YOUNG=T.face==='young';
const HT=YOUNG?'translate(-4 -4) scale(1.02)':'translate(14 12.3) scale(.93)';
const EYE=YOUNG?{y:194,sx:1.02,sy:1.12,l:167,r:233}:{y:187,sx:.95,sy:.9,l:169,r:231};
const FACEP=YOUNG?'M200 104C254 104 280 142 280 186C280 228 254 258 200 260C146 258 120 228 120 186C120 142 146 104 200 104Z':'M200 94C244 94 272 128 273 176C274 216 260 246 234 262C222 270 212 274 200 274C188 274 178 270 166 262C140 246 126 216 127 176C128 128 156 94 200 94Z';
function hairFill(L,c,h){const fx=(HAIRC[L.hc]||[])[2]||{},id='hg'+c.slice(1);
 const base=fx.stops?fx.stops.map((k,i)=>`<stop offset="${f1(i/(fx.stops.length-1))}" stop-color="${k}"/>`).join(''):`<stop offset="0" stop-color="${h}"/><stop offset=".22" stop-color="${c}"/><stop offset="1" stop-color="${dk(c,.22)}"/>`;
 const lg=gid=>`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2="470">${base}</linearGradient>`;
 if(!fx.streak&&!fx.dots)return lg(id);
 let o=lg(id+'b')+`<pattern id="${id}" patternUnits="userSpaceOnUse" x="0" y="0" width="400" height="720"><rect width="400" height="720" fill="url(#${id}b)"/>`;
 if(fx.streak)[118,146,176,224,254,282].forEach((x,i)=>o+=`<path d="M${x} 60C${x-6} 200 ${x+8} 340 ${x-4} 720" stroke="${fx.streak}" stroke-width="${i%2?5:8}" fill="none" opacity=".85"/>`);
 if(fx.dots)Array.from({length:44},(_,i)=>[106+(i*37)%190,90+(i*53)%460]).forEach(([x,y],i)=>o+=i%4?`<circle cx="${x}" cy="${y}" r="${i%3?1.6:2.4}" fill="${i%5?'#fff':'#ffd6f5'}" opacity=".9"/>`:star(x,y,5,'#fff','opacity=".95"'));
 return o+'</pattern>'}
function defs(L,c,h){const b=find('blush',L.blush);return `<defs><filter id="sb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter><filter id="sb1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter><clipPath id="eyc"><path d="M-22 4C-14 -14 10 -17 23 -3C13 14 -10 16 -22 4Z"/></clipPath><linearGradient id="shadeH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a1a40" stop-opacity=".22"/><stop offset=".32" stop-color="#3a1a40" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity=".12"/><stop offset=".72" stop-color="#3a1a40" stop-opacity="0"/><stop offset="1" stop-color="#3a1a40" stop-opacity=".26"/></linearGradient><radialGradient id="skinG" cx=".5" cy=".4" r=".62"><stop offset=".5" stop-color="#fde7d8"/><stop offset="1" stop-color="#efbfa2"/></radialGradient><radialGradient id="irisG" cx=".5" cy=".72" r=".62"><stop offset="0" stop-color="#c58a55"/><stop offset=".55" stop-color="#6e3c1f"/><stop offset="1" stop-color="#341a0c"/></radialGradient>${hairFill(L,c,h)}<linearGradient id="frostG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eefaff"/><stop offset=".5" stop-color="#b6e3fb"/><stop offset="1" stop-color="#6bb8ee"/></linearGradient>${b.c?`<radialGradient id="bl${L.blush}"><stop offset="0" stop-color="${b.c}" stop-opacity="${b.c2?.8:.7}"/>${b.c2?`<stop offset=".55" stop-color="${b.c2}" stop-opacity=".55"/>`:''}<stop offset="1" stop-color="${b.c2||b.c}" stop-opacity="0"/></radialGradient>`:''}</defs>`}
const ARM=`<path d="M150 298C134 330 127 382 123 442L141 444C143 402 152 352 170 312Z" fill="${SKIN}"/><path d="M150 302C136 334 129 386 126 440" stroke="#e3a78a" stroke-width="5" opacity=".45" filter="url(#sb1)" fill="none"/><path d="M121 436C114 452 116 468 124 477C131 482 141 477 143 467C145 456 143 446 141 438Z" fill="${SKIN}"/><path d="M128 463v10M134 463v11" stroke="#d99a80" stroke-width="1.2" opacity=".6"/>`;
const LEG=`<path d="M177 430C175 520 179 600 181 658H193C195 600 197 520 196 430Z" fill="${SKIN}"/>`;
const EAR=`<path d="M130 170C116 166 110 186 115 200C119 212 128 216 134 210Z" fill="${SKIN}"/><path d="M127 181C121 187 122 198 128 204" stroke="#e2a68a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
function char(L){const d=find('dress',L.dress),hc=HAIRC[L.hc]||HAIRC.choc,hp=hair(L.style,hc[0],hc[1]);
 return defs(L,hc[0],hc[1])+capeSvg(L.cape)+`<g transform="${HT}">${hp[0]}</g>`
 +LEG+mir(LEG)+shoes(L.shoes)
 +outfitLower(d)
 +`<path d="M187 226C189 256 187 282 179 300H221C213 282 211 256 213 226Z" fill="${SKIN}"/><path d="M187 246Q200 264 213 246V258Q200 272 187 258Z" fill="#e3a78a" opacity=".6" filter="url(#sb1)"/><path d="M170 292Q200 280 230 292L226 322L174 322Z" fill="${SKIN}"/>`
 +bodice(d)
 +ARM+mir(ARM)+nails(L.nails)
 +sleeves(d)+(L.cape!=='none'?capeClasp:'')+neckl(L.neck)
 +(hp[2]?`<g transform="${HT}">${hp[2]}</g>`:'')+`<g transform="${HT}">${EAR}${mir(EAR)}<path d="${FACEP}" fill="url(#skinG)"/>`+face(L)
 +hp[1]+accSvg(L.acc)+gemsSvg(L.gems)+'</g>'}
// The girls' stuffed hedgehog, Hedgie: spiky brown back, cream face and tummy, big fuzzy nose and a red-and-yellow striped scarf.
function hedgehog(){const r=rng(31),cx=365,cy=628;let sp='',tips='';
 for(let i=0;i<=56;i++){const a=Math.PI*(.72+1.56*i/56),R=(i%2?50:59)+r()*4,x=cx+R*Math.cos(a),y=cy+R*1.12*Math.sin(a);sp+=(i?'L':'M')+f1(x)+' '+f1(y)}
 sp+='Q365 694 '+f1(cx+57*Math.cos(Math.PI*.72))+' '+f1(cy+57*1.12*Math.sin(Math.PI*.72))+'Z';
 for(let i=0;i<110;i++){const a=Math.PI*(.75+r()*1.5),R=24+r()*34,x=cx+R*Math.cos(a)*1.02,y=cy+R*Math.sin(a)*1.12,ang=a+(r()-.5)*.6,l=6+r()*6;
  tips+=`<path d="M${f1(x)} ${f1(y)}l${f1(Math.cos(ang)*l)} ${f1(Math.sin(ang)*l)}" stroke="${r()<.5?'#c9b4a6':'#4a3a33'}" stroke-width="${f1(1.4+r())}" stroke-linecap="round" opacity=".8"/>`}
 for(let i=0;i<26;i++){const y=610+r()*62,side=r()<.5?-1:1,x=cx+side*(34+r()*14);tips+=`<path d="M${f1(x)} ${f1(y)}l${f1(side*(5+r()*5))} ${f1(r()*6-3)}" stroke="${r()<.5?'#c9b4a6':'#4a3a33'}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`}
 const C='#f4e4cf',C2='#e6cdb1';
 let s=`<path d="${sp}" fill="#6e5a50" stroke="#4a3a33" stroke-width="2" stroke-linejoin="round" stroke-opacity=".5"/>${tips}`;
 s+=`<ellipse cx="352" cy="676" rx="12" ry="8" fill="${C}" stroke="${C2}" stroke-width="1.5"/><ellipse cx="378" cy="676" rx="12" ry="8" fill="${C}" stroke="${C2}" stroke-width="1.5"/>`;
 s+=`<ellipse cx="365" cy="648" rx="27" ry="28" fill="${C}"/><path d="M356 664Q365 670 374 664" stroke="${C2}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
 s+=`<ellipse cx="396" cy="630" rx="7.5" ry="11" transform="rotate(25 396 630)" fill="${C}" stroke="${C2}" stroke-width="1.5"/>`;
 const ear=`<circle cx="343" cy="575" r="8.5" fill="${C}" stroke="${C2}" stroke-width="1.5"/><circle cx="343" cy="576" r="4.5" fill="${C2}"/>`;
 s+=ear+mirP(ear)+`<ellipse cx="365" cy="598" rx="27" ry="26" fill="${C}"/>`;
 s+='<circle cx="355" cy="593" r="3.8" fill="#1d1512"/><circle cx="375" cy="593" r="3.8" fill="#1d1512"/><circle cx="356.3" cy="591.6" r="1.3" fill="#fff"/><circle cx="376.3" cy="591.6" r="1.3" fill="#fff"/>';
 s+='<circle cx="347" cy="606" r="4.5" fill="#ffb3cf" opacity=".55"/><circle cx="383" cy="606" r="4.5" fill="#ffb3cf" opacity=".55"/>';
 s+='<path d="M365 612V616M360 617Q365 621 370 617" stroke="#5a3a2a" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="365" cy="605" rx="8.5" ry="7" fill="#7b4a2c"/><ellipse cx="362.5" cy="602.5" rx="3" ry="2" fill="#a8704a"/>';
 const band='M339 619Q365 633 391 619',tail='M343 626Q330 640 322 662';
 s+=`<path d="${band}" stroke="#e23d3a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${band}" stroke="#e2cc3c" stroke-width="10" fill="none" stroke-dasharray="5 6"/>`;
 s+=`<path d="${tail}" stroke="#e23d3a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${tail}" stroke="#e2cc3c" stroke-width="10" fill="none" stroke-dasharray="5 6"/>`;
 s+=`<ellipse cx="336" cy="642" rx="7.5" ry="10" transform="rotate(-20 336 642)" fill="${C}" stroke="${C2}" stroke-width="1.5"/>`;
 return s}
// Deeters, Marcella's fluffy stuffed unicorn (matches Run, Deeters, Run!): cream curly fur, pink quilted horn,
// pink inner ears, shaggy mane, big brown eyes with a blue glint, round muzzle and pink hooves.
function deetersPet(){const FUR='#fdfaf1',FUR_S='#f1eadb',LINE='#d9cdb4',CURL='#e6dcc6',HORN='#f2448c',HORN_D='#c42a69',HORN_L='#ff9cc6',EAR_IN='#f6a3c2';
 const blob=(x,y,rx,ry,b,n,col)=>{let o='',f='';for(let i=0;i<n;i++){const a=i*Math.PI*2/n,bx=x+Math.cos(a)*rx,by=y+Math.sin(a)*ry,br=b*(.8+.4*((i*7)%5)/4);o+=`<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(br+1.6)}"/>`;f+=`<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(br)}"/>`}
  return `<g fill="${LINE}"><ellipse cx="${x}" cy="${y}" rx="${rx+1.6}" ry="${ry+1.6}"/>${o}</g><g fill="${col||FUR}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>${f}</g>`};
 const curls=pts=>`<path d="${pts.map(([x,y])=>`M${x+2} ${y}a2 2 0 1 1 -1.2 -1.6`).join('')}" stroke="${CURL}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
 let s=blob(404,650,10,9,6,7)+blob(398,628,7,7,5,6);
 s+=blob(365,648,26,25,7,14)+curls([[352,640],[372,652],[360,660],[380,636],[348,656]]);
 const hoof=x=>`<rect x="${x-8}" y="656" width="16" height="24" rx="8" fill="${LINE}"/><rect x="${x-6.5}" y="657.5" width="13" height="21" rx="6.5" fill="${FUR}"/><rect x="${x-5.5}" y="673" width="11" height="5" rx="2.5" fill="#f7b9cf"/>`;
 s+=hoof(352)+hoof(378);
 const ear=`<path d="M342 584Q334 566 336 552Q348 560 356 576Z" fill="${FUR}" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/><path d="M343 579Q339 568 340 560Q347 566 351 575Z" fill="${EAR_IN}"/>`;
 s+=ear+mirP(ear);
 s+=blob(365,600,26,23,6,14);
 s+=blob(365,577,12,6,5,7)+blob(345,584,6,6,4,5)+blob(385,584,6,6,4,5);
 s+=`<g transform="translate(365 566)"><path d="M-8 6Q-7 -6 -4 -14A4.5 4.5 0 0 1 4 -14Q7 -6 8 6Z" fill="${HORN}" stroke="${HORN_D}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-7 1L6 -4M-6 -4L5 -9M-4.5 -9L4 -13" stroke="${HORN_L}" stroke-width="1.6" stroke-linecap="round"/><path d="M-6 4L7 -1" stroke="${HORN_D}" stroke-width="1" opacity=".5"/></g>`;
 s+=curls([[350,596],[382,594],[372,584],[356,588]]);
 const eye=x=>`<ellipse cx="${x}" cy="600" rx="6" ry="7" fill="#5a3220"/><ellipse cx="${x}" cy="601.5" rx="4" ry="5" fill="#8a5232"/><circle cx="${x+1.8}" cy="597.5" r="2.2" fill="#fff"/><circle cx="${x-1.8}" cy="604" r="1.3" fill="#8fd3f5"/>`;
 s+=eye(354)+eye(376);
 s+=`<ellipse cx="365" cy="614" rx="12" ry="8.5" fill="${FUR_S}" stroke="${LINE}" stroke-width="1.2"/><circle cx="361" cy="612" r="1.3" fill="#c9a98f"/><circle cx="369" cy="612" r="1.3" fill="#c9a98f"/><path d="M360 617Q365 621 370 617" stroke="#8a5a4a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
 s+='<ellipse cx="344" cy="610" rx="5" ry="3.5" fill="#ffb3cf" opacity=".7"/><ellipse cx="386" cy="610" rx="5" ry="3.5" fill="#ffb3cf" opacity=".7"/>';
 return s}
// Baby Fox, Frankie's stuffed fox (matches Run, Baby Fox, Run!): bright orange plush, white muzzle, cheeks and chest,
// big ears with pale pink insides, small black eyes and nose, white paws, a fluffy white-tipped tail and a sage scarf bow.
function foxPet(){const O='#f26b21',OD='#d9561a',W='#fffaf6',PAW='#f3ece6',EIN='#f8dcd8',INK='#1f1512';
 let s=`<path d="M386 668C420 672 432 640 422 612C418 600 408 596 404 604C414 624 406 650 384 652Z" fill="${O}" stroke="${OD}" stroke-width="1.5"/><path d="M422 612C418 600 408 596 404 604C406 610 410 616 412 624C418 622 422 618 422 612Z" fill="${W}"/>`;
 s+=`<ellipse cx="365" cy="648" rx="27" ry="28" fill="${O}"/><path d="M352 628Q365 622 378 628Q382 650 365 670Q348 650 352 628Z" fill="${W}"/>`;
 const paw=x=>`<rect x="${x-7.5}" y="652" width="15" height="26" rx="7.5" fill="${O}" stroke="${OD}" stroke-width="1"/><ellipse cx="${x}" cy="675" rx="8.5" ry="6" fill="${PAW}"/>`;
 s+=paw(353)+paw(377);
 const ear=`<path d="M340 586L336 548L362 574Z" fill="${O}" stroke="${OD}" stroke-width="1.2" stroke-linejoin="round"/><path d="M342 580L340 558L355 573Z" fill="${EIN}"/>`;
 s+=ear+mirP(ear);
 s+=`<path d="M365 574C386 574 396 586 396 598C396 606 392 612 386 616L365 622L344 616C338 612 334 606 334 598C334 586 344 574 365 574Z" fill="${O}"/>`;
 s+=`<path d="M334 600C336 614 350 622 365 622C380 622 394 614 396 600C390 610 380 606 372 606L365 612L358 606C350 606 340 610 334 600Z" fill="${W}"/>`;
 s+=`<circle cx="354" cy="595" r="4" fill="${INK}"/><circle cx="376" cy="595" r="4" fill="${INK}"/><circle cx="355.3" cy="593.6" r="1.4" fill="#fff"/><circle cx="377.3" cy="593.6" r="1.4" fill="#fff"/>`;
 s+=`<ellipse cx="365" cy="607" rx="4.5" ry="3.2" fill="${INK}"/><path d="M365 610V614M360 615Q365 618 370 615" stroke="#5a3a2a" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
 s+='<ellipse cx="346" cy="610" rx="4.5" ry="3" fill="#ffb3c0" opacity=".6"/><ellipse cx="384" cy="610" rx="4.5" ry="3" fill="#ffb3c0" opacity=".6"/>';
 s+=`<path d="M343 624Q365 634 387 624L387 630Q365 640 343 630Z" fill="#a9b59a" stroke="#909c82" stroke-width="1.2"/><path d="M365 632L352 626L354 640Z M365 632L378 626L376 640Z" fill="#a9b59a" stroke="#909c82" stroke-width="1.2" stroke-linejoin="round"/><circle cx="365" cy="632" r="3.2" fill="#98a588" stroke="#909c82" stroke-width="1"/><path d="M363 634L358 650M367 634L371 649" stroke="#a9b59a" stroke-width="4" stroke-linecap="round"/>`;
 return s}
function petBehind(a){switch(a){
 case 'herocape':return '<path d="M338 622C326 650 318 672 312 690L418 690C412 672 404 650 392 622Z" fill="#e8283a"/><path d="M312 690L418 690" stroke="#ffd84d" stroke-width="4"/>';
 case 'royalrobe':return '<path d="M336 622C322 652 314 674 308 692L422 692C416 674 408 652 394 622Z" fill="#7d3cc0"/><path d="M308 690L422 690" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'+[324,346,368,390,410].map(x=>`<path d="M${x} 687l-2 6h4Z" fill="#222"/>`).join('');
 case 'beesuit':return '<ellipse cx="334" cy="616" rx="16" ry="24" transform="rotate(-30 334 616)" fill="#e8f6ff" opacity=".85" stroke="#fff" stroke-width="2"/><ellipse cx="396" cy="616" rx="16" ry="24" transform="rotate(30 396 616)" fill="#e8f6ff" opacity=".85" stroke="#fff" stroke-width="2"/>'}return ''}
function petAcc(L){let s='';
 const body=(f)=>`<path d="M331 644C331 628 345 624 365 624C385 624 399 628 399 644C399 662 386 672 365 672C344 672 331 662 331 644Z" fill="${f}"/>`;
 switch(L.petacc){
 case 'shades':s+='<path d="M338 596h24v6q-2 9 -12 9q-10 0 -12 -9ZM368 596h24v6q-2 9 -12 9q-10 0 -12 -9Z" fill="#1d1a24"/><path d="M362 598h6" stroke="#1d1a24" stroke-width="3"/><path d="M342 599l6 -2M372 599l6 -2" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/>';break;
 case 'partyhat':s+='<path d="M352 570L372 520L384 566Z" fill="#5fb8f0"/><path d="M356 560L380 550M360 548L376 540M364 536L374 531" stroke="#ffd84d" stroke-width="4"/><circle cx="372" cy="518" r="7" fill="#ff5c9a"/><path d="M350 568Q368 562 386 566" stroke="#fff" stroke-width="3" fill="none"/>';break;
 case 'herocape':s+='<path d="M342 628Q365 638 388 628" stroke="#e8283a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="365" cy="634" r="6" fill="#ffd84d"/><path d="M362 634l3 -3l3 3l-3 3Z" fill="#e8283a"/><path d="M340 594Q365 586 390 594L388 606Q365 600 342 606Z" fill="#e8283a" opacity=".92"/><ellipse cx="353" cy="600" rx="5" ry="4" fill="#fff"/><ellipse cx="377" cy="600" rx="5" ry="4" fill="#fff"/><circle cx="353" cy="600" r="3" fill="#2b1a2e"/><circle cx="377" cy="600" r="3" fill="#2b1a2e"/>';break;
 case 'witchhat':s+='<ellipse cx="365" cy="570" rx="34" ry="7" fill="#3a2f5a"/><path d="M346 568L376 508L388 520L382 568Z" fill="#3a2f5a"/><path d="M348 562Q365 556 384 562L383 568Q365 562 347 568Z" fill="#9b4dea"/>'+star(368,546,5,'#ffd84d');break;
 case 'pirate':s+='<path d="M334 584Q365 560 396 584L398 592Q365 578 332 592Z" fill="#e8283a"/><circle cx="342" cy="580" r="2" fill="#fff"/><circle cx="358" cy="574" r="2" fill="#fff"/><circle cx="374" cy="574" r="2" fill="#fff"/><circle cx="390" cy="580" r="2" fill="#fff"/><path d="M396 586l12 -4l-2 10Z" fill="#e8283a"/><path d="M340 590L390 612" stroke="#1d1a24" stroke-width="2"/><ellipse cx="377" cy="601" rx="8" ry="7" fill="#1d1a24"/>';break;
 case 'spikecollar':{s+='<path d="M338 626Q365 640 392 626L392 636Q365 650 338 636Z" fill="#1d1a24"/>';for(let i=0;i<7;i++){const x=341+i*8,y=632+Math.sin(Math.PI*i/6)*7;s+=`<path d="M${x-3} ${f1(y+3)}L${x} ${f1(y+12)}L${x+3} ${f1(y+3)}Z" fill="#d8dce6" stroke="#8d93a3" stroke-width=".8"/>`}s+='<circle cx="365" cy="644" r="3" fill="#ff3fa4"/>';break}
 case 'tutu':s+=[0,1,2,3,4,5,6,7,8].map(i=>`<ellipse cx="${329+i*9}" cy="${654+Math.abs(i-4)*1.5}" rx="8" ry="10" fill="${i%2?'#ffb3d9':'#ff8fc8'}" opacity=".95"/>`).join('')+'<path d="M330 650Q365 660 400 650" stroke="#fff" stroke-width="4" fill="none"/>';break;
 case 'sweater':s+=body('#5fb8f0')+'<path d="M333 640Q365 650 397 640M332 654Q365 664 398 654" stroke="#fff" stroke-width="5" fill="none"/><path d="M340 630Q365 640 390 630" stroke="#3f8fd0" stroke-width="7" fill="none" stroke-linecap="round"/>'+heart(365,647,5,'#ff5c9a');break;
 case 'astro':s+='<circle cx="365" cy="598" r="40" fill="#e8f6ff" opacity=".35" stroke="#fff" stroke-width="4"/><path d="M342 574Q352 564 364 562" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/><path d="M335 630Q365 644 395 630L395 640Q365 654 335 640Z" fill="#d8dce6" stroke="#8d93a3"/><rect x="358" y="640" width="14" height="10" rx="2" fill="#5fb8f0"/>';break;
 case 'beesuit':s+=body('#ffd23f')+'<path d="M333 638Q365 650 397 638M331 654Q365 666 399 654" stroke="#1d1a24" stroke-width="7" fill="none"/><path d="M352 568Q346 548 338 544M378 568Q384 548 392 544" stroke="#1d1a24" stroke-width="2.5" fill="none"/><circle cx="338" cy="544" r="4" fill="#1d1a24"/><circle cx="392" cy="544" r="4" fill="#1d1a24"/>';break;
 case 'royalrobe':s+='<path d="M336 628Q365 646 394 628L396 640Q365 658 334 640Z" fill="#fff"/>'+[342,354,376,388].map(x=>`<path d="M${x} 636l-2 6h4Z" fill="#222"/>`).join('')+`<path d="M351 568L353 552L359 560L365 546L371 560L377 552L379 568Q365 564 351 568Z" fill="#f6c443" stroke="#d39a1c" stroke-width="1.5"/><circle cx="365" cy="560" r="2.5" fill="#d8203a"/>`;break}
 if(L.petacc==='bow')s+='<g transform="translate(388 570) rotate(20)"><path d="M0 0L-14 -9L-13 10Z" fill="#ff5c9a"/><path d="M0 0L14 -9L13 10Z" fill="#ff5c9a"/><circle r="4.5" fill="#e83e7d"/></g>';
 if(L.petacc==='tiara')s+=`<path d="M351 568L353 552L359 560L365 546L371 560L377 552L379 568Q365 564 351 568Z" fill="#f6c443" stroke="#d39a1c" stroke-width="1.5"/><circle cx="365" cy="560" r="2.5" fill="#ff5c9a"/>`;
 if(L.petacc==='scarf')s+='<path d="M336 624Q365 638 394 624L394 634Q365 648 336 634Z" fill="#ff6fa5"/><path d="M378 636L386 660L372 656Z" fill="#ff6fa5"/>';
 return s}
const PEYES='<circle cx="353" cy="600" r="6" fill="#2b1a2e"/><circle cx="377" cy="600" r="6" fill="#2b1a2e"/><circle cx="355" cy="597.5" r="2.2" fill="#fff"/><circle cx="379" cy="597.5" r="2.2" fill="#fff"/>';
const PBLUSH='<circle cx="345" cy="612" r="5" fill="#ffb3cf" opacity=".8"/><circle cx="385" cy="612" r="5" fill="#ffb3cf" opacity=".8"/>';
const PSMILE='<path d="M359 616Q365 621 371 616" stroke="#6b3a4a" stroke-width="2" fill="none" stroke-linecap="round"/>';
const pBody=(c,belly,paw)=>`<ellipse cx="365" cy="646" rx="36" ry="28" fill="${c}"/><ellipse cx="365" cy="652" rx="20" ry="16" fill="${belly}" opacity=".7"/><ellipse cx="349" cy="672" rx="11" ry="7" fill="${paw}"/><ellipse cx="381" cy="672" rx="11" ry="7" fill="${paw}"/>`;
const EXOTIC={
 panda:()=>{const K='#2b2530';return `<circle cx="402" cy="660" r="8" fill="${K}"/>`+pBody('#ffffff','#f1eef5',K)+`<path d="M332 634Q365 618 398 634L398 646Q365 632 332 646Z" fill="${K}"/><circle cx="338" cy="572" r="12" fill="${K}"/><circle cx="392" cy="572" r="12" fill="${K}"/><circle cx="365" cy="598" r="33" fill="#fff"/><ellipse cx="352" cy="602" rx="9" ry="12" transform="rotate(25 352 602)" fill="${K}"/><ellipse cx="378" cy="602" rx="9" ry="12" transform="rotate(-25 378 602)" fill="${K}"/><circle cx="353" cy="600" r="4" fill="#fff"/><circle cx="377" cy="600" r="4" fill="#fff"/><circle cx="353" cy="600" r="2.6" fill="${K}"/><circle cx="377" cy="600" r="2.6" fill="${K}"/>`+PBLUSH+`<ellipse cx="365" cy="610" rx="5" ry="3.5" fill="${K}"/>`+PSMILE},
 penguin:()=>{const K='#2b2f45',O='#ffa53a';return `<ellipse cx="349" cy="674" rx="11" ry="6" fill="${O}"/><ellipse cx="381" cy="674" rx="11" ry="6" fill="${O}"/><ellipse cx="365" cy="636" rx="34" ry="40" fill="${K}"/><ellipse cx="365" cy="646" rx="24" ry="30" fill="#fff"/><path d="M332 620Q318 640 326 660Q334 646 336 630Z" fill="${K}"/><path d="M398 620Q412 640 404 660Q396 646 394 630Z" fill="${K}"/><circle cx="365" cy="598" r="31" fill="${K}"/><path d="M365 606C352 592 338 596 340 610C342 624 358 628 365 620C372 628 388 624 390 610C392 596 378 592 365 606Z" fill="#fff"/>`+PEYES+PBLUSH+`<path d="M359 610L371 610L365 619Z" fill="${O}"/>`},
 koala:(c,c2)=>`<circle cx="333" cy="578" r="18" fill="${c}"/><circle cx="397" cy="578" r="18" fill="${c}"/><circle cx="333" cy="578" r="10" fill="#fff" opacity=".75"/><circle cx="397" cy="578" r="10" fill="#fff" opacity=".75"/>`+pBody(c,'#fff',c2)+`<circle cx="365" cy="598" r="33" fill="${c}"/>`+PEYES+PBLUSH+`<ellipse cx="365" cy="610" rx="8" ry="10" fill="#3a3040"/><ellipse cx="362" cy="606" rx="2.5" ry="3" fill="#fff" opacity=".5"/>`,
 axolotl:(c,c2)=>{const g=m=>[0,1,2].map(i=>`<path d="M${365+m*28} ${590+i*10}Q${365+m*(48+i*2)} ${578+i*12} ${365+m*(54-i*2)} ${592+i*12}" stroke="${dk(c2,.1)}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('');
  return `<path d="M396 650Q428 640 432 618Q420 646 396 662Z" fill="${c2}"/>`+pBody(c,'#fff',c2)+g(-1)+g(1)+`<ellipse cx="365" cy="600" rx="36" ry="30" fill="${c}"/>`+PEYES+PBLUSH+`<path d="M350 614Q365 624 380 614" stroke="#6b3a4a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`+[[350,640],[378,632],[366,660]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.5" fill="${c2}" opacity=".7"/>`).join('')},
 tiger:(c,c2)=>{const K='#3a2a22',st=`<path d="M352 568q4 8 0 14M365 565v14M378 568q-4 8 0 14" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<path d="M396 655Q426 642 414 600" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M405 640l10 -3M410 624l9 -4M413 610l8 -2" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`+pBody(c,'#fff',c2)+`<path d="M340 640q6 6 4 14M390 640q-6 6 -4 14M352 630q4 6 2 12M378 630q-4 6 -2 12" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="340" cy="572" r="11" fill="${c}"/><circle cx="390" cy="572" r="11" fill="${c}"/><circle cx="340" cy="572" r="5" fill="#fff"/><circle cx="390" cy="572" r="5" fill="#fff"/><circle cx="365" cy="598" r="33" fill="${c}"/>${st}<path d="M333 596h8M333 604l8 -2M397 596h-8M397 604l-8 -2" stroke="${K}" stroke-width="3" stroke-linecap="round"/><ellipse cx="365" cy="614" rx="14" ry="10" fill="#fff"/>`+PEYES+PBLUSH+`<path d="M361 608h8l-4 5Z" fill="#ff8fb3"/>`+PSMILE},
 redpanda:()=>{const R='#c9502a',D='#4a231a',W='#fff6ee';return `<path d="M396 656Q430 650 426 612" stroke="${R}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M412 650l9 -6M420 636l8 -4M424 622l7 -2" stroke="${D}" stroke-width="4" stroke-linecap="round"/>`+pBody(R,'#e0784a',D)+`<path d="M336 584L334 554L360 572Z" fill="${R}"/><path d="M394 584L396 554L370 572Z" fill="${R}"/><path d="M340 578L339 562L353 572Z" fill="${W}"/><path d="M390 578L391 562L377 572Z" fill="${W}"/><circle cx="365" cy="598" r="33" fill="${R}"/><ellipse cx="365" cy="614" rx="16" ry="11" fill="${W}"/><ellipse cx="348" cy="590" rx="6" ry="3" fill="${W}"/><ellipse cx="382" cy="590" rx="6" ry="3" fill="${W}"/><path d="M353 604Q350 616 354 624M377 604Q380 616 376 624" stroke="${D}" stroke-width="3" fill="none" opacity=".6"/>`+PEYES+`<path d="M361 608h8l-4 5Z" fill="#3a2020"/>`+PSMILE},
 sloth:(c,c2)=>`<path d="M336 640C316 630 314 612 330 604" stroke="${c2}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M394 640C414 630 416 612 400 604" stroke="${c2}" stroke-width="11" fill="none" stroke-linecap="round"/>`+pBody(c,'#fff',c2)+`<circle cx="365" cy="598" r="33" fill="${c}"/><ellipse cx="365" cy="604" rx="26" ry="20" fill="#fff4e4"/><ellipse cx="351" cy="602" rx="10" ry="6" transform="rotate(20 351 602)" fill="${dk(c2,.25)}"/><ellipse cx="379" cy="602" rx="10" ry="6" transform="rotate(-20 379 602)" fill="${dk(c2,.25)}"/>`+PEYES+`<ellipse cx="365" cy="610" rx="4" ry="3" fill="#3a3040"/><path d="M357 616Q365 623 373 616" stroke="#6b3a4a" stroke-width="2" fill="none" stroke-linecap="round"/>`,
 elephant:(c,c2)=>`<ellipse cx="328" cy="600" rx="22" ry="27" fill="${c2}"/><ellipse cx="402" cy="600" rx="22" ry="27" fill="${c2}"/><ellipse cx="330" cy="600" rx="13" ry="17" fill="#ffb3cf" opacity=".7"/><ellipse cx="400" cy="600" rx="13" ry="17" fill="#ffb3cf" opacity=".7"/><path d="M398 656Q414 652 414 640" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`+pBody(c,'#fff',c2)+`<circle cx="365" cy="598" r="31" fill="${c}"/>`+PEYES+PBLUSH+`<path d="M365 606C363 624 364 636 374 640C380 642 382 636 377 634C372 632 371 622 371 606Z" fill="${c}" stroke="${c2}" stroke-width="1.5"/><path d="M366 616h5M366 624h5" stroke="${c2}" stroke-width="1.4"/>`,
 owl:(c,c2)=>`<ellipse cx="365" cy="632" rx="36" ry="42" fill="${c}"/><ellipse cx="333" cy="638" rx="12" ry="26" transform="rotate(12 333 638)" fill="${c2}"/><ellipse cx="397" cy="638" rx="12" ry="26" transform="rotate(-12 397 638)" fill="${c2}"/>`+[0,1,2].map(r=>[0,1,2].map(i=>`<path d="M${352+i*9+(r%2)*4} ${636+r*10}q4 5 8 0" stroke="${c2}" stroke-width="2" fill="none"/>`).join('')).join('')+`<path d="M350 674l-4 6M356 674v7M362 674l4 6M368 674l-4 6M374 674v7M380 674l4 6" stroke="#f2a83a" stroke-width="3" stroke-linecap="round"/><path d="M336 580L332 556L352 572Z" fill="${c}"/><path d="M394 580L398 556L378 572Z" fill="${c}"/><circle cx="365" cy="598" r="32" fill="${c}"/><circle cx="351" cy="598" r="12" fill="#fff" stroke="${c2}" stroke-width="2"/><circle cx="379" cy="598" r="12" fill="#fff" stroke="${c2}" stroke-width="2"/><circle cx="351" cy="599" r="6.5" fill="#f2b33a"/><circle cx="379" cy="599" r="6.5" fill="#f2b33a"/><circle cx="351" cy="599" r="4" fill="#2b1a2e"/><circle cx="379" cy="599" r="4" fill="#2b1a2e"/><circle cx="353" cy="596.5" r="1.8" fill="#fff"/><circle cx="381" cy="596.5" r="1.8" fill="#fff"/><path d="M361 608L369 608L365 617Z" fill="#f2a83a"/>`+PBLUSH};
function petPat(id,c,f){const P='pp_'+id;let d='';
 if(f.lg)d=`<linearGradient id="${P}" gradientUnits="userSpaceOnUse" x1="320" y1="0" x2="420" y2="0">${f.lg.map((k,i)=>`<stop offset="${f1(i/(f.lg.length-1))}" stop-color="${k}"/>`).join('')}</linearGradient>`;
 else{let inner=`<rect width="40" height="40" fill="${c}"/>`;
  if(f.spots)inner+=[[8,8],[28,14],[16,28],[34,34]].map(([x,y])=>`<path d="M${x-5} ${y}a5 4 0 1 1 10 0" stroke="${f.spots}" stroke-width="2.5" fill="none"/><circle cx="${x}" cy="${y+1}" r="2" fill="${f.spots}" opacity=".6"/>`).join('');
  if(f.stripes)inner+=`<path d="M-10 10L10 -10M-10 30L30 -10M-10 50L50 -10M10 50L50 10M30 50L50 30" stroke="${f.stripes}" stroke-width="6"/>`;
  if(f.patch)inner=`<rect width="40" height="40" fill="${c}"/><path d="M0 0H22C24 10 14 16 0 14Z" fill="${f.patch[0]}"/><path d="M40 22C30 20 24 30 28 40H40Z" fill="${f.patch[1]}"/><path d="M14 26C20 22 26 28 20 34C14 38 8 32 14 26Z" fill="${f.patch[0]}"/>`;
  if(f.stars)inner+=`<circle cx="8" cy="10" r="1.3" fill="#fff"/><circle cx="30" cy="6" r=".9" fill="#ffd6f5"/><circle cx="22" cy="24" r="1.1" fill="#fff"/><circle cx="6" cy="32" r=".9" fill="#fff"/><circle cx="34" cy="30" r="1.4" fill="#cfe8ff"/>`+star(16,14,2.6,'#fff')+star(32,20,2,'#fff6c8');
  d=`<pattern id="${P}" patternUnits="userSpaceOnUse" width="40" height="40">${inner}</pattern>`}
 return [`<defs>${d}</defs>`,`url(#${P})`]}
function pet(L){if(L.pet==='none')return '';const pc=PETCOL[L.petc]||PETCOL.cream,t=L.pet;let [c,c2]=pc,pd='';if(pc[2])[pd,c]=petPat(L.petc,pc[0],pc[2]);let s=pd+'<ellipse cx="365" cy="680" rx="46" ry="8" fill="#000" opacity=".12"/>';
 s+=petBehind(L.petacc);
 if(L.petacc==='wings')s+='<ellipse cx="332" cy="618" rx="20" ry="32" transform="rotate(-28 332 618)" fill="#cdeeff" opacity=".9" stroke="#fff" stroke-width="2"/><ellipse cx="398" cy="618" rx="20" ry="32" transform="rotate(28 398 618)" fill="#cdeeff" opacity=".9" stroke="#fff" stroke-width="2"/>';
 if(t==='hedgehog'){s+=hedgehog();return s+petAcc(L)}
 if(t==='deeters'){s+=deetersPet();return s+petAcc(L)}
 if(t==='babyfox'){s+=foxPet();return s+petAcc(L)}
 if(EXOTIC[t]){s+=EXOTIC[t](c,c2);return s+petAcc(L)}
 if(t==='dragon')s+=mirP(`<path d="M392 630L438 584L432 610L450 606L424 646Z" fill="${c2}"/>`)+`<path d="M392 630L438 584L432 610L450 606L424 646Z" fill="${c2}"/>`;
 s+={kitten:`<path d="M396 655Q426 642 414 600" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>`,bunny:'',puppy:`<path d="M398 650Q418 642 416 624" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`,unicorn:'<path d="M396 645Q432 650 422 690" stroke="#ff9ccf" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M398 650Q424 660 412 690" stroke="#b996f2" stroke-width="7" fill="none" stroke-linecap="round"/>',dragon:`<path d="M396 660Q430 668 434 640" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M426 642L440 628L442 646Z" fill="${c2}"/>`}[t]||'';
 s+=`<ellipse cx="365" cy="646" rx="36" ry="28" fill="${c}"/><ellipse cx="365" cy="652" rx="20" ry="16" fill="${t==='dragon'?c2:'#fff'}" opacity=".55"/><ellipse cx="349" cy="672" rx="11" ry="7" fill="${c2}"/><ellipse cx="381" cy="672" rx="11" ry="7" fill="${c2}"/>`;
 if(t==='bunny')s+=`<circle cx="402" cy="660" r="11" fill="#fff"/>`;
 const kEar=`<path d="M338 585L336 548L362 568Z" fill="${c}"/><path d="M342 578L341 558L355 569Z" fill="#ffb3cf"/>`;
 if(t==='kitten'||t==='unicorn')s+=kEar+mirP(kEar);
 if(t==='bunny'){const e=`<ellipse cx="352" cy="546" rx="10" ry="28" transform="rotate(-8 352 546)" fill="${c}"/><ellipse cx="352" cy="550" rx="5" ry="19" transform="rotate(-8 352 550)" fill="#ffb3cf"/>`;s+=e+mirP(e)}
 if(t==='dragon'){const h='<path d="M346 574L338 550L358 566Z" fill="#f6c443"/>';s+=h+mirP(h)}
 s+=`<circle cx="365" cy="598" r="33" fill="${c}"/>`;
 if(t==='puppy'){const e=`<ellipse cx="334" cy="596" rx="11" ry="22" transform="rotate(20 334 596)" fill="${c2}"/>`;s+=e+mirP(e)}
 if(t==='unicorn')s+='<path d="M359 570L365 534L371 570Z" fill="#f6c443" stroke="#e0a91c" stroke-width="1.5"/><circle cx="342" cy="574" r="9" fill="#ff9ccf"/><circle cx="335" cy="591" r="9" fill="#b996f2"/><circle cx="335" cy="609" r="8" fill="#7cc0f5"/>';
 s+='<circle cx="353" cy="600" r="6" fill="#2b1a2e"/><circle cx="377" cy="600" r="6" fill="#2b1a2e"/><circle cx="355" cy="597.5" r="2.2" fill="#fff"/><circle cx="379" cy="597.5" r="2.2" fill="#fff"/><circle cx="345" cy="612" r="5" fill="#ffb3cf" opacity=".8"/><circle cx="385" cy="612" r="5" fill="#ffb3cf" opacity=".8"/><path d="M361 608h8l-4 5Z" fill="#ff8fb3"/><path d="M359 616Q365 621 371 616" stroke="#6b3a4a" stroke-width="2" fill="none" stroke-linecap="round"/>';
 if(t==='kitten')s+='<path d="M342 610H328M342 615L329 619M388 610H402M388 615L401 619" stroke="#9b8a99" stroke-width="1.5"/>';
 s+=petAcc(L);
 return s}

/* ---------- backdrops ---------- */
const BGS={
castle(p){const r=rng(7);let sc='';for(let x=1200;x>-660;x-=60)sc+=`q-30 44 -60 0`;let lights='',st='';for(let i=0;i<=22;i++){const t=i/22,[x,y]=t<.5?qp([-60,60],[120,140],[300,80],t*2):qp([300,80],[480,140],[660,60],t*2-1),c=['#ffe27a','#ff9ccf','#9fe0ff','#c9a7ff'][i%4];lights+=`<circle cx="${f1(x)}" cy="${f1(y+8)}" r="11" fill="${c}" opacity=".35"/><circle cx="${f1(x)}" cy="${f1(y+8)}" r="5" fill="${c}"/>`}
 for(let i=0;i<9;i++)st+=star(80+r()*100,190+r()*160,2+r()*3,'#fff6c8');
 const cur=`<path d="M-600 -400H40C30 120 -4 280 14 380C-8 470 -40 600 -60 1200H-600Z" fill="#f78fbf"/><path d="M10 0C0 140 -14 260 0 380M-20 430C-30 520 -40 600 -48 720" stroke="#ffb3d6" stroke-width="5" fill="none"/><circle cx="12" cy="382" r="11" fill="#f6c443"/>`;
 return `<defs><linearGradient id="${p}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4e6fc"/><stop offset="1" stop-color="#e2c9f4"/></linearGradient><pattern id="${p}d" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M30 18l5 12l-5 12l-5-12Z" fill="#fff" opacity=".6"/></pattern></defs>
 <rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}w)"/><rect x="-600" y="-400" width="1800" height="970" fill="url(#${p}d)"/>
 <path d="M70 400V210A60 60 0 0 1 190 210V400Z" fill="#4b3f94"/>${st}<circle cx="160" cy="200" r="16" fill="#fff6c8"/><circle cx="168" cy="194" r="14" fill="#4b3f94"/><path d="M70 400V210A60 60 0 0 1 190 210V400ZM130 150V400M70 300H190" stroke="#fff" stroke-width="9" fill="none"/>
 <ellipse cx="520" cy="262" rx="50" ry="70" fill="#dff3ff" stroke="#f2c14e" stroke-width="10"/><path d="M496 230Q506 210 524 204" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>${heart(520,182,9,'#f2c14e')}
 <rect x="-600" y="470" width="1800" height="100" fill="#f7c4dc"/><rect x="-600" y="470" width="1800" height="8" fill="#fff" opacity=".7"/>
 <rect x="-600" y="565" width="1800" height="700" fill="#f2a9c9"/><ellipse cx="300" cy="672" rx="240" ry="48" fill="#fff0f7"/><ellipse cx="300" cy="672" rx="222" ry="38" fill="none" stroke="#f7b6d3" stroke-width="4" stroke-dasharray="10 8"/>
 ${cur}<g transform="translate(600 0) scale(-1 1)">${cur}</g>
 <path d="M-600 -400H1200V40${sc}Z" fill="#ee6ea6"/><path d="M-600 34H1200" stroke="#f6c443" stroke-width="5"/>
 <path d="M-60 68Q120 148 300 88Q480 148 660 68" stroke="#7a5a7f" stroke-width="2" fill="none"/>${lights}`},
palace(p){const r=rng(21);let sn='';for(let i=0;i<50;i++)sn+=`<circle cx="${f1(-200+r()*1000)}" cy="${f1(-100+r()*640)}" r="${f1(1+r()*2)}" fill="#fff" opacity="${f1(.4+r()*.5)}"/>`;
 const spire=(x,y,w,h)=>`<path d="M${x-w/2} ${y}L${x} ${y-h}L${x+w/2} ${y}Z" fill="url(#${p}c)"/>`;
 let castle='';[[420,440,30,170],[390,440,20,110],[450,440,20,120],[368,440,16,74],[474,440,16,84],[420,300,10,50]].forEach(a=>castle+=spire(...a));
 const pillar=x=>`<rect x="${x}" y="-60" width="70" height="630" fill="url(#${p}pl)"/><rect x="${x+12}" y="-60" width="8" height="630" fill="#fff" opacity=".5"/>`;
 const banner=x=>`<path d="M${x} 70H${x+54}V250L${x+27} 280L${x} 250Z" fill="#6c4cc7"/><path d="M${x} 70H${x+54}" stroke="#f6d77a" stroke-width="6"/>${snowf(x+27,160,18,'#fff',2.5)}`;
 const candle=(x,y)=>`<circle cx="${x}" cy="${y}" r="24" fill="#ffe9a8" opacity=".45" filter="url(#sb)"/><rect x="${x-3}" y="${y}" width="6" height="20" rx="2" fill="#fff6e0"/><ellipse cx="${x}" cy="${y-3}" rx="3" ry="6" fill="#ffd36b"/>`;
 return `<defs><linearGradient id="${p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d63c4"/><stop offset="1" stop-color="#bdb6f0"/></linearGradient><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d84de"/><stop offset="1" stop-color="#e6dcfc"/></linearGradient><linearGradient id="${p}c" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f0fdff"/><stop offset="1" stop-color="#7fd6f2"/></linearGradient><linearGradient id="${p}pl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1eeff"/><stop offset="1" stop-color="#aeaae6"/></linearGradient><linearGradient id="${p}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9b4ee"/><stop offset="1" stop-color="#ece8ff"/></linearGradient></defs>
 <rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}b)"/><path d="M-60 470Q20 430 110 480Q200 390 300 420Q400 360 490 450Q580 410 660 465V570H-60Z" fill="#a6a0e4"/>${castle}<circle cx="420" cy="330" r="70" fill="#c9f4ff" opacity=".4" filter="url(#sb)"/>
 ${pillar(-10)}${pillar(540)}${banner(-2)}${banner(548)}${candle(92,330)}${candle(508,330)}
 <rect x="-600" y="566" width="1800" height="700" fill="url(#${p}f)"/><path d="M-600 566H1200" stroke="#fff" stroke-width="4" opacity=".8"/>${[[25,30],[575,30],[92,16],[508,16]].map(([x,w])=>`<rect x="${x-w/2}" y="572" width="${w}" height="140" fill="#fff" opacity=".3" filter="url(#sb)"/>`).join('')}<ellipse cx="300" cy="672" rx="230" ry="44" fill="#fff" opacity=".45"/>${[[60,650],[540,640],[150,705],[460,708]].map(([x,y])=>snowf(x,y,13,'#fff',2.2)).join('')}${sn}`},
tealhall(p){const m={'#5d63c4':'#2b8c98','#bdb6f0':'#a3e1dd','#8d84de':'#58bfbf','#e6dcfc':'#dbf6f2','#f1eeff':'#eefcfa','#aeaae6':'#97d5cf','#b9b4ee':'#a6dfda','#ece8ff':'#e7faf7','#a6a0e4':'#82ccc7','#eeeaff':'#e3faf6','#6c4cc7':'#16858a'};return BGS.palace(p).replace(/#[0-9a-f]{6}/g,c=>m[c]||c)},
ballroom(p){let cols='',ch=(x)=>{let s=`<path d="M${x} -40V40" stroke="#d39a1c" stroke-width="3"/><path d="M${x-50} 60Q${x} 110 ${x+50} 60Z" fill="#f6c443"/>`;for(let i=-2;i<=2;i++)s+=`<path d="M${x+i*22} 70v22" stroke="#fff" stroke-width="2"/><circle cx="${x+i*22}" cy="${96}" r="5" fill="#dff3ff" stroke="#fff"/><circle cx="${x+i*22}" cy="56" r="10" fill="#fff6c8" opacity=".6"/>`;return s};
 [-40,230,370,640].forEach(x=>cols+=`<rect x="${x-18}" y="40" width="36" height="530" fill="#f6c443"/><rect x="${x-26}" y="40" width="52" height="22" fill="#e0a91c"/><rect x="${x-26}" y="548" width="52" height="22" fill="#e0a91c"/><path d="M${x-8} 70V540" stroke="#fff3c4" stroke-width="5"/>`);
 const win=x=>`<path d="M${x} 470V200A55 55 0 0 1 ${x+110} 200V470Z" fill="url(#${p}s)" stroke="#fff" stroke-width="8"/><path d="M${x+55} 145V470M${x} 320H${x+110}" stroke="#fff" stroke-width="5"/>`;
 return `<defs><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#ffd9ec"/></linearGradient><pattern id="${p}f" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="translate(0 570) scale(1 .45) rotate(45)"><rect width="80" height="80" fill="#fff4fa"/><rect width="40" height="40" fill="#f6bfd8"/><rect x="40" y="40" width="40" height="40" fill="#f6bfd8"/></pattern></defs>
 <rect x="-600" y="-400" width="1800" height="1000" fill="#fbdde9"/>${win(40)}${win(450)}${cols}<rect x="-600" y="-400" width="1800" height="440" fill="#f8cfe1"/><path d="M-600 40H1200" stroke="#f6c443" stroke-width="8"/>${ch(140)}${ch(460)}
 <rect x="-600" y="570" width="1800" height="700" fill="url(#${p}f)"/><rect x="-600" y="566" width="1800" height="8" fill="#e0a91c"/>`},
garden(p){const r=rng(3);let roses='',arch='';for(let i=0;i<46;i++){const x=-60+i*16,y=450+r()*90;roses+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(6+r()*4)}" fill="${['#ff6f91','#ffb3cf','#fff','#ff9ccf'][i%4]}"/>`}
 for(let i=0;i<=14;i++){const a=Math.PI-i*Math.PI/14,x=300+160*Math.cos(a),y=230-160*Math.sin(a);arch+=flower(f1(x),f1(y),7,i%2?'#ff8fc0':'#fff','#ffe27a')}
 return `<defs><linearGradient id="${p}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fdcff"/><stop offset="1" stop-color="#fff0f8"/></linearGradient></defs>
 <rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}k)"/><circle cx="90" cy="90" r="40" fill="#fff3a8"/><circle cx="90" cy="90" r="58" fill="#fff3a8" opacity=".35"/>
 <ellipse cx="80" cy="460" rx="300" ry="110" fill="#b9e6a8"/><ellipse cx="560" cy="470" rx="320" ry="120" fill="#a6dd98"/>
 <path d="M140 640V230A160 160 0 0 1 460 230V640" stroke="#fff" stroke-width="14" fill="none"/>${arch}
 <rect x="-600" y="440" width="1800" height="130" rx="40" fill="#5cb874"/>${roses}
 <rect x="-600" y="560" width="1800" height="700" fill="#98d58b"/><path d="M200 1200Q260 700 300 560Q340 700 400 1200Z" fill="#f6e1c3"/><ellipse cx="300" cy="672" rx="190" ry="40" fill="#f6e1c3"/>`},
night(p){const r=rng(11);let st='';for(let i=0;i<70;i++)st+=`<circle cx="${f1(-200+r()*1000)}" cy="${f1(-100+r()*480)}" r="${f1(.8+r()*2.2)}" fill="#fff" opacity="${f1(.5+r()*.5)}"/>`;for(let i=0;i<6;i++)st+=star(f1(r()*600),f1(20+r()*300),6,'#fff6c8');
 const tw=(x,w,h)=>`<rect x="${x}" y="${560-h}" width="${w}" height="${h}" fill="#2a2266"/><path d="M${x-6} ${560-h}L${x+w/2} ${560-h-w}L${x+w+6} ${560-h}Z" fill="#2a2266"/><rect x="${x+w/2-5}" y="${560-h+20}" width="10" height="16" rx="5" fill="#ffe27a"/>`;
 return `<defs><linearGradient id="${p}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1650"/><stop offset="1" stop-color="#6a4aa8"/></linearGradient></defs>
 <rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}n)"/>${st}<circle cx="480" cy="110" r="46" fill="#fff6c8"/><circle cx="500" cy="96" r="42" fill="#2a2470"/><circle cx="480" cy="110" r="70" fill="#fff6c8" opacity=".12"/>
 ${tw(-80,60,190)}${tw(-10,90,120)}${tw(80,50,240)}${tw(450,50,230)}${tw(500,90,130)}${tw(590,60,200)}
 <rect x="-600" y="556" width="1800" height="700" fill="#3a2f80"/><ellipse cx="300" cy="672" rx="220" ry="44" fill="#4d3f9c"/>`},
clouds(p){let rb='',cl='';RAIN.forEach((c,i)=>{const r=330-i*16;rb+=`<path d="M${300-r} 560A${r} ${r} 0 0 1 ${300+r} 560" stroke="${c}" stroke-width="16" fill="none" opacity=".85"/>`});
 const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><circle cx="0" cy="0" r="30"/><circle cx="34" cy="-12" r="38"/><circle cx="72" cy="0" r="30"/><rect x="0" y="-4" width="72" height="34" rx="17"/></g>`;
 return `<defs><linearGradient id="${p}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9ee"/><stop offset="1" stop-color="#d7efff"/></linearGradient></defs>
 <rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}c)"/>${rb}${cloud(30,110,1)}${cloud(440,70,.9)}${cloud(-120,300,1.2)}${cloud(520,280,1.1)}
 <rect x="-600" y="590" width="1800" height="700" fill="#fff"/>${[...Array(16)].map((_,i)=>`<circle cx="${-150+i*60}" cy="${595+(i%2)*10}" r="${44+(i%3)*8}" fill="#fff"/>`).join('')}<ellipse cx="300" cy="676" rx="200" ry="36" fill="#f3eaff"/>`},
candy(p){const r=rng(9);let lol='',gum='';[[60,380,'#ff6fa5'],[540,360,'#7cc8f5'],[170,430,'#ffd84d'],[440,420,'#b98cf2']].forEach(([x,y,c])=>{lol+=`<path d="M${x} ${y}V570" stroke="#fff" stroke-width="8"/><circle cx="${x}" cy="${y}" r="44" fill="${c}"/><path d="M${x} ${y}m-30 0a30 30 0 1 1 30 30a20 20 0 1 1 -20 -20a10 10 0 1 1 10 10" stroke="#fff" stroke-width="6" fill="none" opacity=".8"/>`});
 for(let i=0;i<14;i++){const x=-40+i*50,c=['#ff6f91','#7fe0a8','#ffd84d','#9fd0ff','#c9a7ff'][i%5];gum+=`<path d="M${x-26} 572Q${x} 520 ${x+26} 572Z" fill="${c}"/><circle cx="${x-8}" cy="550" r="4" fill="#fff" opacity=".7"/>`}
 let sp='';for(let i=0;i<20;i++)sp+=`<circle cx="${f1(r()*600)}" cy="${f1(r()*300)}" r="${f1(2+r()*3)}" fill="#fff" opacity=".8"/>`;
 return `<defs><linearGradient id="${p}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2e6"/><stop offset="1" stop-color="#ffe9c2"/></linearGradient><pattern id="${p}f" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#fff"/><path d="M0 60L60 0" stroke="#ff8fb3" stroke-width="16"/></pattern></defs><rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}c)"/>${sp}
 <ellipse cx="120" cy="120" rx="80" ry="34" fill="#fff"/><ellipse cx="480" cy="90" rx="90" ry="36" fill="#fff"/>${lol}<rect x="-600" y="566" width="1800" height="700" fill="url(#${p}f)"/>${gum}`},
beach(p){const palm=(x,m)=>`<path d="M${x} 580C${x+m*10} 480 ${x+m*30} 400 ${x+m*60} 330" stroke="#8a5a32" stroke-width="16" fill="none" stroke-linecap="round"/>`+[[-70,-10],[-40,-50],[10,-60],[50,-30],[70,10]].map(([dx,dy])=>`<path d="M${x+m*60} 330Q${x+m*60+dx/2} ${330+dy-20} ${x+m*60+dx} ${330+dy+20}" stroke="#2f9d68" stroke-width="14" fill="none" stroke-linecap="round"/>`).join('');
 return `<defs><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5ac8"/><stop offset=".45" stop-color="#ff8fa8"/><stop offset=".75" stop-color="#ffc27a"/></linearGradient></defs><rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}s)"/>
 <circle cx="300" cy="400" r="90" fill="#ffe680"/><circle cx="300" cy="400" r="120" fill="#ffe680" opacity=".3"/><rect x="-600" y="400" width="1800" height="180" fill="#3f8fd0"/>${[0,1,2,3,4].map(i=>`<path d="M${230-i*8} ${420+i*30}H${370+i*8}" stroke="#ffe680" stroke-width="6" opacity="${.7-i*.1}" stroke-linecap="round"/>`).join('')}
 <path d="M-600 500Q300 470 1200 520V560H-600Z" fill="#5fb8f0" opacity=".6"/><rect x="-600" y="560" width="1800" height="700" fill="#f6d9a0"/>${palm(20,1)}${palm(580,-1)}<path d="M120 600q20 -20 40 0" stroke="#ff8fa8" stroke-width="6" fill="none"/>${star(470,610,10,'#ffb36b')}`},
space(p){const r=rng(13);let st='';for(let i=0;i<90;i++)st+=`<circle cx="${f1(-60+r()*720)}" cy="${f1(r()*560)}" r="${f1(.8+r()*2)}" fill="#fff" opacity="${f1(.5+r()*.5)}"/>`;
 return `<defs><radialGradient id="${p}n" cx=".3" cy=".3" r=".8"><stop offset="0" stop-color="#5a3fb0"/><stop offset=".6" stop-color="#1c1850"/><stop offset="1" stop-color="#0b0a24"/></radialGradient><radialGradient id="${p}p" cx=".35" cy=".35"><stop offset="0" stop-color="#ffb3d9"/><stop offset="1" stop-color="#c04fa8"/></radialGradient></defs><rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}n)"/>${st}
 <ellipse cx="460" cy="150" rx="140" ry="40" fill="#ff8fc8" opacity=".25"/><circle cx="470" cy="160" r="60" fill="url(#${p}p)"/><ellipse cx="470" cy="160" rx="96" ry="18" fill="none" stroke="#ffd84d" stroke-width="7" opacity=".85" transform="rotate(-16 470 160)"/>
 <circle cx="110" cy="230" r="28" fill="#5fb8f0"/><path d="M90 220q10 -10 20 4q10 10 18 -2" stroke="#7fe0a8" stroke-width="7" fill="none"/>${star(300,80,9,'#fff6c8')}${star(60,420,7,'#fff')}
 <path d="M-600 560Q-100 520 300 548Q700 520 1200 560V1200H-600Z" fill="#9a94b8"/><ellipse cx="120" cy="600" rx="40" ry="10" fill="#7d779c"/><ellipse cx="460" cy="620" rx="60" ry="12" fill="#7d779c"/><ellipse cx="300" cy="580" rx="20" ry="5" fill="#7d779c"/>`},
forest(p){const r=rng(17);let tr='',ff='',mu='';[[-20,1.2],[90,.9],[500,1],[610,1.2],[200,.7],[400,.75]].forEach(([x,k])=>{tr+=`<rect x="${x-14*k}" y="${560-260*k}" width="${28*k}" height="${260*k}" fill="#4a3a5a"/><path d="M${x-90*k} ${560-180*k}L${x} ${560-420*k}L${x+90*k} ${560-180*k}Z" fill="#2f6b5a"/><path d="M${x-70*k} ${560-280*k}L${x} ${560-470*k}L${x+70*k} ${560-280*k}Z" fill="#3c8a6a"/>`});
 for(let i=0;i<26;i++)ff+=`<circle cx="${f1(r()*600)}" cy="${f1(100+r()*420)}" r="${f1(2+r()*2)}" fill="#fff6a0"/><circle cx="${f1(r()*600)}" cy="${f1(100+r()*420)}" r="7" fill="#fff6a0" opacity=".2"/>`;
 [[120,580,'#ff6fa5'],[160,600,'#b98cf2'],[460,590,'#5fd8ff'],[500,610,'#ff6fa5']].forEach(([x,y,c])=>mu+=`<rect x="${x-4}" y="${y-14}" width="8" height="16" fill="#fff6ea"/><path d="M${x-18} ${y-12}Q${x} ${y-40} ${x+18} ${y-12}Z" fill="${c}"/><circle cx="${x-6}" cy="${y-22}" r="3" fill="#fff"/><ellipse cx="${x}" cy="${y-18}" rx="26" ry="16" fill="${c}" opacity=".18"/>`);
 return `<defs><linearGradient id="${p}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2f5a"/><stop offset="1" stop-color="#3a6b7a"/></linearGradient></defs><rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}g)"/><circle cx="300" cy="110" r="46" fill="#fff6d0" opacity=".9"/>${tr}<rect x="-600" y="560" width="1800" height="700" fill="#2f5a4a"/><ellipse cx="300" cy="640" rx="260" ry="40" fill="#3f7a5a"/>${mu}${ff}`},
concert(p){let sp='',sk='';[[60,'#ff3fa4'],[300,'#5fd8ff'],[540,'#ffd84d']].forEach(([x,c])=>sp+=`<path d="M${x} -20L${x-110} 570H${x+110}Z" fill="${c}" opacity=".22"/><circle cx="${x}" cy="-10" r="18" fill="${c}"/>`);
 const spk=x=>`<rect x="${x}" y="400" width="90" height="170" rx="8" fill="#1d1a24" stroke="#4a4660" stroke-width="4"/><circle cx="${x+45}" cy="450" r="24" fill="#2f2b3a" stroke="#6a6680" stroke-width="4"/><circle cx="${x+45}" cy="525" r="30" fill="#2f2b3a" stroke="#6a6680" stroke-width="4"/>`;
 return `<rect x="-600" y="-400" width="1800" height="1000" fill="#1a1030"/>${[...Array(40)].map((_,i)=>`<circle cx="${(i*73)%640-20}" cy="${(i*41)%260+20}" r="1.6" fill="#fff" opacity=".5"/>`).join('')}<path d="M-600 330H1200" stroke="#ff3fa4" stroke-width="5" opacity=".7"/><path d="M-600 342H1200" stroke="#5fd8ff" stroke-width="3" opacity=".7"/>${sp}${spk(-30)}${spk(540)}
 <path d="M200 260l24 -50l10 30l26 -50l-6 70" stroke="#ffd84d" stroke-width="8" fill="none" stroke-linejoin="round" opacity=".85"/><rect x="-600" y="566" width="1800" height="700" fill="#2b2240"/><path d="M-600 570H1200" stroke="#ff3fa4" stroke-width="6"/>${star(400,240,12,'#ff3fa4')}${star(470,200,8,'#5fd8ff')}`},
aurora(p){const r=rng(23);let st='';for(let i=0;i<60;i++)st+=`<circle cx="${f1(r()*600)}" cy="${f1(r()*300)}" r="${f1(.8+r()*1.6)}" fill="#fff"/>`;
 const band=(y,c,o)=>`<path d="M-60 ${y}C80 ${y-80} 200 ${y+40} 320 ${y-40}S560 ${y-90} 680 ${y-20}" stroke="${c}" stroke-width="60" fill="none" opacity="${o}" filter="url(#sb)"/>`;
 return `<defs><linearGradient id="${p}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a3a"/><stop offset="1" stop-color="#244a6e"/></linearGradient></defs><rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}a)"/>${st}${band(160,'#5fffb0',.5)}${band(220,'#5fd8ff',.4)}${band(120,'#c08aff',.35)}
 <path d="M-600 470L60 330L180 430L300 300L440 440L560 340L1200 480V600H-600Z" fill="#dfeefa"/><path d="M60 330L90 360L120 350L180 430ZM300 300L330 340L360 330ZM560 340L590 370L620 360Z" fill="#fff"/><rect x="-600" y="560" width="1800" height="700" fill="#eef7ff"/>${[[80,520],[520,510],[150,540]].map(([x,y])=>`<path d="M${x-26} ${y+40}L${x} ${y-30}L${x+26} ${y+40}Z" fill="#2f6b5a"/>`).join('')}`},
blossom(p){const r=rng(29);let pet='',tree='';for(let i=0;i<40;i++)pet+=`<ellipse cx="${f1(r()*600)}" cy="${f1(r()*560)}" rx="4" ry="2.6" transform="rotate(${f1(r()*180)} 300 300)" fill="#ffc2d9" opacity=".9"/>`;
 [[40,1],[560,1.1]].forEach(([x,k])=>{tree+=`<path d="M${x} 580C${x+10} 480 ${x-20} 400 ${x+20} 300" stroke="#6b4a3a" stroke-width="${18*k}" fill="none" stroke-linecap="round"/>`;for(let j=0;j<9;j++)tree+=`<circle cx="${f1(x+20+(r()-.5)*180*k)}" cy="${f1(260+(r()-.5)*140*k)}" r="${f1(40+r()*26)}" fill="${j%2?'#ffc2d9':'#ff9ccf'}" opacity=".92"/>`});
 return `<defs><linearGradient id="${p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe8ff"/><stop offset="1" stop-color="#ffe6f2"/></linearGradient></defs><rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}b)"/><path d="M-600 430Q300 380 1200 440V560H-600Z" fill="#b9e6c8"/><ellipse cx="300" cy="500" rx="320" ry="50" fill="#9fd8f5"/>
 <path d="M150 500Q300 400 450 500" stroke="#e8443a" stroke-width="12" fill="none"/><path d="M170 480V500M210 455V500M250 440V500M300 434V500M350 440V500M390 455V500M430 480V500" stroke="#e8443a" stroke-width="5"/>${tree}<rect x="-600" y="560" width="1800" height="700" fill="#c9eed0"/>${pet}`},
disco(p){let fl='',rays='';for(let i=0;i<12;i++)for(let j=0;j<4;j++)fl+=`<path d="M${-60+i*60+(j*20)} ${570+j*40}h60l-10 40h-60Z" fill="${RAIN[(i+j)%RAIN.length]}" opacity="${(i+j)%2?.9:.65}"/>`;
 for(let i=0;i<10;i++){const a=Math.PI*(.15+i*.075);rays+=`<path d="M300 110L${f1(300+700*Math.cos(a))} ${f1(110+700*Math.sin(a))}" stroke="${RAIN[i%RAIN.length]}" stroke-width="10" opacity=".25"/>`}
 let ball='<circle cx="300" cy="110" r="56" fill="#cfd6e6"/>';for(let i=-3;i<=3;i++)ball+=`<path d="M${300+i*16} 56V164" stroke="#8d93a3" stroke-width="1.5"/><path d="M246 ${110+i*16}H354" stroke="#8d93a3" stroke-width="1.5"/>`;
 return `<defs><clipPath id="${p}k"><circle cx="300" cy="110" r="56"/></clipPath></defs><rect x="-600" y="-400" width="1800" height="1000" fill="#2a1a4a"/>${rays}<path d="M300 -40V54" stroke="#cfd6e6" stroke-width="4"/><g clip-path="url(#${p}k)">${ball}</g><circle cx="282" cy="92" r="12" fill="#fff" opacity=".8"/>${glint(340,70,10)}${glint(250,150,7)}${fl}`},
sea(p){const r=rng(5);let bub='',wd='';for(let i=0;i<22;i++)bub+=`<circle cx="${f1(r()*600)}" cy="${f1(r()*540)}" r="${f1(3+r()*9)}" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>`;
 [[-20,'#3fb57a'],[40,'#5fd39a'],[90,'#3fb57a'],[510,'#5fd39a'],[560,'#3fb57a'],[620,'#5fd39a']].forEach(([x,c],i)=>wd+=`<path d="M${x} 620Q${x-24} ${560-i%2*30} ${x+6} ${500-i%3*40}Q${x+30} ${440-i%2*30} ${x+4} ${380-i%3*30}" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/>`);
 return `<defs><linearGradient id="${p}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8be6e6"/><stop offset="1" stop-color="#1f7fa8"/></linearGradient></defs>
 <rect x="-600" y="-400" width="1800" height="1000" fill="url(#${p}o)"/><path d="M120 -50L200 -50L120 600L20 600ZM330 -50L380 -50L420 600L320 600Z" fill="#fff" opacity=".1"/>${bub}${wd}
 <rect x="-600" y="585" width="1800" height="700" fill="#f5dca8"/><path d="M-600 590Q-300 570 0 590T600 590T1200 590" stroke="#fbe9c4" stroke-width="10" fill="none"/>${star(90,650,24,'#ff9f7a')}<path d="M500 660q20-36 40 0z" fill="#ffb3cf"/><path d="M506 660l14-30M520 660v-32M534 660l-14-30" stroke="#ff8fb3" stroke-width="2"/>`}};
let UID=0;
const scene=L=>{const p='u'+(UID++);return (BGS[L.bg]||BGS.castle)(p)+`<ellipse cx="300" cy="678" rx="120" ry="16" fill="#000" opacity=".12"/><g transform="translate(100 10)">${YOUNG?`<g transform="translate(200 668) scale(.86) translate(-200 -668)">${char(L)}</g>`:char(L)}${pet(L)}</g>`};

/* ---------- UI ---------- */
const $=s=>document.querySelector(s);
const ICON={wardrobe:'<svg viewBox="0 0 48 48"><path d="M19 5h10l-2 9 11 28H10l11-28Z" fill="#f590b8"/><path d="M14 30Q24 34 34 30" stroke="#fff" stroke-width="2.5" fill="none"/><circle cx="24" cy="16" r="2.5" fill="#fff"/></svg>',
salon:'<svg viewBox="0 0 48 48"><path d="M9 22C9 6 39 6 39 22V44H9Z" fill="#4b2c1e"/><ellipse cx="24" cy="24" rx="11" ry="12" fill="#f8dcc8"/><path d="M13 22C14 12 34 12 35 22C30 16 18 16 13 22Z" fill="#4b2c1e"/><path d="M15 9L17 3L21 7L24 1L27 7L31 3L33 9Z" fill="#f6c443"/></svg>',
vanity:'<svg viewBox="0 0 48 48"><rect x="15" y="26" width="18" height="18" rx="3" fill="#f6c443"/><rect x="17" y="18" width="14" height="10" fill="#ffe7a3"/><path d="M18 18V9L30 4V18Z" fill="#ff5c9a"/></svg>',
pets:'<svg viewBox="0 0 48 48" fill="#b483e8"><ellipse cx="24" cy="32" rx="11" ry="9"/><circle cx="11" cy="21" r="5"/><circle cx="19" cy="12" r="5"/><circle cx="29" cy="12" r="5"/><circle cx="37" cy="21" r="5"/></svg>',
gallery:'<svg viewBox="0 0 48 48"><rect x="5" y="7" width="38" height="34" rx="4" fill="#f6c443"/><rect x="10" y="12" width="28" height="24" fill="#bfe5f8"/><path d="M10 36L20 24L28 32L32 28L38 36Z" fill="#8fdcb9"/><circle cx="31" cy="18" r="3" fill="#fff6c8"/></svg>'};
const SVGI={sound:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4Z" style="fill:var(--plum)"/><path d="M16 8q3 4 0 8M18.5 5.5q5 6.5 0 13" style="stroke:var(--plum)" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
muted:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4Z" style="fill:var(--plum)"/><path d="M16 9l5 6M21 9l-5 6" style="stroke:var(--plum)" stroke-width="2.2" stroke-linecap="round"/></svg>',
lock:'<svg viewBox="0 0 24 24"><path d="M5 22V10A7 7 0 0 1 19 10V22Z" fill="#b65a9a"/><circle cx="15" cy="15" r="1.6" fill="#f6c443"/><path d="M12 6V22" stroke="#8a3f74" stroke-width="1.5"/></svg>',
dice:'<svg viewBox="0 0 24 24">'+star(12,12,10,'#ffc93c')+'</svg>',fresh:'<svg viewBox="0 0 24 24" class="recycle"><path d="M13.00 4.87A7.2 7.2 0 0 1 19.20 12.00M17.67 16.43A7.2 7.2 0 0 1 8.40 18.24M5.32 14.70A7.2 7.2 0 0 1 8.40 5.76" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M19.20 15.60L22.20 12.00L16.20 12.00ZM5.28 16.44L6.90 20.83L9.90 15.64ZM11.52 3.96L6.90 3.17L9.90 8.36Z" fill="currentColor"/></svg>',
trash:'<svg viewBox="0 0 24 24" class="trash"><path d="M4 6.5h16M9.5 6.5V4.5h5v2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 8.5h12l-1 12a1.6 1.6 0 0 1-1.6 1.5H8.6A1.6 1.6 0 0 1 7 20.5Z" fill="currentColor"/><path d="M10 11.5v7M14 11.5v7" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
cam:'<svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="3" fill="#fff"/><path d="M8 7l2-3h4l2 3Z" fill="#fff"/><circle cx="12" cy="14" r="4.5" style="fill:var(--rose)"/><circle cx="12" cy="14" r="2" fill="#fff"/></svg>'};
$('#surprise').innerHTML=SVGI.dice+'<span>Surprise me</span>';$('#snap').innerHTML=SVGI.cam+'<span>Portrait</span>';$('#snap').setAttribute('aria-label','Take a portrait');$('#lockBtn').innerHTML=SVGI.lock;
const resetFresh=()=>{$('#fresh').innerHTML=SVGI.fresh+'<span>Start fresh</span>';$('#fresh').dataset.ok='';$('#fresh').classList.remove('armed')};resetFresh();

let tq=[],tOn=false;
function toast(m,crown){tq.push([m,crown]);if(!tOn)nextT()}
function nextT(){const n=tq.shift();if(!n){tOn=false;return}tOn=true;const t=$('#toast');t.innerHTML=(n[1]?CROWN:'')+'<span></span>';t.lastChild.textContent=n[0];t.classList.add('show');setTimeout(()=>{t.classList.remove('show');setTimeout(nextT,380)},2900)}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function confetti(){if(reduce)return;const fx=$('#fx');for(let i=0;i<40;i++){const e=document.createElement('i');e.className='cf';e.style.left=Math.random()*100+'vw';e.style.background=[...RAIN,'#f6c443'][i%7];e.style.setProperty('--dx',(Math.random()*160-80)+'px');e.style.animationDelay=Math.random()*.6+'s';fx.appendChild(e);setTimeout(()=>e.remove(),3400)}}
function sparkles(x,y){if(reduce)return;const fx=$('#fx');for(let i=0;i<7;i++){const e=document.createElement('div');e.className='spk';e.style.left=x+'px';e.style.top=y+'px';const a=Math.random()*6.28,d=40+Math.random()*50;e.style.setProperty('--dx',Math.cos(a)*d+'px');e.style.setProperty('--dy',Math.sin(a)*d+'px');e.innerHTML=`<svg viewBox="0 0 20 20">${star(10,10,9,['#ffd34d','#ff8fc0','#fff','#c9a7f5'][i%4])}</svg>`;fx.appendChild(e);setTimeout(()=>e.remove(),900)}}

function renderStage(){$('#scene').innerHTML=scene(S.look)}
function renderTop(){$('#crowns').innerHTML=CROWN+`<span>${S.crowns}</span>`;$('#mute').innerHTML=S.muted?SVGI.muted:SVGI.sound;$('#mute').setAttribute('aria-pressed',S.muted)}
const ALL=()=>Object.entries(CATS).flatMap(([k,c])=>c.items.filter(i=>i.lock).map(i=>({...i,k})));
const nextLock=()=>{const n=ALL().map(i=>i.lock).filter(l=>l>S.crowns).sort((a,b)=>a-b)[0];return n};
let askDel=-1;
function tileSvg(k,it){const c=CATS[k];if(k==='bg')return `<svg viewBox="0 0 600 720" preserveAspectRatio="xMidYMid slice">${BGS[it.id]('t'+(UID++))}</svg>`;
 const L={...S.look,...(c.pre||{}),[k]:it.id};if(k!=='pet'&&L.pet==='none')L.pet=DEF.pet;return `<svg viewBox="${c.vb}">${k==='pet'&&it.id==='none'?'<circle cx="365" cy="612" r="44" fill="none" stroke="#b9b0cc" stroke-width="6" stroke-dasharray="10 8"/><path d="M334 581L396 643" stroke="#b9b0cc" stroke-width="6" stroke-linecap="round"/>':k.startsWith('pet')?pet(L):char(L)}</svg>`}
// After a phone rotates, iOS can leave the page scrolled; snap it back to the top.
['resize','orientationchange'].forEach(ev=>addEventListener(ev,()=>{if(scrollY||document.documentElement.scrollTop)scrollTo(0,0)}));
// Which room and category the tray is showing.
function panelAt(){const R=ROOMS.find(r=>r.id===S.room)||ROOMS[0];return{R,cat:R.cats.includes(S.cat[R.id])?S.cat[R.id]:R.cats[0]}}
// The words above the tiles: room name, tip (crowns) and the category chips (portrait count). Cheap to redo.
function renderHead(){const{R,cat}=panelAt();
 $('#rname').textContent=R.name;const nl=nextLock();$('#rtip').textContent=R.id==='gallery'?(nl?`Each new look earns a crown. Next surprise at ${nl} crown${nl===1?'':'s'}!`:'You unlocked every surprise. Amazing!'):R.tip;
 $('#chips').innerHTML=R.cats.map(k=>`<button class="chip" data-cat="${k}" aria-pressed="${k===cat}">${k==='saved'?`My Portraits (${S.gallery.length})`:CATS[k].label}</button>`).join('')+(R.id==='gallery'&&cat==='saved'&&S.gallery.length?`<button class="chip clearall" id="clearAll" aria-label="Delete all portraits">${SVGI.trash}<span>Delete all</span></button>`:'');clearTimeout(clearT)}
// Delete all portraits takes two taps, like Start fresh: the first turns it red with "Tap again" for 3 seconds.
let clearT;const resetClear=()=>{const b=$('#clearAll');if(!b)return;b.classList.remove('armed');b.dataset.ok='';b.lastChild.textContent='Delete all'};
const ASK=i=>`<div class="ask">Remove this portrait?<div><button class="y" data-yes="${i}">Remove</button><button data-no="1">Keep</button></div></div>`;
const ptile=(p,i)=>`<div class="tile ptile"><button class="pv" data-wear="${i}" aria-label="Wear this look"><svg viewBox="0 0 600 720" preserveAspectRatio="xMidYMid slice">${scene(p.look)}</svg></button><button class="del" data-del="${i}" aria-label="Remove portrait"><span>×</span></button>${askDel===i?ASK(i):''}</div>`;
// Every tile is a whole drawing of the girl, which is slow for Safari to build. So small changes only touch
// what changed: picking an item just moves the highlight (each tile already shows the current look with its own
// item swapped in, so the drawings stay the same), and portraits are added, removed or asked about one at a time.
function markPicked(k){for(const t of $('#grid').querySelectorAll('[data-k]'))t.setAttribute('aria-pressed',t.dataset.id===S.look[k])}
function setAsk(i){const g=$('#grid');askDel=i;g.querySelectorAll('.ask').forEach(a=>a.remove());const t=g.querySelectorAll('.ptile')[i];if(t)t.insertAdjacentHTML('beforeend',ASK(i))}
function renumber(){$('#grid').querySelectorAll('.ptile').forEach((t,i)=>{t.querySelector('[data-wear]').dataset.wear=i;t.querySelector('[data-del]').dataset.del=i;const y=t.querySelector('[data-yes]');if(y)y.dataset.yes=i})}
const onSaved=()=>panelAt().cat==='saved';
function renderPanel(keep){const{R,cat}=panelAt(),g=$('#grid'),top=keep?g.scrollTop:0;
 $('#tabs').innerHTML=ROOMS.map(r=>`<button class="tab" role="tab" data-room="${r.id}" aria-selected="${r.id===R.id}">${ICON[r.id]}<span>${r.tab}</span></button>`).join('');
 renderHead();
 if(cat==='saved'){g.innerHTML=S.gallery.length?S.gallery.map(ptile).join(''):'<div class="empty">No portraits yet. Make a look you love, then tap <b>Take a Portrait</b> to save it here and earn a crown!</div>'}
 else g.innerHTML=CATS[cat].items.map(it=>{const lk=locked(it);return `<button class="tile${lk?' locked':''}" data-k="${cat}" data-id="${it.id}" aria-pressed="${S.look[cat]===it.id}">${tileSvg(cat,it)}${lk?`<span class="lock">${CROWN}${it.lock}</span>`:''}<span class="nm">${it.name}</span></button>`}).join('');
 g.scrollTop=top}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(!b)return;SFX.tap();S.room=b.dataset.room;askDel=-1;save();renderPanel()});
$('#chips').addEventListener('click',e=>{if(e.target.closest('#clearAll')){const b=$('#clearAll');clearTimeout(clearT);SFX.tap();
  if(!b.dataset.ok){b.dataset.ok='1';b.classList.add('armed');b.lastChild.textContent='Tap again';clearT=setTimeout(resetClear,3000);return}
  S.gallery=[];askDel=-1;save();renderPanel(1);toast('All your portraits are gone. Your crowns stay!');return}
 const b=e.target.closest('[data-cat]');if(!b)return;SFX.tap();S.cat[S.room]=b.dataset.cat;askDel=-1;save();renderPanel()});
$('#grid').addEventListener('click',e=>{let b;
 if(b=e.target.closest('[data-k]')){const k=b.dataset.k,it=find(k,b.dataset.id);if(locked(it)){SFX.no();toast(`Earn ${it.lock} crowns to unlock ${it.name}! Save new looks to earn crowns.`,1);return}S.look[k]=it.id;if(k==='pet'&&it.nc&&!locked(find('petc',it.nc)))S.look.petc=it.nc;save();SFX.pick();const r=b.getBoundingClientRect();sparkles(r.left+r.width/2,r.top+r.height/2);renderStage();markPicked(k);return}
 if(b=e.target.closest('[data-del]')){SFX.tap();setAsk(+b.dataset.del);return}
 if(b=e.target.closest('[data-yes]')){const i=+b.dataset.yes;S.gallery.splice(i,1);askDel=-1;save();SFX.tap();if(!S.gallery.length){renderPanel(1);return}b.closest('.ptile').remove();renumber();renderHead();return}
 if(e.target.closest('[data-no]')){setAsk(-1);return}
 if(b=e.target.closest('[data-wear]')){const p=S.gallery[+b.dataset.wear];if(p){S.look={...DEF,...p.look};save();SFX.sparkle();renderStage();toast('Wearing your saved look!')}}});
function snap(){SFX.snap();const f=$('#flash');f.classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.remove('on')));
 const key=Object.keys(DEF).map(k=>S.look[k]).join('|'),isNew=!S.keys.includes(key),had=S.gallery.length;S.gallery.unshift({look:{...S.look},t:Date.now()});S.gallery=S.gallery.slice(0,40);
 if(isNew){S.keys.push(key);S.crowns++;toast('You earned a crown for a brand new look!',1);const un=ALL().filter(i=>i.lock===S.crowns);if(un.length){setTimeout(()=>{SFX.sparkle();confetti()},900);toast('Surprise! You unlocked '+(un.length>2?`${un.length} new things, like ${un[0].name}`:un.map(i=>i.name).join(' and '))+'!',1)}else SFX.sparkle()}
 else toast('Saved to your gallery! Change something to earn a crown.');
 save();renderTop();
 // Only redo what the new portrait changes: on My Portraits add one tile; elsewhere redo the tiles only if a crown unlocked one here.
 const{cat}=panelAt();
 if(cat==='saved'&&had){const g=$('#grid');askDel=-1;g.querySelectorAll('.ask').forEach(a=>a.remove());g.insertAdjacentHTML('afterbegin',ptile(S.gallery[0],0));const ts=g.querySelectorAll('.ptile');for(let i=S.gallery.length;i<ts.length;i++)ts[i].remove();renumber();renderHead()}
 else if(cat==='saved'||(isNew&&cat!=='saved'&&CATS[cat].items.some(i=>i.lock===S.crowns)))renderPanel(1);
 else renderHead()}
$('#snap').addEventListener('click',snap);
$('#surprise').addEventListener('click',()=>{for(const k in DEF){const ok=CATS[k].items.filter(i=>!locked(i));S.look[k]=ok[Math.floor(Math.random()*ok.length)].id}save();SFX.sparkle();const r=$('#stage').getBoundingClientRect();sparkles(r.left+r.width/2,r.top+r.height/3);renderStage();renderPanel(1)});
let freshT;$('#fresh').addEventListener('click',()=>{const b=$('#fresh');if(b.dataset.ok){S.look={...DEF};save();SFX.tap();renderStage();renderPanel(1);resetFresh();clearTimeout(freshT);return}b.dataset.ok='1';b.classList.add('armed');b.innerHTML=SVGI.fresh+'<span>Tap again</span>';SFX.tap();clearTimeout(freshT);freshT=setTimeout(resetFresh,3000)});
$('#scene').addEventListener('pointerdown',e=>{sparkles(e.clientX,e.clientY);tone(1568,.2,'sine',.06);tone(2093,.25,'sine',.05,.07)});
$('#mute').addEventListener('click',()=>{S.muted=!S.muted;save();renderTop();SFX.tap()});
$('#crowns').addEventListener('click',()=>{SFX.tap();const n=nextLock();toast(n?`You have ${S.crowns} crown${S.crowns===1?'':'s'}. Next surprise at ${n}! Take portraits of new looks to earn more.`:`You have ${S.crowns} crowns and every surprise is unlocked!`,1)});

/* ---------- door ---------- */
const SYM={heart:heart(50,54,26,'#ff5c9a'),star:star(50,52,34,'#ffc93c'),moon:'<path d="M62 16A35 35 0 1 0 84 74A28 28 0 1 1 62 16Z" fill="#9f8cf5"/>',flower:flower(50,50,20,'#ff8fc0'),gem:'<path d="M28 36L41 21H59L72 36L50 82Z" fill="#5ec8f2"/><path d="M28 36H72M41 21L50 36L59 21M50 36V82" stroke="#fff" stroke-width="2.5" fill="none" opacity=".75"/>',butterfly:bfly(50,52,2.4,'#7fd6a6')};
const SN=Object.keys(SYM),D={mode:'enter',e:[],first:[],fails:0};
$('#keys').innerHTML=SN.map(n=>`<button class="key" data-sym="${n}" aria-label="${n}"><svg viewBox="0 0 100 100">${SYM[n]}</svg></button>`).join('');
(()=>{let leaf=(id,d,hx)=>`<g id="${id}"><path d="${d}" style="fill:var(--door);stroke:var(--door-edge)" stroke-width="4"/><rect x="${hx-40}" y="250" width="80" height="80" rx="10" fill="none" style="stroke:var(--door-pane)" stroke-width="5"/><rect x="${hx-40}" y="350" width="80" height="100" rx="10" fill="none" style="stroke:var(--door-pane)" stroke-width="5"/><circle cx="${hx<200?185:215}" cy="330" r="8" fill="#f6c443"/></g>`;
 let sp='';const r=rng(9);for(let i=0;i<10;i++)sp+=star(f1(100+r()*200),f1(150+r()*300),f1(4+r()*6),'#fff');
 $('#doorArt').innerHTML=`<path d="M40 500V210A160 160 0 0 1 360 210V500Z" style="fill:var(--arch)"/><path d="M40 500V210A160 160 0 0 1 360 210V500" fill="none" style="stroke:var(--arch-line)" stroke-width="6"/>${[...Array(9)].map((_,i)=>{const a=Math.PI-i*Math.PI/8;return `<path d="M${f1(200+140*Math.cos(a))} ${f1(210-140*Math.sin(a))}L${f1(200+160*Math.cos(a))} ${f1(210-160*Math.sin(a))}" style="stroke:var(--arch-line)" stroke-width="4"/>`}).join('')}
 <path d="M80 480V220A120 120 0 0 1 320 220V480Z" fill="#fff4b8"/>${sp}
 ${leaf('leafL','M80 480V220A120 120 0 0 1 200 100V480Z',140)}${leaf('leafR','M200 100A120 120 0 0 1 320 220V480H200Z',260)}
 <g style="color:var(--rose)">${heart(200,60,22,'currentColor','stroke="#fff" stroke-width="4"')}</g><path d="M40 500H360" style="stroke:var(--arch-floor)" stroke-width="10"/>
 <path d="M10 120h40v130l-20-16-20 16Z" style="fill:var(--rose)"/><path d="M350 120h40v130l-20-16-20 16Z" style="fill:var(--rose)"/>${star(30,160,10,'#f6c443')}${star(370,160,10,'#f6c443')}`})();
function dRender(){const m={set1:'First time here! Pick your secret password: tap any 3 pictures.',set2:'Tap the same 3 pictures again so you remember them.',enter:'Welcome back, Princess! Tap your 3 secret pictures to open the door.'};
 if(!D.msg)$('#dmsg').textContent=m[D.mode];else $('#dmsg').textContent=D.msg;
 $('#dots').innerHTML=[0,1,2].map(i=>{const v=D.e[i];return `<span class="dot${v?' on':''}">${v&&D.mode!=='enter'?`<svg viewBox="0 0 100 100">${SYM[v]}</svg>`:''}</span>`}).join('');
 $('#forgot').style.visibility=D.mode==='enter'?'visible':'hidden'}
function shake(){const p=$('#dpanel');p.classList.remove('shake');void p.offsetWidth;p.classList.add('shake');SFX.no()}
function openDoor(){SFX.door();$('#door').classList.add('open');renderStage();renderPanel();renderTop();setTimeout(()=>{$('#door').classList.add('gone');confetti();toast(T.welcome)},1200)}
$('#keys').addEventListener('click',e=>{const b=e.target.closest('[data-sym]');if(!b||D.e.length>=3)return;SFX.tap();D.msg='';D.e.push(b.dataset.sym);dRender();if(D.e.length<3)return;
 setTimeout(()=>{const v=D.e.join(',');
  if(D.mode==='set1'){D.first=[...D.e];D.mode='set2'}
  else if(D.mode==='set2'){if(v===D.first.join(',')){S.pw=v;save();D.e=[];dRender();openDoor();return}D.mode='set1';D.msg='Oops, those did not match. Let\'s pick again!';shake()}
  else{if(v===S.pw){D.fails=0;D.e=[];dRender();openDoor();return}D.fails++;D.msg=D.fails>=3?'Hint: your password starts with the '+S.pw.split(',')[0]+'. Try again!':'Not quite! Try again.';shake()}
  D.e=[];dRender()},250)});
function showDoor(){D.e=[];D.msg='';D.fails=0;D.mode=S.pw?'enter':'set1';$('#door').classList.remove('gone','open');dRender()}
$('#lockBtn').addEventListener('click',()=>{SFX.tap();showDoor()});
$('#forgot').addEventListener('click',()=>{$('#help').hidden=false});
$('#helpClose').addEventListener('click',()=>{$('#help').hidden=true});
let holdT;const hold=$('#hold');
const hStop=()=>{hold.classList.remove('go');clearTimeout(holdT)};
hold.addEventListener('pointerdown',e=>{e.preventDefault();hold.classList.add('go');holdT=setTimeout(()=>{hStop();S.pw=null;save();$('#help').hidden=true;showDoor();SFX.sparkle()},3000)});
['pointerup','pointerleave','pointercancel'].forEach(t=>hold.addEventListener(t,hStop));
hold.addEventListener('contextmenu',e=>e.preventDefault());
renderTop();showDoor();
try{if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{})}catch(e){}

}};
