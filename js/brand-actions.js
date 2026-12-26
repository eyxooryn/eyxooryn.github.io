/* Separate the menu-bar application launcher from the Dock's About shortcut. */
(function(){
 const menu=document.getElementById('start-menu');
 const top=document.querySelector('#mac-menubar .mac-brand');
 const dock=document.getElementById('btn-start');
 if(top){
  top.title='Applications';top.setAttribute('aria-label','Applications');
  top.setAttribute('aria-controls','start-menu');top.setAttribute('aria-expanded','false');
  top.onclick=()=>toggleFlyout('start-menu');
  if(menu)new MutationObserver(()=>top.setAttribute('aria-expanded',String(menu.classList.contains('open')))).observe(menu,{attributes:true,attributeFilter:['class']});
 }
 if(dock){
  dock.title='About AetherOS';dock.setAttribute('aria-label','About AetherOS');
  dock.onclick=()=>{closeFlyouts();openApp('settings');switchTab('system');document.getElementById('ae-about-open').click();};
 }
})();
