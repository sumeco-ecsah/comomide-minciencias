
  var $=function(id){return document.getElementById(id);};
  var ids=['formacion','estudia','aniosEstudio','edad','vinc','proyecto','docReciente','vincCol','pT5','pT10','pTold','pA5','pA10','pAold','pO5','pO10','pOold','dD5','dD10','dM5','dM10','dP5','dP10','dirOld'];
  function val(id){var e=$(id);return e.type==='checkbox'?e.checked:(e.type==='number'?Math.max(0,parseInt(e.value,10)||0):e.value);}
  function c(label,ok){return {label:label,ok:ok};}

  function datosTabla(n,chk,f,fNombre){
    var T5=n('pT5'),T10=n('pT10'),To=n('pTold'),A5=n('pA5'),A10=n('pA10'),Ao=n('pAold'),O5=n('pO5'),O10=n('pO10'),Oo=n('pOold');
    var D5=n('dD5'),D10=n('dD10'),M5=n('dM5'),M10=n('dM10'),P5=n('dP5');
    var d={f:f,fNombre:fNombre,doctorado:f==='doctorado',maestriaMas:['maestria','especialidad_clinica','doctorado'].indexOf(f)>=0,pregOrEsp:['pregrado','especializacion'].indexOf(f)>=0};
    d.gncTotal=T5+T10+To+A5+A10+Ao+O5+O10+Oo; d.tipoAtotal=T5+T10+To+A5+A10+Ao; d.gnc5=T5+A5+O5;
    d.tipoA5=T5+A5; d.tipoA10=T5+T10+A5+A10; d.topA10=d.tipoA10;
    d.dir5doc=D5; d.dir10doc=D5+D10; d.dir5mae=M5; d.dir10mae=M5+M10; d.dir5pre=P5;
    d.dirEver=D5+D10+M5+M10>0||chk('dirOld');
    return d;
  }
  function data(){
    var e=$('formacion'), d=datosTabla(function(i){return Math.max(0,parseInt($(i).value,10)||0)},function(i){return $(i).checked},e.value,e.options[e.selectedIndex].text);
    ['estudia','aniosEstudio','edad','vinc','proyecto','docReciente','vincCol'].forEach(function(i){d[i]=val(i)});
    return d;
  }

  // Detecta respuestas que no pueden ser ciertas a la vez.
  function incoherencias(d){
    var e=[];
    if(d.docReciente&&!d.doctorado)e.push('Marcó que terminó el doctorado hace 3 años o menos, pero su máxima formación finalizada no es doctorado.');
    return e;
  }

  // Productos de los últimos 5 años que quedan después de apartar los 3 tipo A que pide Asociado,
  // tomando primero los tipo A anteriores a esos 5 años.
  function adicionales5(d){
    var anteriores=Math.max(0,d.tipoA10-d.tipoA5);
    return Math.max(0,d.gnc5-Math.min(d.tipoA5,Math.max(0,3-anteriores)));
  }

  function levels(d){
    var adic=adicionales5(d);
    var jrI = d.docReciente && d.vinc && d.proyecto;
    var jrForm = d.doctorado || d.maestriaMas || (d.pregOrEsp && d.gncTotal>=7);
    var jrProd = d.tipoAtotal>=1 && d.gnc5>=4;
    var junior={met:jrI||(jrForm&&jrProd),conds:[
      c('Ruta A: doctorado terminado hace 3 años o menos, vínculo con un grupo y participación en un proyecto', jrI),
      c('Ruta B, formación: posgrado, o pregrado con 7 productos GNC/DTI (indicó «'+d.fNombre+'» y '+d.gncTotal+' productos)', jrForm),
      c('Ruta B, producción: 1 producto tipo A en la trayectoria (tiene '+d.tipoAtotal+')', d.tipoAtotal>=1),
      c('Ruta B, producción: 4 productos GNC/DTI en los últimos 5 años (tiene '+d.gnc5+')', d.gnc5>=4)
    ]};
    var aForm=d.doctorado||d.maestriaMas||d.tipoAtotal>=7;
    var asociado={met:aForm && d.tipoA10>=3 && adic>=4 && (d.dir5doc>=1||d.dir5mae>=2||d.dir5pre>=8),conds:[
      c('Formación: maestría/doctorado/esp. clínica, o 7 productos tipo A en la trayectoria', aForm),
      c('Producción: 3 productos tipo A en los últimos 10 años (tiene '+d.tipoA10+')', d.tipoA10>=3),
      c('Producción: 4 productos GNC/DTI en los últimos 5 años, adicionales a esos 3 (tiene '+adic+')', adic>=4),
      c('Dirección o codirección (5 años): 1 tesis doctoral, o 2 maestrías, u 8 pregrados', d.dir5doc>=1||d.dir5mae>=2||d.dir5pre>=8)
    ]};
    var sForm=d.doctorado||d.tipoAtotal>=15;
    var senior={met:sForm && d.topA10>=10 && (d.dir10mae>=4||d.dir10doc>=1),conds:[
      c('Formación: doctorado, o 15 productos tipo A en la trayectoria', sForm),
      c('Producción: 10 productos TOP o A en los últimos 10 años (tiene '+d.topA10+')', d.topA10>=10),
      c('Dirección o codirección (10 años): 4 maestrías o 1 tesis doctoral', d.dir10mae>=4||d.dir10doc>=1)
    ]};
    var eForm=d.doctorado||d.tipoAtotal>=15;
    var emerito={met:eForm && d.tipoAtotal>=1 && d.dirEver && d.edad>=65 && d.vincCol,conds:[
      c('Formación: doctorado, o 15 productos tipo A en la trayectoria', eForm),
      c('Producción: tener productos tipo TOP o A (tiene '+d.tipoAtotal+' tipo A+)', d.tipoAtotal>=1),
      c('Dirección: tesis de doctorado o maestría finalizadas', d.dirEver),
      c('Edad 65 años o más (tiene '+d.edad+')', d.edad>=65),
      c('Haber estado vinculado a instituciones colombianas', d.vincCol),
      c('Estar en el 25% superior del área: lo evalúa un comité de Minciencias', false)
    ]};
    return {Junior:junior,Asociado:asociado,'Sénior':senior,'Emérito':emerito};
  }

  // Orden de asignación del documento conceptual, páginas 42 y 43.
  function integrante(d){
    if(!d.vinc) return {cat:null,id:null};
    if(d.f==='doctorado') return {cat:'Integrante vinculado con doctorado',id:'IV_D'};
    if(d.estudia==='doctorado' && d.aniosEstudio<=8) return {cat:'Estudiante de doctorado',id:'ED'};
    if(d.f==='maestria'||d.f==='especialidad_clinica') return {cat:'Integrante vinculado con maestría/esp. clínica',id:'IV_M'};
    if(d.estudia==='maestria_espclinica' && d.aniosEstudio<=4) return {cat:'Estudiante de maestría o especialidad clínica',id:'EM'};
    if(d.f==='especializacion') return {cat:'Integrante vinculado con especialización',id:'IV_E'};
    if(d.f==='pregrado') return {cat:'Integrante vinculado con pregrado',id:'IV_P'};
    if(d.estudia==='pregrado') return {cat:'Estudiante de pregrado',id:'EP'};
    return {cat:'Integrante vinculado',id:'IV'};
  }

  function render(){
    var d=data();
    var esDoc=d.estudia==='doctorado', esMae=d.estudia==='maestria_espclinica';
    $('aniosWrap').hidden=!(esDoc||esMae);
    $('aniosAyuda').textContent=esDoc
      ?'Ejemplo: si empezó el doctorado en 2021 y hoy es 2026, escriba 5. Se cuenta como estudiante de doctorado hasta 8 años después de iniciarlo.'
      :'Ejemplo: si empezó la maestría en 2024 y hoy es 2026, escriba 2. Se cuenta como estudiante de maestría o especialidad clínica hasta 4 años después de iniciarla.';
  $('resumenProd').textContent='En total: '+d.gncTotal+' productos, '+d.tipoAtotal+' de ellos TOP o A. En los últimos 5 años: '+d.gnc5+'. TOP o A en los últimos 10 años: '+d.topA10+'.';
  $('resumenDir').textContent='En los últimos 5 años: '+d.dir5doc+' de doctorado, '+d.dir5mae+' de maestría y '+d.dir5pre+' de pregrado. En los últimos 10 años: '+d.dir10doc+' de doctorado y '+d.dir10mae+' de maestría.';
    if(!d.f){$('chips').innerHTML='';$('breakdown').innerHTML='';$('projection').innerHTML='';$('verdict').innerHTML='<span class="big">Empiece por su formación</span>Elija arriba su máxima formación finalizada. Con eso y su producción aparece el diagnóstico.';return;}
    var errores=incoherencias(d);
    if(errores.length){
      $('chips').innerHTML='';$('breakdown').innerHTML='';
      $('verdict').innerHTML='<span class="big">Revise los datos</span>Hay respuestas que no coinciden entre sí. El diagnóstico aparece cuando cuadren.';
      $('projection').innerHTML='<ul class="proj">'+errores.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>';
      return;
    }
    var L=levels(d); var order=['Junior','Asociado','Sénior'];
    var chips=$('chips');chips.innerHTML='';
    ['Junior','Asociado','Sénior','Emérito'].forEach(function(k){var s=document.createElement('div');s.className='chip'+(L[k].met?' on':'');s.textContent=k;chips.appendChild(s);});
    var highest=null;order.forEach(function(k){if(L[k].met)highest=k;});
    var v=$('verdict');var idMap={Junior:'IJ',Asociado:'I','Sénior':'IS','Emérito':'IE'};
    if(highest){
      v.innerHTML='<span class="big">Investigador '+highest+'<span class="idtag">'+idMap[highest]+'</span></span>Según lo ingresado, cumpliría los requisitos de <b>Investigador '+highest+'</b>.'+(L['Emérito'].met?' Además reúne condiciones para <b>Emérito</b> (sujeto a comité).':'');
    } else {
      var integ=integrante(d);
      if(integ.id){v.innerHTML='<span class="big">'+integ.cat+'<span class="idtag">'+integ.id+'</span></span>Aún no alcanza un nivel de <b>investigador reconocido</b>. Su categoría como integrante del grupo sería esta. Abajo está lo que le falta para <b>Investigador Junior</b>.';}
      else {v.innerHTML='<span class="big">Sin categoría aún</span>Para figurar como integrante, necesita vincularse a un grupo de investigación. Abajo está la ruta hacia <b>Investigador Junior</b>.';}
    }
    var ladderFull=['Junior','Asociado','Sénior','Emérito'];
    var idMap2={Junior:'IJ',Asociado:'I','Sénior':'IS','Emérito':'IE'};
    var startIdx=highest?ladderFull.indexOf(highest)+1:0;
    var pend=ladderFull.slice(startIdx).filter(function(k){return !L[k].met;});
    var pr=$('projection');
    if(!pend.length){
      pr.innerHTML='<p class="proj-title">Reúne los requisitos de todos los niveles.</p>';
    } else {
      var intro=highest?('Ya cumple <b>Investigador '+highest+'</b>. Esto le falta para cada nivel superior:'):'Aún no alcanza un nivel de investigador reconocido. Esto le faltaría para cada uno:';
      var html='<p class="proj-intro">'+intro+'</p>';
      pend.forEach(function(k){
        var missing=L[k].conds.filter(function(x){return !x.ok;});
        html+='<div class="proj-block"><div class="proj-head">Para Investigador '+k+' <span class="pid">'+idMap2[k]+'</span></div><ul class="proj">'+missing.map(function(x){return '<li>'+x.label+'</li>';}).join('')+'</ul></div>';
      });
      pr.innerHTML=html;
    }
    var bd=$('breakdown');bd.innerHTML='';
    ['Junior','Asociado','Sénior','Emérito'].forEach(function(k){
      var det=document.createElement('details');
      det.innerHTML='<summary>Investigador '+k+' <span class="st '+(L[k].met?'met':'no')+'">'+(L[k].met?'CUMPLE':'no cumple')+'</span></summary><ul class="cond">'+L[k].conds.map(function(x){return '<li class="'+(x.ok?'ok':'')+'">'+x.label+'</li>';}).join('')+'</ul>';
      bd.appendChild(det);
    });
  }
  ids.forEach(function(id){$(id).addEventListener('input',render);$(id).addEventListener('change',render);});
  render();
