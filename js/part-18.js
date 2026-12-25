
(function(){
 const root=document.documentElement;
 const snow=document.createElement('div');snow.id='ae-snow';snow.setAttribute('aria-hidden','true');
 for(let i=0;i<55;i++){const f=document.createElement('i');const z=2+(i%4);f.style.cssText='left:'+((i*37)%100)+'%;width:'+z+'px;height:'+z+'px;opacity:'+(0.35+(i%5)*0.12)+';animation-duration:'+(7+i%9)+'s;animation-delay:-'+(i%13)+'s';snow.appendChild(f);}document.body.appendChild(snow);
 let shown=false;
 window.aeChristmasWelcome=function(){
 if(shown)return;let seen=false;try{seen=localStorage.getItem('ae-christmas-welcome-seen')==='1';}catch(_){}if(seen)return;
 shown=true;try{localStorage.setItem('ae-christmas-welcome-seen','1');}catch(_){}
 const modal=document.createElement('div');modal.id='ae-xmas-modal';modal.innerHTML=`<section class="xmas-card" role="dialog" aria-modal="true" aria-labelledby="ae-xmas-title"><h2 id="ae-xmas-title">Celebrating Christmas!!</h2><video controls playsinline preload="metadata"></video><p><strong>Merry Christmas from AetherOS!</strong></p><p>The most wonderful time of the year has arrived, and AetherOS is joining the celebration! Experience the magic of Christmas with our special seasonal theme, featuring a beautiful snowy atmosphere, warm festive lights, and a cozy holiday-inspired desktop.</p><p>To make this celebration even more special, we've prepared a little Christmas surprise for you. Take a moment to enjoy the festive atmosphere and celebrate this joyful season with AetherOS.</p><p>You can also personalize your desktop with the exclusive Christmas Night theme, available in Settings &gt; Personalization.</p><p>Thank you for being part of the AetherOS experience. May this holiday season bring you happiness, warmth, and wonderful memories.</p><p><strong>Merry Christmas and Happy Holidays!</strong> 🎅🏻❄️</p><button type="button">Continue to desktop</button></section>`;
 const video=modal.querySelector('video');video.poster='./assets/christmas-thumbnail.jpg';video.src='./assets/1000481192.mp4';video.preload='none';
 document.body.appendChild(modal);const btn=modal.querySelector('button');const close=()=>{video.pause();modal.remove();document.removeEventListener('keydown',esc);setTheme('christmas');};const esc=e=>{if(e.key==='Escape')close();};btn.onclick=close;document.addEventListener('keydown',esc);btn.focus();
 };
})();
