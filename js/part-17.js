
(function(){
 const original=window.openApp;
 if(typeof original!=='function')return;
 window.openApp=function(id,...args){
  let flags={};try{flags=JSON.parse(localStorage.getItem('ae_optional')||'{}')||{};}catch(_){}
  if(['calculator','notepad','terminal','taskmgr'].includes(id)&&flags[id]===false){showToast('Optional features','This feature is disabled. Enable it in Settings > System > Optional features.','⚠️');return;}
  return original.call(this,id,...args);
 };
})();
