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
  close.type='button';close.textContent='Kapat ✕';close.setAttribute('aria-label','Cüzdanı kapat');
  close.style.cssText='border:1px solid #61ffad55;border-radius:10px;background:#ffffff0c;color:white;padding:8px 11px;cursor:pointer;';
  const frame=document.createElement('iframe');
  frame.src='wallet.html';frame.title='GoalFiesta cüzdanı';
  frame.style.cssText='width:100%;height:100%;border:0;flex:1;background:#06130d;';
  let bodyOverflow='';
  function hide(){modal.style.display='none';document.body.style.overflow=bodyOverflow}
  function show(){bodyOverflow=document.body.style.overflow;modal.style.display='block';document.body.style.overflow='hidden';try{frame.contentWindow?.postMessage({type:'goalfiesta:refresh'},location.origin)}catch{}}
  close.addEventListener('click',hide);
  modal.addEventListener('click',event=>{if(event.target===modal)hide()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&modal.style.display!=='none')hide()});
  window.addEventListener('message',event=>{if(event.origin===location.origin&&event.data?.type==='goalfiesta:close')hide()});
  bar.append(title,close);panel.append(bar,frame);modal.append(panel);document.body.append(modal);
  window.addEventListener('gf:open-wallet',show);
  document.querySelectorAll('[data-wallet]').forEach(button=>button.addEventListener('click',show));

  // Diğer alt menü butonlarının sınıfını ve boyutunu birebir kopyala
  const refBtn = nav.querySelector('button');
  const launcher = document.createElement('button');
  launcher.id = 'gf-wallet-launcher';
  launcher.type = 'button';
  if (refBtn && refBtn.className) {
    launcher.className = refBtn.className.replace(/\bactive\b/g, '').trim();
  }
  launcher.innerHTML = '<span>⚽</span><span>Cüzdan</span>';
  launcher.setAttribute('aria-label', 'Cüzdanı aç');
  launcher.style.cssText = 'color:#ffda73;';
  
  if (refBtn) {
    const refStyle = window.getComputedStyle(refBtn);
    launcher.style.fontSize = refStyle.fontSize;
    launcher.style.fontWeight = refStyle.fontWeight;
    launcher.style.padding = refStyle.padding;
    launcher.style.gap = refStyle.gap;
    const refIcon = refBtn.querySelector('span');
    const launcherIcon = launcher.querySelector('span');
    if (refIcon && launcherIcon) {
      const iconStyle = window.getComputedStyle(refIcon);
      launcherIcon.style.fontSize = iconStyle.fontSize;
      launcherIcon.style.lineHeight = iconStyle.lineHeight;
    }
  }

  launcher.addEventListener('click',show);
  nav.append(launcher);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installWallet,{once:true});else installWallet();
})();

// Restore the animated stadium scene in the empty area between the rank badge and goal counter.
(()=>{'use strict';
const css=`
.gf-stadium-scene{position:relative;width:100%;height:clamp(150px,34vw,230px);margin:8px auto 12px;overflow:hidden;border:1px solid rgba(255,255,255,.32);border-radius:16px;background:linear-gradient(180deg,#071d13 0%,#07391f 50%,#052112 100%);box-shadow:inset 0 0 32px #0009,0 0 20px #cfffff16;perspective:700px}
.gf-stadium-scene svg{position:absolute;inset:0;width:100%;height:100%;}
.gf-stadium-ball{position:absolute;left:50%;top:58%;width:clamp(34px,8vw,52px);height:clamp(34px,8vw,52px);transform:translate(-50%,-50%);filter:drop-shadow(0 6px 5px #000b);z-index:3;transition:transform .68s cubic-bezier(.2,.8,.2,1),filter .68s;}
.gf-stadium-ball svg{position:static;width:100%;height:100%;}
.gf-stadium-scene.gf-shot .gf-stadium-ball{transform:translate(-50%,-205%) scale(.48) rotate(600deg);filter:drop-shadow(0 0 12px #fff);}
.gf-goal-net{transform-origin:center;}
.gf-stadium-scene.gf-shot .gf-goal-net{animation:gf-net-ripple .72s .48s ease-out;}
@keyframes gf-net-ripple{0%,100%{transform:scaleX(1) skewX(0)}25%{transform:scaleX(1.08) skewX(-5deg)}55%{transform:scaleX(.95) skewX(4deg)}80%{transform:scaleX(1.03) skewX(-2deg)}}
@media(prefers-reduced-motion:reduce){.gf-stadium-ball{transition-duration:.01ms}.gf-stadium-scene.gf-shot .gf-goal-net{animation-duration:.01ms}}
`;
function installScene(){
 const field=document.querySelector('#play .field');
 if(!field||field.querySelector('.gf-stadium-scene'))return;
 const rankRow=field.querySelector('.rank-row');
 const scoreCard=field.querySelector('#goals')?.closest('.card');
 if(!rankRow||!scoreCard)return;
 const spacer=rankRow.nextElementSibling;
 if(spacer&&spacer!==scoreCard&&spacer.tagName!=='STYLE')spacer.remove();
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const scene=document.createElement('div');scene.className='gf-stadium-scene';scene.setAttribute('role','img');scene.setAttribute('aria-label','Neon çizgili stadyum sahası, kale ve futbol topu');
 scene.innerHTML=`<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gf-grass" x2="0" y2="1"><stop stop-color="#0c542c"/><stop offset="1" stop-color="#03180d"/></linearGradient><filter id="gf-glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><pattern id="gf-net" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 0L18 18M18 0L0 18" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.5"/></pattern></defs><rect width="800" height="360" fill="url(#gf-grass)"/><path d="M0 80L800 80M0 150L800 150M0 220L800 220M0 290L800 290" stroke="#70ff9e" stroke-opacity=".12" stroke-width="30"/><g fill="none" stroke="#effff6" stroke-width="3" opacity=".9" filter="url(#gf-glow)"><path d="M42 360L270 20H530L758 360M130 360L300 20M670 360L500 20"/><path d="M0 335H800M210 130H590M210 130V20M590 130V20"/><ellipse cx="400" cy="250" rx="115" ry="43"/></g><g class="gf-goal-net"><path d="M285 118V30H515V118" fill="url(#gf-net)" stroke="#fff" stroke-width="8" stroke-linejoin="round" filter="url(#gf-glow)"/><path d="M285 118L260 137M515 118L540 137" stroke="#fff" stroke-width="6"/></g><path d="M400 24V337M0 180H800" stroke="#eafff3" stroke-opacity=".38" stroke-width="2" stroke-dasharray="8 9"/></svg><div class="gf-stadium-ball" aria-hidden="true"><svg viewBox="0 0 100 100"><defs><radialGradient id="gf-ballshine" cx="32%" cy="25%"><stop stop-color="#fff"/><stop offset=".68" stop-color="#e9f1f2"/><stop offset="1" stop-color="#89979a"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#gf-ballshine)" stroke="#fff" stroke-width="2"/><path d="M50 29L67 41L61 61H39L33 41ZM50 29L50 9M67 41L87 35M61 61L72 81M39 61L28 81M33 41L13 35M28 81L50 91L72 81" fill="#15221f" stroke="#202b28" stroke-width="3" stroke-linejoin="round"/></svg></div>`;
 scoreCard.before(scene);
 const shot=document.getElementById('ball');
 if(shot)shot.addEventListener('click',()=>{scene.classList.remove('gf-shot');void scene.offsetWidth;scene.classList.add('gf-shot');window.setTimeout(()=>scene.classList.remove('gf-shot'),1300)});
}
function start(){if(!document.head)return;installScene();const observer=new MutationObserver(installScene);observer.observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

// Temiz GoalMaster rozet düzeltmesi (kalkan ikonunu ve fazla çerçeveleri temizler)
(()=>{'use strict';
function cleanBadges(root=document.body){
 if(!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  if(node.parentElement&&node.parentElement.closest('script,style,textarea,input'))continue;
  const val=node.nodeValue||'';
  if(val.includes('🛡️') || val.includes('...')){
   node.nodeValue=val.replace(/GoalMaster\s*🛡️\s*KURUCU/g,'GoalMaster').replace(/\.{3,}/g,'GoalMaster');
  }
 }
}
function start(){
 if(!document.body)return;
 cleanBadges(document.body);
 const observer=new MutationObserver(()=>cleanBadges(document.body));
 observer.observe(document.body,{childList:true,subtree:true,characterData:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
