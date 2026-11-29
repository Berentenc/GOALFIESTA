<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>GOALFIESTA - Altın Gol Sahası</title>
  <script src="https://telegram.org"></script>
  <script src="https://unpkg.com"></script>
  <style>
    :root {
      --bg-dark: #041309;
      --border-green: rgba(58, 173, 98, 0.28);
      --accent-green: #32f07b;
      --text-muted: #8cb89c;
      --gold: #f7c04a;
      --gold-border: rgba(247, 192, 74, 0.45);
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }
    body {
      background: radial-gradient(circle at 50% 20%, #114222 0%, #061c0e 55%, var(--bg-dark) 100%);
      color: #ffffff;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      overflow-x: hidden;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 16px;
      background: rgba(3, 14, 7, 0.85);
      border-bottom: 1px solid var(--border-green);
      position: sticky;
      top: 0;
      z-index: 50;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 800;
      font-size: 16px;
    }
    .header-badges { display: flex; gap: 8px; }
    .badge {
      background: rgba(8, 30, 16, 0.9);
      border: 1px solid var(--border-green);
      padding: 6px 11px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
    }
    .badge.gfc { color: var(--accent-green); }
    .badge.rank { color: var(--gold); border-color: var(--gold-border); }
    .container {
      flex: 1;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding-bottom: 92px;
      max-width: 480px;
      width: 100%;
      margin: 0 auto;
    }
    .section-title { font-size: 18px; font-weight: 800; display: flex; align-items: center; gap: 8px; }
    .balance-card {
      background: linear-gradient(180deg, rgba(16, 58, 31, 0.85) 0%, rgba(8, 33, 17, 0.92) 100%);
      border: 1px solid var(--border-green);
      border-radius: 18px;
      padding: 20px 16px;
      text-align: center;
    }
    .balance-label { font-size: 11px; color: var(--text-muted); letter-spacing: 1.4px; font-weight: 700; }
    .balance-value { font-size: 42px; font-weight: 800; color: var(--accent-green); margin: 4px 0; }
    .balance-sub { font-size: 13px; color: #c5e3d1; }
    .pitch-card {
      background: linear-gradient(180deg, rgba(14, 50, 27, 0.85) 0%, rgba(6, 25, 13, 0.95) 100%);
      border: 1px solid var(--border-green);
      border-radius: 18px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      flex: 1;
      justify-content: space-between;
    }
    .rank-pill {
      background: #1c2414;
      border: 1px solid var(--gold-border);
      color: var(--gold);
      padding: 6px 18px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 700;
    }
    .pitch-visual {
      width: 100%;
      border-radius: 14px;
      overflow: hidden;
      border: 1.5px solid rgba(72, 199, 116, 0.45);
      position: relative;
      cursor: pointer;
    }
    .pitch-visual svg { width: 100%; height: auto; display: block; }
    .goal-popup {
      position: absolute;
      top: 42%;
      left: 50%;
      transform: translate(-50%, -50%) scale(0.5);
      font-size: 24px;
      font-weight: 900;
      color: #ffffff;
      text-shadow: 0 2px 12px #32f07b;
      opacity: 0;
      pointer-events: none;
      transition: all 0.35s ease;
    }
    .goal-popup.show { opacity: 1; transform: translate(-50%, -85%) scale(1.1); }
    .shoot-box {
      width: 100%;
      background: rgba(4, 18, 9, 0.72);
      border: 1px solid var(--border-green);
      border-radius: 14px;
      padding: 14px;
      text-align: center;
    }
    .goal-counter-label { font-size: 11px; color: var(--text-muted); letter-spacing: 1px; font-weight: 700; }
    .goal-counter-value { font-size: 19px; font-weight: 800; margin: 4px 0 12px 0; }
    .shoot-btn {
      background: linear-gradient(180deg, #57ff96 0%, #27d167 100%);
      color: #031a0b;
      border: none;
      border-radius: 12px;
      padding: 13px 32px;
      font-size: 15px;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .shoot-btn:active { transform: scale(0.95); }
    .energy-text { font-size: 13px; color: #a8d1b8; font-weight: 600; }
    .bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: #041109;
      border-top: 1px solid var(--border-green);
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      padding: 8px 4px;
      z-index: 100;
    }
    .nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      color: var(--text-muted);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      padding: 4px 0;
    }
    .nav-item.active { color: var(--accent-green); }
    .nav-item.wallet-tab { color: #ffffff; font-weight: 700; }
    .nav-icon { font-size: 20px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">⚽ GOALFIESTA</div>
    <div class="header-badges">
      <div class="badge gfc" id="top-gfc">56.658 GFC</div>
      <div class="badge rank">👑 Efsane</div>
    </div>
  </div>

  <div class="container">
    <div class="section-title">⚽ Altın Gol Sahası</div>
    <div class="balance-card">
      <div class="balance-label">GFC BAKİYESİ</div>
      <div class="balance-value" id="main-gfc">56.658</div>
      <div class="balance-sub">Gol attıkça ödül kazan!</div>
    </div>

    <div class="pitch-card">
      <div class="rank-pill">👑 Efsane</div>
      <div class="pitch-visual" onclick="shootBall()">
        <div class="goal-popup" id="goal-popup">+1 GFC ⚽</div>
        <svg viewBox="0 0 680 310" xmlns="http://w3.org">
          <rect width="680" height="310" fill="#124a25"/>
          <rect y="0" width="680" height="62" fill="rgba(0,0,0,0.14)"/>
          <rect y="124" width="680" height="62" fill="rgba(0,0,0,0.14)"/>
          <rect y="248" width="680" height="62" fill="rgba(0,0,0,0.14)"/>
          <g stroke="rgba(255,255,255,0.82)" stroke-width="3" fill="none">
            <line x1="100" y1="90" x2="580" y2="90"/>
            <line x1="100" y1="90" x2="20" y2="310"/>
            <line x1="580" y1="90" x2="660" y2="310"/>
            <polygon points="170,90 510,90 560,204 120,204"/>
            <polygon points="245,90 435,90 455,138 225,138"/>
            <ellipse cx="340" cy="238" rx="92" ry="34"/>
            <circle cx="340" cy="172" r="4" fill="#ffffff"/>
          </g>
          <g>
            <polygon points="230,22 450,22 435,90 245,90" fill="rgba(255,255,255,0.08)"/>
            <path d="M230 22 L245 90 M255 22 L267 90 M280 22 L289 90 M305 22 L311 90 M330 22 L333 90 M350 22 L347 90 M375 22 L369 90 M400 22 L391 90 M425 22 L413 90 M450 22 L435 90" stroke="rgba(255,255,255,0.32)" stroke-width="1.5"/>
            <path d="M233 38 H447 M237 55 H443 M241 72 H439" stroke="rgba(255,255,255,0.32)" stroke-width="1.5"/>
            <polyline points="230,90 230,22 450,22 450,90" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <g id="ball" style="transition: transform 0.28s ease;">
            <ellipse cx="340" cy="252" rx="24" ry="8" fill="rgba(0,0,0,0.45)"/>
            <circle cx="340" cy="226" r="28" fill="#ffffff" stroke="#1a241e" stroke-width="2"/>
            <polygon points="340,211 353,221 348,236 332,236 327,221" fill="#18211b"/>
          </g>
        </svg>
      </div>

      <div class="shoot-box">
        <div class="goal-counter-label">GOL SAYISI</div>
        <div class="goal-counter-value"><span id="goal-count">81</span> / 25</div>
        <button class="shoot-btn" onclick="shootBall()">⚽ Şut çek</button>
      </div>

      <div class="energy-text">Enerji <span id="energy-val">100</span> / 100</div>
    </div>
  </div>

  <nav class="bottom-nav">
    <div class="nav-item active" onclick="selectTab(this)">
      <span class="nav-icon">⚽</span>
      <span>Oyna</span>
    </div>
    <div class="nav-item" onclick="selectTab(this)">
      <span class="nav-icon">⚔️</span>
      <span>Arena</span>
    </div>
    <div class="nav-item" onclick="selectTab(this)">
      <span class="nav-icon">🗣️</span>
      <span>Kulüp</span>
    </div>
    <div class="nav-item" onclick="selectTab(this)">
      <span class="nav-icon">🎁</span>
      <span>Ödüller</span>
    </div>
    <div class="nav-item wallet-tab" onclick="connectTonWallet()">
      <span class="nav-icon">⚽</span>
      <span id="wallet-label">Cüzdan</span>
    </div>
  </nav>

  <script>
    const tg = window.Telegram.WebApp;
    tg.ready();
    tg.expand();
    if (tg.setHeaderColor) tg.setHeaderColor('#041309');

    let state = { gfcBalance: 56658, goals: 81, energy: 100 };

    function loadProgress() {
      const saved = localStorage.getItem('goalfiesta_state');
      if (saved) {
        try { state = Object.assign(state, JSON.parse(saved)); } catch (e) {}
      }
      updateUI();
    }

    function saveProgress() {
      localStorage.setItem('goalfiesta_state', JSON.stringify(state));
      if (tg.CloudStorage) tg.CloudStorage.setItem('goalfiesta_state', JSON.stringify(state));
    }

    function formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    function updateUI() {
