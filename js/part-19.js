
(function(){
  function protect(root){
    if(root.nodeType!==1 && root!==document)return;
    const media=[];
    if(root.matches && root.matches('img,video'))media.push(root);
    if(root.querySelectorAll)media.push(...root.querySelectorAll('img,video'));
    media.forEach(el=>{
      el.setAttribute('draggable','false');
      if(el.tagName==='VIDEO'){
        el.setAttribute('controlslist','nodownload');
        el.setAttribute('disablepictureinpicture','');
      }
    });
  }
  protect(document);
  new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(protect)))
    .observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('contextmenu',e=>{
    if(e.target.closest && e.target.closest('img,video,.bts-card,.tile,.eyx-content,.xmas-card')){e.preventDefault();e.stopPropagation();}
  },true);
  document.addEventListener('dragstart',e=>{
    if(e.target.closest && e.target.closest('img,video'))e.preventDefault();
  },true);
})();
