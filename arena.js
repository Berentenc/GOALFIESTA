const canvas = document.getElementById('arena');
const ctx = canvas.getContext('2d');
let W = 360, H = 500, level = parseInt(localStorage.getItem('gf_arena_lvl')) || 1;
let gfc = parseInt(localStorage.getItem('gf_gfc')) || 8900600;
let clanName = localStorage.getItem('gf_clan_name') || 'KLAN KUR';
let clanPoints = parseInt(localStorage.getItem('gf_clan_pts')) || 0;
let energy = 5, gameOver = false, enemySpawnTimer = 0, cfg = null;
let playerBase = { x: 180, y: 450, hp: 1000, maxHp: 1000 };
let enemyBase = { x: 180, y: 50, hp: 1000, maxHp: 1000 };
const units = [], bullets = [];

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
  playerBase.x = W / 2; playerBase.y = H - 45;
  enemyBase.x = W / 2; enemyBase.y = 45;
}

function resetBases() {
  playerBase = { x: W / 2, y: H - 45, hp: 1000 + (level * 150), maxHp: 1000 + (level * 150) };
  enemyBase  = { x: W / 2, y: 45,     hp: 900 + (level * 250),  maxHp: 900 + (level * 250) };
}

function updateUI() {
  document.getElementById('ui-lvl').innerText = level;
  document.getElementById('ui-gfc').innerText = gfc.toLocaleString('tr-TR');
  document.getElementById('ui-clan').innerText = clanName;
  document.getElementById('clan-stats').innerText = 'Klan Puanı: ' + clanPoints.toLocaleString('tr-TR') + ' | Global Lig: Bronz';
}

window.openClanModal = () => { document.getElementById('clan-modal').style.display = 'flex'; };
window.closeClanModal = () => { document.getElementById('clan-modal').style.display = 'none'; };
window.saveClan = () => {
  const val = document.getElementById('clan-name-input').value.trim().toUpperCase();
  if (val.length >= 2) { clanName = val; localStorage.setItem('gf_clan_name', clanName); updateUI(); closeClanModal(); }
};

window.spawnUnit = (type, isEnemy) => {
  if (gameOver || !cfg) return;
  const spec = cfg.units[type];
  if (!isEnemy) { if (energy < spec.cost) return; energy -= spec.cost; }
  units.push({
    isEnemy: !!isEnemy, x: W / 2 + (Math.random() - 0.5) * (W * 0.6),
    y: isEnemy ? enemyBase.y + 35 : playerBase.y - 35,
    hp: spec.hp * (1 + level * 0.1), maxHp: spec.hp * (1 + level * 0.1),
    speed: spec.speed, range: spec.range, dmg: spec.dmg * (1 + level * 0.08),
    rate: spec.rate, cooldown: 0, color: isEnemy ? '#f43f5e' : spec.color, radius: spec.radius
  });
};

window.fireUltimate = () => {
  if (gameOver || energy < 7) return;
  energy -= 7;
  bullets.push({ x: W / 2, y: playerBase.y - 20, tx: enemyBase.x, ty: enemyBase.y, speed: 9, dmg: 320 + (level * 40), color: '#fbbf24', radius: 12, isUlt: true, isEnemy: false });
};

function update() {
  if (gameOver || !cfg) return;
  if (energy < cfg.maxEnergy) energy = Math.min(cfg.maxEnergy, energy + 0.02);
  document.getElementById('ui-energy').innerText = Math.floor(energy);
  document.getElementById('energy-bar').style.width = (energy * 10) + '%';
  document.getElementById('btn-scout').classList.toggle('disabled', energy < 2);
  document.getElementById('btn-sniper').classList.toggle('disabled', energy < 3);
  document.getElementById('btn-tank').classList.toggle('disabled', energy < 4);
  document.getElementById('btn-nuke').classList.toggle('disabled', energy < 7);

  if (++enemySpawnTimer >= Math.max(80, 150 - level * 6)) {
    enemySpawnTimer = 0;
    const pool = ['scout', 'scout', 'sniper', 'tank'];
    window.spawnUnit(pool[Math.floor(Math.random() * pool.length)], true);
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
    if (minDist <= u.range) {
      if (u.cooldown <= 0) {
        u.cooldown = u.rate;
        bullets.push({ x: u.x, y: u.y, tx: target.x, ty: target.y, speed: 7, dmg: u.dmg, color: u.color, radius: 4, isUlt: false, isEnemy: u.isEnemy });
      }
    } else {
      const ang = Math.atan2(target.y - u.y, target.x - u.x);
      u.x += Math.cos(ang) * u.speed; u.y += Math.sin(ang) * u.speed;
    }
    if (u.hp <= 0) units.splice(i, 1);
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    const ang = Math.atan2(b.ty - b.y, b.tx - b.x);
    b.x += Math.cos(ang) * b.speed; b.y += Math.sin(ang) * b.speed;
    if (Math.hypot(b.tx - b.x, b.ty - b.y) < 15) {
      if (b.isUlt) {
        enemyBase.hp -= b.dmg;
        units.forEach(u => { if (u.isEnemy && Math.hypot(u.x - b.x, u.y - b.y) < 110) u.hp -= b.dmg; });
      } else {
        const tBase = b.isEnemy ? playerBase : enemyBase;
        if (Math.hypot(tBase.x - b.x, tBase.y - b.y) < 45) tBase.hp -= b.dmg;
        for (const u of units) { if (u.isEnemy !== b.isEnemy && Math.hypot(u.x - b.x, u.y - b.y) < 25) { u.hp -= b.dmg; break; } }
      }
      bullets.splice(i, 1);
    }
  }
  if (enemyBase.hp <= 0) endGame(true);
  else if (playerBase.hp <= 0) endGame(false);
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255, 215, 0, 0.25)'; ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
  [ [enemyBase, '#f43f5e', 'RAKİP ÜS'], [playerBase, '#00f2fe', 'GOAL KALESİ'] ].forEach(([b, c, lbl]) => {
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = c; ctx.lineWidth = 3;
    ctx.fillRect(b.x - 55, b.y - 20, 110, 40); ctx.strokeRect(b.x - 55, b.y - 20, 110, 40);
    ctx.fillStyle = c; ctx.fillRect(b.x - 45, b.y - 6, 90 * Math.max(0, b.hp / b.maxHp), 12);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(lbl + ': ' + Math.max(0, Math.ceil(b.hp)), b.x, b.y + 3);
  });
  units.forEach(u => {
    ctx.fillStyle = u.color; ctx.beginPath(); ctx.arc(u.x, u.y, u.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = u.isEnemy ? '#f43f5e' : '#4ade80'; ctx.fillRect(u.x - 12, u.y - u.radius - 7, 24 * Math.max(0, u.hp / u.maxHp), 4);
  });
  bullets.forEach(b => { ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2); ctx.fill(); });
}

function loop() { update(); draw(); requestAnimationFrame(loop); }

function endGame(win) {
  gameOver = true; document.getElementById('modal').style.display = 'flex';
  if (win) {
    const reward = cfg.winRewardMultiplier * level;
    gfc += reward; clanPoints += cfg.clanWinPoints; level++;
    localStorage.setItem('gf_arena_lvl', level); localStorage.setItem('gf_gfc', gfc); localStorage.setItem('gf_clan_pts', clanPoints);
    updateUI();
    document.getElementById('modal-title').innerText = '🏆 ZAFER! LEVEL ATLADIN';
    document.getElementById('modal-desc').innerText = '+' + reward.toLocaleString('tr-TR') + ' GFC & +' + cfg.clanWinPoints + ' Klan Puanı';
  } else {
    document.getElementById('modal-title').innerText = '💥 ÜS YIKILDI';
    document.getElementById('modal-desc').innerText = 'Tekrar saldır!';
  }
}

window.nextLevel = () => { units.length = 0; bullets.length = 0; energy = 5; gameOver = false; resetBases(); document.getElementById('modal').style.display = 'none'; };
window.addEventListener('resize', resize);
