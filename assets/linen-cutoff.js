/* Linens must be ordered at least 4 days before the event.
   Best effort: reads the date chosen in the Booqable date picker and, if it is less than 4 days away,
   shows a notice and switches off the Add to cart buttons on this page. If the date can't be read, it does nothing. */
(function(){
  var DAYS = 4;
  var MSG = 'Linens, tablecloths and napkins must be ordered at least 4 days before your event. For a closer date, please call or text <a href="tel:+19196926125">919-692-6125</a>.';
  function today(){ var p = new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date()); return Date.parse(p+'T00:00:00Z'); }
  function chosen(){
    var out = [];
    document.querySelectorAll('.booqable-datepicker input, input[name*="date" i], input[name*="starts" i]').forEach(function(i){
      var v = (i.value||'').trim(); if(!v) return;
      var m = v.match(/(\d{4})-(\d{2})-(\d{2})/);
      var t = m ? Date.UTC(+m[1],+m[2]-1,+m[3]) : NaN;
      if(isNaN(t)){ var d = new Date(v); if(!isNaN(d) && /\d{4}/.test(v)) t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); }
      if(!isNaN(t)) out.push(t);
    });
    return out.length ? Math.min.apply(null,out) : null;
  }
  var note;
  function apply(){
    var t = chosen(), late = false;
    if(t !== null){ var days = Math.round((t - today())/86400000); late = days >= 0 && days < DAYS; }
    document.querySelectorAll('.booqable-product button, .booqable-product-button button, .booqable-product-detail button').forEach(function(b){
      if(!/cart|book|add/i.test(b.textContent||'') && !b.hasAttribute('data-linen-off')) return;
      if(late){ b.setAttribute('data-linen-off','1'); b.disabled = true; b.style.opacity = '.45'; }
      else if(b.hasAttribute('data-linen-off')){ b.removeAttribute('data-linen-off'); b.disabled = false; b.style.opacity = ''; }
    });
    if(late && !note){
      note = document.createElement('p'); note.className = 'note'; note.setAttribute('role','alert'); note.innerHTML = MSG;
      var first = document.querySelector('.booqable-datepicker'); if(first && first.parentNode) first.parentNode.insertBefore(note, first.nextSibling);
    } else if(!late && note){ note.remove(); note = null; }
  }
  var timer; function soon(){ clearTimeout(timer); timer = setTimeout(apply, 150); }
  document.addEventListener('change', soon, true); document.addEventListener('input', soon, true); document.addEventListener('click', soon, true);
  new MutationObserver(soon).observe(document.body, {childList:true, subtree:true});
  setTimeout(apply, 1500);
})();
