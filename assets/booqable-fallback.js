/* If the rental widgets have not appeared after a few seconds, show a friendly fallback. */
setTimeout(function(){
  var els = document.querySelectorAll('.booqable-product,.booqable-product-button,.booqable-product-detail');
  if(!els.length) return;
  var empty = Array.prototype.every.call(els, function(el){ return !el.children.length && !el.textContent.trim(); });
  if(!empty) return;
  var p = document.createElement('p');
  p.className = 'note';
  p.innerHTML = 'Our online booking is taking a moment to load. Please refresh, or call or text <a href="tel:+19196926125">919-692-6125</a> to reserve.';
  els[0].parentNode.insertBefore(p, els[0]);
}, 8000);
