(() => {
  'use strict';

  const VERSION = '2026.11.30.1';

  // 1. HD STADYUM SAHASI VE ŞUT ANİMASYONU STİLLERİ
  const STADIUM_CSS = `
    .gf-stadium-scene {
      position: relative;
      width: 100%;
      height: clamp(160px, 36vw, 240px);
      margin: 10px auto 14px;
      overflow: hidden;
      border: 1px solid rgba(112, 255, 158, 0.35);
      border-radius: 16px;
      background: linear-gradient(180deg, #061a11 0%, #073b20 50%, #041f11 100%);
      box-shadow: inset 0 0 36px rgba(0, 0, 0, 0.65), 0 4px 24px rgba(20, 223, 125, 0.14);
      perspective: 700px;
      transform: translateZ(0);
      user-select: none;
      -webkit-user-select: none;
    }
    .gf-stadium-scene svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      shape-rendering: geometricPrecision;
    }
    .gf-stadium-ball {
      position: absolute;
      left: 50%;
      top: 58%;
      width: clamp(36px, 8.5vw, 54px);
      height: clamp(36px, 8.5vw, 54px);
      transform: translate(-50%, -50%);
      filter: drop-shadow(0 6px 6px rgba(0, 0, 0, 0.7));
      z-index: 3;
      transition: transform 0.68s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.68s;
      will-change: transform;
    }
    .gf-stadium-ball svg {
      position: static;
      width: 100%;
      height: 100%;
    }
    .gf-stadium-scene.gf-shot .gf-stadium-ball {
      transform: translate(-50%, -205%) scale(0.48) rotate(600deg);
      filter: drop-shadow(0 0 14px #ffffff);
    }
    .gf-goal-net {
      transform-origin: center;
    }
    .gf-stadium-scene.gf-shot .gf-goal-net {
      animation: gf-net-ripple 0.72s 0.48s ease-out;
    }
    @keyframes gf-net-ripple {
      0%, 100% { transform: scaleX(1) skewX(0); }
      25% { transform: scaleX(1.08) skewX(-5deg); }
      55% { transform: scaleX(0.95) skewX(4deg); }
      80% { transform: scaleX(1.03) skewX(-2deg); }
    }
    #gf-wallet-launcher {
      color: #ffda73 !important;
      flex: 1 1 0;
      min-width: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      .gf-stadium-ball { transition-duration: 0.01ms; }
      .gf-stadium-scene.gf-shot .gf-goal-net { animation-duration: 0.01ms; }
    }
  `;

  // 2. CÜZDAN MODALI VE ALT MENÜ BUTONU
  function installWallet() {
    if (!document.body) return;

    if (!document.getElementById('gf-wallet-modal')) {
      const modal = document.createElement('div');
      modal.id = 'gf-wallet-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'Cüzdan ve ödül merkezi');
      modal.style.cssText = 'display:none;position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.84);backdrop-filter:blur(4px);padding:calc(10px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom));';

      const panel = document.createElement('div');
      panel.style.cssText = 'display:flex;flex-direction:column;width:min(760px,100%);height:100%;margin:auto;overflow:hidden;border:1px solid rgba(89,255,170,.35);border-radius:20px;background:#06130d;box-shadow:0 0 40px #14df7d28;';

      const bar = document.createElement('div');
      bar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:#092016;color:#fff;border-bottom:1px solid #ffffff18;';

      const title = document.createElement('b');
      title.textContent = '⚽ Cüzdan & Ödül Merkezi';
      title.style.fontSize = '15px';

      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = 'Kapat ✕';
      close.setAttribute('aria-label', 'Cüzdanı kapat');
      close.style.cssText = 'border:1px solid #61ffad55;border-radius:10px;background:#ffffff0c;color:#fff;padding:7px 12px;font-size:13px;cursor:pointer;';

      const frame = document.createElement('iframe');
      frame.src = `wallet.html?v=${VERSION}`;
      frame.title = 'GoalFiesta cüzdanı';
      frame.style.cssText = 'width:100%;height:100%;border:0;flex:1;background:#06130d;';

      let bodyOverflow = '';
      function hide() {
        modal.style.display = 'none';
        document.body.style.overflow = bodyOverflow;
      }
      function show() {
        bodyOverflow = document.body.style.overflow;
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        try {
          frame.contentWindow?.postMessage({ type: 'goalfiesta:refresh' }, location.origin);
        } catch {}
      }

      close.addEventListener('click', hide);
      modal.addEventListener('click', (e) => { if (e.target === modal) hide(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.style.display !== 'none') hide(); });
      window.addEventListener('message', (e) => { if (e.origin === location.origin && e.data?.type === 'goalfiesta:close') hide(); });
      window.addEventListener('gf:open-wallet', show);

      bar.append(title, close);
      panel.append(bar, frame);
      modal.append(panel);
      document.body.append(modal);
    }

    const openWallet = () => window.dispatchEvent(new Event('gf:open-wallet'));

    document.querySelectorAll('[data-wallet]').forEach((btn) => {
      if (!btn.dataset.walletBound) {
        btn.dataset.walletBound = '1';
        btn.addEventListener('click', openWallet);
      }
    });

    const nav = document.querySelector('nav.nav') || document.querySelector('nav');
    if (!nav || document.getElementById('gf-wallet-launcher')) return;

    const refBtn = nav.querySelector('button');
    const launcher = document.createElement('button');
    launcher.id = 'gf-wallet-launcher';
    launcher.type = 'button';

    if (refBtn && refBtn.className) {
      launcher.className = refBtn.className.replace(/\bactive\b/g, '').trim();
    }

    launcher.innerHTML = '<span>⚽</span><span>Cüzdan</span>';
    launcher.setAttribute('aria-label', 'Cüzdanı aç');

    if (refBtn) {
      const refStyle = window.getComputedStyle(refBtn);
      launcher.style.display = refStyle.display;
      launcher.style.flexDirection = refStyle.flexDirection;
      launcher.style.alignItems = refStyle.alignItems;
      launcher.style.justifyContent = refStyle.justifyContent;
      launcher.style.fontSize = refStyle.fontSize;
      launcher.style.fontWeight = refStyle.fontWeight;
      launcher.style.padding = refStyle.padding;
      launcher.style.gap = refStyle.gap;

      const refSpans = refBtn.querySelectorAll('span');
      const launcherSpans = launcher.querySelectorAll('span');
      refSpans.forEach((rSpan, i) => {
        if (launcherSpans[i]) {
          const sStyle = window.getComputedStyle(rSpan);
          launcherSpans[i].style.fontSize = sStyle.fontSize;
          launcherSpans[i].style.lineHeight = sStyle.lineHeight;
          launcherSpans[i].style.fontWeight = sStyle.fontWeight;
        }
      });
    }

    launcher.addEventListener('click', openWallet);
    nav.append(launcher);
  }

  // 3. HD STADYUM SAHASI YERLEŞTİRİCİ
  function installScene() {
    if (!document.head || !document.body) return;

    if (!document.getElementById('gf-stadium-style')) {
      const style = document.createElement('style');
      style.id = 'gf-stadium-style';
      style.textContent = STADIUM_CSS;
      document.head.append(style);
    }

    const field = document.querySelector('#play .field');
    if (!field || field.querySelector('.gf-stadium-scene')) return;

    const rankRow = field.querySelector('.rank-row');
    const scoreCard = field.querySelector('#goals')?.closest('.card');
    if (!rankRow || !scoreCard) return;

    const spacer = rankRow.nextElementSibling;
    if (spacer && spacer !== scoreCard && spacer.tagName !== 'STYLE') {
      spacer.remove();
    }

    const scene = document.createElement('div');
    scene.className = 'gf-stadium-scene';
    scene.setAttribute('role', 'img');
    scene.setAttribute('aria-label', 'Neon çizgili HD stadyum sahası, kale ve futbol topu');
    scene.innerHTML = `
      <svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="gf-grass" x2="0" y2="1">
            <stop stop-color="#0d5c30"/>
            <stop offset="0.5" stop-color="#083d1f"/>
            <stop offset="1" stop-color="#03180d"/>
          </linearGradient>
          <filter id="gf-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.8" result="b"/>
            <feMerge>
              <feMergeNode in="b"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <pattern id="gf-net" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M0 0L16 16M16 0L0 16" fill="none" stroke="#ffffff" stroke-opacity=".82" stroke-width="1.4"/>
          </pattern>
        </defs>
        <rect width="800" height="360" fill="url(#gf-grass)"/>
        <path d="M0 80L800 80M0 150L800 150M0 220L800 220M0 290L800 290" stroke="#70ff9e" stroke-opacity=".13" stroke-width="28"/>
        <g fill="none" stroke="#effff6" stroke-width="3" opacity=".92" filter="url(#gf-glow)">
          <path d="M42 360L270 20H530L758 360M130 360L300 20M670 360L500 20"/>
          <path d="M0 335H800M210 130H590M210 130V20M590 130V20"/>
          <ellipse cx="400" cy="250" rx="115" ry="43"/>
        </g>
        <g class="gf-goal-net">
          <path d="M285 118V30H515V118" fill="url(#gf-net)" stroke="#ffffff" stroke-width="7.5" stroke-linejoin="round" filter="url(#gf-glow)"/>
          <path d="M285 118L260 137M515 118L540 137" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>
        </g>
        <path d="M400 24V337M0 180H800" stroke="#eafff3" stroke-opacity=".4" stroke-width="2" stroke-dasharray="8 9"/>
      </svg>
      <div class="gf-stadium-ball" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <defs>
            <radialGradient id="gf-ballshine" cx="32%" cy="25%">
