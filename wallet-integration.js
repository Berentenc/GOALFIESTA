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
      --bg-mid: #0a2915;
      --border-green: rgba(58, 173, 98, 0.28);
      --accent-green: #32f07b;
      --accent-dark: #19b856;
      --text-muted: #8cb89c;
      --gold: #f7c04a;
      --gold-border: rgba(247, 192, 74, 0.45);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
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
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    /* Üst Bar */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 16px;
      background: rgba(3, 14, 7, 0.75);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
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
      letter-spacing: 0.6px;
      text-shadow: 0 2px 10px rgba(50, 240, 123, 0.2);
    }

    .header-badges {
      display: flex;
      gap: 8px;
    }

    .badge {
      background: rgba(8, 30, 16, 0.9);
      border: 1px solid var(--border-green);
      padding: 6px 11px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
    }

    .badge.gfc { color: var(--accent-green); }
    .badge.rank { color: var(--gold); border-color: var(--gold-border); }

    /* Ana Konteyner */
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

    .section-title {
      font-size: 18px;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: 8px;
      letter-spacing: -0.2px;
    }

    /* Bakiye Kartı */
    .balance-card {
      background: linear-gradient(180deg, rgba(16, 58, 31, 0.85) 0%, rgba(8, 33, 17, 0.92) 100%);
      border: 1px solid var(--border-green);
      border-radius: 18px;
      padding: 20px 16px;
      text-align: center;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08);
    }

    .balance-label {
      font-size: 11px;
      color: var(--text-muted);
      letter-spacing: 1.4px;
      font-weight: 700;
    }

    .balance-value {
      font-size: 42px;
      font-weight: 800;
      color: var(--accent-green);
      margin: 4px 0;
      letter-spacing: -0.5px;
      text-shadow: 0 0 24px rgba(50, 240, 123, 0.32);
    }

    .balance-sub {
      font-size: 13px;
      color: #c5e3d1;
      font-weight: 500;
    }

    /* Oyun Alanı Kartı */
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
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.06);
    }

    .rank-pill {
      background: linear-gradient(180deg, rgba(44, 42, 20, 0.9) 0%, rgba(26, 28, 15, 0.95) 100%);
      border: 1px solid var(--gold-border);
      color: var(--gold);
      padding: 6px 18px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 700;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    }

    /* HD Saha Çizimi */
    .pitch-visual {
      width: 100%;
      border-radius: 14px;
      overflow: hidden;
      border: 1.5px solid rgba(72, 199, 116, 0.45);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5), 0 0 20px rgba(50, 240, 123, 0.08);
      position: relative;
      cursor: pointer;
    }

    .pitch-visual svg {
      width: 100%;
      height: auto;
      display: block;
    }

    /* Gol Yazısı Animasyonu */
    .goal-popup {
      position: absolute;
      top: 42%;
      left: 50%;
      transform: translate(-50%, -50%) scale(0.5);
      font-size: 24px;
      font-weight: 900;
      color: #ffffff;
      text-shadow: 0 2px 12px #32f07b, 0 0 24px #32f07b;
      opacity: 0;
      pointer-events: none;
      transition: all 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    .goal-popup.show {
      opacity: 1;
      transform: translate(-50%, -85%) scale(1.1);
    }

    /* Şut Kontrol Kutusu */
    .shoot-box {
      width: 100%;
      background: rgba(4, 18, 9, 0.72);
      border: 1px solid var(--border-green);
      border-radius: 14px;
      padding: 14px;
      text-align: center;
    }

    .goal-counter-label {
      font-size: 11px;
      color: var(--text-muted);
      letter-spacing: 1px;
      font-weight: 700;
    }

    .goal-counter-value {
      font-size: 19px;
      font-weight: 800;
      margin: 4px 0 12px 0;
    }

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
      box-shadow: 0 6px 20px rgba(50, 240, 123, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.5);
      transition: transform 0.08s ease, filter 0.15s ease;
    }

    .shoot-btn:active {
      transform: scale(0.95);
      filter: brightness(0.95);
    }

    .energy-text {
      font-size: 13px;
      color: #a8d1b8;
      font-weight: 600;
    }

    /* 5'li Alt Menü */
    .bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(4, 17, 9, 0.94);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-top: 1px solid var(--border-green);
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      padding: 8px 4px calc(8px + env(safe-area-inset-bottom));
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
      transition: color 0.15s ease;
    }

    .nav-item.active { color: var(--accent-green); }
    .nav-item.wallet-tab { color: #ffffff; font-weight: 700; }
    .nav-icon { font-size: 20px; line-height: 1; }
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

      <!-- Yüksek Çözünürlüklü (HD) Vektörel Saha ve Kale -->
      <div class="pitch-visual" onclick="shootBall()">
        <div class="goal-popup" id="goal-popup">+1 GFC ⚽</div>
        <svg viewBox="0 0 680 310" xmlns="http://w3.org">
          <defs>
            <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0d381b"/>
              <stop offset="100%" stop-color="#17592d"/>
            </linearGradient>
            <radialGradient id="stadiumLight" cx="50%" cy="25%" r="65%">
              <stop offset="0%" stop-color="rgba(120, 255, 165, 0.22)"/>
              <stop offset="100%" stop-color="rgba(0, 0, 0, 0)"/>
            </radialGradient>
            <filter id="lineGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur"/>
              <feMerge>
                <feMergeNode in="blur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <radialGradient id="ballGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="70%" stop-color="#e2e8e4"/>
              <stop offset="100%" stop-color="#9aa89f"/>
            </radialGradient>
          </defs>

          <!-- Zemin ve Çim Şeritleri -->
          <rect width="680" height="310" fill="url(#grassGrad)"/>
          <rect y="0" width="680" height="62" fill="rgba(0,0,0,0.14)"/>
          <rect y="124" width="680" height="62" fill="rgba(0,0,0,0.14)"/>
          <rect y="248" width="680" height="62" fill="rgba(0,0,0,0.14)"/>
          <rect width="680" height="310" fill="url(#stadiumLight)"/>

          <!-- Parlak Saha Çizgileri -->
          <g stroke="rgba(255,255,255,0.82)" stroke-width="3" fill="none" filter="url(#lineGlow)">
            <line x1="100" y1="90" x2="580" y2="90"/>
            <line x1="100" y1="90" x2="20" y2="310"/>
