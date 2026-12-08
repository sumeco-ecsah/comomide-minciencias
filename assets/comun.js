/* Común: nav, copiar cita, volver-arriba, tarjetas de dimensión */

function filterByDim(dim) {
  window.open('productos.html?dim=' + dim, '_blank');
}
(function(){
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function(){
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var navMap = {};
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(function(a){
    var id = a.getAttribute('href').slice(1);
    if (id) navMap[id] = a;
  });
  var sections = Object.keys(navMap)
    .map(function(id){ return document.getElementById(id); })
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) {
          Object.keys(navMap).forEach(function(k){ navMap[k].classList.remove('active'); });
          if (navMap[e.target.id]) navMap[e.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function(s){ spy.observe(s); });
  }

  var toTop = document.querySelector('.to-top');
  if (toTop) {
    var onScroll = function(){
      if (window.scrollY > 600) toTop.classList.add('show');
      else toTop.classList.remove('show');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop.addEventListener('click', function(){
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
})();
(function(){
  function fallbackCopy(text, done){
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      done();
    } catch (e) {}
  }
  document.querySelectorAll('.cite-copy').forEach(function(btn){
    btn.addEventListener('click', function(){
      var box = btn.closest('.cite-box');
      var el = box ? box.querySelector('.cite-text') : null;
      var cite = el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
      if (!cite) return;
      var done = function(){
        var prev = btn.getAttribute('data-label') || btn.textContent;
        btn.setAttribute('data-label', prev);
        btn.textContent = '¡Copiado!';
        btn.classList.add('copied');
        setTimeout(function(){
          btn.textContent = btn.getAttribute('data-label');
          btn.classList.remove('copied');
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cite).then(done, function(){ fallbackCopy(cite, done); });
      } else {
        fallbackCopy(cite, done);
      }
    });
  });
})();

document.querySelectorAll('.dim-card[data-dim]').forEach(function(b){b.addEventListener('click',function(){filterByDim(b.getAttribute('data-dim'));});});

(function(){var b=document.querySelector(".tema-toggle");if(!b)return;b.addEventListener("click",function(){var d=document.documentElement;var n=d.getAttribute("data-theme")==="dark"?"light":"dark";d.setAttribute("data-theme",n);try{localStorage.setItem("tema",n);}catch(e){}});})();
