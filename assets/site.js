(function(){
  var b=document.getElementById("menu"), n=document.getElementById("nav");
  if(!b||!n) return;
  b.addEventListener("click",function(){ var o=n.classList.toggle("open"); b.setAttribute("aria-expanded",o); b.textContent=o?"Close":"Menu"; });
  n.addEventListener("click",function(e){ if(e.target.tagName==="A"){ n.classList.remove("open"); b.setAttribute("aria-expanded","false"); b.textContent="Menu"; }});
})();
