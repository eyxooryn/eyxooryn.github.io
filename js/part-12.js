
(function(){
 function fit(w){
  if(!w || w.classList.contains('maximized') || w.classList.contains('snap-left') || w.classList.contains('snap-right')) return;
  const r=w.getBoundingClientRect(), width=window.innerWidth, height=window.innerHeight;
  if(r.width && r.height){
   w.style.left=Math.max(0,Math.min(r.left,width-r.width))+'px';
   w.style.top=Math.max(0,Math.min(r.top,height-72-w.offsetHeight))+'px';
  }
 }
 if(typeof openApp==='function'){
  const original=openApp;
  openApp=function(id){original(id);const w=document.getElementById('win-'+id);if(w){fit(w);requestAnimationFrame(()=>fit(w));}};
 }
 window.addEventListener('resize',()=>document.querySelectorAll('.os-window.open').forEach(fit));
})();
