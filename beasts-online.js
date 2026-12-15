(function() {
  const s1 = document.createElement('script');
  s1.src = 'https://gstatic.com';
  const s2 = document.createElement('script');
  s2.src = 'https://gstatic.com';
  document.head.appendChild(s1);
  s1.onload = () => { document.head.appendChild(s2); };

  const tg = window.Telegram?.WebApp;
  const tgUser = tg?.initDataUnsafe?.user;
  const uid = localStorage.getItem('gf_uid') || (tgUser ? String(tgUser.id) : ('user_' + Math.floor(Math.random()*900000+100000)));
  const uname = localStorage.getItem('gf_uname') || (tgUser?.username ? '@' + tgUser.username : (tgUser?.first_name || 'Kral_' + uid.slice(-4)));
  localStorage.setItem('gf_uid', uid);
  localStorage.setItem('gf_uname', uname);

  let db = null;

  function syncSharedWallet() {
    const currentGfc = parseInt(localStorage.getItem('gf_gfc')) || 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const val = localStorage.getItem(k);
        if (val && val.includes('"c":') && val.includes('"tap":')) {
          const obj = JSON.parse(val);
          if (typeof obj.c === 'number' && obj.c !== currentGfc) {
            obj.c = Math.max(obj.c, currentGfc);
            localStorage.setItem(k, JSON.stringify(obj));
            localStorage.setItem('gf_gfc', obj.c);
          }
        }
      }
    } catch (e) {}
  }

  function pushOnlineStats() {
    syncSharedWallet();
    if (!db) return;
    const lvl = parseInt(localStorage.getItem('gf_beast_lvl')) || 1;
    const pwr = parseInt(localStorage.getItem('gf_beast_power')) || (lvl * 450);
    const coins = parseInt(localStorage.getItem('gf_gfc')) || 0;
    db.collection('beast_kingdoms').doc(uid).set({
      uid, name: uname, level: lvl, power: pwr, gfc: coins, updatedAt: Date.now()
    }, { merge: true }).catch(() => {});
  }

  s2.onload = () => {
    fetch('index.html').then(r => r.text()).then(html => {
      const m = html.match(/firebase\.initializeApp\s*\(\s*(\{[\s\S]*?\})\s*\)/);
      if (m && m[1]) {
        const cfg = Function('return ' + m[1])();
        if (!firebase.apps.length) firebase.initializeApp(cfg);
        db = firebase.firestore();
        pushOnlineStats();
      }
    }).catch(() => {});
  };

  setInterval(pushOnlineStats, 8000);

  // Canlı Dünya Sıralaması & Rakip Baskını (PvP Raid)
  window.openRankModal = async () => {
    const modal = document.getElementById('rank-modal');
    const listEl = document.getElementById('rank-list');
    modal.style.display = 'flex';
    listEl.innerHTML = '<div style="text-align:center; padding:12px; color:#38bdf8;">🌍 Canlı Sunucu Yükleniyor...</div>';

    const myLvl = parseInt(localStorage.getItem('gf_beast_lvl')) || 1;
    const myPwr = parseInt(localStorage.getItem('gf_beast_power')) || (myLvl * 450);

    let list = [
      { uid: 'bot1', name: '👑 @Emperor_Tokyo', level: Math.max(42, myLvl + 12), power: Math.max(24500, myPwr + 5500) },
      { uid: 'bot2', name: '🦁 @Sultan_TR', level: Math.max(31, myLvl + 6), power: Math.max(18200, myPwr + 2400) },
      { uid, name: '🐘 ' + uname, level: myLvl, power: myPwr, me: true }
    ];

    if (db) {
      try {
        const snap = await db.collection('beast_kingdoms').orderBy('power', 'desc').limit(50).get();
        if (!snap.empty) {
          list = [];
          snap.forEach(doc => {
            const d = doc.data();
            list.push({ uid: d.uid, name: d.name || 'Kral', level: d.level || 1, power: d.power || 0, me: d.uid === uid });
          });
        }
      } catch (e) {}
    }

    list.sort((a, b) => b.power - a.power);
    let html = '';
    list.forEach((item, i) => {
      const st = item.me ? 'color:#ffd700; font-weight:900;' : 'color:#e2e8f0;';
      const btn = item.me
        ? '<span style="color:#ffd700; font-size:10px;">(SEN)</span>'
        : `<button onclick="launchPvpRaid('${item.name.replace(/'/g, '')}', ${item.level})" style="background:linear-gradient(90deg,#ef4444,#dc2626); color:#fff; border:none; padding:4px 8px; border-radius:8px; font-size:10px; font-weight:900; cursor:pointer;">⚔️ SALDIR</button>`;
      html += `<div class="rank-row" style="${st}"><span>#${i + 1} ${item.name} (Lvl ${item.level})<br><small style="color:#4ade80;">⚔️ ${item.power.toLocaleString('tr-TR')}</small></span>${btn}</div>`;
    });
    listEl.innerHTML = html;
  };

  window.launchPvpRaid = (enemyName, enemyLvl) => {
    document.getElementById('rank-modal').style.display = 'none';
    const zoneEl = document.getElementById('ui-zone');
    if (zoneEl) zoneEl.innerText = `⚔️ BASKIN: ${enemyName} (Lvl ${enemyLvl})`;
    if (typeof window.nextLevel === 'function') window.nextLevel();
  };
})();
