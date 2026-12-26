(function(){
const bar=document.createElement('nav');bar.id='mac-menubar';bar.setAttribute('aria-label','Desktop menu bar');
bar.innerHTML='<button class="mac-brand" title="AetherOS menu">◆</button><button class="mac-app" title="Open Finder">Finder</button><button class="mac-extra" data-app="explorer">File</button><button class="mac-extra" data-app="settings">Settings</button><span class="mac-spacer"></span><span class="mac-right"><button id="mac-fps" title="FPS">FPS</button><button id="mac-control" title="Control Center">◉</button><button id="mac-notify" title="Notifications">▦</button></span>';
document.body.appendChild(bar);
const clock=document.createElement('time');clock.id='tahoe-menu-clock';clock.setAttribute('aria-label','Local date and time');
bar.querySelector('.mac-right').appendChild(clock);
function updateMenuClock(){const now=new Date();clock.dateTime=now.toISOString();clock.textContent=now.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})+' '+now.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});}
updateMenuClock();setInterval(updateMenuClock,15000);
bar.querySelector('.mac-brand').onclick=()=>toggleFlyout('start-menu');
bar.querySelector('.mac-app').onclick=()=>openApp('explorer');
bar.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>openApp(b.dataset.app));
bar.querySelector('#mac-control').onclick=()=>toggleFlyout('action-center');
bar.querySelector('#mac-notify').onclick=()=>toggleFlyout('notif-center');
bar.querySelector('#mac-fps').onclick=()=>toggleFlyout('action-center');
// Mirror existing FPS readout without adding a second animation loop.
const badge=document.getElementById('mini-status-badge');
if(badge){const sync=()=>{const m=badge.textContent.match(/FPS\s*:?\s*(\d+)/i);if(m)bar.querySelector('#mac-fps').textContent='FPS: '+m[1];};new MutationObserver(sync).observe(badge,{subtree:true,childList:true,characterData:true});sync();}
// Keep the menu bar behind boot, lock and recovery overlays.
})();
