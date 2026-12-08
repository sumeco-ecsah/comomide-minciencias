
(function(){
  var f=document.getElementById('contacto-form'); if(!f) return;
  var estado=document.getElementById('contacto-estado');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(f.access_key.value==='PENDIENTE'){estado.textContent='El formulario se activará en los próximos días. Gracias por su paciencia.';return;}
    var btn=f.querySelector('.contacto-boton'); btn.disabled=true; estado.textContent='Enviando…';
    fetch(f.action,{method:'POST',headers:{'Accept':'application/json'},body:new FormData(f)})
      .then(function(r){return r.json();})
      .then(function(d){
        if(d&&d.success){f.reset();estado.textContent='Mensaje enviado. Gracias, le responderemos al correo que indicó.';}
        else{estado.textContent='No se pudo enviar. Intente de nuevo en unos minutos.';}
      })
      .catch(function(){estado.textContent='No se pudo enviar. Revise su conexión e intente de nuevo.';})
      .then(function(){btn.disabled=false;});
  });
})();
