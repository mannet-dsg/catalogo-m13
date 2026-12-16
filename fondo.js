/* Fondo de circuitos M13: lineas turquesa + lucecitas suaves en linea recta.
   Cada luz entra por un borde, recorre una sola linea sin girar ni regresar,
   desaparece al salir por el borde contrario y entra otra nueva.
   Responsivo: celular, tablet y laptop. */
(function(){
  var canvas=document.createElement('canvas');
  canvas.id='fondo-circuitos';
  canvas.setAttribute('aria-hidden','true');
  document.body.insertBefore(canvas,document.body.firstChild);
  var ctx=canvas.getContext('2d');
  var GRID=72, W=0, H=0, lights=[], raf=null;
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function lane(max){ return Math.floor(Math.random()*(Math.floor(max/GRID)+1))*GRID; }

  /* Luz nueva entrando por un borde, en una sola direccion recta.
     Si "repartida" es true, empieza en un punto al azar de su recorrido
     (solo al cargar, para que el fondo no arranque vacio). */
  function newLight(repartida){
    var dir=Math.floor(Math.random()*4); // 0 derecha, 1 izquierda, 2 abajo, 3 arriba
    var L={ dx:0, dy:0, x:0, y:0,
            speed:45+Math.random()*70,       // px por segundo, tranquilo
            trail:34+Math.random()*30 };     // estela corta y tenue
    if(dir===0){ L.dx=1;  L.x=-GRID;   L.y=lane(H); }
    if(dir===1){ L.dx=-1; L.x=W+GRID;  L.y=lane(H); }
    if(dir===2){ L.dy=1;  L.y=-GRID;   L.x=lane(W); }
    if(dir===3){ L.dy=-1; L.y=H+GRID;  L.x=lane(W); }
    if(repartida){
      if(L.dx!==0) L.x=Math.random()*(W+GRID*2)-GRID;
      else L.y=Math.random()*(H+GRID*2)-GRID;
    }
    return L;
  }

  function resize(){
    var dpr=Math.min(window.devicePixelRatio||1,1.5);
    W=window.innerWidth; H=window.innerHeight;
    canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr);
    canvas.style.width=W+'px'; canvas.style.height=H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // Cantidad segun pantalla: bastantillas sin saturar
    var count=Math.max(20,Math.min(50,Math.round(W*H/42000)));
    lights=[]; for(var i=0;i<count;i++) lights.push(newLight(true));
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
    ctx.lineCap='round';
    for(var i=0;i<lights.length;i++){
      var L=lights[i];
      if(dt>0){
        L.x+=L.dx*L.speed*dt;
        L.y+=L.dy*L.speed*dt;
        // Salio por el borde contrario: entra otra nueva desde un borde
        if(L.x<-GRID*1.5||L.x>W+GRID*1.5||L.y<-GRID*1.5||L.y>H+GRID*1.5){
          lights[i]=L=newLight(false);
        }
      }
      // Estela tenue que se desvanece hacia atras, sin contorno luminoso
      var tx=L.x-L.dx*L.trail, ty=L.y-L.dy*L.trail;
      var grad=ctx.createLinearGradient(tx,ty,L.x,L.y);
      grad.addColorStop(0,'rgba(46,230,200,0)');
      grad.addColorStop(1,'rgba(46,230,200,0.30)');
      ctx.strokeStyle=grad;
      ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(tx,ty); ctx.lineTo(L.x,L.y); ctx.stroke();
      // Punto pequeno y suave, sin brillo fuerte
      ctx.fillStyle='rgba(140,245,225,0.55)';
      ctx.beginPath(); ctx.arc(L.x,L.y,2,0,6.2832); ctx.fill();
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
