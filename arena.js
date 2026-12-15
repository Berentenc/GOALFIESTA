const canvas = document.getElementById('arena');
const ctx = canvas.getContext('2d');
let W = 360, H = 500, level = parseInt(localStorage.getItem('gf_arena_lvl')) || 1;
let gfc = parseInt(localStorage.getItem('gf_gfc')) || 8900600;
let clanName = localStorage.getItem('gf_clan_name') || 'KLAN KUR';
let clanPoints = parseInt(localStorage.getItem('gf_clan_pts')) || 0;
let energy = 6, gameOver = false, enemySpawnTimer = 0, cfg = null;
let shakeTime = 0, combo = 0, comboTimer = 0, tapCooldown = 0;

const ENEMY_CLANS = ['TOKYO CYBER', 'MOSCOW BEARS', 'BERLIN IRON', 'SEOUL STORM', 'RIO LEGENDS', 'LONDON ROYALS'];
let currentEnemyClan = ENEMY_CLANS[(level - 1) % ENEMY_CLANS.length];

let playerBase = { x: 180, y: 450, hp: 1000, maxHp: 1000, turretCd: 0 };
let enemyBase = { x: 180, y: 50, hp: 1000, maxHp: 1000, turretCd: 0 };
const units = [], bullets = [], particles = [], floatTexts = [], shockwaves = [];

fetch('arena.json').then(r => r.json()).then(data => { cfg = data; initGame(); });

function initGame() {
  resize();
  resetBases();
  updateUI();
  loop();
}

function resize() {
  const box = document.getElementById('game-container');
  W = canvas.width = box.clientWidth || window.innerWidth;
  H = canvas.height = box.clientHeight || (window.innerHeight - 160);
  playerBase.x = W / 2; playerBase.y = H - 52;
  enemyBase.x = W / 2; enemyBase.y = 52;
}

function resetBases() {
  currentEnemyClan = ENEMY_CLANS[(level - 1) % ENEMY_CLANS.length];
  playerBase = { x: W / 2, y: H - 52, hp: 1200 + (level * 180), maxHp: 1200 + (level * 180), turretCd: 0 };
  enemyBase  = { x: W / 2, y: 52,     hp: 1100 + (level * 280), maxHp: 1100 + (level * 280), turretCd: 0 };
}

function updateUI() {
  document.getElementById('ui-lvl').innerText = level;
  document.getElementById('ui-gfc').innerText = gfc.toLocaleString('tr-TR');
  document.getElementById('ui-clan').innerText = clanName;
  const rank = Math.max(1, 500 - Math.floor(clanPoints / 50));
  document.getElementById('clan-stats').innerText = 'Klan Puanı: ' + clanPoints.toLocaleString('tr-TR') + ' | Dünya Sırası: #' + rank;
}

window.openClanModal = () => { document.getElementById('clan-modal').style.display = 'flex'; };
window.closeClanModal = () => { document.getElementById('clan-modal').style.display = 'none'; };
window.saveClan = () => {
  const val = document.getElementById('clan-name-input').value.trim().toUpperCase();
  if (val.length >= 2) { clanName = val; localStorage.setItem('gf_clan_name', clanName); updateUI(); closeClanModal(); }
};

canvas.addEventListener('pointerdown', (e) => {
  if (gameOver || tapCooldown > 0) return;
  const rect = canvas.getBoundingClientRect();
  const tx = e.clientX - rect.left;
  const ty = e.clientY - rect.top;
  if (ty < H * 0.65) {
    tapCooldown = 18;
    const dmg = 25 + (level * 5);
    bullets.push({ x: playerBase.x, y: playerBase.y - 25, tx, ty, speed: 14, dmg, color: '#00f2fe', radius: 5, isTap: true, isEnemy: false });
  }
});

function addFloatText(x, y, text, color) {
  floatTexts.push({ x, y, text, color, life: 32, vy: -1.2 });
}

function addExplosion(x, y, color, count, ring = false) {
  if (ring) shockwaves.push({ x, y, r: 5, maxR: 75, color, life: 18 });
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, s = Math.random() * 5 + 1.5;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 24 + Math.random() * 12, color, size: Math.random() * 3.5 + 1.5 });
  }
}

window.spawnUnit = (type, isEnemy) => {
  if (gameOver || !cfg) return;
  const spec = cfg.units[type];
  if (!isEnemy) {
    if (energy < spec.cost) return;
    energy -= spec.cost;
    combo++; comboTimer = 150;
  }
  const lane = [-W * 0.28, 0, W * 0.28][Math.floor(Math.random() * 3)] + (Math.random() - 0.5) * 24;
  units.push({
    type, isEnemy: !!isEnemy,
    x: W / 2 + lane,
    y: isEnemy ? enemyBase.y + 40 : playerBase.y - 40,
    hp: spec.hp * (1 + level * 0.12), maxHp: spec.hp * (1 + level * 0.12),
    speed: spec.speed, range: spec.range, dmg: spec.dmg * (1 + level * 0.1),
    rate: spec.rate, cooldown: 0, color: isEnemy ? '#ff2e63' : spec.color, radius: spec.radius, angle: isEnemy ? Math.PI / 2 : -Math.PI / 2
  });
};

window.fireUltimate = () => {
  if (gameOver || energy < 7) return;
  energy -= 7;
  shakeTime = 18;
  [-60, 0, 60].forEach((offset, idx) => {
    setTimeout(() => {
      bullets.push({
        x: playerBase.x + offset, y: playerBase.y - 30,
        tx: enemyBase.x + offset * 0.8, ty: enemyBase.y + 10,
        speed: 11, dmg: 180 + (level * 30), color: '#fbbf24', radius: 11, isUlt: true, isEnemy: false
      });
    }, idx * 140);
  });
};

function update() {
  if (gameOver || !cfg) return;
  if (shakeTime > 0) shakeTime--;
  if (tapCooldown > 0) tapCooldown--;
  if (comboTimer > 0) { comboTimer--; if (comboTimer === 0) combo = 0; }

  const regen = combo >= 3 ? 0.028 : 0.021;
  if (energy < cfg.maxEnergy) energy = Math.min(cfg.maxEnergy, energy + regen);
  document.getElementById('ui-energy').innerText = Math.floor(energy);
  document.getElementById('energy-bar').style.width = (energy * 10) + '%';
  document.getElementById('btn-scout').classList.toggle('disabled', energy < 2);
  document.getElementById('btn-sniper').classList.toggle('disabled', energy < 3);
  document.getElementById('btn-tank').classList.toggle('disabled', energy < 4);
  document.getElementById('btn-nuke').classList.toggle('disabled', energy < 7);

  [playerBase, enemyBase].forEach((base, idx) => {
    const isEnemyBase = idx === 1;
    if (base.turretCd > 0) base.turretCd--;
    else {
      const target = units.find(u => u.isEnemy !== isEnemyBase && Math.hypot(u.x - base.x, u.y - base.y) < 170);
      if (target) {
        base.turretCd = 45;
        bullets.push({ x: base.x, y: base.y, tx: target.x, ty: target.y, speed: 10, dmg: 18 + level * 3, color: isEnemyBase ? '#ff2e63' : '#00f2fe', radius: 4, isEnemy: isEnemyBase });
      }
    }
  });

  if (++enemySpawnTimer >= Math.max(70, 145 - level * 6)) {
    enemySpawnTimer = 0;
    const pool = ['scout', 'scout', 'sniper', 'tank'];
    window.spawnUnit(pool[Math.floor(Math.random() * pool.length)], true);
    if (level >= 5 && Math.random() < 0.35) window.spawnUnit('scout', true);
  }

  for (let i = units.length - 1; i >= 0; i--) {
    const u = units[i];
    if (u.cooldown > 0) u.cooldown--;
    let target = u.isEnemy ? playerBase : enemyBase;
    let minDist = Math.hypot(target.x - u.x, target.y - u.y);
    for (const o of units) {
      if (o.isEnemy !== u.isEnemy) {
        const d = Math.hypot(o.x - u.x, o.y - u.y);
        if (d < minDist) { minDist = d; target = o; }
      }
    }
    u.angle = Math.atan2(target.y - u.y, target.x - u.x);
    if (minDist <= u.range) {
      if (u.cooldown <= 0) {
        u.cooldown = u.rate;
        const crit = Math.random() < 0.2;
        bullets.push({ x: u.x, y: u.y, tx: target.x, ty: target.y, speed: 8.5, dmg: crit ? u.dmg * 1.6 : u.dmg, color: crit ? '#ffd700' : u.color, radius: crit ? 5.5 : 4, crit, isEnemy: u.isEnemy });
      }
    } else {
      u.x += Math.cos(u.angle) * u.speed;
      u.y += Math.sin(u.angle) * u.speed;
    }
    if (u.hp <= 0) {
      addExplosion(u.x, u.y, u.color, 16, true);
      shakeTime = 5;
      units.splice(i, 1);
    }
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    const ang = Math.atan2(b.ty - b.y, b.tx - b.x);
    b.x += Math.cos(ang) * b.speed; b.y += Math.sin(ang) * b.speed;
    if (Math.hypot(b.tx - b.x, b.ty - b.y) < 16) {
      addExplosion(b.x, b.y, b.color, b.isUlt ? 28 : 7, b.isUlt || b.isTap);
      if (b.isUlt) {
        shakeTime = 12;
        enemyBase.hp -= b.dmg;
        addFloatText(b.x, b.y, '-' + Math.round(b.dmg) + ' METEOR!', '#fbbf24');
        units.forEach(u => { if (u.isEnemy && Math.hypot(u.x - b.x, u.y - b.y) < 120) u.hp -= b.dmg; });
      } else {
        const tBase = b.isEnemy ? playerBase : enemyBase;
        if (Math.hypot(tBase.x - b.x, tBase.y - b.y) < 55) {
          tBase.hp -= b.dmg;
          addFloatText(b.x, b.y, '-' + Math.round(b.dmg), b.crit ? '#ffd700' : '#fff');
        }
        for (const u of units) {
          if (u.isEnemy !== b.isEnemy && Math.hypot(u.x - b.x, u.y - b.y) < (b.isTap ? 45 : 28)) {
            u.hp -= b.dmg;
            addFloatText(u.x, u.y - 10, '-' + Math.round(b.dmg) + (b.crit ? '!' : ''), b.crit ? '#ffd700' : '#38bdf8');
            if (!b.isTap) break;
          }
        }
      }
      bullets.splice(i, 1);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.x += p.vx; p.y += p.vy; p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const s = shockwaves[i]; s.r += 4; s.life--;
    if (s.life <= 0) shockwaves.splice(i, 1);
  }
  for (let i = floatTexts.length - 1; i >= 0; i--) {
    const f = floatTexts[i]; f.y += f.vy; f.life--;
    if (f.life <= 0) floatTexts.splice(i, 1);
  }

  if (enemyBase.hp <= 0) endGame(true);
  else if (playerBase.hp <= 0) endGame(false);
}

function drawArenaFloor() {
  ctx.strokeStyle = 'rgba(0, 242, 254, 0.08)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  ctx.strokeStyle = 'rgba(255, 215, 0, 0.22)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(W / 2, H / 2, 55, 0, Math.PI * 2); ctx.stroke();

  ctx.fillStyle = 'rgba(255, 46, 99, 0.85)'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('⚔️ RAKİP KLAN: ' + currentEnemyClan, W / 2, 16);
  if (combo >= 2) {
    ctx.fillStyle = '#ffd700'; ctx.font = '900 14px sans-serif';
    ctx.fillText('🔥 ' + combo + 'x KOMBO HIZI!', W / 2, H / 2 - 8);
  }
  ctx.fillStyle = 'rgba(148, 163, 184, 0.45)'; ctx.font = '10px sans-serif';
  ctx.fillText('👆 Ekrana dokunarak lazer desteği ateşle', W / 2, H - 10);
}

function drawUnitHD(u) {
  ctx.save();
  ctx.translate(u.x, u.y);
  ctx.rotate(u.angle);
  ctx.shadowBlur = 12; ctx.shadowColor = u.color;

  if (u.type === 'tank') {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-16, -14, 32, 28);
    ctx.strokeStyle = u.color; ctx.lineWidth = 2.5; ctx.strokeRect(-16, -14, 32, 28);
    ctx.fillStyle = u.color; ctx.fillRect(0, -4, 22, 8);
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  } else if (u.type === 'sniper') {
    ctx.fillStyle = u.color;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-12, -11); ctx.lineTo(-7, 0); ctx.lineTo(-12, 11); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = u.color;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(4, -3, 11, 6);
  }
  ctx.restore();

  const r = Math.max(0, u.hp / u.maxHp);
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(u.x - 14, u.y - u.radius - 9, 28, 4);
  ctx.fillStyle = u.isEnemy ? '#ff2e63' : '#00f2fe'; ctx.fillRect(u.x - 14, u.y - u.radius - 9, 28 * r, 4);
}

function draw() {
  ctx.save();
  if (shakeTime > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
  ctx.clearRect(0, 0, W, H);
  drawArenaFloor();

  [[enemyBase, '#ff2e63', 'RAKİP KALE'], [playerBase, '#00f2fe', 'GOAL KALESİ']].forEach(([b, c, lbl]) => {
    ctx.save();
    ctx.shadowBlur = 22; ctx.shadowColor = c;
    ctx.fillStyle = '#0b1120'; ctx.strokeStyle = c; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(b.x - 68, b.y - 22, 136, 44, 12); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(b.x - 56, b.y - 6, 112, 13);
    ctx.fillStyle = c; ctx.fillRect(b.x - 56, b.y - 6, 112 * Math.max(0, b.hp / b.maxHp), 13);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(lbl + ': ' + Math.max(0, Math.ceil(b.hp)), b.x, b.y + 4);
    ctx.restore();
  });

  units.forEach(drawUnitHD);

  bullets.forEach(b => {
    ctx.save();
    ctx.shadowBlur = 14; ctx.shadowColor = b.color;
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });

  shockwaves.forEach(s => {
    ctx.strokeStyle = s.color; ctx.globalAlpha = s.life / 18; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  });

  particles.forEach(p => {
    ctx.fillStyle = p.color; ctx.globalAlpha = p.life / 35;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  });

  floatTexts.forEach(f => {
    ctx.fillStyle = f.color; ctx.globalAlpha = f.life / 32;
    ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y);
    ctx.globalAlpha = 1;
  });

  ctx.restore();
}

function loop() { update(); draw(); requestAnimationFrame(loop); }

function endGame(win) {
  gameOver = true; document.getElementById('modal').style.display = 'flex';
  if (win) {
    const reward = cfg.winRewardMultiplier * level;
    gfc += reward; clanPoints += cfg.clanWinPoints; level++;
    localStorage.setItem('gf_arena_lvl', level); localStorage.setItem('gf_gfc', gfc); localStorage.setItem('gf_clan_pts', clanPoints);
    updateUI();
    document.getElementById('modal-title').innerText = '🏆 ' + currentEnemyClan + ' YENİLDİ!';
    document.getElementById('modal-desc').innerText = '+' + reward.toLocaleString('tr-TR') + ' GFC & +' + cfg.clanWinPoints + ' Klan Puanı';
  } else {
    document.getElementById('modal-title').innerText = '💥 KALE DÜŞTÜ';
    document.getElementById('modal-desc').innerText = 'Birliklerini gönderip tekrar saldır!';
  }
}

window.nextLevel = () => { units.length = 0; bullets.length = 0; particles.length = 0; energy = 6; combo = 0; gameOver = false; resetBases(); document.getElementById('modal').style.display = 'none'; };
window.addEventListener('resize', resize);
