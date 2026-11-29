<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>GOALFIESTA - Altın Gol Sahası</title>
  <!-- Telegram WebApp SDK -->
  <script src="https://telegram.org"></script>
  <style>
    :root {
      --bg-dark: #06180d;
      --card-bg: #0c2b17;
      --border-green: #1d4d2c;
      --accent-green: #2ee573;
      --text-muted: #8cb399;
      --gold: #f5b942;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      user-select: none;
    }

    body {
      background: radial-gradient(circle at center, #0e361c 0%, var(--bg-dark) 100%);
      color: #ffffff;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      overflow-x: hidden;
    }

    /* Üst Bilgi Çubuğu */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 16px;
      background-color: rgba(4, 15, 8, 0.8);
      border-bottom: 1px solid var(--border-green);
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 800;
      font-size: 16px;
      letter-spacing: 0.5px;
    }

    .header-badges {
      display: flex;
      gap: 8px;
    }

    .badge {
      background-color: #092112;
      border: 1px solid var(--border-green);
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
    }

    .badge.gfc {
      color: var(--accent-green);
    }

    .badge.rank {
      color: var(--gold);
    }

    /* Ana İçerik */
    .container {
      flex: 1;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding-bottom: 85px;
    }

    .section-title {
      font-size: 18px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Bakiye Kartı */
    .balance-card {
      background: linear-gradient(180deg, #0f381e 0%, #092413 100%);
      border: 1px solid var(--border-green);
      border-radius: 16px;
      padding: 20px;
      text-align: center;
    }

    .balance-label {
      font-size: 12px;
      color: var(--text-muted);
      letter-spacing: 1px;
      font-weight: 600;
    }

    .balance-value {
      font-size: 40px;
      font-weight: 800;
      color: var(--accent-green);
      margin: 6px 0;
    }

    .balance-sub {
      font-size: 13px;
      color: #c2dfd0;
    }

    /* Oyun Alanı Kartı */
    .pitch-card {
      background: linear-gradient(180deg, #0d3019 0%, #071d0f 100%);
      border: 1px solid var(--border-green);
      border-radius: 16px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      flex: 1;
      justify-content: space-between;
    }

    .rank-pill {
      background-color: #1c2414;
      border: 1px solid #6b5320;
      color: var(--gold);
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 700;
    }

    /* Futbol Sahası ve Kale SVG */
    .pitch-visual {
      width: 100%;
      max-width: 340px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid #28663c;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      position: relative;
      cursor: pointer;
    }

    .pitch-visual svg {
      width: 100%;
      height: auto;
      display: block;
    }

    /* Şut Kontrol Kutusu */
    .shoot-box {
      width: 100%;
      background-color: rgba(5, 20, 11, 0.7);
      border: 1px solid var(--border-green);
      border-radius: 14px;
      padding: 16px;
      text-align: center;
    }

    .goal-counter-label {
      font-size: 11px;
      color: var(--text-muted);
      letter-spacing: 0.8px;
    }

    .goal-counter-value {
      font-size: 18px;
      font-weight: 800;
      margin: 4px 0 12px 0;
    }

    .shoot-btn {
      background: linear-gradient(180deg, #4df58b 0%, #24c962 100%);
      color: #041c0d;
      border: none;
      border-radius: 12px;
      padding: 12px 28px;
      font-size: 15px;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 4px 15px rgba(46, 229, 115, 0.3);
      transition: transform 0.1s ease;
    }

    .shoot-btn:active {
      transform: scale(0.95);
    }

    /* Alt Navigasyon Menüsü (5 Sekme + Cüzdan Eklentisi) */
    .bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background-color: #05140b;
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

    .nav-item.active {
      color: var(--accent-green);
    }

    .nav-item.wallet-tab {
      color: #ffffff;
      font-weight: 700;
    }

    .nav-icon {
      font-size: 20px;
    }
  </style>
</head>
<body>

  <!-- Üst Bar -->
  <div class="header">
    <div class="logo">⚽ GOALFIESTA</div>
    <div class="header-badges">
      <div class="badge gfc" id="top-gfc">56.644 GFC</div>
      <div class="badge rank">👑 Efsane</div>
    </div>
  </div>

  <!-- Ana Ekran -->
  <div class="container">
    <div class="section-title">⚽ Altın Gol Sahası</div>

    <!-- GFC Bakiyesi -->
    <div class="balance-card">
      <div class="balance-label">GFC BAKİYESİ</div>
      <div class="balance-value" id="main-gfc">56.644</div>
      <div class="balance-sub">Gol attıkça ödül kazan!</div>
    </div>

    <!-- Saha & Şut Kartı -->
    <div class="pitch-card">
      <div class="rank-pill">👑 Efsane</div>

      <!-- Eklenti 1: Kale ve Top Çizimi -->
      <div class="pitch-visual" onclick="shootBall()">
        <svg viewBox="0 0 340 160" xmlns="http://w3.org">
          <!-- Çim Şeritleri -->
          <rect width="340" height="160" fill="#134724"/>
          <rect y="0" width="340" height="32" fill="#0f3b1d"/>
          <rect y="64" width="340" height="32" fill="#0f3b1d"/>
          <rect y="128" width="340" height="32" fill="#0f3b1d"/>

          <!-- Saha Çizgileri (Perspektif) -->
          <line x1="50" y1="45" x2="290" y2="45" stroke="rgba(255,255,255,0.6)" stroke-width="2"/>
          <line x1="50" y1="45" x2="10" y2="160" stroke="rgba(255,255,255,0.6)" stroke-width="2"/>
          <line x1="290" y1="45" x2="330" y2="160" stroke="rgba(255,255,255,0.6)" stroke-width="2"/>

          <!-- Ceza Sahası -->
          <polygon points="85,45 255,45 280,105 60,105" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="2"/>

          <!-- Orta Daire / Penaltı Yayı -->
          <ellipse cx="170" cy="122" rx="45" ry="18" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="2"/>

          <!-- Kale Direkleri ve Ağ -->
          <rect x="115" y="10" width="110" height="35" fill="rgba(255,255,255,0.12)" stroke="#ffffff" stroke-width="2.5"/>
          <path d="M115 10 L125 45 M130 10 L138 45 M145 10 L150 45 M160 10 L163 45 M175 10 L175 45 M190 10 L188 45 M205 10 L200 45 M220 10 L213 45" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
          <path d="M115 18 H225 M115 27 H225 M115 36 H225" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>

          <!-- Futbol Topu -->
          <g id="ball" style="transition: transform 0.25s ease;">
            <circle cx="170" cy="112" r="15" fill="#ffffff" stroke="#111" stroke-width="1.5"/>
            <polygon points="170,104 177,109 174,117 166,117 163,109" fill="#1a1a1a"/>
          </g>
        </svg>
      </div>

      <!-- Şut Sayacı ve Buton -->
      <div class="shoot-box">
        <div class="goal-counter-label">GOL SAYISI</div>
        <div class="goal-counter-value"><span id="goal-count">67</span> / 25</div>
        <button class="shoot-btn" onclick="shootBall()">⚽ Şut çek</button>
      </div>
    </div>
  </div>

  <!-- Eklenti 2: Cüzdan Sekmeli 5'li Alt Menü -->
  <nav class="bottom-nav">
    <div class="nav-item active" onclick="selectTab(this, 'Oyna')">
      <span class="nav-icon">⚽</span>
      <span>Oyna</span>
    </div>
    <div class="nav-item" onclick="selectTab(this, 'Arena')">
      <span class="nav-icon">⚔️</span>
      <span>Arena</span>
    </div>
    <div class="nav-item" onclick="selectTab(this, 'Kulüp')">
      <span class="nav-icon">🗣️</span>
      <span>Kulüp</span>
    </div>
    <div class="nav-item" onclick="selectTab(this, 'Ödüller')">
      <span class="nav-icon">🎁</span>
      <span>Ödüller</span>
    </div>
    <div class="nav-item wallet-tab" onclick="openWallet()">
      <span class="nav-icon">⚽</span>
      <span>Cüzdan</span>
    </div>
  </nav>

  <script>
    // Telegram WebApp Başlatma
    const tg = window.Telegram.WebApp;
    tg.expand(); // Tam ekran açılır
    tg.setHeaderColor('#06180d');

    let gfcBalance = 56644;
    let goals = 67;

    function formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    function shootBall() {
      // Telegram titreşim geri bildirimi
      if (tg.HapticFeedback) {
        tg.HapticFeedback.impactOccurred('medium');
      }

      // Top animasyonu (kaleye doğru hareket)
      const ball = document.getElementById('ball');
      ball.style.transform = 'translateY(-78px) scale(0.65)';
      setTimeout(() => {
        ball.style.transform = 'translateY(0) scale(1)';
      }, 300);

      // Değerleri güncelle
      goals += 1;
      gfcBalance += 10;

      document.getElementById('goal-count').innerText = goals;
