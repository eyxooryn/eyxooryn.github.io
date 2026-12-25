
(function(){
function tabs(){document.querySelectorAll('#taskbar-tabs button').forEach(b=>{let id=Object.keys(apps).find(k=>apps[k].name===b.title);let w=id&&document.getElementById('win-'+id);b.classList.toggle('ae-active',!!(w&&w.classList.contains('open')&&!w.classList.contains('minimized')));});}
const tabBox=document.getElementById('taskbar-tabs');if(tabBox)new MutationObserver(tabs).observe(tabBox,{childList:true});
document.addEventListener('click',e=>{const b=e.target.closest('#taskbar-tabs button');if(b)b.classList.remove('ae-unread');requestAnimationFrame(tabs);},true);
const oldToast=showToast;
showToast=function(title,msg='',icon='🔔'){oldToast(title,msg,icon);document.querySelectorAll('#taskbar-tabs button').forEach(b=>{if(b.title===title){b.classList.remove('ae-unread');void b.offsetWidth;b.classList.add('ae-unread');}});};
renderNotifs=function(){const l=document.getElementById('notif-list');if(!l)return;l.replaceChildren();if(!notifLog.length){l.textContent='No notifications yet.';return;}
const groups=new Map();notifLog.forEach(n=>{if(!groups.has(n.title))groups.set(n.title,[]);groups.get(n.title).push(n);});
for(const [title,items] of groups){const d=document.createElement('details');d.className='ae-notif-group';d.open=items.length===1;const s=document.createElement('summary');s.textContent=title+(items.length>1?' ('+items.length+')':'');d.appendChild(s);for(const n of items){const row=document.createElement('div');row.className='ae-notif-entry';row.textContent=n.time+(n.msg?' · '+n.msg:'');d.appendChild(row);}l.appendChild(d);}};
renderNotifs();tabs();
})();
