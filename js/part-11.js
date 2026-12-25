
(function(){
const $=id=>document.getElementById(id);
const get=(k,d)=>{try{return localStorage.getItem('ae11-'+k)||d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem('ae11-'+k,v)}catch(e){}};
const motion=()=>{let off=get('motion','on')==='off';document.documentElement.classList.toggle('ae-reduced',off)};
const style=document.createElement('style');style.textContent='.ae-reduced .os-window.open{animation:none!important;transition:none!important}';document.head.appendChild(style);motion();
window.aePowerOff=function(){
 if(typeof closeFlyouts==='function')closeFlyouts();
 $('ae-power').classList.add('on');$('ae-power-label').textContent='Shutting down...';$('ae-power-start').style.display='none';
 if(typeof playClose==='function')playClose();
 setTimeout(()=>{if(typeof openSet!=='undefined')Array.from(openSet).forEach(id=>{if(typeof closeApp==='function')closeApp(id)});$('ae-power-label').textContent='AetherOS is powered off';$('ae-power-start').style.display='inline-block';try{let target='https://www.google.com/';if(document.referrer){const r=new URL(document.referrer);if((r.protocol==='https:'||r.protocol==='http:')&&r.origin!==location.origin)target=r.href;}window.location.replace(target);}catch(e){}},1200);
};
$('ae-power-start').onclick=()=>{$('ae-power').classList.remove('on');if(typeof restartOS==='function')restartOS();};
const power=$('ae-start-power'), menu=$('ae-start-power-menu');
power.onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden;power.setAttribute('aria-expanded',String(!menu.hidden));};
menu.querySelectorAll('button').forEach(b=>b.onclick=()=>{menu.hidden=true;power.setAttribute('aria-expanded','false');let action=b.dataset.power;if(action==='shutdown')window.aePowerOff();else if(action==='restart'){closeFlyouts();restartOS();}else if(action==='sleep'){closeFlyouts();enterSleep();}else if(action==='lock'){closeFlyouts();showLock();}});
document.addEventListener('click',e=>{if(!e.target.closest('#ae-power-wrap')){menu.hidden=true;power.setAttribute('aria-expanded','false');}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.hidden=true;power.setAttribute('aria-expanded','false');}});
const preview=$('ae-preview');let timer;
function hide(){clearTimeout(timer);preview.classList.remove('on')}
document.addEventListener('pointerover',e=>{const b=e.target.closest('#taskbar-tabs button');if(!b)return;clearTimeout(timer);timer=setTimeout(()=>{if(!b.isConnected)return;preview.replaceChildren();let t=document.createElement('strong');t.textContent=b.title;preview.appendChild(t);let sample=document.createElement('div');sample.className='sample';sample.textContent=b.textContent;preview.appendChild(sample);let r=b.getBoundingClientRect();preview.style.left=Math.max(4,Math.min(innerWidth-175,r.left))+'px';preview.style.bottom=(innerHeight-r.top+8)+'px';preview.classList.add('on');},450)});
document.addEventListener('pointerout',e=>{if(e.target.closest('#taskbar-tabs'))hide()});document.addEventListener('click',hide,true);
document.querySelectorAll('.os-window').forEach(w=>{try{let p=JSON.parse(get('pos-'+w.id,'null'));if(p&&p.length===2){w.style.left=p[0];w.style.top=p[1]}}catch(e){}});
document.addEventListener('dblclick',e=>{let h=e.target.closest('.win-header');if(!h||e.target.closest('button,.win-controls'))return;let w=h.closest('.os-window');if(w&&typeof maxApp==='function')maxApp(w.id.slice(4));});
})();
