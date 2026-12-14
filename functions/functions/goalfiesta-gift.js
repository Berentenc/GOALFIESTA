(function () {
  const tg = window.Telegram?.WebApp;
  const user = tg?.initDataUnsafe?.user || { id: Math.floor(Math.random()*99999), first_name: "Taraftar" };

  const GIFTS = [
    { id: "duduk", name: "Altın Düdük", icon: "📣", cost: 100 },
    { id: "ates", name: "Ateş Topu", icon: "🔥", cost: 500 },
    { id: "forma", name: "Efsane Forma", icon: "👕", cost: 1000 },
    { id: "kupa", name: "Şampiyonluk Kupası", icon: "🏆", cost: 5000 }
  ];

  // 1. Tasarım (CSS)
  const style = document.createElement("style");
  style.innerHTML = `
    #gf-gift-fab { position: fixed; bottom: 85px; right: 16px; width: 52px; height: 52px; border-radius: 50%; background: linear-gradient(135deg, #f59e0b, #d97706); box-shadow: 0 4px 15px rgba(245,158,11,0.5); display: flex; align-items: center; justify-content: center; font-size: 26px; cursor: pointer; z-index: 9998; border: 2px solid #fff; }
    #gf-gift-modal { position: fixed; bottom: -100%; left: 0; width: 100%; background: #111827; border-top: 2px solid #f59e0b; border-radius: 20px 20px 0 0; padding: 16px; z-index: 9999; transition: bottom 0.3s ease; color: #fff; font-family: sans-serif; box-sizing: border-box; }
    #gf-gift-modal.open { bottom: 0; }
    .gf-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #374151; padding-bottom: 8px; }
    .gf-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .gf-card { background: #1f2937; border: 1px solid #374151; border-radius: 12px; padding: 12px; text-align: center; cursor: pointer; }
    .gf-icon { font-size: 32px; display: block; margin-bottom: 4px; }
    .gf-price { background: #f59e0b; color: #000; font-weight: bold; font-size: 12px; padding: 3px 8px; border-radius: 10px; display: inline-block; margin-top: 6px; }
    #gf-live-stage { position: fixed; top: 20%; left: 50%; transform: translateX(-50%); pointer-events: none; z-index: 10000; text-align: center; }
    .gf-anim-box { background: rgba(17,24,39,0.92); border: 2px solid #f59e0b; padding: 14px 24px; border-radius: 20px; color: #fff; animation: gfPop 3.5s forwards; box-shadow: 0 0 25px rgba(245,158,11,0.6); }
    @keyframes gfPop { 0% { opacity: 0; transform: scale(0.5); } 15% { opacity: 1; transform: scale(1.1); } 80% { opacity: 1; } 100% { opacity: 0; transform: scale(0.8); } }
  `;
  document.head.appendChild(style);

  // 2. Buton ve Pencereyi Ekle
  const fab = document.createElement("div");
  fab.id = "gf-gift-fab";
  fab.innerHTML = "🎁";
  document.body.appendChild(fab);

  const stage = document.createElement("div");
  stage.id = "gf-live-stage";
  document.body.appendChild(stage);

  const modal = document.createElement("div");
  modal.id = "gf-gift-modal";
  modal.innerHTML = `
    <div class="gf-header">
      <div><strong>🎁 Canlı Taraftar Hediyesi</strong><br><small style="color:#9ca3af">Tüm odaya anında hediye animasyonu gönder</small></div>
      <button id="gf-close" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;">✖</button>
    </div>
    <div class="gf-grid" id="gf-gift-list"></div>
  `;
  document.body.appendChild(modal);

  const listEl = document.getElementById("gf-gift-list");
  GIFTS.forEach(g => {
    const card = document.createElement("div");
    card.className = "gf-card";
    card.innerHTML = `<span class="gf-icon">${g.icon}</span><strong>${g.name}</strong><br><span class="gf-price">💎 ${g.cost} GFC</span>`;
    card.onclick = () => sendGift(g);
    listEl.appendChild(card);
  });

  fab.onclick = () => modal.classList.add("open");
  document.getElementById("gf-close").onclick = () => modal.classList.remove("open");

  // 3. Hediyeyi Mevcut Firebase'e Gönder (Varsa) ve Animasyonu Patlat
  function sendGift(gift) {
    modal.classList.remove("open");
    const eventData = { id: Date.now(), sender: user.first_name, gift };
    
    // Ekranda hemen göster
    showAnimation(eventData.sender, eventData.gift);

    // Eğer sayfada Firebase Firestore aktifse diğer kullanıcılara da anında ilet
    if (window.firebase && firebase.firestore) {
      firebase.firestore().collection("live_gifts").doc("latest").set(eventData).catch(() => {});
    }
  }

  function showAnimation(sender, gift) {
    stage.innerHTML = `<div class="gf-anim-box"><div style="font-size:50px;">${gift.icon}</div><div style="font-weight:bold;color:#f59e0b;margin-top:4px;">${sender}</div><div style="font-size:13px;">${gift.name} gönderdi!</div></div>`;
    setTimeout(() => { stage.innerHTML = ""; }, 3600);
  }

  // 4. Diğer Kullanıcıların Attığı Hediyeleri Canlı Dinle
  let lastId = Date.now();
  setTimeout(() => {
    if (window.firebase && firebase.firestore) {
      firebase.firestore().collection("live_gifts").doc("latest").onSnapshot((doc) => {
        if (doc.exists) {
          const data = doc.data();
          if (data.id > lastId) {
            lastId = data.id;
            showAnimation(data.sender, data.gift);
          }
        }
      });
    }
  }, 2000);
})();
