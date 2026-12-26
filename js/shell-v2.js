(function(){
const dock=document.getElementById('taskbar'), anchor=document.getElementById('taskbar-tabs');
if(dock&&anchor){
 const start=document.getElementById('btn-start');if(start){start.title='Launchpad';start.setAttribute('aria-label','Launchpad');}
 for(const id of ['explorer','settings','photos','media']){if(!apps[id])continue;const b=document.createElement('button');b.type='button';b.className='shell-pin';b.title=apps[id].name;b.setAttribute('aria-label',apps[id].name);b.innerHTML=aetherIcon(apps[id].icon);b.onclick=()=>{closeFlyouts();openApp(id)};dock.insertBefore(b,anchor);}
}
})();
