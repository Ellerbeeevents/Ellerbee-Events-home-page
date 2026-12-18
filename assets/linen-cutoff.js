/* Linens must be ordered at least 4 days before the event.
   Best effort: reads the date chosen in the Booqable date picker and, if it is less than 4 days away,
   shows a notice and switches off the Add to cart buttons on this page. If the date can't be read, it does nothing. */
(function(){
  var DAYS = 4;
  var MSG = 'Linens, tablecloths and napkins must be ordered at least 4 days before your event. For a closer date, please call or text <a href="tel:+19196926125">919-692-6125</a>.';
  function today(){ var p = new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date()); return Date.parse(p+'T00:00:00Z'); }
  function chosen(){
    // Booqable's date picker is a button whose text reads like "12-19-2026 12:00 PM  12-20-2026 12:00 PM" (month-day-year)
    var w = document.querySelector('.bq-date-picker-button-wrapper');
    var txt = w ? (w.innerText || w.textContent || '') : '';
    var m = txt.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
    if(m) return Date.UTC(+m[3], +m[1]-1, +m[2]);
    var out = [];
    document.querySelectorAll('.booqable-datepicker input').forEach(function(i){
      var v = (i.value||'').trim(), iso = v.match(/(\d{4})-(\d{2})-(\d{2})/);
      if(iso) out.push(Date.UTC(+iso[1], +iso[2]-1, +iso[3]));
    });
    return out.length ? Math.min.apply(null,out) : null;
  }
  var note;
  function apply(){
    var t = chosen(), late = false;
    if(t !== null){ var days = Math.round((t - today())/86400000); late = days >= 0 && days < DAYS; }
    var targets = Array.prototype.slice.call(document.querySelectorAll('.booqable-product button.bq-button, .booqable-product-button button.bq-button, .booqable-product-detail button.bq-button'));
    // the pop-up that opens when a product is clicked is built outside those boxes, so also catch any "Add to cart" button anywhere
    document.querySelectorAll('button').forEach(function(b){ if(targets.indexOf(b) < 0 && /^\s*add to cart\s*$/i.test(b.textContent||'')) targets.push(b); });
    targets.forEach(function(b){
      if(late){ b.setAttribute('data-linen-off','1'); b.disabled = true; b.style.opacity = '.45'; b.style.pointerEvents = 'none'; }
      else if(b.hasAttribute('data-linen-off')){ b.removeAttribute('data-linen-off'); b.disabled = false; b.style.opacity = ''; b.style.pointerEvents = ''; }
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
