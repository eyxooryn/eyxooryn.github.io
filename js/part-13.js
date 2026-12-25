
(function(){
 const re=/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?(?:\u200D[\u{1F300}-\u{1FAFF}]\uFE0F?)*/gu;
 function convert(root){
  if(root.nodeType===3){
   const parent=root.parentElement;if(!parent||parent.closest('script,style,textarea,input,pre,code,[contenteditable],svg,.aether-app-icon'))return;
   const str=root.data; re.lastIndex=0; let m,last=0,frag=document.createDocumentFragment(),changed=false;
   while((m=re.exec(str))){const html=aetherIcon(m[0]);if(!html.startsWith('<svg'))continue;
    frag.append(document.createTextNode(str.slice(last,m.index)));const span=document.createElement('span');span.className='aether-glyph';span.innerHTML=html;frag.append(span);last=m.index+m[0].length;changed=true;
   }
   if(changed){frag.append(document.createTextNode(str.slice(last)));root.replaceWith(frag);}return;
  }
  if(root.nodeType!==1||root.matches('script,style,textarea,input,pre,code,[contenteditable],svg,.aether-app-icon,.aether-glyph'))return;
  Array.from(root.childNodes).forEach(convert);
 }
 function start(){convert(document.body);new MutationObserver(records=>{if(lang==='en')return;for(const r of records){if(r.type==='characterData')convert(r.target);else r.addedNodes.forEach(convert);}}).observe(document.body,{subtree:true,childList:true,characterData:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
