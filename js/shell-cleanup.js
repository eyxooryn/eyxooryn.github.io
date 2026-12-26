/* Normalize legacy shell controls after all shell modules have initialized. */
(function(){
 const bar=document.getElementById('mac-menubar'), panel=document.getElementById('action-center');
 const control=document.getElementById('mac-control');
 if(control&&panel){
   control.removeAttribute('onclick'); control.onclick=null;
   control.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();toggleFlyout('action-center');control.setAttribute('aria-expanded',String(panel.classList.contains('open')));},true);
   new MutationObserver(()=>control.setAttribute('aria-expanded',String(panel.classList.contains('open')))).observe(panel,{attributes:true,attributeFilter:['class']});
 }
 // Keep one icon per navigation row, even if older modules inserted several.
 document.querySelectorAll('#settings-nav-list .set-nav-btn').forEach(b=>{
   const icons=[...b.querySelectorAll('.tahoe-nav-icon,.tahoe-side-icon')];
   icons.slice(1).forEach(n=>n.remove());
   for(const n of b.childNodes)if(n.nodeType===3)n.textContent=n.textContent.replace(/^[\s\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D]+/u,' ');
 });
 // The old mute handler replaces the entire button, including its icon.
 const mute=document.getElementById('ac-mute');
 if(mute){mute.onclick=null;mute.addEventListener('click',function(e){e.stopImmediatePropagation();toggleMute();const off=typeof muted!=='undefined'&&muted;mute.innerHTML='<span class="cc-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+(off?'<path d="m16 9 5 6m0-6-5 6"/>':'<path d="M16 8q6 4 0 8m3-11q10 7 0 14"/>')+'</svg></span><span>'+(off?'Muted':'Sound')+'</span>';},true);}
})();
