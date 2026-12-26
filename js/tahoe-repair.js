// Shell repairs: menu events must not bubble to the desktop dismiss handler.
(function(){
 const bar=document.getElementById('mac-menubar');
 if(bar) bar.addEventListener('click',e=>e.stopPropagation());
 const cc=document.getElementById('mac-control');
 if(cc) cc.setAttribute('aria-label','Control Center');
 // Earlier icon passes prepend SVGs but can leave the original emoji in text.
 document.querySelectorAll('#settings-nav-list .set-nav-btn').forEach(b=>{
   const icons=b.querySelectorAll('.tahoe-nav-icon,.tahoe-side-icon');
   icons.forEach((el,i)=>{if(i)el.remove()});
   for(const n of b.childNodes){if(n.nodeType===3)n.textContent=n.textContent.replace(/^\s*[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D]+\s*/u,' ');}
 });
 // Use a single dock entry per pinned application, and suppress redundant running pins.
 const dock=document.getElementById('taskbar');
 if(dock){const seen=new Set();dock.querySelectorAll('.shell-pin').forEach(b=>{const k=b.getAttribute('aria-label');if(seen.has(k))b.remove();else seen.add(k);});}
})();
