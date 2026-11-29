(()=>{'use strict';
  const install=()=>{
    if(document.getElementById('gf-wallet-launcher'))return;
    const modal=document.createElement('div');
    modal.id='gf-wallet-modal';
    modal.setAttribute('role','dialog');
    modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-label','Cüzdan ve Ortak Ödül Havuzu');
    modal.style.cssText='display:none;position:fixed;inset:0;background:rgba(0,0,0,.9);z-index:99999;flex-direction:column;';
    const bar=document.createElement('div');
    bar.style.cssText='display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:#141414;color:#fff;border-bottom:1px solid #333;gap:12px;';
    const title=document.createElement('span');
    title.textContent='💎 Cüzdan & Ortak Ödül Havuzu';
    title.style.cssText='font-weight:bold;font-size:15px;';
    const close=document.createElement('button');
    close.type='button';close.textContent='Kapat ✕';close.setAttribute('aria-label','Cüzdan penceresini kapat');
    close.style.cssText='background:#e74c3c;color:#fff;border:none;padding:7px 12px;border-radius:6px;font-weight:bold;cursor:pointer;';
    const frame=document.createElement('iframe');
    frame.src='wallet.html';frame.title='GoalFiesta cüzdan ve ödül havuzu';
    frame.style.cssText='width:100%;height:100%;border:none;flex:1;background:#07120d;';
    const hide=()=>{modal.style.display='none';};
    close.addEventListener('click',hide);
    modal.addEventListener('click',event=>{if(event.target===modal)hide()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&modal.style.display==='flex')hide()});
    bar.append(title,close);modal.append(bar,frame);document.body.appendChild(modal);

    const nav=document.querySelector('nav.nav,nav,.bottom-nav,.nav-bar,.menu,footer');
    const button=document.createElement('button');
    button.id='gf-wallet-launcher';button.type='button';button.setAttribute('aria-label','Cüzdan sekmesini aç');
    button.innerHTML='<span style="font-size:20px;line-height:1">💎</span><span style="font-size:10px;margin-top:3px">Cüzdan</span>';
    button.addEventListener('click',()=>{modal.style.display='flex';});
    if(nav){
      button.style.cssText='flex:1;min-width:0;height:52px;border:0;background:none;color:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px 2px;font:inherit;';
      nav.appendChild(button);
    }else{
      button.style.cssText='position:fixed;bottom:80px;right:16px;z-index:9998;background:#1e1e2e;color:#fff;border:1px solid #444;border-radius:50px;padding:10px 14px;box-shadow:0 4px 12px rgba(0,0,0,.5);cursor:pointer;display:flex;align-items:center;gap:6px;font:inherit;';
      button.innerHTML='<span style="font-size:18px">💎</span><span style="font-size:13px;font-weight:bold">Cüzdan</span>';
      document.body.appendChild(button);
    }
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
