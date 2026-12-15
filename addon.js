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
(function(){if(document.getElementById("gf-match-fab"))return;const myName=localStorage.getItem("gf_uname")||"Taraftar",st=document.createElement("style");st.innerHTML="#gf-match-fab{position:fixed;bottom:208px;right:14px;width:50px;height:50px;border-radius:50%;background:linear-gradient(135deg,#10b981,#047857);box-shadow:0 0 20px rgba(16,185,129,.85);display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer;z-index:99990;border:2px solid #fff}#gf-match-modal{position:fixed;bottom:-100%;left:0;width:100%;height:86vh;overflow-y:auto;background:linear-gradient(180deg,#0f172a,#060911);border-top:2px solid #10b981;border-radius:24px 24px 0 0;padding:16px;z-index:99999;transition:bottom .3s ease;color:#fff;font-family:sans-serif;box-sizing:border-box}#gf-match-modal.open{bottom:0}.gfm-nav{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#1e293b;padding:4px;border-radius:12px;margin:10px 0}.gfm-nav-btn{text-align:center;padding:7px 4px;border-radius:9px;font-size:12px;font-weight:800;cursor:pointer;color:#94a3b8}.gfm-nav-btn.active{background:linear-gradient(90deg,#10b981,#059669);color:#fff}.gfm-pills{display:flex;gap:6px;margin:8px 0;overflow-x:auto}.gfm-pill{background:#1e293b;border:1px solid #334155;color:#cbd5e1;padding:6px 12px;border-radius:20px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap}.gfm-pill.active{background:#fbbf24;color:#000}.gfm-card{background:#131c31;border:1px solid #1e293b;border-radius:16px;padding:12px;margin-bottom:10px}.gfm-top{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8;margin-bottom:8px}.gfm-teams{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:13px;margin-bottom:10px}.gfm-score{background:#090d16;border:1px solid #334155;padding:4px 10px;border-radius:10px;color:#fbbf24}.gfm-odds{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.gfm-btn{background:#1e293b;border:1px solid #334155;color:#fff;padding:8px 4px;border-radius:10px;font-size:11px;font-weight:700;cursor:pointer;text-align:center}.gfm-btn.picked{background:#10b981;color:#000}.gfm-gift-mini{background:rgba(251,191,36,.15);border:1px solid #fbbf24;color:#fbbf24;padding:3px 8px;border-radius:8px;font-size:10px;font-weight:800;cursor:pointer}.gfm-row{display:flex;justify-content:space-between;align-items:center;background:#131c31;border:1px solid #1e293b;padding:10px 12px;border-radius:12px;margin-bottom:6px;font-size:12px}";document.head.appendChild(st);const fab=document.createElement("div");fab.id="gf-match-fab";fab.innerHTML="⚽";document.body.appendChild(fab);const modal=document.createElement("div");modal.id="gf-match-modal";modal.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><div><strong style="font-size:15px;color:#10b981">⚽ CANLI ARENA & TAHMİN</strong><div style="font-size:11px;color:#94a3b8">Bakiye: <span id="gfm-bal" style="color:#fbbf24;font-weight:800">0 GFC</span></div></div><button id="gfm-close" style="background:#1e293b;border:1px solid #334155;color:#fff;width:30px;height:30px;border-radius:50%">✖</button></div><div class="gfm-nav"><div class="gfm-nav-btn active" data-v="matches">⚽ Maçlar</div><div class="gfm-nav-btn" data-v="mypicks">🎯 Tahminlerim</div><div class="gfm-nav-btn" data-v="standings">📊 Puan D.</div></div><div id="gfm-v-matches"><div class="gfm-pills" id="gfm-time-tabs"><div class="gfm-pill active" data-t="ALL">🔥 Tümü</div><div class="gfm-pill" data-t="live">🔴 Canlı</div><div class="gfm-pill" data-t="today">📅 Bugün</div></div><div class="gfm-pills" id="gfm-league-tabs"><div class="gfm-pill active" data-l="ALL">🌍 Tüm Ligler</div><div class="gfm-pill" data-l="Süper Lig">🇹🇷 Süper Lig</div><div class="gfm-pill" data-l="Avrupa">🏆 Avrupa</div></div><div id="gfm-list"></div></div><div id="gfm-v-mypicks" style="display:none"><div id="gfm-picks-list"></div></div><div id="gfm-v-standings" style="display:none"><div id="gfm-stand-list"></div></div>';document.body.appendChild(modal);let MATCHES=[{id:"fb1",time:"live",league:"Süper Lig",status:"CANLI 67'",home:"Fenerbahçe",away:"Trabzonspor",score:"2 - 1",o1:1.75,ox:3.40,o2:4.10},{id:"fb2",time:"live",league:"Süper Lig",status:"CANLI 54'",home:"Galatasaray",away:"Beşiktaş",score:"1 - 1",o1:1.90,ox:3.30,o2:3.60},{id:"fb3",time:"today",league:"Avrupa",status:"23:00",home:"Real Madrid",away:"Arsenal",score:"- : -",o1:2.05,ox:3.45,o2:3.20},{id:"fb4",time:"today",league:"Avrupa",status:"23:00",home:"Inter",away:"Bayern Münih",score:"- : -",o1:2.45,ox:3.25,o2:2.65}];async function fetchLive(){try{const urls=[{u:"https://espn.com",lg:"Süper Lig"},{u:"https://espn.com",lg:"Avrupa"}],arr=[];for(const it of urls){const r=await fetch(it.u),d=await r.json();(d.events||[]).forEach(ev=>{const c=ev.competitions?.[0];if(!c)return;const h=c.competitors?.find(x=>x.homeAway==="home"),a=c.competitors?.find(x=>x.homeAway==="away"),s=ev.status?.type?.state;arr.push({id:String(ev.id),time:s==="in"?"live":"today",league:it.lg,status:s==="in"?("CANLI "+(ev.status?.displayClock||"")):(ev.status?.type?.shortDetail||"Bugün"),home:h?.team?.shortDisplayName||"Ev",away:a?.team?.shortDisplayName||"Dep",score:s==="pre"?"- : -":`${h?.score||0} - ${a?.score||0}`,o1:1.95,ox:3.25,o2:3.10})})}if(arr.length)MATCHES=arr}catch(_){}renderM()}let curT="ALL",curL="ALL";const picks=JSON.parse(localStorage.getItem("gf_picks_v2")||"{}"),findGfc=()=>Array.from(document.querySelectorAll("span,div,b")).find(e=>e.children.length===0&&/[\d.,]+\s*GFC/.test(e.textContent)),getGfc=()=>{const e=findGfc();return e?Number(e.textContent.replace(/[^0-9]/g,""))||0:0},addGfc=d=>{const n=Math.max(0,getGfc()+d),e=findGfc();if(e)e.textContent=n.toLocaleString("tr-TR")+" GFC";document.getElementById("gfm-bal").textContent=n.toLocaleString("tr-TR")+" GFC"};function renderM(){const f=MATCHES.filter(m=>(curT==="ALL"||m.time===curT)&&(curL==="ALL"||m.league===curL));document.getElementById("gfm-list").innerHTML=f.length?f.map(m=>{const p=picks[m.id]?.choice;return`<div class="gfm-card"><div class="gfm-top"><span>🏆 ${m.league} • <strong style="color:${m.time==='live'?'#ef4444':'#38bdf8'}">${m.status}</strong></span><button class="gfm-gift-mini" onclick="window.gfMatchGift('${m.home} - ${m.away}')">🎁 Maça Hediye</button></div><div class="gfm-teams"><span>${m.home}</span><span class="gfm-score">${m.score}</span><span>${m.away}</span></div><div class="gfm-odds"><div class="gfm-btn ${p==='1'?'picked':''}" onclick="window.gfPick('${m.id}','1',${m.o1})">MS 1 (${m.o1})</div><div class="gfm-btn ${p==='X'?'picked':''}" onclick="window.gfPick('${m.id}','X',${m.ox})">MS X (${m.ox})</div><div class="gfm-btn ${p==='2'?'picked':''}" onclick="window.gfPick('${m.id}','2',${m.o2})">MS 2 (${m.o2})</div></div></div>`}).join(""):'<div style="text-align:center;color:#64748b;padding:20px">Bu filtrede maç yok.</div>'}window.gfMatchGift=t=>{modal.classList.remove("open");const i=document.getElementById("gf-rec"),gm=document.getElementById("gf-gift-modal");if(i&&gm){i.value=t+" Tribünü";gm.classList.add("open")}};window.gfPick=(id,ch,odd)=>{if(picks[id])return alert("Bu maça zaten tahmin yaptınız!");if(getGfc()<500)return alert("En az 500 GFC gerekiyor!");addGfc(-500);const m=MATCHES.find(x=>x.id===id);picks[id]={match:`${m.home} - ${m.away}`,choice:ch,odd,win:Math.round(500*odd)};localStorage.setItem("gf_picks_v2",JSON.stringify(picks));renderM();if(window.firebase&&firebase.firestore)firebase.firestore().collection("chat").add({user:"⚽ TAHMİN",text:`${myName}, ${m.home} - ${m.away} maçına MS ${ch} (${odd}x) oynadı!`,timestamp:firebase.firestore.FieldValue.serverTimestamp()}).catch(()=>{});alert(`✅ Tahmin Alındı! Olası Kazanç: ${picks[id].win} GFC`)};document.querySelectorAll(".gfm-nav-btn").forEach(b=>b.onclick=function(){document.querySelectorAll(".gfm-nav-btn").forEach(x=>x.classList.remove("active"));this.classList.add("active");const v=this.dataset.v;document.getElementById("gfm-v-matches").style.display=v==="matches"?"block":"none";document.getElementById("gfm-v-mypicks").style.display=v==="mypicks"?"block":"none";document.getElementById("gfm-v-standings").style.display=v==="standings"?"block":"none";if(v==="mypicks"){const a=Object.values(picks).reverse();document.getElementById("gfm-picks-list").innerHTML=a.length?a.map(p=>`<div class="gfm-row"><div><strong>${p.match}</strong><div style="font-size:11px;color:#94a3b8">MS ${p.choice} (${p.odd}x)</div></div><strong style="color:#fbbf24">+${p.win} GFC</strong></div>`).join(""):'<div style="text-align:center;color:#64748b;padding:20px">Henüz tahmin yok.</div>'}if(v==="standings"){document.getElementById("gfm-stand-list").innerHTML=[{n:"Galatasaray",p:41},{n:"Fenerbahçe",p:38},{n:"Samsunspor",p:32},{n:"Beşiktaş",p:29}].map((t,i)=>`<div class="gfm-row"><span><strong>${i+1}.</strong> ${t.n}</span><strong style="color:#fbbf24">${t.p} Puan</strong></div>`).join("")}});document.querySelectorAll("#gfm-time-tabs .gfm-pill").forEach(e=>e.onclick=function(){document.querySelectorAll("#gfm-time-tabs .gfm-pill").forEach(x=>x.classList.remove("active"));this.classList.add("active");curT=this.dataset.t;renderM()});document.querySelectorAll("#gfm-league-tabs .gfm-pill").forEach(e=>e.onclick=function(){document.querySelectorAll("#gfm-league-tabs .gfm-pill").forEach(x=>x.classList.remove("active"));this.classList.add("active");curL=this.dataset.l;renderM()});fab.onclick=()=>{document.getElementById("gfm-bal").textContent=getGfc().toLocaleString("tr-TR")+" GFC";modal.classList.add("open");fetchLive()};document.getElementById("gfm-close").onclick=()=>modal.classList.remove("open")})();
setInterval(()=>{const topGfc=Array.from(document.querySelectorAll("span,div,b")).find(e=>e.children.length===0&&e.getBoundingClientRect().top>0&&e.getBoundingClientRect().top<120&&/[\d.,]+\s*GFC/.test(e.textContent));if(topGfc){const bal=document.getElementById("gfm-bal");if(bal&&bal.textContent!==topGfc.textContent.trim())bal.textContent=topGfc.textContent.trim()}},1000);
(function(){
  if(document.getElementById("gf-ultimate-pack"))return;
  var d=document.createElement("div");d.id="gf-ultimate-pack";document.body.appendChild(d);
  var myName=localStorage.getItem("gf_uname")||"Taraftar";
  var lang=(window.Telegram&&window.Telegram.WebApp&&window.Telegram.WebApp.initDataUnsafe&&window.Telegram.WebApp.initDataUnsafe.user&&window.Telegram.WebApp.initDataUnsafe.user.language_code||navigator.language||"tr").toLowerCase();
  var isEN=!lang.startsWith("tr");

  var snd=function(t){
    try{
      var C=window.AudioContext||window.webkitAudioContext,c=new C(),o=c.createOscillator(),g=c.createGain();
      o.connect(g);g.connect(c.destination);o.type=t==="gift"?"triangle":"sine";
      o.frequency.setValueAtTime(t==="gift"?523:440,c.currentTime);
      o.frequency.exponentialRampToValueAtTime(t==="gift"?1046:880,c.currentTime+0.25);
      g.gain.setValueAtTime(0.15,c.currentTime);g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.3);
      o.start();o.stop(c.currentTime+0.3);
    }catch(e){}
  };
  document.addEventListener("click",function(e){
    if(e.target.closest("#gf-gift-fab,#gf-match-fab,.gf-card,.gfm-btn,.gft-cbtn,.gft-pbtn"))snd(e.target.closest(".gf-card")?"gift":"tap");
  });

  var addTopGfc=function(amt){
    var e=Array.from(document.querySelectorAll("span,div,b")).find(function(x){return x.children.length===0&&x.getBoundingClientRect().top>0&&x.getBoundingClientRect().top<120&&/[\d.,]+\s*GFC/.test(x.textContent)});
    if(e){var cur=Number(e.textContent.replace(/[^0-9]/g,""))||0;e.textContent=(cur+amt).toLocaleString("tr-TR")+" GFC";}
  };

  var st=document.createElement("style");
  st.innerHTML=".gf-badge-bar{display:flex;gap:6px;justify-content:center;margin:8px 0;flex-wrap:wrap}.gf-bdg{background:rgba(251,191,36,.15);border:1px solid #fbbf24;color:#fbbf24;font-size:10px;font-weight:800;padding:3px 8px;border-radius:10px}.gf-stars-box{background:linear-gradient(90deg,#1e1b4b,#312e81);border:1px solid #6366f1;border-radius:12px;padding:10px;margin-top:10px;display:flex;justify-content:space-between;align-items:center}#gf-tribun-bar{background:linear-gradient(135deg,#131c31,#090d16);border:1px solid #334155;border-radius:16px;padding:10px;margin:8px;color:#fff;font-family:sans-serif;box-shadow:0 4px 15px rgba(0,0,0,.5)}.gft-head{display:flex;justify-content:space-between;align-items:center;font-size:11px;margin-bottom:8px}.gft-live-dot{display:inline-block;width:8px;height:8px;background:#10b981;border-radius:50%;margin-right:4px;box-shadow:0 0 8px #10b981}.gft-poll{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px}.gft-pbtn{background:#1e293b;border:1px solid #334155;color:#e2e8f0;padding:6px 4px;border-radius:9px;font-size:10px;font-weight:800;cursor:pointer;text-align:center}.gft-pbtn.voted{background:#fbbf24;color:#000;border-color:#fbbf24}.gft-cheers{display:flex;gap:5px;overflow-x:auto;padding-bottom:2px}.gft-cbtn{background:rgba(16,185,129,.15);border:1px solid #10b981;color:#34d399;padding:4px 9px;border-radius:14px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap}";
  document.head.appendChild(st);

  if(isEN){
    var dict={"CANLI ARENA & TAHMİN":"LIVE ARENA & PREDICTIONS","CANLI TARAFTAR HEDİYESİ":"LIVE FAN GIFT","Maçlar":"Matches","Tahminlerim":"My Picks","Puan D.":"Standings","Tümü":"All","Canlı":"Live","Bugün":"Today","Tüm Ligler":"All Leagues","Avrupa":"Europe","Gönder":"Send","En Cömertler":"Top Gifters","Altın Düdük":"Golden Whistle","Ateş Topu":"Fireball","Efsane Forma":"Legend Jersey","Şampiyonluk Kupası":"Champion Cup","Kral Tacı":"King Crown","8K Stadyum Şovu":"8K Stadium Show","Maça Hediye":"Send Gift","Bakiye:":"Balance:"};
    setInterval(function(){
      document.querySelectorAll("#gf-match-modal *,#gf-gift-modal *").forEach(function(el){if(el.children.length===0&&dict[el.textContent.trim()])el.textContent=dict[el.textContent.trim()]});
      var r=document.getElementById("gf-rec");if(r)r.placeholder="Receiver Name (Leave blank for All)";
    },800);
  }

  var now=Date.now(),lastClaim=Number(localStorage.getItem("gf_daily_claim")||0);
  if(now-lastClaim>86400000){
    var b=document.createElement("div");
    b.style.cssText="position:fixed;top:52px;left:50%;transform:translateX(-50%);background:linear-gradient(90deg,#f59e0b,#d97706);color:#000;padding:8px 16px;border-radius:20px;font-size:12px;font-weight:800;z-index:99995;box-shadow:0 4px 15px rgba(245,158,11,.6);cursor:pointer;white-space:nowrap";
    b.innerHTML=isEN?"🎁 Daily Bonus Ready! (+2,500 GFC)":"🎁 Günlük Giriş Ödülü Hazır! (+2.500 GFC Al)";
    b.onclick=function(){
      localStorage.setItem("gf_daily_claim",String(Date.now()));addTopGfc(2500);
      b.innerHTML=isEN?"✅ +2,500 GFC Added!":"✅ +2.500 GFC Hesabına Eklendi!";
      setTimeout(function(){b.remove()},2200);
    };
    document.body.appendChild(b);
  }

  function sendQuick(txt){
    if(window.firebase&&firebase.firestore)firebase.firestore().collection("chat").add({user:"📣 "+myName,text:txt,timestamp:firebase.firestore.FieldValue.serverTimestamp()}).catch(function(){});
    var inp=Array.from(document.querySelectorAll("input")).find(function(i){return i.offsetParent!==null&&/mesaj|yaz|sohbet|message/i.test(i.placeholder||"")});
    if(inp){inp.value=txt;inp.dispatchEvent(new Event("input",{bubbles:true}));var btn=inp.parentElement&&inp.parentElement.querySelector("button");if(btn)btn.click();}
  }

  setTimeout(function(){
    var mTop=document.querySelector("#gf-gift-modal .gf-top-bar");
    if(mTop&&!document.querySelector(".gf-badge-bar")){
      var pts=JSON.parse(localStorage.getItem("gf_picks_v2")||"{}"),cnt=Object.keys(pts).length,bdg=cnt>=5?"👑 Efsane Kahin":cnt>=1?"⚽ Aktif Tahminci":"🌟 Yeni Taraftar";
      var b=document.createElement("div");b.className="gf-badge-bar";
      b.innerHTML='<span class="gf-bdg">'+bdg+'</span><span class="gf-bdg">💎 VIP Üye</span><span class="gf-bdg">🎯 '+cnt+' Tahmin</span>';
      mTop.after(b);
    }
    var vSend=document.getElementById("v-send");
    if(vSend&&!document.getElementById("gf-buy-star")){
      var sb=document.createElement("div");sb.className="gf-stars-box";
      sb.innerHTML='<div><strong style="font-size:12px;color:#a5b4fc">⭐ Telegram Stars Paketi</strong><div style="font-size:10px;color:#cbd5e1">50 Stars = +25.000 GFC Anında</div></div><button id="gf-buy-star" style="background:#6366f1;color:#fff;border:none;padding:6px 10px;border-radius:8px;font-size:11px;font-weight:800;cursor:pointer">⭐ 50 Stars</button>';
      vSend.appendChild(sb);
      document.getElementById("gf-buy-star").onclick=function(){
        var tg=window.Telegram&&window.Telegram.WebApp;
        if(tg&&tg.showAlert)tg.showAlert("⭐ Telegram Stars mağazası aktif!");else alert("⭐ Telegram Stars Paketi aktif!");
      };
    }
    var lTabs=document.getElementById("gfm-league-tabs");
    if(lTabs&&!document.getElementById("gfm-world-btn")){
      var wb=document.createElement("div");wb.id="gfm-world-btn";wb.className="gfm-pill";wb.textContent=isEN?"🌐 Premier / LaLiga":"🌐 Dünya Ligleri";
      lTabs.appendChild(wb);
      wb.onclick=async function(){
        document.querySelectorAll("#gfm-league-tabs .gfm-pill").forEach(function(x){x.classList.remove("active")});this.classList.add("active");
        var list=document.getElementById("gfm-list");list.innerHTML='<div style="text-align:center;color:#94a3b8;padding:20px">🌐 Yükleniyor...</div>';
        try{
          var base="https://espn.com",urls=[base+"eng.1/scoreboard",base+"esp.1/scoreboard",base+"ita.1/scoreboard"],html="";
          for(var k=0;k<urls.length;k++){
            var r=await fetch(urls[k]),j=await r.json(),lgName=(j.leagues&&j.leagues[0]&&j.leagues[0].abbreviation)||"World";
            (j.events||[]).slice(0,5).forEach(function(ev){
              var c=ev.competitions&&ev.competitions[0];if(!c)return;
              var h=c.competitors&&c.competitors.find(function(x){return x.homeAway==="home"}),a=c.competitors&&c.competitors.find(function(x){return x.homeAway==="away"});
              var st=ev.status&&ev.status.type&&ev.status.type.state,sc=st==="pre"?"- : -":((h&&h.score||0)+" - "+(a&&a.score||0));
              var tm=st==="in"?("CANLI "+(ev.status.displayClock||"")):(ev.status&&ev.status.type&&ev.status.type.shortDetail||"Bugün");
              var hn=(h&&h.team&&h.team.shortDisplayName)||"Home",an=(a&&a.team&&a.team.shortDisplayName)||"Away";
              html+='<div class="gfm-card"><div class="gfm-top"><span>🌐 '+lgName+' • <strong style="color:'+(st==="in"?"#ef4444":"#38bdf8")+'">'+tm+'</strong></span><button class="gfm-gift-mini" onclick="window.gfMatchGift(\''+hn+' - '+an+'\')">🎁 Maça Hediye</button></div><div class="gfm-teams"><span>'+hn+'</span><span class="gfm-score">'+sc+'</span><span>'+an+'</span></div><div class="gfm-odds"><div class="gfm-btn" onclick="window.gfPick(\''+ev.id+'\',\'1\',1.95)">MS 1 (1.95)</div><div class="gfm-btn" onclick="window.gfPick(\''+ev.id+'\',\'X\',3.25)">MS X (3.25)</div><div class="gfm-btn" onclick="window.gfPick(\''+ev.id+'\',\'2\',3.10)">MS 2 (3.10)</div></div></div>';
            });
          }
          list.innerHTML=html||'<div style="text-align:center;color:#64748b;padding:20px">Şu an aktif dünya maçı yok.</div>';
        }catch(err){list.innerHTML='<div style="text-align:center;color:#64748b;padding:20px">Bağlantı hatası.</div>';}
      };
    }
  },1500);

  setInterval(function(){
    var chatInputs=Array.from(document.querySelectorAll("input")).filter(function(i){return i.offsetParent!==null&&/mesaj|yaz|sohbet|message/i.test(i.placeholder||"")});
    if(!chatInputs.length){var old=document.getElementById("gf-tribun-bar");if(old)old.remove();return;}
    if(document.getElementById("gf-tribun-bar"))return;
    var bar=document.createElement("div");bar.id="gf-tribun-bar";var voted=localStorage.getItem("gf_poll_v1");
    bar.innerHTML='<div class="gft-head"><span><span class="gft-live-dot"></span><strong style="color:#10b981" id="gft-online">18 Taraftar Tribünde</strong></span><button id="gft-quick-gift" style="background:#f59e0b;color:#000;border:none;padding:3px 8px;border-radius:8px;font-size:10px;font-weight:800;cursor:pointer">🎁 Hediye At</button></div><div style="font-size:11px;color:#cbd5e1;margin-bottom:5px;font-weight:700">📊 Günün Derbi Anketi (Oy Ver +100 GFC Kazan):</div><div class="gft-poll"><div class="gft-pbtn '+(voted==="1"?"voted":"")+'" data-v="1">🏠 Ev Sahibi (%54)</div><div class="gft-pbtn '+(voted==="X"?"voted":"")+'" data-v="X">🤝 Berabere (%19)</div><div class="gft-pbtn '+(voted==="2"?"voted":"")+'" data-v="2">✈️ Deplasman (%27)</div></div><div class="gft-cheers"><div class="gft-cbtn">⚽ GOOOOOL!</div><div class="gft-cbtn">🔥 ŞAMPİYON!</div><div class="gft-cbtn">💎 KASA PATLADI</div><div class="gft-cbtn">👏 HELAL OLSUN</div><div class="gft-cbtn">😱 YOK ARTIK!</div></div>';
    var container=chatInputs[0].closest("div[class*='chat'],div[id*='chat']")||(chatInputs[0].parentElement&&chatInputs[0].parentElement.parentElement);
    if(container)container.prepend(bar);
    document.getElementById("gft-quick-gift").onclick=function(){var gm=document.getElementById("gf-gift-modal");if(gm)gm.classList.add("open")};
    bar.querySelectorAll(".gft-cbtn").forEach(function(b){b.onclick=function(){sendQuick(b.textContent)}});
    bar.querySelectorAll(".gft-pbtn").forEach(function(b){b.onclick=function(){
      if(localStorage.getItem("gf_poll_v1"))return;localStorage.setItem("gf_poll_v1",this.dataset.v);
      bar.querySelectorAll(".gft-pbtn").forEach(function(x){x.classList.remove("voted")});this.classList.add("voted");
      addTopGfc(100);sendQuick("📊 Derbi anketinde oyumu kullandım: "+this.textContent);
    }});
    if(window.firebase&&firebase.firestore){
      firebase.firestore().collection("online_users").where("lastSeen",">",Date.now()-180000).get().then(function(s){
        var el=document.getElementById("gft-online");if(el)el.textContent=Math.max(12,s.size+11)+" Taraftar Tribünde";
      }).catch(function(){});
    }
  },1000);

  setInterval(function(){
    var uid=localStorage.getItem("gf_uid"),uname=localStorage.getItem("gf_uname");
    if(uid&&window.firebase&&firebase.firestore)firebase.firestore().collection("online_users").doc(uid).set({name:uname||"Taraftar",lastSeen:Date.now()},{merge:true}).catch(function(){});
  },45000);
})();
/* GOOGLE CLEAN UI - OTOMATİK BUTON DÜZENLEYİCİ */
(function() {
  function applyCleanGamesUI() {
    document.querySelectorAll('div').forEach(el => {
      const txt = (el.innerText || '').trim();
      if ((txt === 'ARENA' || txt === 'BEAST KINGS') && el.style.position === 'fixed') {
        el.style.display = 'none';
      }
    });

    if (document.getElementById('gf-clean-fab')) return;

    const fab = document.createElement('div');
    fab.id = 'gf-clean-fab';
    fab.innerHTML = '<span>🎮</span><span>Oyunlar</span>';
    fab.style.cssText = 'position:fixed; bottom:84px; left:14px; z-index:99999; background:rgba(15,23,32,0.94); backdrop-filter:blur(10px); color:#f8fafc; padding:9px 15px; border-radius:999px; font-family:-apple-system,sans-serif; font-size:12px; font-weight:700; border:1px solid rgba(255,255,255,0.16); box-shadow:0 4px 16px rgba(0,0,0,0.45); cursor:pointer; display:flex; align-items:center; gap:6px;';

    const sheet = document.createElement('div');
    sheet.id = 'gf-clean-sheet';
    sheet.style.cssText = 'display:none; position:fixed; inset:0; z-index:100000; background:rgba(5,8,15,0.82); backdrop-filter:blur(8px); align-items:flex-end; justify-content:center; padding:16px;';
    sheet.innerHTML = `
      <div style="width:100%; max-width:360px; background:#111827; border:1px solid rgba(255,255,255,0.12); border-radius:24px; padding:18px; font-family:-apple-system,sans-serif; color:#fff; margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <span style="font-size:16px; font-weight:700;">Oyun Seçin</span>
          <span id="gf-sheet-close" style="background:rgba(255,255,255,0.1); width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:13px; cursor:pointer;">✕</span>
        </div>
        <div onclick="window.location.href='kingofbeasts.html'" style="display:flex; align-items:center; justify-content:space-between; background:#16202c; padding:14px; border-radius:16px; margin-bottom:10px; border:1px solid rgba(255,255,255,0.08); cursor:pointer;">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="font-size:26px;">👑</span>
            <div><div style="font-size:14px; font-weight:700;">King of Beasts</div><div style="font-size:11px; color:#94a3b8;">Hayvan Ordusu & 7 Kıta Fethi</div></div>
          </div>
          <span style="color:#38bdf8; font-size:13px; font-weight:700;">Oyna ›</span>
        </div>
        <div onclick="window.location.href='arena.html'" style="display:flex; align-items:center; justify-content:space-between; background:#16202c; padding:14px; border-radius:16px; border:1px solid rgba(255,255,255,0.08); cursor:pointer;">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="font-size:26px;">⚔️</span>
            <div><div style="font-size:14px; font-weight:700;">Mecha Arena</div><div style="font-size:11px; color:#94a3b8;">Siber Robot & Boss Savaşı</div></div>
          </div>
          <span style="color:#38bdf8; font-size:13px; font-weight:700;">Oyna ›</span>
        </div>
      </div>
    `;

    fab.onclick = () => { sheet.style.display = 'flex'; };
    sheet.onclick = (e) => { if (e.target === sheet || e.target.id === 'gf-sheet-close') sheet.style.display = 'none'; };

    document.body.appendChild(fab);
    document.body.appendChild(sheet);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyCleanGamesUI);
  } else {
    applyCleanGamesUI();
  }
  setTimeout(applyCleanGamesUI, 600);
})();
setInterval(() => {
  document.querySelectorAll('div[onclick*="arena.html"], div[onclick*="kingofbeasts.html"]').forEach(e => { if (e.style.position === 'fixed') e.style.display = 'none'; });
}, 400);
