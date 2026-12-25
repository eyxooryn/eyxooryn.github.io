
(function(){
 const list=document.getElementById('ae-feature-list');
 const features=[['calculator','Calculator','Quick arithmetic utility.'],['notepad','Notepad','Plain text editing.'],['terminal','Terminal','Command-line workspace.'],['taskmgr','Task Manager','Inspect running virtual applications.'],['explorer','File Explorer','Browse virtual folders.']];
 let enabled={};try{enabled=JSON.parse(localStorage.getItem('ae_optional')||'{}')||{};}catch(_){}
 for(const [id,name,desc] of features){
  const row=document.createElement('div');row.className='flex items-center justify-between gap-2 p-2 rounded-lg bg-black/5';
  const label=document.createElement('label');label.className='flex items-center gap-2';
  const check=document.createElement('input');check.type='checkbox';check.checked=enabled[id]!==false;
  // Core navigation and recovery remain available.
  if(id==='explorer'){check.disabled=true;check.checked=true;}
  const title=document.createElement('span');title.textContent=name+(id==='explorer'?' (required)':'');
  const detail=document.createElement('small');detail.textContent=desc;detail.className='opacity-70';
  const info=document.createElement('div');info.append(title,document.createElement('br'),detail);
  label.append(check,info);row.append(label);list.append(row);
  check.addEventListener('change',()=>{enabled[id]=check.checked;try{localStorage.setItem('ae_optional',JSON.stringify(enabled));}catch(_){} });
 }
})();
