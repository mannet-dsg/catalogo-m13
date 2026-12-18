(function(){
  var buscador=document.querySelector('[data-buscador]');
  var botones=document.querySelectorAll('[data-filtro]');
  var tarjetas=document.querySelectorAll('[data-categorias]');
  var vacio=document.querySelector('.sin-resultados');
  var filtro='todos';
  function aplicar(){
    var texto=buscador?buscador.value.toLowerCase().trim():'';
    var visibles=0;
    tarjetas.forEach(function(t){
      var cats=t.getAttribute('data-categorias')||'';
      var okFiltro=filtro==='todos'||cats.split(' ').indexOf(filtro)!==-1;
      var okTexto=!texto||t.textContent.toLowerCase().indexOf(texto)!==-1;
      var mostrar=okFiltro&&okTexto;
      t.style.display=mostrar?'flex':'none';
      if(mostrar)visibles++;
    });
    if(vacio)vacio.style.display=visibles?'none':'block';
  }
  botones.forEach(function(b){
    b.addEventListener('click',function(){
      filtro=b.getAttribute('data-filtro');
      botones.forEach(function(x){x.classList.toggle('activo',x===b);});
      aplicar();
    });
  });
  if(buscador)buscador.addEventListener('input',aplicar);
})();
