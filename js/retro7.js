(function(){
 const bar=document.getElementById('mac-menubar'), task=document.getElementById('taskbar'), start=document.getElementById('btn-start');
 if(!task||!start)return;
 start.title='Start';start.setAttribute('aria-label','Start menu');start.onclick=()=>toggleFlyout('start-menu');
 const tray=document.createElement('div');tray.id='retro-tray';
 if(bar){for(const id of ['mac-fps','mac-control','mac-notify']){const b=document.getElementById(id);if(b)tray.appendChild(b);}const fps=tray.querySelector('#mac-fps');if(fps)fps.onclick=()=>toggleFlyout('action-center');const control=tray.querySelector('#mac-control');if(control)control.onclick=()=>toggleFlyout('action-center');const notify=tray.querySelector('#mac-notify');if(notify)notify.onclick=()=>toggleFlyout('notif-center');bar.remove();}
 task.insertBefore(tray,task.querySelector('.text-right'));
 const clock=task.querySelector('.text-right');if(clock)clock.style.marginLeft='0';
})();
