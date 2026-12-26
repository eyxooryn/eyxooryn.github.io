

// Local vector glyphs for shell controls; no external icon font required.
function shellGlyph(e) {
 const p={
 '📶':'<path d="M2 9q10-10 20 0M5 13q7-7 14 0M9 17q3-3 6 0"/><circle cx="12" cy="21" r="1"/>',
 '🔊':'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q6 4 0 8m3-11q10 7 0 14"/>',
 '🔇':'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 '✈️':'<path d="m2 12 8-2 5-8 2 1-2 8 7 3-1 2-8-1-4 6-2-1 2-6-7-1z"/>',
 '🗂️':'<path d="M3 5h13v15H3zM7 2h14v15h-3M6 9h7m-7 4h7"/>',
 '💾':'<path d="M3 3h15l3 3v15H3zM7 3v7h10V3M7 21v-8h10v8"/>',
 '🛡️':'<path d="M12 2 3 6v6c0 5 5 9 9 10 4-1 9-5 9-10V6zM8 12l3 3 5-6"/>',
 '🔄':'<path d="M20 8a9 9 0 0 0-16 1M4 3v6h6m-6 7a9 9 0 0 0 16-1m0 6v-6h-6"/>',
 '🔍':'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
 '🎧':'<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 13h4v8H3zm14 0h4v8h-4z"/>',
 '🎮':'<path d="M7 7h10c4 0 6 10 4 12-2 2-5-3-7-3h-4c-2 0-5 5-7 3-2-2 0-12 4-12zM6 11h6m-3-3v6m7-3h1m2 3h1"/>',
 '📋':'<path d="M8 5H4v17h16V5h-4M8 2h8v6H8zM8 12h8m-8 4h8"/>',
 '🧮':'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M7 6h10v4H7zM8 14h1m5 0h1m-7 4h1m5 0h1"/>',
 '📅':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 10h18"/>',
 '⚠️':'<path d="m12 2 11 19H1zM12 8v6m0 3v1"/>',
 '🔤':'<path d="m2 20 6-16 6 16M4 15h8m4-9h6l-6 12h6"/>',
 '📤':'<path d="M3 14v7h18v-7M12 16V2m-5 5 5-5 5 5"/>',
 '🚪':'<path d="M4 22V2h15v20M8 22V5l8-2v19zM12 13h1"/>',
 '⚡':'<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',
 '🧳':'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7V3h8v4M7 7v14m10-14v14"/>',
 '🖥️':'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-6 1h12"/>',
 '🪟':'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 8h20"/>',
 '📦':'<path d="m12 2 10 5v10l-10 5-10-5V7zM2 7l10 5 10-5m-10 5v10"/>',
 '🧹':'<path d="m19 2-9 13m-3-3 8 6-4 4-9-6z"/>',
 '✏️':'<path d="m3 17 13-13 5 5L8 22H3zM13 7l5 5"/>',
 '🕒':'<circle cx="12" cy="12" r="10"/><path d="M12 5v7h6"/>',
 '♿':'<circle cx="12" cy="4" r="2"/><path d="M12 8v7h6l3 6M9 11a7 7 0 1 0 8 9"/>',
 '📵':'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M2 2l20 20"/>',
 '👋':'<path d="M6 12V6q2-2 3 0v5-8q2-2 3 0v8-7q2-2 3 0v8-5q2-2 3 0v8l3-3q3 0 1 4l-5 6H9l-6-8q-1-4 3-2z"/>',
 '😎':'<circle cx="12" cy="12" r="10"/><path d="M3 8h8v4H5zm10 0h8l-2 4h-6zm-2 2h2m-6 6q5 5 10 0"/>',
 '🙂':'<circle cx="12" cy="12" r="10"/><path d="M7 9h1m8 0h1m-10 6q5 6 10 0"/>',
 '😵':'<circle cx="12" cy="12" r="10"/><path d="m6 7 4 4m0-4-4 4m8-4 4 4m0-4-4 4m-6 6h8"/>',
 '🚀':'<path d="M8 15c0-8 6-12 14-13-1 8-5 14-13 14zM8 10l-5 3v6l6-3m5 0-3 6h6l3-10"/><circle cx="16" cy="8" r="2"/>',
 '🐱':'<path d="m3 10 1-8 6 5h4l6-5 1 8v6q-9 10-18 0zM7 13h1m8 0h1m-7 4h4"/>',
 '🚩':'<path d="M5 22V3m0 1q5-3 9 0t7 0v10q-4 3-8 0t-8 0"/>',
 '💥':'<path d="m12 1 2 7 7-4-4 7 6 3-8 1 1 8-5-6-6 5 2-8-6-4 8-1z"/>',
 '✦':'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>'
 };
 let k=e.replace(/\uFE0F/g,''); let key=Object.keys(p).find(x=>x.replace(/\uFE0F/g,'')===k);
 return key?'<svg class="aether-app-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p[key]+'</svg>':null;
}

function aetherIconBase(e){
const shapes={
'🧮':'<rect x="4" y="2" width="16" height="20" rx="3" fill="#537ca8"/><rect x="6" y="4" width="12" height="5" rx="1" fill="#d5efff"/><path d="M7 12h3v3H7zm5 0h3v3h-3zm-5 5h3v3H7zm5 0h3v3h-3z" fill="#eef7ff"/><rect x="16" y="12" width="2" height="8" rx="1" fill="#65d4f4"/>',
'📁':'<path fill="#f7c65b" d="M2 6h8l2 2h10v12H2z"/><path fill="#ffe29a" d="M2 10h20l-2 10H2z"/>',
'🖼️':'<rect x="3" y="3" width="18" height="18" rx="3" fill="#80c7ee"/><circle cx="15" cy="8" r="2" fill="#fff0a0"/><path d="m4 18 6-7 4 4 3-3 4 6z" fill="#3e8b72"/>',
'🎵':'<rect x="3" y="3" width="18" height="18" rx="5" fill="#7955d9"/><path d="M10 16V8l7-2v9" fill="none" stroke="white" stroke-width="2"/><circle cx="8" cy="17" r="2" fill="white"/><circle cx="15" cy="16" r="2" fill="white"/>',
'⚙️':'<path fill="#7895ae" d="m10 2 4 0 1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1z"/><circle cx="12" cy="12" r="4" fill="#e8f3fa"/>',
'💻':'<rect x="3" y="4" width="18" height="14" rx="2" fill="#5c91c8"/><rect x="5" y="6" width="14" height="10" fill="#b9e9ff"/><path d="M1 19h22l-2 2H3z" fill="#8193aa"/>',
'📊':'<rect x="3" y="3" width="18" height="18" rx="3" fill="#dce9f7"/><path d="M6 17v-5h3v5zm5 0V7h3v10zm5 0v-7h3v7z" fill="#4486d8"/>',
'🛍️':'<rect x="3" y="8" width="18" height="13" rx="3" fill="#5888db"/><path d="M8 9V6a4 4 0 0 1 8 0v3" stroke="#b6d9ff" stroke-width="2" fill="none"/>',
'🧑‍💻':'<rect x="2" y="3" width="20" height="18" rx="3" fill="#38537c"/><path d="m9 8-4 4 4 4m6-8 4 4-4 4" stroke="#a9e6ff" stroke-width="2" fill="none"/>',
'✂️':'<path d="m8 8 13 12M8 16 21 4" stroke="#6486a6" stroke-width="2.5"/><circle cx="5" cy="6" r="3" fill="#63b9ed"/><circle cx="5" cy="18" r="3" fill="#63b9ed"/>',
'🌍':'<circle cx="12" cy="12" r="10" fill="#4a9ad5"/><path d="m5 6 6 2 2 4-4 2-2-3-4-1zm11 7 5 2-4 6-3-4z" fill="#82c58c"/>',
'⏱️':'<circle cx="12" cy="14" r="8" fill="#8db7e5"/><path d="M12 14V8m0 6 4 2M9 2h6" stroke="#fff" stroke-width="2"/>',
'🎨':'<path d="M12 2a10 10 0 1 0 0 20c4 0 4-3 2-5s1-3 4-3c7-1 4-12-6-12" fill="#e5b27d"/><circle cx="7" cy="9" r="2" fill="#e45d65"/><circle cx="12" cy="6" r="2" fill="#4e9cdb"/><circle cx="17" cy="9" r="2" fill="#66b980"/>',
'👤':'<circle cx="12" cy="7" r="5" fill="#70b4e7"/><path d="M2 22c0-7 4-10 10-10s10 3 10 10" fill="#4885c5"/>',
'📖':'<path d="M2 4q6-2 10 2 4-4 10-2v16q-6-2-10 1-4-3-10-1z" fill="#6694d3"/><path d="M12 6v15" stroke="#d8eaff"/>',
'✨':'<path d="m12 1 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#f6c451"/>',
'🛠️':'<path d="m3 19 11-11 3 3L6 22z" fill="#7995b1"/><path d="M13 5a6 6 0 0 1 8-3l-4 4 2 2 4-4a6 6 0 0 1-8 8z" fill="#91a9bd"/>',
'📘':'<rect x="4" y="2" width="16" height="20" rx="2" fill="#5188d4"/><path d="M8 2v20m3-14h6m-6 4h6" stroke="#d9ebff" stroke-width="1.5"/>',
'💡':'<path d="M8 17c0-3-4-4-4-9a8 8 0 1 1 16 0c0 5-4 6-4 9z" fill="#f5cb62"/><path d="M8 19h8l-2 3h-4z" fill="#8498ad"/>',
'🌐':'<circle cx="12" cy="12" r="10" fill="#5d9de0"/><ellipse cx="12" cy="12" rx="4" ry="10" fill="none" stroke="#d8f1ff"/><path d="M2 12h20M4 7h16M4 17h16" stroke="#d8f1ff" fill="none"/>',
'🔒':'<rect x="4" y="10" width="16" height="12" rx="3" fill="#e8b34e"/><path d="M7 10V7a5 5 0 0 1 10 0v3" stroke="#7b8da3" stroke-width="3" fill="none"/><circle cx="12" cy="15" r="2" fill="#765c37"/>',
'🔓':'<rect x="4" y="10" width="16" height="12" rx="3" fill="#e8b34e"/><path d="M8 10V6a5 5 0 0 1 10 0" stroke="#7b8da3" stroke-width="3" fill="none"/>',
'📝':'<rect x="4" y="2" width="16" height="20" rx="2" fill="#dceaf7"/><path d="M7 7h10m-10 4h10m-10 4h7" stroke="#7195bb" stroke-width="1.5"/>',
'🗑️':'<path d="M5 7h14l-2 15H7z" fill="#8ca9bd"/><path d="M3 5h18M9 3h6" stroke="#668399" stroke-width="2"/>',
'🔢':'<rect x="2" y="2" width="20" height="20" rx="4" fill="#c29a68"/><text x="12" y="15" text-anchor="middle" font-size="8" fill="white">2048</text>',
'💣':'<circle cx="10" cy="15" r="7" fill="#46566c"/><path d="m14 9 4-5 3 1" stroke="#d4a15c" stroke-width="2" fill="none"/>',
'❌':'<rect x="2" y="2" width="20" height="20" rx="4" fill="#d96b78"/><path d="m7 7 10 10m0-10L7 17" stroke="white" stroke-width="3"/>',
'📜':'<rect x="4" y="2" width="16" height="20" rx="2" fill="#d4e3f3"/><path d="M7 7h10m-10 4h10m-10 4h7" stroke="#6988a8"/>',
'❓':'<circle cx="12" cy="12" r="10" fill="#578fd1"/><text x="12" y="17" text-anchor="middle" font-size="15" fill="white">?</text>',
'ℹ️':'<circle cx="12" cy="12" r="10" fill="#578fd1"/><text x="12" y="17" text-anchor="middle" font-size="15" fill="white">i</text>'
};
// Additional system icons, independent of the platform emoji font.
Object.assign(shapes, {
'📄':'<path d="M5 2h10l5 5v15H5z" fill="#dce8f5"/><path d="M15 2v6h5M8 12h9m-9 4h9" stroke="#6887a8" fill="none"/>',
'📸':'<rect x="2" y="7" width="20" height="14" rx="3" fill="#6689ae"/><path d="M7 7l2-4h6l2 4" fill="#91b4d2"/><circle cx="12" cy="14" r="5" fill="#253e59"/><circle cx="12" cy="14" r="3" fill="#8ed5ff"/>',
'🔑':'<circle cx="8" cy="8" r="6" fill="#e9b64d"/><circle cx="8" cy="8" r="2.5" fill="#fff2b6"/><path d="m12 12 9 9m-5-5 3-3m-1 6 3-3" stroke="#c28a32" stroke-width="3"/>',
'🧩':'<path d="M3 5h6c-2-5 7-5 5 0h7v6c-5-2-5 7 0 5v5h-7c2-5-7-5-5 0H3z" fill="#8d80db"/>',
'🌤️':'<circle cx="9" cy="9" r="6" fill="#f5c34f"/><path d="M5 20a5 5 0 0 1 1-10 7 7 0 0 1 13 3 4 4 0 0 1 0 8z" fill="#b6d5ed"/>',
'🌦️':'<path d="M4 15a5 5 0 0 1 2-10 7 7 0 0 1 13 3 4 4 0 0 1 0 8z" fill="#9db8d3"/><path d="m8 18-2 4m8-4-2 4m8-4-2 4" stroke="#4ca7ed" stroke-width="2"/>',
'🌙':'<path d="M19 17A9 9 0 0 1 8 3a10 10 0 1 0 11 14z" fill="#e6c76a"/>',
'❄️':'<path d="M12 2v20M3 7l18 10M3 17 21 7M8 4l4 4 4-4M8 20l4-4 4 4" stroke="#78c6ed" stroke-width="2" fill="none"/>',
'🔔':'<path d="M5 17h14l-2-4V9a5 5 0 0 0-10 0v4z" fill="#e6b34c"/><circle cx="12" cy="20" r="2" fill="#ba8735"/>',
'✅':'<circle cx="12" cy="12" r="10" fill="#53ae83"/><path d="m6 12 4 4 8-9" stroke="white" stroke-width="2.5" fill="none"/>'
});
// Normalize emoji presentation selectors so both variants resolve to the same icon.
if (!shapes[e] && typeof e === 'string') {
  const normalized = e.replace(/\uFE0F/g, '');
  const match = Object.keys(shapes).find(k => k.replace(/\uFE0F/g, '') === normalized);
  if (match) e = match;
}
return shapes[e]?'<svg class="aether-app-icon" viewBox="0 0 24 24" aria-hidden="true">'+shapes[e]+'</svg>':(typeof e==='string' ? shellGlyph(e)||e : e);
}
// Full themed icon artwork. Each theme recolors the entire app glyph, not a badge.
function aetherIcon(e){
 const base=aetherIconBase(e);
 if(typeof base!=='string'||!base.startsWith('<svg')||!base.endsWith('</svg>'))return base;
 const inner=base.slice(base.indexOf('>')+1,-6);
 const themes={
 bloom:{dark:'#15518b',mid:'#419de0',light:'#a9e4ff',shine:'#e9faff',accent:'#64c6ff',edge:'#246aa9',decor:'<circle cx="19" cy="4" r="1.3" fill="#e7fbff"/>'},
 midnight:{dark:'#302553',mid:'#7965bf',light:'#c3b4ff',shine:'#f1eaff',accent:'#9b83f2',edge:'#55468a',decor:'<path d="M19 2a3 3 0 1 0 3 4 3 3 0 0 1-3-4" fill="#f0e5ff"/>'},
 sunset:{dark:'#913d46',mid:'#e87558',light:'#ffc38b',shine:'#fff0cf',accent:'#f5a451',edge:'#b95749',decor:'<path d="M17 5a3 3 0 0 1 6 0" fill="#ffe39a"/>'},
 forest:{dark:'#18583f',mid:'#3a9c70',light:'#a4e5b4',shine:'#e8ffe9',accent:'#6bc992',edge:'#277a55',decor:'<path d="M17 6q0-5 6-5-1 6-6 5" fill="#d4ffbf"/>'},
 christmas:{dark:'#741d30',mid:'#c13e4c',light:'#efc773',shine:'#fff3d6',accent:'#3baf75',edge:'#1e6748',decor:'<path d="M2 3h4m-2-2v4m15 15h4m-2-2v4" stroke="#fff1c5" stroke-width=".8"/><circle cx="19.5" cy="3.5" r="1.2" fill="#f9d77e"/>'}
 };
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');};
 function recolor(t){return inner.replace(/(fill|stroke)="(#[0-9a-fA-F]{6})"/g,(all,attr,hex)=>{
  const [r,g,b]=rgb(hex), l=(.2126*r+.7152*g+.0722*b)/255;
  const warm=r>g*1.13&&g>b*1.12, green=g>r*1.12&&g>b*1.03;
  let c=l<.48?mix(t.dark,t.mid,l/.48):l<.82?mix(t.mid,t.light,(l-.48)/.34):mix(t.light,t.shine,(l-.82)/.18);
  if(green&&l<.8)c=mix(t.edge,t.accent,Math.min(1,l+.15));
  if(warm&&l<.85)c=mix(t.mid,t.light,Math.min(1,l+.15));
  return attr+'="'+c+'"';
 });}
 // Keep app-specific colors instead of tinting every icon the same color.
 // A subtle rounded tile gives the dock and launcher a consistent silhouette.
 const tile='<rect x=".5" y=".5" width="23" height="23" rx="5.5" fill="#dce7f4" opacity=".22"/>';
 return base.slice(0,base.indexOf('>')+1)+tile+inner+'</svg>';
}
