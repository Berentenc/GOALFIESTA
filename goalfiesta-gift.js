(function () {
  const tg = window.Telegram?.WebApp;
  const currentUser = tg?.initDataUnsafe?.user || {
    id: "user_" + Math.floor(Math.random() * 99999),
    first_name: "Taraftar"
  };

  const GIFTS = [
    { id: "duduk", name: "Altın Düdük", icon: "📣", cost: 100, color: "#fbbf24" },
    { id: "ates", name: "Ateş Topu", icon: "🔥", cost: 500, color: "#f97316" },
    { id: "forma", name: "Efsane Forma", icon: "👕", cost: 1000, color: "#3b82f6" },
    { id: "kupa", name: "Şampiyonluk Kupası", icon: "🏆", cost: 5000, color: "#eab308" }
  ];

  const style = document.createElement("style");
  style.innerHTML = `
    #gf-gift-fab { position: fixed; bottom: 88px; right: 16px; width: 54px; height: 54px; border-radius: 50%; background: linear-gradient(135deg, #f59e0b, #b45309); box-shadow: 0 4px 18px rgba(245,158,11,0.6); display: flex; align-items: center; justify-content: center; font-size: 26px; cursor: pointer; z-index: 9998; border: 2px solid #fff; transition: transform 0.2s; }
    #gf-gift-fab:active { transform: scale(0.92); }
    #gf-gift-modal { position: fixed; bottom: -100%; left: 0; width: 100%; background: #0f172a; border-top: 2px solid #f59e0b; border-radius: 22px 22px 0 0; padding: 16px; z-index: 9999; transition: bottom 0.3s ease; color: #fff; font-family: system-ui, sans-serif; box-sizing: border-box; box-shadow: 0 -10px 30px rgba(0,0,0,0.8); }
    #gf-gift-modal.open { bottom: 0; }
    .gf-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #1e293b; padding-bottom: 10px; }
    .gf-target-box { margin-bottom: 12px; display: flex; gap: 8px; }
    .gf-input { flex: 1; background: #1e293b; border: 1px solid #334155; color: #fff; padding: 8px 12px; border-radius: 10px; font-size: 13px; outline: none; }
    .gf-input:focus { border-color: #f59e0b; }
    .gf-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .gf-card { background: #1e293b; border: 1px solid #334155; border-radius: 14px; padding: 12px; text-align: center; cursor: pointer; transition: 0.2s; }
    .gf-card:active { transform: scale(0.96); border-color: #f59e0b; }
    .gf-icon { font-size: 34px; display: block; margin-bottom: 4px; }
    .gf-price { background: linear-gradient(90deg, #f59e0b, #d97706); color: #000; font-weight: 800; font-size: 12px; padding: 4px 10px; border-radius: 12px; display: inline-block; margin-top: 6px; }
    #gf-live-stage { position: fixed; top: 18%; left: 50%; transform: translateX(-50%); pointer-events: none; z-index: 10000; text-align: center; width: 90%; max-width: 340px; }
    .gf-anim-box { background: rgba(15, 23, 42, 0.94); border: 2px solid #f59e0b; padding: 16px 20px; border-radius: 22px; color: #fff; animation: gfPop 3.8s forwards; box-shadow: 0 0 30px rgba(245,158,11,0.7); }
    .gf-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); background: #ef4444; color: #fff; padding: 10px 18px; border-radius: 12px; font-size: 13px; font-weight: bold; z-index: 10001; box-shadow: 0 4px 12px rgba(0,0,0,0.4); }
    @keyframes gfPop { 0% { opacity: 0; transform: scale(0.4) translateY(20px); } 12% { opacity: 1; transform: scale(1.08) translateY(0); } 82% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(0.85) translateY(-25px); } }
  `;
  document.head.appendChild(style);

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
      <div>
        <strong style="font-size:15px;">🎁 Canlı Taraftar Hediyesi</strong>
        <div style="font-size:11px;color:#94a3b8;">Bakiye: <span id="gf-bal-display" style="color:#fbbf24;font-weight:bold;">Yükleniyor...</span></div>
      </div>
      <button id="gf-close" style="background:none;border:none;color:#94a3b8;font-size:22px;cursor:pointer;">✖</button>
    </div>
    <div class="gf-target-box">
      <input type="text" id="gf-receiver" class="gf-input" placeholder="Kime? (Boş bırakılırsa Tüm Odaya)" />
    </div>
    <div class="gf-grid" id="gf-gift-list"></div>
  `;
  document.body.appendChild(modal);

  const listEl = document.getElementById("gf-gift-list");
  GIFTS.forEach(g => {
    const card = document.createElement("div");
    card.className = "gf-card";
    card.innerHTML = `
      <span class="gf-icon">${g.icon}</span>
      <strong style="font-size:13px;">${g.name}</strong><br>
      <span class="gf-price">💎 ${g.cost} GFC</span>
    `;
    card.onclick = () => handleSendGift(g);
    listEl.appendChild(card);
  });

  function getBalance() {
    if (typeof window.score === "number") return window.score;
    if (typeof window.points === "number") return window.points;
    const saved = localStorage.getItem("score") || localStorage.getItem("gfc_points") || localStorage.getItem("points");
    return saved !== null ? Number(saved) : 10000;
  }

  function setBalance(newVal) {
    if (typeof window.score === "number") window.score = newVal;
    if (typeof window.points === "number") window.points = newVal;
    localStorage.setItem("score", newVal);
    localStorage.setItem("gfc_points", newVal);
    document.getElementById("gf-bal-display").innerText = newVal.toLocaleString() + " GFC";
  }

  fab.onclick = () => {
    document.getElementById("gf-bal-display").innerText = getBalance().toLocaleString() + " GFC";
    modal.classList.add("open");
  };
  document.getElementById("gf-close").onclick = () => modal.classList.remove("open");

  function showToast(msg) {
    const t = document.createElement("div");
    t.className = "gf-toast";
    t.innerText = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2500);
  }

  function handleSendGift(gift) {
    const currentBal = getBalance();
    if (currentBal < gift.cost) {
      showToast("⚠️ Yetersiz GFC Puanı! Kasa açarak puan toplayın.");
      return;
    }

    setBalance(currentBal - gift.cost);
    modal.classList.remove("open");

    const receiverInput = document.getElementById("gf-receiver").value.trim();
    const receiverName = receiverInput || "Tüm Tribüne";

    const eventData = {
      id: Date.now(),
      sender: currentUser.first_name,
      receiver: receiverName,
      gift: gift
    };

    playGiftAnimation(eventData);

    if (window.firebase && firebase.firestore) {
      const db = firebase.firestore();
      db.collection("live_gifts").doc("latest").set(eventData).catch(() => {});
      db.collection("gift_stats").doc(String(currentUser.id)).set({
        name: currentUser.first_name,
        sentTotal: firebase.firestore.FieldValue.increment(gift.cost)
      }, { merge: true }).catch(() => {});
    }
  }

  function playGiftAnimation(data) {
    if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred("success");
    stage.innerHTML = `
      <div class="gf-anim-box" style="border-color:${data.gift.color || '#f59e0b'}">
        <div style="font-size:54px;line-height:1.1;">${data.gift.icon}</div>
        <div style="font-weight:800;color:#fbbf24;font-size:15px;margin-top:6px;">
          ${data.sender} ➔ ${data.receiver}
        </div>
        <div style="font-size:13px;color:#e2e8f0;margin-top:2px;">
          <strong>${data.gift.name}</strong> gönderdi! (💎 ${data.gift.cost})
        </div>
      </div>
    `;
    setTimeout(() => { stage.innerHTML = ""; }, 3900);
  }

  let lastSeenId = Date.now();
  setTimeout(() => {
    if (window.firebase && firebase.firestore) {
      firebase.firestore().collection("live_gifts").doc("latest").onSnapshot((doc) => {
        if (doc.exists) {
          const data = doc.data();
          if (data.id > lastSeenId) {
            lastSeenId = data.id;
            playGiftAnimation(data);
          }
        }
      });
    }
  }, 1500);
})();
