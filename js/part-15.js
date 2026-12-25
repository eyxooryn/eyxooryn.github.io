
// Virtual executable launcher and display / device information.
function launchVirtualExe(name) {
    const map = {'explorer.exe':'explorer','taskhost.exe':'taskmgr','sessionmgr.exe':'taskmgr','services.exe':'taskmgr','conhost.exe':'terminal','runtimebroker.exe':'taskmgr','powercfg.exe':'settings','diagnostics.exe':'taskmgr','recovery.exe':'syslog','configsvc.exe':'settings','update_agent.exe':'settings','shutdown.exe':'settings','aether_shell.exe':'explorer'};
    const id=map[name.toLowerCase()];
    if(id && document.getElementById('win-'+id)) {
        openApp(id);
        if(name.toLowerCase()==='update_agent.exe') switchTab('update');
        else if(id==='settings') switchTab('system');
        return;
    }
    const w=document.getElementById('win-notepad');
    if(w){
        document.getElementById('notepad-title').textContent='Executable properties: '+name;
        document.getElementById('notepad-text').value='AetherOS virtual executable\nName: '+name+'\nStatus: System component\nThis component is not a standalone application.';
        openApp('notepad');
    }
}
(function(){
 const $=id=>document.getElementById(id), h=window.AetherHardware;
 const prefs={scale:'1'};
 try{localStorage.removeItem('ae_display');}catch(_){}
 const root=document.documentElement;
 root.classList.remove('ae-monitor');
 for(const k of ['--ae-ui-scale','--ae-vw','--ae-vh','--ae-vleft','--ae-vtop'])root.style.removeProperty(k);
 const fmt=n=>Number.isFinite(n)?(n/1073741824).toFixed(2)+' GB':'Unavailable';
 function info(){
  const b=h.battery, st=h.storage, rows=[['Product','AetherOS 11'],['Build','26.12'],['Platform','Web browser'],['CPU threads',h.threads||'Unavailable'],['RAM (browser estimate)',h.ram?'~'+h.ram+' GB':'Unavailable'],['Battery',b?Math.round(b.level*100)+'% · '+(b.charging?'Charging':'Not charging'):'Unavailable'],['Site storage quota',st?fmt(st.quota):'Unavailable'],['Site storage used',st?fmt(st.usage):'Unavailable'],['Display viewport',innerWidth+' × '+innerHeight+' CSS px'],];
  const box=$('ae-about-info');box.replaceChildren();for(const [k,v] of rows){const row=document.createElement('div');row.className='flex justify-between gap-3 border-b border-black/10 py-1';const a=document.createElement('span'),c=document.createElement('strong');a.textContent=k;c.textContent=v;row.append(a,c);box.append(row);}
 }
 $('ae-about-open').onclick=()=>{$('ae-system-about').classList.remove('hidden');info();};
 $('ae-about-back').onclick=()=>$('ae-system-about').classList.add('hidden');
 h.storageReady.then(info);if(h.battery){h.battery.addEventListener('levelchange',info);h.battery.addEventListener('chargingchange',info);}
 if(navigator.getBattery)navigator.getBattery().then(b=>{b.addEventListener('levelchange',info);b.addEventListener('chargingchange',info);info();}).catch(()=>{});
})();
