(async function () {
  if (!window.firebase) {
    await new Promise((resolve) => {
      const s1 = document.createElement('script');
      s1.src = 'https:' + 'https://gstatic.com';
      s1.onload = resolve;
      document.head.appendChild(s1);
    });
    await new Promise((resolve) => {
      const s2 = document.createElement('script');
      s2.src = 'https:' + 'https://gstatic.com';
      s2.onload = resolve;
      document.head.appendChild(s2);
    });
  }

  if (!firebase.apps.length) {
    firebase.initializeApp({
      apiKey: 'AIzaSyAkDBrQd2TT6RmVDDtD30y6MhhJuFPYOsI',
      authDomain: 'https://firebaseapp.com',
      projectId: 'goalfiesta-704ef',
      storageBucket: 'goalfiesta-704ef.firebasestorage.app',
      messagingSenderId: '838534589177',
      appId: '1:838534589177:web:113dc20a40cced326d1028'
    });
  }

  const db = firebase.firestore();
  const tg = window.Telegram && window.Telegram.WebApp;
  const user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
  const UID = user ? String(user.id) : (localStorage.getItem('gf_uid') || 'g_' + Math.random().toString(36).slice(2, 8));
  const UNAME = user ? (user.first_name + (user.username ? ' (@' + user.username + ')' : '')) : 'Kaptan_' + UID.slice(-4);
  const now = new Date();
  const DAILY_CODE = 'GF' + String(now.getDate()).padStart(2, '0') + String(now.getMonth() + 1).padStart(2, '0');
  let leadersText = '';
  const SKINS = new Array(
    { lv: 1, min: 0, icon: '🎁', name: 'Çaylak', bg: 'radial-gradient(circle at 50% 6%, #4a1296, #140736 52%, #050210)', notes: new Array(261, 329, 392), tempo: 650 },
    { lv: 2, min: 2500, icon: '⚽', name: 'Bronz', bg: 'radial-gradient(circle at 50% 6%, #005f99, #0b1d48 52%, #03091a)', notes: new Array(293, 370, 440), tempo: 550 },
    { lv: 3, min: 10000, icon: '🧳', name: 'Gümüş', bg: 'radial-gradient(circle at 50% 6%, #334155, #1e1b4b 52%, #060814)', notes: new Array(329, 392, 494), tempo: 480 },
    { lv: 4, min: 35000, icon: '🏆', name: 'Altın', bg: 'radial-gradient(circle at 50% 6%, #78350f, #2e1065 52%, #090414)', notes: new Array(392, 494, 587), tempo: 420 },
    { lv: 5, min: 100000, icon: '💎', name: 'Elmas', bg: 'radial-gradient(circle at 50% 6%, #065f46, #0f172a 52%, #020617)', notes: new Array(440, 554, 659), tempo: 370 },
    { lv: 6, min: 250000, icon: '👑', name: '8K Galaksi', bg: 'radial-gradient(circle at 50% 6%, #701a75, #311042 45%, #090214)', notes: new Array(523, 659, 784), tempo: 320 }
  );

  function getState() {
    return JSON.parse(localStorage.getItem('gf_8k') || '{}');
  }

  function getCurrentSkin() {
    const coins = getState().c || 0;
    let unlocked = SKINS[0];
    for (const s of SKINS) {
      if (coins >= s.min) unlocked = s;
    }
    const chosen = Number(localStorage.getItem('gf_cs')) || 0;
    return (chosen && chosen <= unlocked.lv) ? SKINS[chosen - 1] : unlocked;
  }

  let audioCtx = null, noteStep = 0, currentTempo = 0, bgmTimer = null;

  function startMusic(ms) {
    if (bgmTimer) clearInterval(bgmTimer);
    currentTempo = ms;
    bgmTimer = setInterval(() => {
      if (getState().sound === false || !audioCtx || audioCtx.state !== 'running') return;
      const skin = getCurrentSkin();
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain(), t = audioCtx.currentTime;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(skin.notes[noteStep++ % skin.notes.length] * 0.5, t);
      gain.gain.setValueAtTime(0.02, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.4);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t); osc.stop(t + 0.4);
    }, ms);
  }

  document.addEventListener('pointerdown', () => {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    if (!bgmTimer) startMusic(getCurrentSkin().tempo);
  }, { once: true });

  function syncUI() {
    if (!document.getElementById('gf-rb-fab')) {
      const rbBtn = document.createElement('button');
      rbBtn.id = 'gf-rb-fab';
      rbBtn.innerHTML = '🧧<br>RedBox';
      rbBtn.style.cssText = 'position:fixed;right:10px;top:46%;z-index:99999;background:linear-gradient(135deg,#d90429,#ff2a6d);border:2px solid #ffd500;color:#fff;padding:9px 11px;border-radius:16px;font-weight:900;font-size:12px;box-shadow:0 0 18px rgba(255,42,109,0.8);cursor:pointer;';
      rbBtn.onclick = () => window.openRB('');
      document.body.appendChild(rbBtn);
    }
    if (!document.getElementById('gf-sk-fab')) {
      const skBtn = document.createElement('button');
      skBtn.id = 'gf-sk-fab';
      skBtn.innerHTML = '✨<br>Lv.1';
      skBtn.style.cssText = 'position:fixed;left:10px;top:46%;z-index:99999;background:rgba(20,10,50,0.92);border:2px solid #00f5a0;color:#00f5a0;padding:9px 11px;border-radius:16px;font-weight:900;font-size:12px;box-shadow:0 0 18px rgba(0,245,160,0.5);cursor:pointer;';
      skBtn.onclick = () => window.openSkins();
      document.body.appendChild(skBtn);
    }
    const skin = getCurrentSkin();
    document.body.style.background = skin.bg;
    const skEl = document.getElementById('gf-sk-fab');
    if (skEl) skEl.innerHTML = `${skin.icon}<br>Lv.${skin.lv}`;
    if (skin.tempo !== currentTempo && bgmTimer) startMusic(skin.tempo);
  }

  setInterval(syncUI, 1000);
  syncUI();
  window.openSkins = function () {
    const coins = getState().c || 0;
    const modal = document.getElementById('modal');
    const inner = document.getElementById('m-in');
    if (!modal || !inner) return;

    inner.innerHTML = `<h3>🎨 Sahne, Ses & Kostüm</h3>` +
      SKINS.map((s) => {
        const unlocked = coins >= s.min;
        return `
          <div class="row" style="margin:6px 0;opacity:${unlocked ? 1 : 0.4}">
            <div class="ic">${s.icon}</div>
            <div class="tx">
              <b>Lv.${s.lv} ${s.name}</b>
              <small>${unlocked ? 'Sahne & Müzik Aktif' : s.min.toLocaleString() + ' ⚽ Gerekli'}</small>
            </div>
            ${unlocked ? `<button onclick="localStorage.setItem('gf_cs','${s.lv}');document.getElementById('modal').classList.remove('on')">Seç</button>` : '🔒'}
          </div>`;
      }).join('') +
      `<button class="cta" onclick="document.getElementById('modal').classList.remove('on')">Kapat</button>`;

    modal.classList.add('on');
  };

  window.openRB = function (prefillCode = '') {
    const modal = document.getElementById('modal');
    const inner = document.getElementById('m-in');
    if (!modal || !inner) return;

    inner.innerHTML = `
      <h3>🧧 GOALFIESTA RedBox</h3>
      <input id="rb-code" placeholder="Kutu Kodu (GF-XXXX)" value="${prefillCode}">
      <button class="cta mint" onclick="claimRB()">🧧 Kutuyu Aç & Coin Kap</button>
      <div style="display:flex;gap:6px;margin-top:8px">
        <input id="rb-amount" type="number" value="1000" placeholder="Toplam Coin">
        <input id="rb-count" type="number" value="5" placeholder="Kişi Sayısı">
      </div>
      <button class="cta" style="background:#d90429" onclick="makeRB()">➕ Kutu Oluştur (+%15 Bonus)</button>
      <button class="cta" style="background:rgba(255,255,255,0.15)" onclick="document.getElementById('modal').classList.remove('on')">Kapat</button>
    `;
    modal.classList.add('on');
  };

  window.makeRB = async function () {
    const total = Number(document.getElementById('rb-amount').value) || 0;
    const count = Number(document.getElementById('rb-count').value) || 0;
    const st = getState();

    if (total < 200 || count < 1 || (st.c || 0) < total) {
      return alert('Yetersiz bakiye (En az 200 ⚽ gerekli)!');
    }

    const code = 'GF-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const bonus = Math.floor(total * 0.15);
    st.c = (st.c || 0) - total + bonus;
    localStorage.setItem('gf_8k', JSON.stringify(st));
    if (typeof up === 'function') up();

    await db.collection('redboxes').doc(code).set({ code, rem: total, cnt: count, users: new Array() });
    await db.collection('chat').add({
      uid: UID,
      name: UNAME,
      text: `🧧 REDBOX PAYLAŞTI! Kod: ${code} (${total} ⚽ / ${count} Kişi)`,
      ts: Date.now()
    });

    alert(`🧧 Kutu Oluşturuldu!\nKod: ${code}\n+${bonus} ⚽ Bonus Eklendi!`);
    document.getElementById('modal').classList.remove('on');
  };

  window.claimRB = async function () {
    const code = (document.getElementById('rb-code').value || '').trim().toUpperCase();
    if (!code) return;

    try {
      let reward = 0;
      await db.runTransaction(async (tx) => {
        const ref = db.collection('redboxes').doc(code);
        const snap = await tx.get(ref);
        if (!snap.exists) throw 'Geçersiz kod!';
        const data = snap.data();
        if (data.cnt <= 0) throw 'Bu kutu tükenmiş!';
        if ((data.users || new Array()).includes(UID)) throw 'Bu kutuyu zaten aldın!';

        reward = data.cnt === 1
          ? data.rem
          : Math.max(1, Math.floor((data.rem / data.cnt) * (0.5 + Math.random())));

        tx.update(ref, {
          rem: data.rem - reward,
          cnt: data.cnt - 1,
          users: (data.users || new Array()).concat(UID)
        });
      });

      const st = getState();
      st.c = (st.c || 0) + reward;
      localStorage.setItem('gf_8k', JSON.stringify(st));
      if (typeof up === 'function') up();

      document.getElementById('modal').classList.remove('on');
      alert(`🧧 Tebrikler! +${reward.toLocaleString()} ⚽ Kazandın!`);
    } catch (err) {
      alert('❌ ' + err);
    }
  };

  window.shareSoc = function (platform) {
    const gameUrl = 'https:' + 'https://github.io';
    const text = `⚽ GOALFIESTA Günlük Şifre: ${DAILY_CODE} (+10.000 ⚽)\n🏆 Liderler:\n${leadersText}\n👇 Oyna:`;
    const shareUrl = platform === 'x'
      ? 'https:' + 'https://twitter.com' + encodeURIComponent(text) + '&url=' + encodeURIComponent(gameUrl)
      : 'https:' + 'https://t.me' + encodeURIComponent(gameUrl) + '&text=' + encodeURIComponent(text);
    window.open(shareUrl, '_blank');
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button, a');
    if (!btn) return;
    const label = (btn.innerText || '').toLowerCase();

    if (label.includes('tiktok') && !label.includes('şifre')) {
      window.open('https:' + 'https://tiktok.com', '_blank');
    } else if (label.includes('twitter') || label.includes('x ')) {
      window.open('https:' + 'https://share.google', '_blank');
    } else if (label.includes('telegram') && !label.includes('duyur')) {
      window.open('https:' + 'https://t.me', '_blank');
    }

    if (label.includes('şifreyi kullan')) {
      const input = document.querySelector('#modal input');
      const code = input ? input.value.trim().toUpperCase() : '';
      const used = JSON.parse(localStorage.getItem('gf_codes') || '{}');
      if (code && !used[code] && (code === DAILY_CODE || code === 'GOAL2026')) {
        used[code] = true;
        localStorage.setItem('gf_codes', JSON.stringify(used));
        const st = getState();
        st.c = (st.c || 0) + 10000;
        localStorage.setItem('gf_8k', JSON.stringify(st));
        if (typeof up === 'function') up();
        alert(`🔑 ${code} Onaylandı! +10.000 ⚽`);
      }
    }
  }, true);

  db.collection('chat').orderBy('ts', 'desc').limit(35).onSnapshot((snap) => {
    const box = document.getElementById('chat-box');
    if (!box) return;
    const msgs = new Array();
    snap.forEach((doc) => msgs.push(doc.data()));
    msgs.reverse();

    box.innerHTML = msgs.map((m) => `
      <div class="msg ${m.uid === UID ? 'me' : ''}">
        <b>${m.name}</b>
        <p data-rb="${m.text || ''}" onclick="const mt=this.dataset.rb.match(/GF-[A-Z0-9]{4}/);if(mt)openRB(mt[0])">
          ${String(m.text || '').replace(/</g, '&lt;')}
        </p>
      </div>`
    ).join('');
    box.scrollTop = box.scrollHeight;
  });

  db.collection('users').orderBy('coins', 'desc').limit(50).onSnapshot((snap) => {
    const list = new Array();
    snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));

    if (list.length) {
      leadersText = list.slice(0, 3).map((x, i) => `${i + 1}. ${x.name}: ${Math.floor(x.coins || 0)} ⚽`).join('\n');
    }

    const lg = document.getElementById('l-lg');
    if (!lg) return;

    lg.innerHTML = `
      <div class="st-box" style="margin-bottom:8px">
        <b>🏆 Canlı Lig • Günlük Şifre: ${DAILY_CODE}</b>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">
          <button class="cta ton" style="margin:0;padding:7px" onclick="shareSoc('tg')">✈️ Telegram Duyur</button>
          <button class="cta" style="margin:0;padding:7px;background:#1da1f2" onclick="shareSoc('x')">𝕏 Twitter Paylaş</button>
        </div>
      </div>` +
      list.map((x, i) => `
        <div class="row" ${x.id === UID ? 'style="border:2px solid var(--g)"' : ''}>
          <div class="ic">#${i + 1}</div>
          <div class="tx">
            <b>${x.name}</b>
            <small>${Math.floor(x.coins || 0).toLocaleString()} ⚽</small>
          </div>
        </div>`
      ).join('');
  });

  setInterval(() => {
    const raw = localStorage.getItem('gf_8k');
    if (!raw) return;
    const st = JSON.parse(raw);
    db.collection('users').doc(UID).set({
      name: UNAME,
      coins: Math.floor(st.c || 0),
      updatedAt: Date.now()
    }, { merge: true }).catch(() => {});
  }, 4000);
})();
