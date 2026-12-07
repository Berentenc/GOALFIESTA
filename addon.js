(async()=>{
  const ld=u=>new Promise(r=>{const s=document.createElement('script');s.src=u;s.onload=r;document.head.appendChild(s);});
  if(!window.firebase){
    const h='//www gstatic com/firebasejs/10 12 2/'.replace(/ /g,'.');
    await ld(h+'firebase-app-compat.js');
    await ld(h+'firebase-firestore-compat.js');
  }
  if(!firebase.apps.length){
    firebase.initializeApp({apiKey:"AIzaSyAkDBrQd2TT6RmVDDtD30y6MhhJuFPYOsI",authDomain:"goalfiesta-704ef firebaseapp com".replace(/ /g,'.'),projectId:"goalfiesta-704ef",storageBucket:"goalfiesta-704ef firebasestorage app".replace(/ /g,'.'),messagingSenderId:"838534589177",appId:"1:838534589177:web:113dc20a40cced326d1028"});
  }
  const fdb=firebase.firestore(),tg=window.Telegram&&Telegram.WebApp,u=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user;
  const UID=u?String(u.id):(localStorage.getItem('gf_uid')||'g_'+Math.random().toString(36).slice(2,8));
  const UNAME=u?(u.first_name+(u.username?' (@'+u.username+')':'')):'Kaptan_'+UID.slice(-4);
  const now=new Date(),DAILY_CODE='GF'+String(now.getDate()).padStart(2,'0')+String(now.getMonth()+1).padStart(2,'0');
  let leaders='';

  const SKINS=[
    {lv:1,min:0,ic:'🎁',n:'Çaylak',bg:'radial-gradient(circle at 50% 6%,#4a1296,#140736 52%,#050210)',f:280,mel:[261,329,392],t:650},
    {lv:2,min:2500,ic:'⚽',n:'Bronz',bg:'radial-gradient(circle at 50% 6%,#005f99,#0b1d48 52%,#03091a)',f:350,mel:[293,370,440],t:550},
    {lv:3,min:10000,ic:'🧳',n:'Gümüş',bg:'radial-gradient(circle at 50% 6%,#334155,#1e1b4b 52%,#060814)',f:420,mel:[329,392,494],t:480},
    {lv:4,min:35000,ic:'🏆',n:'Altın',bg:'radial-gradient(circle at 50% 6%,#78350f,#2e1065 52%,#090414)',f:490,mel:[392,494,587],t:420},
    {lv:5,min:100000,ic:'💎',n:'Elmas',bg:'radial-gradient(circle at 50% 6%,#065f46,#0f172a 52%,#020617)',f:560,mel:[440,554,659],t:370},
    {lv:6,min:250000,ic:'👑',n:'8K Galaksi',bg:'radial-gradient(circle at 50% 6%,#701a75,#311042 45%,#090214)',f:650,mel:[523,659,784],t:320}
  ];

  let ac=null,step=0,lastT=0,bgm=null;
  function curSkin(){const st=JSON.parse(localStorage.getItem('gf_8k')||'{}');let k=SKINS[0];SKINS.forEach(x=>{if((st.c||0)>=x.min)k=x;});const c=+localStorage.getItem('gf_cs')||0;return(c&&c<=k.lv)?SKINS[c-1]:k;}
  window.playSfx=t=>{const st=JSON.parse(localStorage.getItem('gf_8k')||'{}');if(st.sound===false)return;try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const sk=curSkin(),o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=t==='win'?'triangle':'sine';o.frequency.setValueAtTime(t==='win'?sk.f*1.5:sk.f+Math.random()*80,n);g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.001,n+.15);o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+.15);}catch(e){}};
  function startBgm(ms){if(bgm)clearInterval(bgm);lastT=ms;bgm=setInterval(()=>{const st=JSON.parse(localStorage.getItem('gf_8k')||'{}');if(st.sound===false||!ac||ac.state!=='running')return;const sk=curSkin(),o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type='sine';o.frequency.setValueAtTime(sk.mel[step++%sk.mel.length]*.5,n);g.gain.setValueAtTime(.02,n);g.gain.exponentialRampToValueAtTime(.0008,n+.4);o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+.4);},ms);}
  document.addEventListener('pointerdown',()=>{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();if(!bgm)startBgm(curSkin().t);},{once:true});

  if(!document.getElementById('gf-rb-fab')){
    document.body.insertAdjacentHTML('beforeend',`
      <button id="gf-rb-fab" onclick="openRB()" style="position:fixed;right:10px;top:46%;z-index:9999;background:linear-gradient(135deg,#d90429,#ff2a6d);border:2px solid #ffd500;color:#fff;padding:9px 11px;border-radius:16px;font-weight:900;font-size:12px;box-shadow:0 0 18px rgba(255,42,109,.8)">🧧<br>RedBox</button>
      <button id="gf-sk-fab" onclick="openSkins()" style="position:fixed;left:10px;top:46%;z-index:9999;background:rgba(20,10,50,.92);border:2px solid #00f5a0;color:#00f5a0;padding:9px 11px;border-radius:16px;font-weight:900;font-size:12px;box-shadow:0 0 18px rgba(0,245,160,.5)">✨<br>Lv.1</button>
    `);
  }

  function evo(){const sk=curSkin(),b=document.getElementById('gf-sk-fab');document.body.style.background=sk.bg;if(b)b.innerHTML=`${sk.ic}<br>Lv.${sk.lv}`;if(sk.t!==lastT&&bgm)startBgm(sk.t);}
  setInterval(evo,1000);evo();

  window.openSkins=()=>{const c=(JSON.parse(localStorage.getItem('gf_8k')||'{}')).c||0;document.getElementById('m-in').innerHTML=`<h3>🎨 Sahne, Ses & Kostüm</h3>`+SKINS.map(x=>{const ok=c>=x.min;return`<div class="row" style="margin:0;opacity:${ok?1:.4}"><div class="ic">${x.ic}</div><div class="tx"><b>Lv.${x.lv} ${x.n}</b><small>${ok?'Sahne & Müzik Aktif':x.min+' ⚽'}</small></div>${ok?`<button onclick="localStorage.setItem('gf_cs','${x.lv}');document.getElementById('modal').classList.remove('on')">Seç</button>`:'🔒'}</div>`;}).join('')+`<button class="cta" onclick="document.getElementById('modal').classList.remove('on')">Kapat</button>`;document.getElementById('modal').classList.add('on');};
  window.openRB=(c='')=>{document.getElementById('m-in').innerHTML=`<h3>🧧 GOALFIESTA RedBox</h3><input id="rb-c" placeholder="Kod (GF-XXXX)" value="${c}"><button class="cta mint" onclick="claimRB()">🧧 Kutuyu Aç & Coin Kap</button><div style="display:flex;gap:5px"><input id="rb-a" type="number" value="1000"><input id="rb-n" type="number" value="5"></div><button class="cta" style="background:#d90429" onclick="makeRB()">➕ Kutu Oluştur (+%15 Bonus)</button><button class="cta" style="background:rgba(255,255,255,.15)" onclick="document.getElementById('modal').classList.remove('on')">Kapat</button>`;document.getElementById('modal').classList.add('on');};
  window.makeRB=async()=>{const t=+document.getElementById('rb-a').value||0,n=+document.getElementById('rb-n').value||0,st=JSON.parse(localStorage.getItem('gf_8k')||'{}');if(t<200||n<1||(st.c||0)<t)return alert('Yetersiz bakiye!');const code='GF-'+Math.random().toString(36).slice(2,6).toUpperCase(),bon=Math.floor(t*.15);st.c=(st.c||0)-t+bon;localStorage.setItem('gf_8k',JSON.stringify(st));if(typeof up==='function')up();await fdb.collection('redboxes').doc(code).set({code,rem:t,cnt:n,users:[]});await fdb.collection('chat').add({uid:UID,name:UNAME,text:`🧧 REDBOX PAYLAŞTI! Kod: ${code} (${t} ⚽ / ${n} Kişi)`,ts:Date.now()});alert(`🧧 Kod: ${code} (+${bon} ⚽ bonus!)`);document.getElementById('modal').classList.remove('on');};
  window.claimRB=async()=>{const code=(document.getElementById('rb-c').value||'').trim().toUpperCase();if(!code)return;try{let w=0;await fdb.runTransaction(async tx=>{const ref=fdb.collection('redboxes').doc(code),sn=await tx.get(ref);if(!sn.exists||sn.data().cnt<=0||(sn.data().users||[]).includes(UID))throw'Tükenmiş veya alınmış!';const d=sn.data();w=d.cnt===1?d.rem:Math.max(1,Math.floor((d.rem/d.cnt)*(.5+Math.random())));tx.update(ref,{rem:d.rem-w,cnt:d.cnt-1,users:[...(d.users||[]),UID]});});const st=JSON.parse(localStorage.getItem('gf_8k')||'{}');st.c=(st.c||0)+w;localStorage.setItem('gf_8k',JSON.stringify(st));if(typeof up==='function')up();document.getElementById('modal').classList.remove('on');alert(`🧧 +${w} ⚽ Kazandın!`);}catch(e){alert('❌ '+e);}};

  const go=p=>window.open(('//'+p).replace(/ /g,'.'),'_blank');
  window.shareSoc=p=>{const g='https:'+'//berentenc github io/GOALFIESTA/'.replace(/ /g,'.'),txt=`⚽ GOALFIESTA Şifre: ${DAILY_CODE} (+10.000 ⚽)\n🏆 Liderler:\n${leaders}\n👇 Oyna:`;go(p==='x'?'twitter com/intent/tweet?text='+encodeURIComponent(txt)+'&url='+encodeURIComponent(g):'t me/share/url?url='+encodeURIComponent(g)+'&text='+encodeURIComponent(txt));};
  document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const tx=(b.innerText||'').toLowerCase();if(tx.includes('tiktok')&&!tx.includes('şifre'))go('www tiktok com/@goal fiesta');else if(tx.includes('twitter')||tx.includes('x '))go('share google/FmayMCRsqElEVFUD2');else if(tx.includes('telegram')&&!tx.includes('duyur'))go('t me/+OTFJ3Ac1h4cyMTE8');if(tx.includes('şifreyi kullan')){const inp=document.querySelector('#modal input[type="text"]'),code=inp?inp.value.trim().toUpperCase():'',used=JSON.parse(localStorage.getItem('gf_codes')||'{}');if(code&&!used[code]&&(code===DAILY_CODE||code==='GOAL2026')){used[code]=1;localStorage.setItem('gf_codes',JSON.stringify(used));const st=JSON.parse(localStorage.getItem('gf_8k')||'{}');st.c=(st.c||0)+10000;localStorage.setItem('gf_8k',JSON.stringify(st));if(typeof up==='function')up();alert(`🔑 ${code} Onaylandı! +10.000 ⚽`);}}},true);

  fdb.collection('chat').orderBy('ts','desc').limit(35).onSnapshot(sn=>{const box=document.getElementById('chat-box');if(!box)return;const a=[];sn.forEach(d=>a.push(d.data()));a.reverse();box.innerHTML=a.map(m=>`<div class="msg ${m.uid===UID?'me':''}"><b>${m.name}</b><p data-rb="${m.text||''}" onclick="const mt=this.dataset.rb.match(/GF-[A-Z0-9]{4}/);if(mt)openRB(mt[0])">${String(m.text||'').replace(/</g,'&lt;')}</p></div>`).join('');box.scrollTop=box.scrollHeight;});
