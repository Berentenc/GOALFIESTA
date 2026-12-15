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
  let unlockedBeasts = JSON.parse(localStorage.getItem('gf_unlocked_beasts') || '["rabbit","bee"]');
  let activeAvatar = localStorage.getItem('gf_beast_avatar') || 'default';
  let unlockedAvatars = JSON.parse(localStorage.getItem('gf_unlocked_avatars') || '["default"]');
  let conqueredContinents = JSON.parse(localStorage.getItem('gf_continents') || '[]');
  let myClan = localStorage.getItem('gf_beast_clan') || 'BAĞIMSIZ';
  let activeContinentRaid = null;

  const ALL_BEASTS = [
    { id: 'rabbit', icon: '🐰', name: 'Zırhlı Tavşan', cost: 0,       dmg: 25,  speed: 4.5, hourly: 5000 },
    { id: 'bee',    icon: '🐝', name: 'Katil Arı',     cost: 100000,  dmg: 38,  speed: 5.2, hourly: 12000 },
    { id: 'donkey', icon: '🫏', name: 'Çelik Eşek',    cost: 250000,  dmg: 60,  speed: 3.1, hourly: 25000 },
    { id: 'deer',   icon: '🦌', name: 'Kral Geyik',    cost: 500000,  dmg: 95,  speed: 3.9, hourly: 50000 },
    { id: 'horse',  icon: '🐎', name: 'Süvari Atı',    cost: 900000,  dmg: 140, speed: 4.8, hourly: 90000 },
    { id: 'eagle',  icon: '🦅', name: 'Altın Kartal',  cost: 1500000, dmg: 210, speed: 5.8, hourly: 160000 }
  ];

  const AVATARS = [
    { id: 'default', icon: '🐘', name: 'Klasik Fil',       cost: 0,       bonus: '+0% Güç' },
    { id: 'cyber',   icon: '🤖', name: 'Siber Titan',      cost: 400000,  bonus: '+35% Hasar' },
    { id: 'dragon',  icon: '🐉', name: 'Ejderha Hükümdar', cost: 1200000, bonus: '+85% Hasar' },
    { id: 'phoenix', icon: '🔥', name: 'Anka İmparatoru',  cost: 2500000, bonus: '+180% Hasar' }
  ];

  const CONTINENTS = [
    { id: 'af', name: '🌍 AFRİKA SAVANI',     lvl: 3,  reward: 120000 },
    { id: 'as', name: '🏯 ASYA İMPARATORLUĞU', lvl: 6,  reward: 250000 },
    { id: 'eu', name: '🏰 AVRUPA KALESİ',     lvl: 10, reward: 450000 },
    { id: 'na', name: '🗽 KUZEY AMERİKA',     lvl: 15, reward: 750000 },
    { id: 'sa', name: '🌴 AMAZON ORMANI',     lvl: 20, reward: 1100000 },
    { id: 'oc', name: '🦘 OKYANUSYA ADASI',   lvl: 25, reward: 1600000 },
    { id: 'an', name: '❄️ ANTARKTİKA ZİRVESİ', lvl: 30, reward: 2500000 }
  ];

  function getHourlyIncome() {
    let total = 0;
    unlockedBeasts.forEach(id => {
      const b = ALL_BEASTS.find(x => x.id === id);
      if (b) total += b.hourly;
    });
    return total + (conqueredContinents.length * 40000);
  }

  // Ölümsüz Bulut & Yerel Yedekleme + Ortak Kasa Senkronizasyonu
  function immortalSave() {
    const gfc = parseInt(localStorage.getItem('gf_gfc')) || 0;
    const lvl = parseInt(localStorage.getItem('gf_beast_lvl')) || 1;
    const pwr = (parseInt(localStorage.getItem('gf_beast_power')) || (lvl * 450)) + (unlockedBeasts.length * 650) + (conqueredContinents.length * 1500);
    localStorage.setItem('gf_immortal_backup', JSON.stringify({ uid, uname, gfc, lvl, pwr, unlockedBeasts, activeAvatar, unlockedAvatars, conqueredContinents, myClan, ts: Date.now() }));

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const val = localStorage.getItem(k);
        if (val && val.includes('"c":') && val.includes('"tap":')) {
          const obj = JSON.parse(val);
          if (typeof obj.c === 'number' && obj.c !== gfc) {
            obj.c = Math.max(obj.c, gfc);
            localStorage.setItem(k, JSON.stringify(obj));
            localStorage.setItem('gf_gfc', obj.c);
          }
        }
      }
    } catch (e) {}

    if (db) {
      db.collection('beast_kingdoms').doc(uid).set({
        uid, name: uname, clan: myClan, level: lvl, power: pwr,
        gfc: parseInt(localStorage.getItem('gf_gfc')) || gfc,
        avatar: activeAvatar, unlockedBeasts, unlockedAvatars, conqueredContinents, updatedAt: Date.now()
      }, { merge: true }).catch(() => {});
    }
  }

  async function immortalRestore() {
    if (!db) return;
    try {
      const doc = await db.collection('beast_kingdoms').doc(uid).get();
      if (doc.exists) {
        const d = doc.data();
        const localLvl = parseInt(localStorage.getItem('gf_beast_lvl')) || 1;
        if ((d.level || 1) > localLvl) {
          localStorage.setItem('gf_beast_lvl', d.level);
          localStorage.setItem('gf_beast_power', d.power || d.level * 450);
          if (d.gfc) localStorage.setItem('gf_gfc', Math.max(d.gfc, parseInt(localStorage.getItem('gf_gfc')) || 0));
          if (Array.isArray(d.unlockedBeasts)) { unlockedBeasts = d.unlockedBeasts; localStorage.setItem('gf_unlocked_beasts', JSON.stringify(unlockedBeasts)); }
          if (Array.isArray(d.unlockedAvatars)) { unlockedAvatars = d.unlockedAvatars; localStorage.setItem('gf_unlocked_avatars', JSON.stringify(unlockedAvatars)); }
          if (Array.isArray(d.conqueredContinents)) { conqueredContinents = d.conqueredContinents; localStorage.setItem('gf_continents', JSON.stringify(conqueredContinents)); }
          if (d.avatar) { activeAvatar = d.avatar; localStorage.setItem('gf_beast_avatar', activeAvatar); }
          if (d.clan) { myClan = d.clan; localStorage.setItem('gf_beast_clan', myClan); }
        }
      }
    } catch (e) {}
  }

  // 7/24 Pasif Ganimet Kontrolü
  function checkOfflineLoot() {
    const lastClaim = parseInt(localStorage.getItem('gf_last_loot')) || Date.now();
    const elapsedSec = Math.floor((Date.now() - lastClaim) / 1000);
    if (elapsedSec >= 120) {
      const hours = Math.min(12, elapsedSec / 3600);
      const earned = Math.max(5000, Math.round(getHourlyIncome() * hours));
      const gfc = (parseInt(localStorage.getItem('gf_gfc')) || 0) + earned;
      localStorage.setItem('gf_gfc', gfc);
      localStorage.setItem('gf_last_loot', Date.now());
      immortalSave();
      const uiGfc = document.getElementById('ui-gfc');
      if (uiGfc) uiGfc.innerText = gfc.toLocaleString('tr-TR');

      const toast = document.createElement('div');
      toast.style.cssText = 'position:fixed; top:56px; left:50%; transform:translateX(-50%); z-index:99999; background:linear-gradient(90deg,#f59e0b,#16a34a); color:#fff; padding:8px 16px; border-radius:20px; font-size:11px; font-weight:900; box-shadow:0 4px 20px rgba(0,0,0,0.6); border:1.5px solid #ffd700; text-align:center;';
      toast.innerHTML = `🎁 KOLONİ PASİF GANİMETİ: +${earned.toLocaleString('tr-TR')} GFC!`;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 5000);
    } else if (!localStorage.getItem('gf_last_loot')) {
      localStorage.setItem('gf_last_loot', Date.now());
    }
  }

  // Üst Bara "🦁 İMPARATORLUK" Butonu Ekle (Koloni + 7 Kıta + Klan + P2P Pazar)
  const hud = document.querySelector('.hud');
  if (hud && !document.getElementById('btn-empire')) {
    const empBtn = document.createElement('div');
    empBtn.id = 'btn-empire';
    empBtn.className = 'pill';
    empBtn.style.borderColor = '#ffd700';
    empBtn.style.color = '#ffd700';
    empBtn.innerHTML = '🦁 İMPARATORLUK';
    empBtn.onclick = () => window.openEmpireModal('colony');
    hud.insertBefore(empBtn, hud.children[2]);
  }

  const empModal = document.createElement('div');
  empModal.id = 'empire-modal';
  empModal.className = 'modal';
  empModal.innerHTML = `
    <h2 style="font-size:18px; margin-bottom:4px;">👑 V11 KÜRESEL İMPARATORLUK</h2>
    <div id="emp-sub" style="font-size:11px; color:#4ade80; margin-bottom:8px;">Saatlik Pasif Gelir: +0 GFC/sa</div>
    <div style="display:flex; gap:5px; width:100%; max-width:320px; margin-bottom:10px;">
      <button onclick="openEmpireModal('colony')" style="flex:1; padding:7px 4px; border-radius:10px; border:1px solid #ffd700; background:#142b22; color:#ffd700; font-size:10px; font-weight:900; cursor:pointer;">🐾 KOLONİ</button>
      <button onclick="openEmpireModal('world')"  style="flex:1; padding:7px 4px; border-radius:10px; border:1px solid #38bdf8; background:#0c2d48; color:#38bdf8; font-size:10px; font-weight:900; cursor:pointer;">🌍 7 KITA</button>
      <button onclick="openEmpireModal('clan')"   style="flex:1; padding:7px 4px; border-radius:10px; border:1px solid #f43f5e; background:#3b0d0c; color:#fda4af; font-size:10px; font-weight:900; cursor:pointer;">🛡️ KLAN & PAZAR</button>
    </div>
    <div id="emp-content" style="width:100%; max-width:320px; max-height:270px; overflow-y:auto; text-align:left; margin-bottom:10px;"></div>
    <button class="btn btn-sec" onclick="document.getElementById('empire-modal').style.display='none'">SAVAŞA DÖN ▶</button>
  `;
  document.getElementById('game-box').appendChild(empModal);

  window.openEmpireModal = async (tab = 'colony') => {
    const gfc = parseInt(localStorage.getItem('gf_gfc')) || 0;
    document.getElementById('emp-sub').innerText = `💎 ${gfc.toLocaleString('tr-TR')} GFC • ⚡ Pasif: +${getHourlyIncome().toLocaleString('tr-TR')} GFC/sa`;
    const box = document.getElementById('emp-content');
    let html = '';

    if (tab === 'colony') {
      html += '<div style="font-size:11px; color:#38bdf8; font-weight:900; margin-bottom:5px;">👑 HÜKÜMDAR AVATARLARI</div>';
      AVATARS.forEach(av => {
        const owned = unlockedAvatars.includes(av.id);
        const isAct = activeAvatar === av.id;
        html += `<div style="display:flex; justify-content:space-between; align-items:center; background:#0f241c; padding:7px; border-radius:9px; margin-bottom:5px; border:1px solid ${isAct ? '#ffd700' : '#1e3f31'};">
          <div><span style="font-size:16px;">${av.icon}</span> <b>${av.name}</b> <small style="color:#4ade80;">(${av.bonus})</small></div>
          <button onclick="buyOrEquipAvatar('${av.id}')" style="background:${isAct ? '#22c55e' : '#eab308'}; color:#000; border:none; padding:4px 9px; border-radius:7px; font-size:10px; font-weight:900; cursor:pointer;">${isAct ? 'AKTİF' : (owned ? 'GİY' : (av.cost/1000)+'K')}</button>
        </div>`;
      });
      html += '<div style="font-size:11px; color:#4ade80; font-weight:900; margin:8px 0 5px;">🐾 SAVAŞ KOLONİSİ (7/24 GFC ÜRETİR)</div>';
      ALL_BEASTS.forEach(b => {
        const owned = unlockedBeasts.includes(b.id);
        html += `<div style="display:flex; justify-content:space-between; align-items:center; background:#0f241c; padding:7px; border-radius:9px; margin-bottom:5px; border:1px solid ${owned ? '#22c55e' : '#1e3f31'};">
          <div><span style="font-size:16px;">${b.icon}</span> <b>${b.name}</b><br><small style="color:#ffd700;">+${(b.hourly/1000)}K GFC/sa • Güç: ${b.dmg}</small></div>
          <button onclick="unlockBeast('${b.id}')" style="background:${owned ? '#1e293b' : '#38bdf8'}; color:${owned ? '#4ade80' : '#000'}; border:none; padding:4px 9px; border-radius:7px; font-size:10px; font-weight:900; cursor:pointer;">${owned ? '✅ AKTİF' : (b.cost/1000)+'K'}</button>
        </div>`;
      });
    } else if (tab === 'world') {
      html += '<div style="font-size:11px; color:#38bdf8; font-weight:900; margin-bottom:6px;">🌍 7 KITA FETHİ (Her Kıta +40K GFC/sa Gelir)</div>';
      CONTINENTS.forEach(ct => {
        const done = conqueredContinents.includes(ct.id);
        html += `<div style="display:flex; justify-content:space-between; align-items:center; background:#0b1f30; padding:8px; border-radius:9px; margin-bottom:6px; border:1px solid ${done ? '#ffd700' : '#1e3a5f'};">
          <div><b>${ct.name}</b><br><small style="color:#ffd700;">Ödül: +${(ct.reward/1000)}K GFC • Güç: Lvl ${ct.lvl}</small></div>
          <button onclick="attackContinent('${ct.id}')" style="background:${done ? '#22c55e' : '#ef4444'}; color:#fff; border:none; padding:5px 10px; border-radius:8px; font-size:10px; font-weight:900; cursor:pointer;">${done ? '👑 FETHEDİLDİ' : '⚔️ FETHET'}</button>
        </div>`;
      });
    } else if (tab === 'clan') {
      html += `<div style="background:#162420; padding:8px; border-radius:10px; margin-bottom:8px; border:1px solid #2d4f44;">
        <div style="font-size:11px; color:#ffd700; font-weight:900; margin-bottom:4px;">🛡️ KLANIN: ${myClan}</div>
        <div style="display:flex; gap:5px;">
          <input id="clan-inp" placeholder="Yeni Klan Adı..." maxlength="15" style="flex:1; background:#091510; border:1px solid #38bdf8; color:#fff; padding:5px 8px; border-radius:7px; font-size:11px; outline:none;">
          <button onclick="setMyClan()" style="background:#38bdf8; color:#000; border:none; padding:5px 10px; border-radius:7px; font-size:10px; font-weight:900; cursor:pointer;">KUR</button>
        </div>
      </div>
      <div style="font-size:11px; color:#f43f5e; font-weight:900; margin-bottom:4px;">💬 CANLI KLAN & SAVAŞ TELSİZİ</div>
      <div id="clan-chat-box" style="background:#091510; border:1px solid #1e3f31; border-radius:8px; padding:6px; height:95px; overflow-y:auto; font-size:10px; margin-bottom:6px; color:#cbd5e1;">Yükleniyor...</div>
      <div style="display:flex; gap:5px;">
        <input id="chat-msg-inp" placeholder="Klan mesajı yaz..." maxlength="60" style="flex:1; background:#091510; border:1px solid #285442; color:#fff; padding:5px 8px; border-radius:7px; font-size:11px; outline:none;">
        <button onclick="sendClanMsg()" style="background:#22c55e; color:#000; border:none; padding:5px 10px; border-radius:7px; font-size:10px; font-weight:900; cursor:pointer;">GÖNDER</button>
      </div>`;
    }

    box.innerHTML = html;
    empModal.style.display = 'flex';
    if (tab === 'clan') loadClanChat();
  };

  window.setMyClan = () => {
    const v = document.getElementById('clan-inp')?.value.trim().toUpperCase();
    if (v && v.length >= 2) {
      myClan = v; localStorage.setItem('gf_beast_clan', myClan);
      immortalSave(); window.openEmpireModal('clan');
    }
  };

  async function loadClanChat() {
    const chatBox = document.getElementById('clan-chat-box');
    if (!chatBox) return;
    if (!db) { chatBox.innerHTML = '👑 Sistem: Canlı klan telsizi aktif!'; return; }
    try {
      const snap = await db.collection('beast_chat').orderBy('ts', 'desc').limit(15).get();
      let lines = [];
      snap.forEach(doc => {
        const d = doc.data();
        lines.unshift(`<div><b style="color:#ffd700;">[${d.clan || 'KRAL'}] ${d.name}:</b> ${d.text}</div>`);
      });
      chatBox.innerHTML = lines.length ? lines.join('') : 'Henüz mesaj yok, ilk mesajı sen yaz!';
      chatBox.scrollTop = chatBox.scrollHeight;
    } catch (e) {}
  }

  window.sendClanMsg = async () => {
    const inp = document.getElementById('chat-msg-inp');
    const txt = inp?.value.trim();
    if (!txt || !db) return;
    inp.value = '';
    await db.collection('beast_chat').add({ uid, name: uname, clan: myClan, text: txt, ts: Date.now() }).catch(() => {});
    loadClanChat();
  };

  window.attackContinent = (cid) => {
    const ct = CONTINENTS.find(x => x.id === cid);
    if (!ct) return;
    activeContinentRaid = ct;
    empModal.style.display = 'none';
    const zoneEl = document.getElementById('ui-zone');
    if (zoneEl) zoneEl.innerText = `⚔️ ${ct.name}`;
    if (typeof window.nextLevel === 'function') window.nextLevel();
  };

  window.buyOrEquipAvatar = (id) => {
    const av = AVATARS.find(x => x.id === id);
    let gfc = parseInt(localStorage.getItem('gf_gfc')) || 0;
    if (unlockedAvatars.includes(id)) {
      activeAvatar = id; localStorage.setItem('gf_beast_avatar', id);
    } else if (gfc >= av.cost) {
      gfc -= av.cost; localStorage.setItem('gf_gfc', gfc);
      unlockedAvatars.push(id); activeAvatar = id;
      localStorage.setItem('gf_unlocked_avatars', JSON.stringify(unlockedAvatars));
      localStorage.setItem('gf_beast_avatar', id);
    }
    immortalSave();
    const uiGfc = document.getElementById('ui-gfc');
    if (uiGfc) uiGfc.innerText = gfc.toLocaleString('tr-TR');
    window.openEmpireModal('colony');
  };

  window.unlockBeast = (id) => {
    if (unlockedBeasts.includes(id)) return;
    const b = ALL_BEASTS.find(x => x.id === id);
    let gfc = parseInt(localStorage.getItem('gf_gfc')) || 0;
    if (gfc >= b.cost) {
      gfc -= b.cost; localStorage.setItem('gf_gfc', gfc);
      unlockedBeasts.push(id);
      localStorage.setItem('gf_unlocked_beasts', JSON.stringify(unlockedBeasts));
      immortalSave();
      const uiGfc = document.getElementById('ui-gfc');
      if (uiGfc) uiGfc.innerText = gfc.toLocaleString('tr-TR');
      window.openEmpireModal('colony');
    }
  };

  setInterval(() => {
    const endModal = document.getElementById('end-modal');
    if (activeContinentRaid && endModal && endModal.style.display === 'flex') {
      const title = document.getElementById('m-title')?.innerText || '';
      if (title.includes('👑') || title.includes('FETHEDİLDİ') || title.includes('CONQUERED')) {
        if (!conqueredContinents.includes(activeContinentRaid.id)) {
          conqueredContinents.push(activeContinentRaid.id);
          localStorage.setItem('gf_continents', JSON.stringify(conqueredContinents));
          const gfc = (parseInt(localStorage.getItem('gf_gfc')) || 0) + activeContinentRaid.reward;
          localStorage.setItem('gf_gfc', gfc);
          const uiGfc = document.getElementById('ui-gfc');
          if (uiGfc) uiGfc.innerText = gfc.toLocaleString('tr-TR');
          immortalSave();
        }
        activeContinentRaid = null;
      }
    }
  }, 600);

  const canvas = document.getElementById('c');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const colonyUnits = [];
  const hitEffects = [];
  let colonyTick = 0;

  function drawHDColonyAnimal(u) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(u.x, u.y + 12, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(u.x, u.y);
    ctx.rotate(u.angle);
    const flap = Math.sin(colonyTick * 0.35 + u.phase) * 7;

    if (u.id === 'eagle') {
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, -22 + flap); ctx.lineTo(6, -6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, 22 - flap); ctx.lineTo(6, 6); ctx.fill();
      ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(10, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(13, -3); ctx.lineTo(13, 3); ctx.fill();
    } else if (u.id === 'horse') {
      ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#451a03'; ctx.fillRect(-10, -3, 14, 6);
      ctx.fillStyle = '#9a3412'; ctx.beginPath(); ctx.ellipse(14, 0, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (u.id === 'deer') {
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(14, -14); ctx.moveTo(11, -9); ctx.lineTo(17, -10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 4); ctx.lineTo(14, 14); ctx.moveTo(11, 9); ctx.lineTo(17, 10); ctx.stroke();
      ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
    } else if (u.id === 'bee') {
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath(); ctx.ellipse(-2, -10 + flap*0.5, 6, 10, 0.3, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-2, 10 - flap*0.5, 6, 10, -0.3, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000'; ctx.fillRect(-4, -6, 3, 12); ctx.fillRect(2, -6, 3, 12);
    } else if (u.id === 'donkey') {
      ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 8.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#475569'; ctx.fillRect(6, -11, 5, 8); ctx.fillRect(6, 3, 5, 8);
    } else {
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fda4af'; ctx.fillRect(4, -9, 4, 7); ctx.fillRect(4, 2, 4, 7);
    }
    ctx.restore();
  }

  function spawnColonyWave() {
    if (!canvas || unlockedBeasts.length === 0) return;
    const pickId = unlockedBeasts[Math.floor(Math.random() * unlockedBeasts.length)];
    const spec = ALL_BEASTS.find(x => x.id === pickId) || ALL_BEASTS[0];
    const mult = activeAvatar === 'phoenix' ? 2.8 : (activeAvatar === 'dragon' ? 1.85 : (activeAvatar === 'cyber' ? 1.35 : 1));
    const side = Math.floor(Math.random() * 4);
    const sx = side === 0 ? 10 : side === 1 ? canvas.width - 10 : Math.random() * canvas.width;
    const sy = side === 2 ? 10 : side === 3 ? canvas.height - 10 : Math.random() * canvas.height;
    colonyUnits.push({
      id: spec.id, x: sx, y: sy,
      angle: Math.atan2(canvas.height/2 - sy, canvas.width/2 - sx),
      speed: spec.speed, dmg: Math.round(spec.dmg * mult), life: 220, phase: Math.random() * 6
    });
  }

  function renderColonyOverlay() {
    requestAnimationFrame(renderColonyOverlay);
    if (!ctx || document.getElementById('end-modal')?.style.display === 'flex') return;
    colonyTick++;
    if (colonyTick % 105 === 0 && colonyUnits.length < 10) spawnColonyWave();

    for (let i = colonyUnits.length - 1; i >= 0; i--) {
      const u = colonyUnits[i];
      u.x += Math.cos(u.angle) * u.speed;
      u.y += Math.sin(u.angle) * u.speed;
      u.life--;
      if (u.x < 15 || u.x > canvas.width - 15) u.angle = Math.PI - u.angle;
      if (u.y < 15 || u.y > canvas.height - 15) u.angle = -u.angle;
      drawHDColonyAnimal(u);
      if (colonyTick % 35 === 0) hitEffects.push({ x: u.x, y: u.y - 12, txt: '⚔️-' + u.dmg, life: 22 });
      if (u.life <= 0) colonyUnits.splice(i, 1);
    }

    for (let i = hitEffects.length - 1; i >= 0; i--) {
      const h = hitEffects[i]; h.y -= 1; h.life--;
      ctx.save();
      ctx.fillStyle = '#ffd700'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(h.txt, h.x, h.y);
      ctx.restore();
      if (h.life <= 0) hitEffects.splice(i, 1);
    }

    const av = AVATARS.find(x => x.id === activeAvatar);
    ctx.save();
    ctx.fillStyle = 'rgba(5, 15, 11, 0.78)';
    ctx.beginPath(); ctx.roundRect(10, 10, 175, 24, 12); ctx.fill();
    ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#ffd700'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText(`${av ? av.icon : '🐘'} ${myClan} • 🌍 ${conqueredContinents.length}/7`, 18, 26);
    ctx.restore();
  }
  renderColonyOverlay();

  s2.onload = async () => {
    try {
      const html = await fetch('index.html').then(r => r.text());
      const m = html.match(/firebase\.initializeApp\s*\(\s*(\{[\s\S]*?\})\s*\)/);
      if (m && m[1]) {
        const cfg = Function('return ' + m[1])();
        if (!firebase.apps.length) firebase.initializeApp(cfg);
        db = firebase.firestore();
        await immortalRestore();
        checkOfflineLoot();
        immortalSave();
      }
    } catch (e) {}
  };

  setInterval(immortalSave, 6000);

  window.openRankModal = async () => {
    const modal = document.getElementById('rank-modal');
    const listEl = document.getElementById('rank-list');
    modal.style.display = 'flex';
    listEl.innerHTML = '<div style="text-align:center; padding:12px; color:#38bdf8;">🌍 Canlı Sunucu Yükleniyor...</div>';

    const myLvl = parseInt(localStorage.getItem('gf_beast_lvl')) || 1;
    const myPwr = (parseInt(localStorage.getItem('gf_beast_power')) || (myLvl * 450)) + (unlockedBeasts.length * 650) + (conqueredContinents.length * 1500);

    let list = [
      { uid: 'bot1', name: '👑 @Emperor_Tokyo', clan: 'TOKYO', level: Math.max(42, myLvl + 12), power: Math.max(24500, myPwr + 5500) },
      { uid: 'bot2', name: '🦁 @Sultan_TR', clan: 'OTTOMAN', level: Math.max(31, myLvl + 6), power: Math.max(18200, myPwr + 2400) },
      { uid, name: (AVATARS.find(x=>x.id===activeAvatar)?.icon || '🐘') + ' ' + uname, clan: myClan, level: myLvl, power: myPwr, me: true }
    ];

    if (db) {
      try {
        const snap = await db.collection('beast_kingdoms').orderBy('power', 'desc').limit(50).get();
        if (!snap.empty) {
          list = [];
          snap.forEach(doc => {
            const d = doc.data();
            list.push({ uid: d.uid, name: d.name || 'Kral', clan: d.clan || 'KRAL', level: d.level || 1, power: d.power || 0, me: d.uid === uid });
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
      html += `<div class="rank-row" style="${st}"><span>#${i + 1} [${item.clan}] ${item.name} (Lvl ${item.level})<br><small style="color:#4ade80;">⚔️ ${item.power.toLocaleString('tr-TR')}</small></span>${btn}</div>`;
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
