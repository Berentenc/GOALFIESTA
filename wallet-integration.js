(()=>{'use strict';
function installWallet(){
  if(document.getElementById('gf-wallet-launcher'))return;
  const nav=document.querySelector('nav.nav');
  if(!nav)return;
  const modal=document.createElement('div');
  modal.id='gf-wallet-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-label','Cüzdan ve ödül merkezi');
  modal.style.cssText='display:none;position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.78);padding:calc(10px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom));';
  const panel=document.createElement('div');
  panel.style.cssText='display:flex;flex-direction:column;width:min(760px,100%);height:100%;margin:auto;overflow:hidden;border:1px solid rgba(89,255,170,.3);border-radius:20px;background:#06130d;box-shadow:0 0 40px #14df7d22;';
  const bar=document.createElement('div');
  bar.style.cssText='display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#092016;color:#fff;border-bottom:1px solid #ffffff18;';
  const title=document.createElement('b');
  title.textContent='⚽ Cüzdan & Ödül Merkezi';
  const close=document.createElement('button');
  close.type='button';
  close.textContent='Kapat ✕';
  close.setAttribute('aria-label','Cüzdanı kapat');
  close.style.cssText='border:1px solid #61ffad55;border-radius:10px;background:#ffffff0c;color:white;padding:8px 11px;cursor:pointer;';
  const frame=document.createElement('iframe');
  frame.src='wallet.html';
  frame.title='GoalFiesta cüzdanı';
  frame.style.cssText='width:100%;height:100%;border:0;flex:1;background:#06130d;';
  const previousOverflow=()=>document.body.style.overflow;
  let bodyOverflow='';
  function hide(){modal.style.display='none';document.body.style.overflow=bodyOverflow;}
  function show(){bodyOverflow=previousOverflow();modal.style.display='block';document.body.style.overflow='hidden';try{frame.contentWindow?.postMessage({type:'goalfiesta:refresh'},location.origin)}catch{}}
  close.addEventListener('click',hide);
  modal.addEventListener('click',event=>{if(event.target===modal)hide()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&modal.style.display!=='none')hide()});
  window.addEventListener('message',event=>{if(event.origin===location.origin&&event.data?.type==='goalfiesta:close')hide()});
  bar.append(title,close);panel.append(bar,frame);modal.append(panel);document.body.append(modal);
  window.addEventListener('gf:open-wallet',show);
  document.querySelectorAll('[data-wallet]').forEach(button=>button.addEventListener('click',show));
  const launcher=document.createElement('button');
  launcher.id='gf-wallet-launcher';launcher.type='button';
  launcher.innerHTML='<span style="font-size:19px">⚽</span><span>Cüzdan</span>';
  launcher.setAttribute('aria-label','Cüzdanı aç');
  launcher.style.cssText='flex:1;min-width:0;border:0;background:none;color:#ffda73;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:10px;font-weight:850;';
  launcher.addEventListener('click',show);nav.append(launcher);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installWallet,{once:true});else installWallet();
})();

// Genel sayfa sohbet süsleme: nokta dizilerini kurucu etiketiyle değiştir.
(()=>{'use strict';
const founderLabel='GoalMaster 🛡️ KURUCU';
const dots=/\.{3,}/g;
function decorateTextNode(node){
  if(node.nodeType!==Node.TEXT_NODE||!node.parentElement)return;
  const parent=node.parentElement;
  if(parent.closest('script,style,noscript,template'))return;
  const original=node.nodeValue||'';
  if(!/\.{3,}/.test(original)&&!original.includes(founderLabel))return;
  if(/\.{3,}/.test(original))node.nodeValue=original.replace(dots,founderLabel);
  if((node.nodeValue||'').includes(founderLabel)){
    const bubble=parent.closest('div');
    if(bubble){bubble.style.border='1px solid #fbbf24';bubble.style.boxShadow='0 0 12px rgba(251, 191, 36, 0.25)'}
  }
}
function scan(root=document.body){
  if(!root)return;
  if(root.nodeType===Node.TEXT_NODE){decorateTextNode(root);return}
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode()))decorateTextNode(node);
}
function start(){
  if(!document.body)return;
  const observer=new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='characterData')scan(record.target);
      for(const node of record.addedNodes)scan(node);
    }
  });
  observer.observe(document.body,{childList:true,subtree:true,characterData:true});
  window.setTimeout(()=>scan(document.body),500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
