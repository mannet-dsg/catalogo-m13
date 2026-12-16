/* Fondo de circuitos M13: lineas turquesa + lucecitas al azar.
   Responsivo: se adapta a celular, tablet y laptop. */
(function(){
  var canvas=document.createElement('canvas');
  canvas.id='fondo-circuitos';
  canvas.setAttribute('aria-hidden','true');
  document.body.insertBefore(canvas,document.body.firstChild);
  var ctx=canvas.getContext('2d');
  var GRID=72, W=0, H=0, lights=[], raf=null;
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sprite de brillo pre-dibujado (rendimiento en celular)
  var sprite=document.createElement('canvas'); sprite.width=sprite.height=48;
  var sctx=sprite.getContext('2d');
  var g=sctx.createRadialGradient(24,24,0,24,24,24);
  g.addColorStop(0,'rgba(220,255,248,1)');
  g.addColorStop(0.25,'rgba(46,230,200,0.95)');
  g.addColorStop(0.6,'rgba(46,230,200,0.35)');
  g.addColorStop(1,'rgba(46,230,200,0)');
  sctx.fillStyle=g; sctx.fillRect(0,0,48,48);

  function randDir(){ var d=[[1,0],[-1,0],[0,1],[0,-1]]; return d[Math.floor(Math.random()*4)]; }
  function newLight(){
    var cols=Math.max(1,Math.floor(W/GRID)), rows=Math.max(1,Math.floor(H/GRID));
    var d=randDir();
    return { x:Math.floor(Math.random()*(cols+1))*GRID,
             y:Math.floor(Math.random()*(rows+1))*GRID,
             dx:d[0], dy:d[1],
             speed:55+Math.random()*95,          // px por segundo
             size:20+Math.random()*18,           // tamano del brillo
             nextTurn:GRID*(1+Math.floor(Math.random()*3)) };
  }
  function resize(){
    var dpr=Math.min(window.devicePixelRatio||1,1.5);
    W=window.innerWidth; H=window.innerHeight;
    canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr);
    canvas.style.width=W+'px'; canvas.style.height=H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // Cantidad segun pantalla: bastantillas sin saturar
    var count=Math.max(20,Math.min(55,Math.round(W*H/38000)));
    lights=[]; for(var i=0;i<count;i++) lights.push(newLight());
    draw(0);
  }
  function drawGrid(){
    ctx.clearRect(0,0,W,H);
    ctx.strokeStyle='rgba(46,230,200,0.20)';
    ctx.lineWidth=2;
    ctx.beginPath();
    for(var x=0;x<=W;x+=GRID){ ctx.moveTo(x,0); ctx.lineTo(x,H); }
    for(var y=0;y<=H;y+=GRID){ ctx.moveTo(0,y); ctx.lineTo(W,y); }
    ctx.stroke();
    ctx.fillStyle='rgba(46,230,200,0.45)';
    for(var nx=0;nx<=W;nx+=GRID) for(var ny=0;ny<=H;ny+=GRID){
      ctx.beginPath(); ctx.arc(nx,ny,3,0,6.2832); ctx.fill();
    }
  }
  function draw(dt){
    drawGrid();
    for(var i=0;i<lights.length;i++){
      var L=lights[i];
      if(dt>0){
        var step=L.speed*dt;
        L.x+=L.dx*step; L.y+=L.dy*step; L.nextTurn-=step;
        if(L.nextTurn<=0){ // giro al azar en un cruce
          L.x=Math.round(L.x/GRID)*GRID; L.y=Math.round(L.y/GRID)*GRID;
          if(Math.random()<0.65){ var d=randDir(); L.dx=d[0]; L.dy=d[1]; }
          L.nextTurn=GRID*(1+Math.floor(Math.random()*3));
        }
        if(L.x<-GRID||L.x>W+GRID||L.y<-GRID||L.y>H+GRID) lights[i]=L=newLight();
      }
      // estela corta
      ctx.strokeStyle='rgba(46,230,200,0.55)';
      ctx.lineWidth=2.5; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(L.x-L.dx*26,L.y-L.dy*26); ctx.lineTo(L.x,L.y); ctx.stroke();
      ctx.drawImage(sprite,L.x-L.size/2,L.y-L.size/2,L.size,L.size);
    }
  }
  var last=0;
  function loop(t){
    var dt=Math.min(0.05,(t-last)/1000||0); last=t;
    draw(dt);
    raf=requestAnimationFrame(loop);
  }
  function start(){ if(!raf && !reduced){ last=performance.now(); raf=requestAnimationFrame(loop);} }
  function stop(){ if(raf){ cancelAnimationFrame(raf); raf=null; } }
  document.addEventListener('visibilitychange',function(){ document.hidden?stop():start(); });
  var rt; window.addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(resize,150); });
  window.addEventListener('orientationchange',function(){ setTimeout(resize,200); });
  resize(); start();
})();
