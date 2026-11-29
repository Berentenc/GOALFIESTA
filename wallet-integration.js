(()=>{'use strict';
  const install=()=>{
    if(document.getElementById('gf-wallet-launcher'))return;
    const modal=document.createElement('div');modal.id='gf-wallet-modal';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Cüzdan ve Ödül Havuzu');
    modal.style.cssText='display:none;position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.78);padding:12px 12px calc(96px + env(safe-area-inset-bottom));';
    const panel=document.createElement('div');panel.style.cssText='display:flex;flex-direction:column;width:min(760px,100%);height:100%;min-height:0;margin:0 auto;overflow:hidden;border:1px solid rgba(0,255,135,.25);border-radius:18px;background:#07120d;';
    const bar=document.createElement('div');bar.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 16px;background:#141414;color:#fff;border-bottom:1px solid rgba(0,255,135,.2);';
    const title=document.createElement('span');title.textContent='💎 Cüzdan & Ödül Havuzu';title.style.cssText='font-weight:bold;font-size:15px;';
    const close=document.createElement('button');close.type='button';close.textContent='Kapat ✕';close.setAttribute('aria-label','Cüzdan penceresini kapat');close.style.cssText='background:#e74c3c;color:#fff;border:0;border-radius:10px;padding:9px 12px;cursor:pointer;font:inherit;';
    const frame=document.createElement('iframe');frame.src='wallet.html';frame.title='GoalFiesta cüzdan ve ödül havuzu';frame.style.cssText='width:100%;height:100%;min-height:0;border:none;flex:1;background:#07120d;';
    const hide=()=>{modal.style.display='none'};close.addEventListener('click',hide);modal.addEventListener('click',e=>{if(e.target===modal)hide()});document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
    bar.append(title,close);panel.append(bar,frame);modal.append(panel);document.body.append(modal);
    const nav=document.querySelector('nav.nav,nav,.bottom-nav,.nav-bar,.menu,footer'),button=document.createElement('button');button.id='gf-wallet-launcher';button.type='button';button.setAttribute('aria-label','Cüzdan ve ödül merkezini aç');button.textContent='💎 Cüzdan';button.addEventListener('click',()=>{modal.style.display='block'});
    if(nav){button.style.cssText='flex:1;min-width:0;height:52px;border:0;background:none;color:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;font:inherit;font-size:12px;';nav.appendChild(button)}else{button.style.cssText='position:fixed;right:16px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:9998;border:1px solid #00ff87;border-radius:14px;padding:12px 16px;background:#00ff87;color:#052013;font-weight:bold;cursor:pointer;';document.body.appendChild(button)}
    // Keep rapid clicks comfortable and consistent on touch screens.
    const clicks=[],toast=document.createElement('div');toast.textContent='Biraz yavaş!';toast.style.cssText='display:none;position:fixed;z-index:100000;left:50%;top:16px;transform:translateX(-50%);background:#173622;color:#fff;padding:10px 14px;border-radius:10px;';document.body.append(toast);
    document.addEventListener('click',e=>{if(!e.target.closest('#ball'))return;const now=Date.now();while(clicks.length&&now-clicks[0]>=1000)clicks.shift();if(clicks.length>=15){e.preventDefault();e.stopImmediatePropagation();toast.style.display='block';setTimeout(()=>toast.style.display='none',900);return}clicks.push(now)},true);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
