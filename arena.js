const canvas = document.getElementById('arena');
const ctx = canvas.getContext('2d');
let W = 360, H = 500, level = parseInt(localStorage.getItem('gf_arena_lvl')) || 1;
let gfc = parseInt(localStorage.getItem('gf_gfc')) || 8900600;
let clanName = localStorage.getItem('gf_clan_name') || 'KLAN KUR';
let clanPoints = parseInt(localStorage.getItem('gf_clan_pts')) || 0;

// Kalıcı Hangar Yükseltmeleri (GFC ile alınır)
let upgDmg = parseInt(localStorage.getItem('gf_upg_dmg')) || 1;
let upgHp = parseInt(localStorage.getItem('gf_upg_hp')) || 1;
let upgDrone = parseInt(localStorage.getItem('gf_upg_drone')) || 1;

let gameOver = false, paused = false, shakeTime = 0, waveTime = 0, killCount = 0;
let xp = 0, maxXp = 100, runLvl = 1, bossSpawned = false, flashAlpha = 0, combo = 0, comboTimer = 0;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSfx(type) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.connect(gain); gain.connect(audioCtx.destination);
  const now = audioCtx.currentTime;
  if (type === 'shoot') {
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(600, now); osc.frequency.exponentialRampToValueAtTime(110, now + 0.06);
    gain.gain.setValueAtTime(0.04, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.start(now); osc.stop(now + 0.06);
  } else if (type === 'boom') {
    osc.type = 'triangle'; osc.frequency.setValueAtTime(140, now); osc.frequency.exponentialRampToValueAtTime(24, now + 0.24);
    gain.gain.setValueAtTime(0.13, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.start(now); osc.stop(now + 0.24);
  } else if (type === 'zap') {
    osc.type = 'square'; osc.frequency.setValueAtTime(950, now); osc.frequency.exponentialRampToValueAtTime(200, now + 0.12);
    gain.gain.setValueAtTime(0.05, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.start(now); osc.stop(now + 0.12);
  } else if (type === 'gem') {
    osc.type = 'sine'; osc.frequency.setValueAtTime(920, now); osc.frequency.exponentialRampToValueAtTime(1520, now + 0.08);
    gain.gain.setValueAtTime(0.05, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now); osc.stop(now + 0.08);
  }
}

let bgPattern = null;
function buildHDFloor() {
  const off = document.createElement('canvas');
  off.width = 96; off.height = 96;
  const c = off.getContext('2d');
  const grad = c.createLinearGradient(0, 0, 96, 96);
  grad.addColorStop(0, '#0f172a'); grad.addColorStop(1, '#060a12');
  c.fillStyle = grad; c.fillRect(0, 0, 96, 96);
  c.strokeStyle = 'rgba(0, 242, 254, 0.15)'; c.lineWidth = 1.5; c.strokeRect(1, 1, 94, 94);
  c.strokeStyle = 'rgba(0, 0, 0, 0.7)'; c.strokeRect(4, 4, 88, 88);
  c.fillStyle = 'rgba(56, 189, 248, 0.28)';
  [[8,8],[88,8],[8,88],[88,88]].forEach(([px,py]) => { c.beginPath(); c.arc(px, py, 2.2, 0, Math.PI*2); c.fill(); });
  bgPattern = ctx.createPattern(off, 'repeat');
}

const player = {
  x: 180, y: 250, r: 18, hp: 100 + upgHp * 30, maxHp: 100 + upgHp * 30, speed: 3.8, angle: 0,
  fireRate: 18, fireCd: 0, dmg: 28 + upgDmg * 12, multiShot: 1, orbCount: 0, orbAngle: 0,
  lightningLvl: 0, lightningCd: 0, recoil: 0, beamTimer: 0, droneAngle: 0, droneCd: 0
};

let joy = { active: false, sx: 0, sy: 0, cx: 0, cy: 0, dx: 0, dy: 0 };
const enemies = [], bullets = [], enemyBullets = [], missiles = [], gems = [], particles = [], floatTexts = [], scorchMarks = [], lightnings = [], blackHoles = [];
let airDrop = null; // Paraşüt Sandığı

function resize() {
  const box = document.getElementById('game-container');
  W = canvas.width = box.clientWidth || window.innerWidth;
  H = canvas.height = box.clientHeight || (window.innerHeight - 160);
  buildHDFloor();
}

function updateUI() {
  document.getElementById('ui-lvl').innerText = level + ' (HANGAR)';
  document.getElementById('ui-gfc').innerText = gfc.toLocaleString('tr-TR');
  document.getElementById('ui-clan').innerText = clanName;
  document.getElementById('ui-energy').innerText = 'V8 • DALGA ' + level + ' • İMHA: ' + killCount;
  document.getElementById('energy-bar').style.width = Math.min(100, (xp / maxXp) * 100) + '%';
}

// Üstteki LVL rozetine tıklayınca GFC Hangar Mağazası açılır
document.getElementById('ui-lvl').parentElement.style.cursor = 'pointer';
document.getElementById('ui-lvl').parentElement.onclick = () => openHangar();

window.openHangar = () => {
  paused = true;
  const modal = document.getElementById('modal');
  modal.style.display = 'flex';
  const costDmg = upgDmg * 150000;
  const costHp = upgHp * 150000;
  const costDrone = upgDrone * 350000;

  document.getElementById('modal-title').innerText = '🛠️ V8 MECHA HANGARI';
  document.getElementById('modal-desc').innerHTML = `
    <div style="font-size:12px; color:#ffd700; margin-bottom:10px;">Bakiye: 💎 ${gfc.toLocaleString('tr-TR')} GFC</div>
    <div style="display:flex; flex-direction:column; gap:8px; width:100%; max-width:290px; margin:0 auto;">
      <button class="btn-next" style="font-size:12px; padding:10px;" onclick="buyUpgrade('dmg')">⚔️ Silah Gücü Lv.${upgDmg} (${costDmg.toLocaleString('tr-TR')} GFC)</button>
      <button class="btn-next" style="font-size:12px; padding:10px; background:linear-gradient(90deg,#10b981,#059669); color:#fff;" onclick="buyUpgrade('hp')">🛡️ Zırh Gücü Lv.${upgHp} (${costHp.toLocaleString('tr-TR')} GFC)</button>
      <button class="btn-next" style="font-size:12px; padding:10px; background:linear-gradient(90deg,#f59e0b,#d97706); color:#fff;" onclick="buyUpgrade('drone')">🛸 Otonom Dron (${upgDrone}/4) (${upgDrone >= 4 ? 'MAX' : costDrone.toLocaleString('tr-TR') + ' GFC'})</button>
      <button class="btn-back" style="padding:10px; border-radius:20px; margin-top:4px;" onclick="closeHangar()">SAVAŞA DÖN ▶</button>
    </div>`;
  const oldBtn = modal.querySelector('button[onclick="nextLevel()"]');
  if (oldBtn) oldBtn.style.display = 'none';
};

window.buyUpgrade = (type) => {
  if (type === 'dmg') {
    const cost = upgDmg * 150000;
    if (gfc >= cost) { gfc -= cost; upgDmg++; player.dmg += 12; localStorage.setItem('gf_upg_dmg', upgDmg); localStorage.setItem('gf_gfc', gfc); playSfx('gem'); }
  } else if (type === 'hp') {
    const cost = upgHp * 150000;
    if (gfc >= cost) { gfc -= cost; upgHp++; player.maxHp += 30; player.hp += 30; localStorage.setItem('gf_upg_hp', upgHp); localStorage.setItem('gf_gfc', gfc); playSfx('gem'); }
  } else if (type === 'drone' && upgDrone < 4) {
    const cost = upgDrone * 350000;
    if (gfc >= cost) { gfc -= cost; upgDrone++; localStorage.setItem('gf_upg_drone', upgDrone); localStorage.setItem('gf_gfc', gfc); playSfx('gem'); }
  }
  updateUI();
  window.openHangar();
};

window.closeHangar = () => {
  paused = false;
  document.getElementById('modal').style.display = 'none';
};

function setupSkillButtons() {
  const map = [
    ['btn-scout', '🚀', 'Füze Yağmuru', '8x GÜDÜM', () => launchMissiles(8)],
    ['btn-tank', '🌀', 'Kara Delik', 'ÇEKİM', () => spawnBlackHole()],
    ['btn-sniper', '⚡', 'Yıldırım +1', 'ZİNCİR', () => { player.lightningLvl++; addFloat(player.x, player.y - 30, '⚡ YILDIRIM LVL ' + player.lightningLvl, '#fde047'); }],
    ['btn-nuke', '🔥', 'MEGA IŞIN', 'LAZER', () => { if (skillCd <= 0) { skillCd = 180; player.beamTimer = 90; shakeTime = 20; addFloat(player.x, player.y - 35, '🔥 MEGA PLAZMA IŞINI!', '#ff2e63'); } }]
  ];
  map.forEach(([id, icon, name, tag, fn]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('disabled');
    el.innerHTML = `<div class="card-icon">${icon}</div><div class="card-name">${name}</div><div class="card-cost">${tag}</div>`;
    el.onclick = fn;
  });
}

window.openClanModal = () => {
  const modal = document.getElementById('clan-modal');
  modal.style.display = 'flex';
  const topClans = [
    { name: 'TOKYO CYBER', pts: 14500 },
    { name: 'ISTANBUL TITANS', pts: 11200 },
    { name: 'SEOUL STORM', pts: 8900 },
    { name: clanName === 'KLAN KUR' ? 'SENİN KLANIN' : clanName, pts: clanPoints, isMe: true },
    { name: 'BERLIN IRON', pts: 2400 }
  ].sort((a, b) => b.pts - a.pts);

  let boardHtml = '<div style="text-align:left; background:#0f172a; padding:10px; border-radius:10px; margin-bottom:12px; font-size:12px; border:1px solid #1e293b;">';
  topClans.forEach((c, idx) => {
    const style = c.isMe ? 'color:#ffd700; font-weight:900;' : 'color:#cbd5e1;';
    boardHtml += `<div style="display:flex; justify-content:space-between; padding:3px 0; ${style}"><span>#${idx + 1} ${c.name}</span><span>${c.pts.toLocaleString('tr-TR')} KP</span></div>`;
  });
  boardHtml += '</div>';
  document.getElementById('clan-stats').innerHTML = boardHtml;
};
window.closeClanModal = () => { document.getElementById('clan-modal').style.display = 'none'; };
window.saveClan = () => {
  const val = document.getElementById('clan-name-input').value.trim().toUpperCase();
  if (val.length >= 2) { clanName = val; localStorage.setItem('gf_clan_name', clanName); updateUI(); window.openClanModal(); }
};

canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  joy.active = true; joy.sx = joy.cx = e.clientX - r.left; joy.sy = joy.cy = e.clientY - r.top; joy.dx = 0; joy.dy = 0;
});
canvas.addEventListener('pointermove', e => {
  if (!joy.active) return;
  const r = canvas.getBoundingClientRect();
  joy.cx = e.clientX - r.left; joy.cy = e.clientY - r.top;
  const ang = Math.atan2(joy.cy - joy.sy, joy.cx - joy.sx);
  const dist = Math.min(45, Math.hypot(joy.cx - joy.sy, joy.cy - joy.sy));
  joy.dx = Math.cos(ang) * (dist / 45);
  joy.dy = Math.sin(ang) * (dist / 45);
});
window.addEventListener('pointerup', () => { joy.active = false; joy.dx = 0; joy.dy = 0; });

function addFloat(x, y, text, color) { floatTexts.push({ x, y, text, color, life: 32, vy: -1.4 }); }

function boom(x, y, color, count = 16, scorch = false) {
  playSfx('boom');
  if (scorch) scorchMarks.push({ x, y, r: 16 + Math.random() * 10, alpha: 0.45 });
  if (scorchMarks.length > 25) scorchMarks.shift();
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, s = Math.random() * 6 + 1.5;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 26, color, size: Math.random() * 4 + 1.5 });
  }
}

let skillCd = 0;
function launchMissiles(count) {
  if (skillCd > 0 || gameOver || enemies.length === 0) return;
  skillCd = 85;
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 / count) * i;
    missiles.push({ x: player.x, y: player.y, vx: Math.cos(ang) * 4.5, vy: Math.sin(ang) * 4.5, dmg: 80 + level * 20, life: 130 });
  }
  addFloat(player.x, player.y - 30, '🚀 8x GÜDÜMLÜ SALVO!', '#38bdf8');
}

function spawnBlackHole() {
  if (skillCd > 0 || gameOver) return;
  skillCd = 150;
  const tx = player.x + Math.cos(player.angle) * 110;
  const ty = player.y + Math.sin(player.angle) * 110;
  blackHoles.push({ x: Math.max(40, Math.min(W - 40, tx)), y: Math.max(40, Math.min(H - 40, ty)), life: 160, r: 10 });
  addFloat(player.x, player.y - 30, '🌀 KARA DELİK AÇILDI!', '#c084fc');
}

const RIVAL_NAMES = ['@TokyoKing', '@KaanTR_Pro', '@CryptoWolf', '@SeoulAce', '@BerlinTank'];
function spawnEnemy(isBoss = false, isRival = false) {
  const side = Math.floor(Math.random() * 4);
  let x = side === 0 ? -25 : side === 1 ? W + 25 : Math.random() * W;
  let y = side === 2 ? -25 : side === 3 ? H + 25 : Math.random() * H;
  const kind = isBoss ? 'boss' : (isRival ? 'rival' : (Math.random() < 0.25 ? 'heavy' : 'cyborg'));
  enemies.push({
    x, y, isBoss, isRival, kind, angle: 0, walkPhase: Math.random() * 6, shootCd: 75,
    tag: isRival ? RIVAL_NAMES[Math.floor(Math.random() * RIVAL_NAMES.length)] : '',
    r: isBoss ? 40 : (isRival ? 20 : (kind === 'heavy' ? 18 : 14)),
    hp: isBoss ? (1600 + level * 650) : (isRival ? (320 + level * 90) : (kind === 'heavy' ? 95 + level * 28 : 44 + level * 15)),
    maxHp: isBoss ? (1600 + level * 650) : (isRival ? (320 + level * 90) : (kind === 'heavy' ? 95 + level * 28 : 44 + level * 15)),
    speed: isBoss ? 0.95 : (isRival ? 1.65 : (kind === 'heavy' ? 1.08 : 1.55 + Math.min(1.5, level * 0.07)))
  });
}

function openUpgradeChoice() {
  paused = true;
  const modal = document.getElementById('modal');
  modal.style.display = 'flex';
  document.getElementById('modal-title').innerText = '⚡ V8 SEVİYE ' + runLvl + ' EVRİMİ';
  document.getElementById('modal-desc').innerHTML = `
    <div style="display:flex; flex-direction:column; gap:10px; width:100%; max-width:280px; margin:10px auto;">
      <button class="btn-next" onclick="pickSkill('multi')">🔱 +1 AĞIR PLAZMA NAMLU</button>
      <button class="btn-next" style="background:linear-gradient(90deg,#facc15,#eab308);color:#000;" onclick="pickSkill('zap')">⚡ YILDIRIM ZİNCİRİ (+1)</button>
      <button class="btn-next" style="background:linear-gradient(90deg,#f97316,#ef4444);color:#fff;" onclick="pickSkill('orb')">🔥 DÖNEN ATEŞ KALKANI (+1)</button>
    </div>`;
  const oldBtn = modal.querySelector('button[onclick="nextLevel()"]');
  if (oldBtn) oldBtn.style.display = 'none';
}

window.pickSkill = (type) => {
  if (type === 'multi') player.multiShot++;
  if (type === 'zap') player.lightningLvl++;
  if (type === 'orb') player.orbCount++;
  paused = false;
  document.getElementById('modal').style.display = 'none';
};

function update() {
  if (gameOver || paused) return;
  waveTime++;
  if (shakeTime > 0) shakeTime--;
  if (skillCd > 0) skillCd--;
  if (player.beamTimer > 0) player.beamTimer--;
  if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - 0.03);
  if (player.recoil > 0) player.recoil *= 0.7;
  if (comboTimer > 0) { comboTimer--; if (comboTimer === 0) combo = 0; }

  player.x = Math.max(24, Math.min(W - 24, player.x + joy.dx * player.speed));
  player.y = Math.max(24, Math.min(H - 24, player.y + joy.dy * player.speed));

  if (waveTime % Math.max(16, 42 - level * 2) === 0 && enemies.length < 45) spawnEnemy(false, false);
  if (waveTime === 280) {
    spawnEnemy(false, true);
    addFloat(W / 2, H / 2 - 45, '⚔️ RAKİP OYUNCU ARENADA!', '#38bdf8');
  }
  if (waveTime === 340 && !airDrop) {
    airDrop = { x: 60 + Math.random() * (W - 120), y: 80 + Math.random() * (H - 160), progress: 0 };
    addFloat(airDrop.x, airDrop.y - 25, '📦 ALTIN SANDIK İNDİ!', '#ffd700');
  }
  if (waveTime === 600 && !bossSpawned) {
    bossSpawned = true; shakeTime = 24; flashAlpha = 0.35;
    spawnEnemy(true, false);
    addFloat(W / 2, H / 2 - 45, '⚠️ DEV SİBORG BOSS İNDİ!', '#ffd700');
  }

  if (airDrop) {
    if (Math.hypot(player.x - airDrop.x, player.y - airDrop.y) < 55) {
      airDrop.progress += 1.2;
      if (airDrop.progress >= 100) {
        const lootGfc = 35000 * level;
        gfc += lootGfc; localStorage.setItem('gf_gfc', gfc);
        player.hp = player.maxHp;
        boom(airDrop.x, airDrop.y, '#ffd700', 25, true);
        addFloat(airDrop.x, airDrop.y - 20, '+' + lootGfc.toLocaleString('tr-TR') + ' GFC & TAM CAN!', '#ffd700');
        airDrop = null;
      }
    }
  }

  player.droneAngle += 0.045;
  if (player.droneCd > 0) player.droneCd--;
  else if (enemies.length > 0 && upgDrone > 0) {
    player.droneCd = Math.max(18, 36 - upgDrone * 4);
    let nearest = enemies, minD = 9999;
    enemies.forEach(e => { const d = Math.hypot(e.x - player.x, e.y - player.y); if (d < minD) { minD = d; nearest = e; } });
    if (minD < 320) {
      for (let d = 0; d < upgDrone; d++) {
        const da = player.droneAngle + (d * Math.PI * 2 / upgDrone);
        const dx = player.x + Math.cos(da) * 34, dy = player.y + Math.sin(da) * 34;
        const ang = Math.atan2(nearest.y - dy, nearest.x - dx);
        bullets.push({ x: dx, y: dy, vx: Math.cos(ang)*11, vy: Math.sin(ang)*11, ang, dmg: Math.round(player.dmg * 0.55), life: 36, isDrone: true });
      }
    }
  }

  if (enemies.length > 0) {
    let nearest = enemies, minD = 9999;
    enemies.forEach(e => { const d = Math.hypot(e.x - player.x, e.y - player.y); if (d < minD) { minD = d; nearest = e; } });
    player.angle = Math.atan2(nearest.y - player.y, nearest.x - player.x);

    if (player.beamTimer > 0) {
      const bx2 = player.x + Math.cos(player.angle) * 420;
      const by2 = player.y + Math.sin(player.angle) * 420;
      enemies.forEach(e => {
        const distToLine = Math.abs((by2 - player.y)*e.x - (bx2 - player.x)*e.y + bx2*player.y - by2*player.x) / 420;
        const dot = (e.x - player.x)*Math.cos(player.angle) + (e.y - player.y)*Math.sin(player.angle);
        if (dot > 0 && distToLine < e.r + 16) e.hp -= 9 + level * 2;
      });
    } else if (player.fireCd > 0) {
      player.fireCd--;
    } else if (minD < 360) {
      player.fireCd = player.fireRate;
      player.recoil = 5;
      playSfx('shoot');
      for (let i = 0; i < player.multiShot; i++) {
        const spread = (i - (player.multiShot - 1) / 2) * 0.14;
        const a = player.angle + spread;
        bullets.push({ x: player.x + Math.cos(a)*18, y: player.y + Math.sin(a)*18, vx: Math.cos(a)*12.5, vy: Math.sin(a)*12.5, ang: a, dmg: player.dmg, life: 42 });
      }
    }
  }

  for (let i = blackHoles.length - 1; i >= 0; i--) {
    const bh = blackHoles[i]; bh.life--; bh.r = Math.min(34, bh.r + 0.8);
    enemies.forEach(e => {
      const d = Math.hypot(bh.x - e.x, bh.y - e.y);
      if (d < 165) {
        const a = Math.atan2(bh.y - e.y, bh.x - e.x);
        e.x += Math.cos(a) * 3.8; e.y += Math.sin(a) * 3.8;
        if (d < 45) e.hp -= 4.5 + level * 0.8;
      }
    });
    if (bh.life <= 0) { boom(bh.x, bh.y, '#c084fc', 30, true); blackHoles.splice(i, 1); }
  }

  if (player.lightningLvl > 0) {
    if (player.lightningCd > 0) player.lightningCd--;
    else if (enemies.length > 0) {
      player.lightningCd = Math.max(32, 80 - player.lightningLvl * 10);
      playSfx('zap');
      let chain = [], curX = player.x, curY = player.y;
      const targets = [...enemies].sort((a,b) => Math.hypot(a.x-curX, a.y-curY) - Math.hypot(b.x-curX, b.y-curY)).slice(0, 2 + player.lightningLvl);
      targets.forEach(t => {
        if (Math.hypot(t.x - curX, t.y - curY) < 230) {
          chain.push({ x1: curX, y1: curY, x2: t.x, y2: t.y });
          t.hp -= 40 * player.lightningLvl;
          curX = t.x; curY = t.y;
        }
      });
      if (chain.length > 0) lightnings.push({ segs: chain, life: 10 });
    }
  }

  for (let i = missiles.length - 1; i >= 0; i--) {
    const m = missiles[i]; m.life--;
    if (enemies.length > 0) {
      let target = enemies, minD = 9999;
      enemies.forEach(e => { const d = Math.hypot(e.x - m.x, e.y - m.y); if (d < minD) { minD = d; target = e; } });
      const ang = Math.atan2(target.y - m.y, target.x - m.x);
      m.vx = m.vx * 0.88 + Math.cos(ang) * 1.5;
      m.vy = m.vy * 0.88 + Math.sin(ang) * 1.5;
      if (Math.hypot(target.x - m.x, target.y - m.y) < target.r + 12) {
        target.hp -= m.dmg;
        boom(m.x, m.y, '#38bdf8', 14, true);
        missiles.splice(i, 1); continue;
      }
    }
    m.x += m.vx; m.y += m.vy;
    particles.push({ x: m.x, y: m.y, vx: (Math.random()-0.5)*1, vy: (Math.random()-0.5)*1, life: 10, color: '#94a3b8', size: 2.5 });
    if (m.life <= 0) missiles.splice(i, 1);
  }

  player.orbAngle += 0.095;
  for (let k = 0; k < player.orbCount; k++) {
    const a = player.orbAngle + (k * Math.PI * 2 / player.orbCount);
    const ox = player.x + Math.cos(a) * 64, oy = player.y + Math.sin(a) * 64;
    enemies.forEach(e => { if (Math.hypot(e.x - ox, e.y - oy) < e.r + 14) e.hp -= 4 + level * 0.6; });
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i]; b.x += b.vx; b.y += b.vy; b.life--;
    let hit = false;
    for (const e of enemies) {
      if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 7) { e.hp -= b.dmg; hit = true; break; }
    }
    if (hit || b.life <= 0) bullets.splice(i, 1);
  }

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const eb = enemyBullets[i]; eb.x += eb.vx; eb.y += eb.vy; eb.life--;
    if (Math.hypot(player.x - eb.x, player.y - eb.y) < player.r + 6) {
      player.hp -= 12; shakeTime = 8;
      addFloat(player.x, player.y - 20, '-12!', '#ff2e63');
      enemyBullets.splice(i, 1);
      if (player.hp <= 0) finishMatch(false);
      continue;
    }
    if (eb.life <= 0) enemyBullets.splice(i, 1);
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.angle = Math.atan2(player.y - e.y, player.x - e.x);
    e.walkPhase += 0.18;
    e.x += Math.cos(e.angle) * e.speed; e.y += Math.sin(e.angle) * e.speed;

    if (e.isBoss || e.isRival) {
      if (e.shootCd > 0) e.shootCd--;
      else {
        e.shootCd = e.isBoss ? 80 : 95;
        const spreadList = e.isBoss ? [-0.25, 0, 0.25] : [-0.15, 0.15];
        spreadList.forEach(off => {
          const a = e.angle + off;
          enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(a)*5.8, vy: Math.sin(a)*5.8, life: 90 });
        });
      }
    }

    if (Math.hypot(player.x - e.x, player.y - e.y) < player.r + e.r) {
      player.hp -= e.isBoss ? 0.9 : 0.35;
      if (player.hp <= 0) finishMatch(false);
    }

    if (e.hp <= 0) {
      boom(e.x, e.y, e.isBoss ? '#ffd700' : (e.isRival ? '#38bdf8' : '#ff2e63'), e.isBoss ? 45 : 16, true);
      killCount++; combo++; comboTimer = 110;
      if (e.isRival) {
        gfc += 20000; localStorage.setItem('gf_gfc', gfc);
        addFloat(e.x, e.y - 20, '🏆 RAKİP YENİLDİ +20K GFC!', '#38bdf8');
      }
      const dropHeal = !e.isBoss && Math.random() < 0.09;
      gems.push({ x: e.x, y: e.y, val: e.isBoss ? 120 : 25, isBoss: e.isBoss, isHeal: dropHeal });
      enemies.splice(i, 1);
      if (e.isBoss) { finishMatch(true); return; }
    }
  }

  for (let i = gems.length - 1; i >= 0; i--) {
    const g = gems[i];
    const d = Math.hypot(player.x - g.x, player.y - g.y);
    if (d < 115) { const a = Math.atan2(player.y - g.y, player.x - g.x); g.x += Math.cos(a) * 7.5; g.y += Math.sin(a) * 7.5; }
    if (d < 24) {
      playSfx('gem');
      if (g.isHeal) { player.hp = Math.min(player.maxHp, player.hp + 30); addFloat(player.x, player.y - 25, '+30 TAMİR!', '#4ade80'); }
      else { xp += g.val; if (xp >= maxXp) { xp = 0; maxXp = Math.round(maxXp * 1.35); runLvl++; openUpgradeChoice(); } }
      gems.splice(i, 1);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.x += p.vx; p.y += p.vy; p.life--; if (p.life <= 0) particles.splice(i, 1); }
  for (let i = floatTexts.length - 1; i >= 0; i--) { const f = floatTexts[i]; f.y += f.vy; f.life--; if (f.life <= 0) floatTexts.splice(i, 1); }
  for (let i = lightnings.length - 1; i >= 0; i--) { lightnings[i].life--; if (lightnings[i].life <= 0) lightnings.splice(i, 1); }
  updateUI();
}

function draw() {
  ctx.save();
  if (shakeTime > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);

  if (bgPattern) { ctx.fillStyle = bgPattern; ctx.fillRect(0, 0, W, H); }
  else { ctx.clearRect(0, 0, W, H); }

  scorchMarks.forEach(s => { ctx.fillStyle = `rgba(0,0,0,${s.alpha})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); });

  if (airDrop) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.arc(airDrop.x, airDrop.y, 55, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 215, 0, 0.15)';
    ctx.beginPath(); ctx.arc(airDrop.x, airDrop.y, 55 * (airDrop.progress / 100), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd700'; ctx.fillRect(airDrop.x - 12, airDrop.y - 12, 24, 24);
    ctx.strokeStyle = '#fff'; ctx.strokeRect(airDrop.x - 12, airDrop.y - 12, 24, 24);
    ctx.restore();
  }

  blackHoles.forEach(bh => {
    ctx.save();
    const g = ctx.createRadialGradient(bh.x, bh.y, 4, bh.x, bh.y, bh.r * 2.2);
    g.addColorStop(0, '#000'); g.addColorStop(0.5, '#7e22ce'); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bh.x, bh.y, bh.r * 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bh.x, bh.y, bh.r * 0.7, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  });

  gems.forEach(g => {
    ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(waveTime * 0.05);
    const col = g.isHeal ? '#4ade80' : (g.isBoss ? '#ffd700' : '#38bdf8');
    ctx.shadowBlur = 12; ctx.shadowColor = col; ctx.fillStyle = col;
    const sz = g.isBoss ? 9 : 6;
    ctx.beginPath(); ctx.moveTo(0, -sz); ctx.lineTo(sz, 0); ctx.lineTo(0, sz); ctx.lineTo(-sz, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  });

  enemies.forEach(e => {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r*0.75, e.r, e.r*0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(e.x, e.y); ctx.rotate(e.angle);
    const legSwing = Math.sin(e.walkPhase) * 4;
    ctx.strokeStyle = e.isBoss ? '#f59e0b' : (e.isRival ? '#0284c7' : '#9f1239'); ctx.lineWidth = e.isBoss ? 5 : 3;
    ctx.beginPath(); ctx.moveTo(0, -e.r*0.7); ctx.lineTo(e.r*0.8 + legSwing, -e.r*1.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, e.r*0.7); ctx.lineTo(e.r*0.8 - legSwing, e.r*1.1); ctx.stroke();
    const g = ctx.createRadialGradient(-e.r*0.3, -e.r*0.3, 2, 0, 0, e.r);
    if (e.isBoss) { g.addColorStop(0, '#fef08a'); g.addColorStop(0.5, '#d97706'); g.addColorStop(1, '#451a03'); }
    else if (e.isRival) { g.addColorStop(0, '#bae6fd'); g.addColorStop(0.5, '#0284c7'); g.addColorStop(1, '#0c4a6e'); }
    else if (e.kind === 'heavy') { g.addColorStop(0, '#e9d5ff'); g.addColorStop(0.5, '#7e22ce'); g.addColorStop(1, '#2e1065'); }
    else { g.addColorStop(0, '#fda4af'); g.addColorStop(0.5, '#e11d48'); g.addColorStop(1, '#4c0519'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, e.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = e.isBoss ? '#ffd700' : (e.isRival ? '#38bdf8' : '#ff2e63'); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(e.r*0.45, -e.r*0.3, e.isBoss ? 5 : 2.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(e.r*0.45, e.r*0.3, e.isBoss ? 5 : 2.5, 0, Math.PI*2); ctx.fill();
    ctx.restore();

    if (e.isRival) {
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(e.tag, e.x, e.y - e.r - 16);
    }
    if (e.isBoss || e.isRival || e.hp < e.maxHp) {
      const bw = e.isBoss ? 76 : 32;
      ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(e.x - bw/2, e.y - e.r - 12, bw, 5);
      ctx.fillStyle = e.isBoss ? '#ffd700' : (e.isRival ? '#38bdf8' : '#ff2e63'); ctx.fillRect(e.x - bw/2, e.y - e.r - 12, bw * Math.max(0, e.hp / e.maxHp), 5);
    }
  });

  if (player.beamTimer > 0) {
    ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(player.angle);
    ctx.shadowBlur = 25; ctx.shadowColor = '#ff2e63';
    ctx.fillStyle = 'rgba(255, 46, 99, 0.45)'; ctx.fillRect(15, -18, 420, 36);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(15, -6, 420, 12);
    ctx.restore();
  }

  lightnings.forEach(l => {
    ctx.save(); ctx.strokeStyle = '#fde047'; ctx.shadowBlur = 15; ctx.shadowColor = '#facc15'; ctx.lineWidth = 3;
    l.segs.forEach(s => {
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1);
      ctx.lineTo((s.x1+s.x2)/2 + (Math.random()-0.5)*20, (s.y1+s.y2)/2 + (Math.random()-0.5)*20);
      ctx.lineTo(s.x2, s.y2); ctx.stroke();
    });
    ctx.restore();
  });

  for (let k = 0; k < player.orbCount; k++) {
    const a = player.orbAngle + (k * Math.PI * 2 / player.orbCount);
    const ox = player.x + Math.cos(a) * 64, oy = player.y + Math.sin(a) * 64;
    ctx.save(); ctx.shadowBlur = 18; ctx.shadowColor = '#f97316';
    const og = ctx.createRadialGradient(ox, oy, 1, ox, oy, 11);
    og.addColorStop(0, '#fff'); og.addColorStop(0.5, '#f97316'); og.addColorStop(1, 'transparent');
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(ox, oy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  for (let d = 0; d < upgDrone; d++) {
    const da = player.droneAngle + (d * Math.PI * 2 / upgDrone);
    const dx = player.x + Math.cos(da) * 34, dy = player.y + Math.sin(da) * 34;
    ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = '#ffd700';
    ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.arc(dx, dy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.ellipse(player.x, player.y + 14, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(player.x - Math.cos(player.angle)*player.recoil, player.y - Math.sin(player.angle)*player.recoil);
  ctx.rotate(player.angle);
  ctx.fillStyle = '#334155'; ctx.fillRect(6, -12, 18, 6); ctx.fillRect(6, 6, 18, 6);
  ctx.fillStyle = '#00f2fe'; ctx.fillRect(20, -11, 5, 4); ctx.fillRect(20, 7, 5, 4);
  const bodyGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 18);
  bodyGrad.addColorStop(0, '#f8fafc'); bodyGrad.addColorStop(0.5, '#64748b'); bodyGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = bodyGrad; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.stroke();
  ctx.shadowBlur = 15; ctx.shadowColor = '#00f2fe'; ctx.fillStyle = '#00f2fe';
  ctx.beginPath(); ctx.arc(2, 0, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(player.x - 22, player.y + 24, 44, 6);
  ctx.fillStyle = '#22c55e'; ctx.fillRect(player.x - 21, player.y + 25, 42 * Math.max(0, player.hp / player.maxHp), 4);

  missiles.forEach(m => {
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(Math.atan2(m.vy, m.vx));
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(-8, -3, 16, 6);
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(6, -4); ctx.lineTo(6, 4); ctx.closePath(); ctx.fill();
    ctx.restore();
  });

  bullets.forEach(b => {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang);
    ctx.shadowBlur = 14; ctx.shadowColor = b.isDrone ? '#ffd700' : '#00f2fe';
    ctx.fillStyle = b.isDrone ? '#fde047' : '#ffffff'; ctx.fillRect(-10, -2.5, 20, 5);
    ctx.restore();
  });

  enemyBullets.forEach(eb => {
    ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = '#ff2e63';
    ctx.fillStyle = '#ff2e63'; ctx.beginPath(); ctx.arc(eb.x, eb.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(eb.x, eb.y, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });

  particles.forEach(p => { ctx.fillStyle = p.color; ctx.globalAlpha = p.life / 26; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; });
  floatTexts.forEach(f => { ctx.fillStyle = f.color; ctx.globalAlpha = f.life / 32; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(f.text, f.x, f.y); ctx.globalAlpha = 1; });

  if (combo >= 5) {
    ctx.fillStyle = '#ffd700'; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('🔥 ' + combo + 'x RAMPAGE', W - 14, 24);
  }

  if (joy.active) {
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(joy.sx, joy.sy, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(0, 242, 254, 0.5)';
    ctx.beginPath(); ctx.arc(joy.sx + joy.dx * 42, joy.sy + joy.dy * 42, 16, 0, Math.PI * 2); ctx.fill();
  }

  if (flashAlpha > 0) { ctx.fillStyle = `rgba(255,255,255,${flashAlpha})`; ctx.fillRect(0, 0, W, H); }
  const vig = ctx.createRadialGradient(W/2, H/2, W*0.35, W/2, H/2, H*0.75);
  vig.addColorStop(0, 'transparent'); vig.addColorStop(1, 'rgba(2, 6, 15, 0.65)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function finishMatch(win) {
  gameOver = true;
  const modal = document.getElementById('modal');
  modal.style.display = 'flex';
  const nextBtn = modal.querySelector('button[onclick="nextLevel()"]');
  if (nextBtn) nextBtn.style.display = 'inline-block';

  if (win) {
    const bonus = Math.min(2.5, 1 + combo * 0.02);
    const reward = Math.round(50000 * level * bonus);
    gfc += reward; clanPoints += 350; level++;
    localStorage.setItem('gf_arena_lvl', level); localStorage.setItem('gf_gfc', gfc); localStorage.setItem('gf_clan_pts', clanPoints);
    updateUI();
    document.getElementById('modal-title').innerText = '👑 V8 BOSS YOK EDİLDİ!';
    document.getElementById('modal-desc').innerText = '+' + reward.toLocaleString('tr-TR') + ' GFC & +350 Klan Puanı!';
  } else {
    document.getElementById('modal-title').innerText = '💀 ZIRH PARÇALANDI';
    document.getElementById('modal-desc').innerText = 'İmha Edilen Düşman: ' + killCount + ' | Tekrar Savaş!';
  }
}

window.nextLevel = () => {
  enemies.length = 0; bullets.length = 0; enemyBullets.length = 0; missiles.length = 0; gems.length = 0; particles.length = 0; scorchMarks.length = 0; blackHoles.length = 0; airDrop = null;
  player.x = W / 2; player.y = H / 2; player.hp = player.maxHp = 100 + upgHp * 30 + level * 15;
  player.dmg = 28 + upgDmg * 12 + level * 5; player.multiShot = 1; player.orbCount = 0; player.lightningLvl = 0; player.fireRate = 18; player.beamTimer = 0;
  xp = 0; maxXp = 100; runLvl = 1; waveTime = 0; killCount = 0; combo = 0; bossSpawned = false; gameOver = false; paused = false;
  document.getElementById('modal').style.display = 'none';
};

function loop() { update(); draw(); requestAnimationFrame(loop); }
window.addEventListener('resize', resize);
resize(); setupSkillButtons(); updateUI(); loop();
