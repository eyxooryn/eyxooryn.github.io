
// Recovery gate: only an interrupted AetherOS reset triggers this screen.
(function(){
 const key='ae-reset-active';
 const assets=["css/part-01.css","css/part-02.css","css/part-03.css","css/part-04.css","css/part-05.css","css/part-06.css","css/part-07.css","css/part-08.css","css/part-09.css","css/part-10.css","css/part-11.css","css/part-12.css","css/part-13.css","js/part-01.js","js/part-02.js","js/part-03.js","js/part-04.js","js/part-05.js","js/part-06.js","js/part-07.js","js/part-08.js","js/part-09.js","js/part-10.js","js/part-11.js","js/part-12.js","js/part-13.js","js/part-14.js","js/part-15.js","js/part-16.js","js/part-17.js","js/part-18.js","js/part-19.js","assets/angel-bite.mp3", "assets/arts/art-1.png", "assets/arts/art-2.png", "assets/arts/art-3.png", "assets/arts/art-4.png", "assets/arts/eyxoo-banner.png", "assets/arts/Gruy P Banner.png", "assets/arts/eyxoo-profile.png", "assets/avatar.png", "assets/bts-1.mp4", "assets/bts-2.mp4", "assets/bts-poster-1.jpg", "assets/bts-poster-2.jpg", "assets/fonts/Inter-Bold.otf", "assets/fonts/Inter-Medium.otf", "assets/fonts/Inter-Regular.otf", "assets/logo.png", "assets/looks-can-kill.mp3", "assets/rude.mp3", "assets/secret-bts-3.mp4", "assets/secret-bts-4.mp4", "assets/style.mp3"];
 assets.push("css/dock-shell.css","js/dock-shell.js");
 window.aetherRecoveryAssets=assets;
 let interrupted=false; try { interrupted=localStorage.getItem(key)==='1' || sessionStorage.getItem(key)==='1'; } catch(_) {}
 // Local previews (including Android content://) cannot restore hosted assets.
 // Do not strand a local preview behind the online recovery gate.
 if(!/^https?:$/.test(location.protocol)){try{localStorage.removeItem(key);sessionStorage.removeItem(key);}catch(_){} return;}
 if(!interrupted)return;
 document.documentElement.style.background='#080b12';
 const style=document.createElement('style');style.textContent='html body{visibility:hidden!important} #ae-emergency{visibility:visible!important;position:fixed;inset:0;z-index:2147483647;background:#080b12;color:#fff;display:grid;place-items:center;font:16px/1.5 system-ui;padding:24px;box-sizing:border-box}';document.head.appendChild(style);
 function start(){
 const panel=document.createElement('div');panel.id='ae-emergency';panel.innerHTML='<div style="max-width:580px"><div style="color:#ff7777;letter-spacing:.12em;font-size:13px">AETHEROS RECOVERY</div><h1 style="font-size:clamp(28px,6vw,52px);margin:12px 0">System recovery required</h1><p>Reset was interrupted. System resources may be incomplete.</p><p id="ae-rescue-status">Hold W + D together, or tap this screen 5 times to restore resources.</p><div id="ae-rescue-progress" style="height:5px;background:#263246;overflow:hidden;border-radius:8px;display:none"><div id="ae-rescue-bar" style="height:100%;background:#72b8ff;width:0%"></div></div></div>';document.body.appendChild(panel);
 let busy=false, taps=0,last=0;const keys=new Set();
 async function recover(){if(busy)return;busy=true;const status=panel.querySelector('#ae-rescue-status'),bar=panel.querySelector('#ae-rescue-bar');panel.querySelector('#ae-rescue-progress').style.display='block';let failed=0;
 for(let i=0;i<assets.length;i++){status.textContent='Restoring resources: '+(i+1)+' / '+assets.length;bar.style.width=(100*i/assets.length)+'%';try{const url=new URL(assets[i],location.href);if(!/^https?:$/.test(url.protocol))throw Error('Network unavailable');const r=await fetch(url.href,{cache:'reload',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('Download failed');await r.arrayBuffer();}catch(_){failed++;}}
 bar.style.width='100%';if(failed){status.textContent=failed+' resources could not be downloaded. Check your connection, then use W + D or tap 5 times to retry.';busy=false;taps=0;keys.clear();return;}
 status.textContent='Recovery complete. Restarting AetherOS...';try{localStorage.removeItem(key);sessionStorage.removeItem(key);}catch(_){}setTimeout(()=>location.reload(),800);
 }
 document.addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if(keys.has('w')&&keys.has('d')){e.preventDefault();recover();}});document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
 panel.addEventListener('pointerup',()=>{const now=Date.now();taps=now-last>2000?1:taps+1;last=now;if(taps>=5){taps=0;recover();}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
