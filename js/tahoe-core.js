/* Tahoe shell artwork and controls. Local vectors, no external icon service. */
(function(){
const original=window.aetherIcon; let serial=0;
const art={
'📁':['#60d7ff','#1688ed','<path d="M3 9V5q0-2 2-2h6l3 3h13q2 0 2 2v17H3z" fill="#2488ce"/><rect x="2" y="9" width="28" height="19" rx="3" fill="url(#G)"/>'],
'🎵':['#ff6689','#ed244e','<path d="M13 22V9l12-3v14" fill="none" stroke="white" stroke-width="2.7"/><ellipse cx="10" cy="23" rx="4" ry="3" fill="white"/><ellipse cx="22" cy="21" rx="4" ry="3" fill="white"/>'],
'⚙️':['#b6c1cf','#697888','<g fill="none" stroke="#f4f7fa" stroke-width="3"><circle cx="16" cy="16" r="8"/><circle cx="16" cy="16" r="3"/><path d="M16 3v5m0 16v5M3 16h5m16 0h5M7 7l4 4m10 10 4 4M7 25l4-4m10-10 4-4"/></g>'],
'🧮':['#4d535e','#171a21','<rect x="5" y="4" width="22" height="8" rx="2" fill="#697582"/><g fill="#dce2e9"><circle cx="9" cy="17" r="2.4"/><circle cx="16" cy="17" r="2.4"/><circle cx="9" cy="24" r="2.4"/><circle cx="16" cy="24" r="2.4"/></g><rect x="22" y="14" width="5" height="13" rx="2" fill="#ffad32"/>'],
'🖼️':['#ffd66a','#e97d40','<g transform="translate(16 16)">'+['#ffda59','#fca348','#f56370','#d15caa','#9275db','#54a8e8','#56cbb6','#a6ce67'].map((c,i)=>'<ellipse cx="0" cy="-7" rx="4.5" ry="7" fill="'+c+'" transform="rotate('+i*45+')"/>').join('')+'<circle r="3" fill="#fff8"/></g>'],
'🛍️':['#58c6ff','#1164d9','<path d="M9 23 18 7m-4 0 9 16M6 19h20" stroke="white" stroke-width="3" stroke-linecap="round"/>'],
'📝':['#fffefa','#e6e9ef','<path d="M3 9h26" stroke="#f3c648" stroke-width="5"/><path d="M7 16h18M7 21h18M7 26h12" stroke="#a7afbb" stroke-width="1.5"/>'],
'🌐':['#72d9ff','#1465d8','<circle cx="16" cy="16" r="11" fill="#2377cf" stroke="#d6f4ff"/><path d="m20 8-2 10-7 6 3-10z" fill="#fff"/><path d="m20 8-2 10-4-4z" fill="#fa555c"/>'],
'📊':['#8ce7a4','#22944f','<path d="M6 24v-6h5v6zm8 0V13h5v11zm8 0V7h5v17z" fill="white"/>'],
'🎨':['#b9a3ff','#6950bd','<path d="m8 23 13-15 4 4-13 15z" fill="white"/><circle cx="9" cy="9" r="3" fill="#ffe28b"/>'],
'👤':['#8dd5ff','#3484d4','<circle cx="16" cy="11" r="6" fill="white"/><path d="M5 28q1-12 11-12t11 12" fill="white"/>'],
'🌍':['#72d9ff','#1968c5','<circle cx="16" cy="16" r="11" fill="none" stroke="white" stroke-width="1.8"/><ellipse cx="16" cy="16" rx="5" ry="11" fill="none" stroke="white"/><path d="M5 16h22M8 10h16M8 22h16" stroke="white" fill="none"/>']
};
const normalize=s=>s.replace(/\uFE0F/g,'');
window.aetherIcon=function(e){if(typeof e!=='string')return original(e);const k=Object.keys(art).find(x=>normalize(x)===normalize(e));if(!k)return original(e);const [a,b,shape]=art[k], id='tahoeIcon'+(++serial);const folder=k==='📁';return '<svg class="aether-app-icon" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>'+(folder?'':'<rect x="1" y="1" width="30" height="30" rx="7" fill="url(#'+id+')" stroke="#000" stroke-opacity=".12"/>')+shape.replaceAll('url(#G)','url(#'+id+')')+'</svg>';};
// Apply icon artwork to static sidebar labels as well as generated app icons.
document.querySelectorAll('.set-nav-btn,#win-explorer aside button').forEach(el=>{const n=el.firstChild;if(!n||n.nodeType!==3)return;const m=n.textContent.match(/^\s*(\S+)\s+/u);if(!m)return;const icon=window.aetherIcon(m[1]);if(!icon||!icon.startsWith('<svg'))return;const span=document.createElement('span');span.className='tahoe-side-icon';span.innerHTML=icon;n.textContent=n.textContent.slice(m[0].length);el.prepend(span);});
})();
