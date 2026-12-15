// Snowflakes drifting slowly down a canvas, on the title and behind "Who's playing?".
// stop() says when to quit. With "reduce motion" turned on, the snowflakes stay still.
function snowfall(C,stop){
  var g=C.getContext('2d'),W,H,R,F=[];
  function size(){R=Math.min(2,window.devicePixelRatio||1);W=C.clientWidth||innerWidth;H=C.clientHeight||innerHeight;C.width=W*R;C.height=H*R;g.setTransform(R,0,0,R,0,0);
    var n=Math.round(W*H/9000);while(F.length<n)F.push(flake(true));F.length=n}
  function flake(any){var z=Math.random();return{x:Math.random()*W,y:any?Math.random()*H:-20,s:3+z*z*14,v:12+z*28,w:Math.random()*6.3,a:Math.random()*6.3,spin:(Math.random()-.5)*.6,o:.45+z*.5}}
  function draw(f){g.globalAlpha=f.o;if(f.s<7){g.beginPath();g.arc(f.x,f.y,f.s/3,0,7);g.fill();return}
    g.lineWidth=Math.max(1,f.s/9);g.save();g.translate(f.x,f.y);g.rotate(f.a);g.beginPath();
    for(var k=0;k<6;k++){g.rotate(Math.PI/3);g.moveTo(0,0);g.lineTo(0,-f.s);g.moveTo(0,-f.s*.55);g.lineTo(-f.s*.25,-f.s*.75);g.moveTo(0,-f.s*.55);g.lineTo(f.s*.25,-f.s*.75)}
    g.stroke();g.restore()}
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,last=0;
  function frame(t){if(stop())return;var dt=last?Math.min(.05,(t-last)/1000):0;last=t;
    g.clearRect(0,0,W,H);g.fillStyle=g.strokeStyle='#fff';g.lineCap='round';g.shadowColor='rgba(255,255,255,.8)';g.shadowBlur=6;
    for(var i=0;i<F.length;i++){var f=F[i];if(!still){f.y+=f.v*dt;f.w+=dt*.8;f.x+=Math.sin(f.w)*f.v*.35*dt;f.a+=f.spin*dt;if(f.y>H+20){F[i]=f=flake(false)}}draw(f)}
    if(!still)requestAnimationFrame(frame)}
  // iOS can report the old size right after a turn, so size again a moment later too.
  function again(){size();if(still)frame(0)}
  size();addEventListener('resize',again);addEventListener('orientationchange',function(){again();setTimeout(again,300);setTimeout(again,800)});requestAnimationFrame(frame);
}
