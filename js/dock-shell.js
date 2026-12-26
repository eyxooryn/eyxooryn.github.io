/* Dock: persistent launchers and running indicators, sharing the existing app lifecycle. */
(function(){
 const dock=document.getElementById('taskbar'), tabs=document.getElementById('taskbar-tabs');
 if(!dock||!tabs)return;
 const pins=[['explorer','Finder','📁'],['photos','Photos','🖼️'],['media','Media Player','🎵'],['settings','Settings','⚙️'],['terminal','Terminal','💻']];
 const group=document.createElement('div');group.id='dock-pins';group.setAttribute('aria-label','Pinned applications');
 const buttons=new Map();
 for(const [id,name,icon] of pins){
  const b=document.createElement('button');b.type='button';b.className='dock-pin';b.title=name;b.setAttribute('aria-label',name);b.innerHTML=aetherIcon(icon)+'<span class="dock-indicator" aria-hidden="true"></span>';
  b.addEventListener('click',()=>{const w=document.getElementById('win-'+id);if(w&&w.classList.contains('open')&&!w.classList.contains('desk-hidden')&&w.style.zIndex===(window.__dockFocusedZ||'')){minApp(id);}else openApp(id);});
  group.appendChild(b);buttons.set(id,b);
 }
 dock.insertBefore(group,tabs);
 function sync(){
  for(const [id,b] of buttons){const w=document.getElementById('win-'+id);b.classList.toggle('running',!!w&&(w.classList.contains('open')||w.classList.contains('minimized')));}
  for(const b of tabs.querySelectorAll('button')){if(pins.some(p=>p[1]===b.title))b.hidden=true;}
 }
 // renderTabs is the existing single source of truth for running apps.
 const old=renderTabs;renderTabs=function(){old();sync();};sync();
 // Track the focused window without a continuous polling loop.
 document.addEventListener('pointerdown',e=>{const w=e.target.closest('.os-window');if(w)requestAnimationFrame(()=>{window.__dockFocusedZ=w.style.zIndex;});},true);
})();
