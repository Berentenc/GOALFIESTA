(function(){
  if(document.getElementById("gf-match-fab"))return;
  const myName=localStorage.getItem("gf_uname")||"Taraftar";
  const st=document.createElement("style");
  st.innerHTML=`#gf-match-fab{position:fixed;bottom:208px;right:14px;width:50px;height:50px;border-radius:50%;background:linear-gradient(135deg,#10b981,#047857);box-shadow:0 0 20px rgba(16,185,129,.85);display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer;z-index:99990;border:2px solid #fff}#gf-match-modal{position:fixed;bottom:-100%;left:0;width:100%;height:86vh;overflow-y:auto;background:linear-gradient(180deg,#0f172a,#060911);border-top:2px solid #10b981;border-radius:24px 24px 0 0;padding:16px;z-index:99999;transition:bottom .3s ease;color:#fff;font-family:sans-serif;box-sizing:border-box}#gf-match-modal.open{bottom:0}.gfm-nav{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#1e293b;padding:4px;border-radius:12px;margin:10px 0}.gfm-nav-btn{text-align:center;padding:7px 4px;border-radius:9px;font-size:12px;font-weight:800;cursor:pointer;color:#94a3b8}.gfm-nav-btn.active{background:linear-gradient(90deg,#10b981,#059669);color:#fff}.gfm-pills{display:flex;gap:6px;margin:8px 0;overflow-x:auto}.gfm-pill{background:#1e293b;border:1px solid #334155;color:#cbd5e1;padding:6px 12px;border-radius:20px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap}.gfm-pill.active{background:#fbbf24;color:#000}.gfm-card{background:#131c31;border:1px solid #1e293b;border-radius:16px;padding:12px;margin-bottom:10px}.gfm-top{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8;margin-bottom:8px}.gfm-teams{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:13px;margin-bottom:10px}.gfm-score{background:#090d16;border:1px solid #334155;padding:4px 10px;border-radius:10px;color:#fbbf24}.gfm-odds{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.gfm-btn{background:#1e293b;border:1px solid #334155;color:#fff;padding:8px 4px;border-radius:10px;font-size:11px;font-weight:700;cursor:pointer;text-align:center}.gfm-btn.picked{background:#10b981;color:#000}.gfm-gift-mini{background:rgba(251,191,36,.15);border:1px solid #fbbf24;color:#fbbf24;padding:3px 8px;border-radius:8px;font-size:10px;font-weight:800;cursor:pointer}.gfm-row{display:flex;justify-content:space-between;align-items:center;background:#131c31;border:1px solid #1e293b;padding:10px 12px;border-radius:12px;margin-bottom:6px;font-size:12px}`;
  document.head.appendChild(st);

  const fab=document.createElement("div");fab.id="gf-match-fab";fab.innerHTML="⚽";document.body.appendChild(fab);
  const modal=document.createElement("div");modal.id="gf-match-modal";
  modal.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><div><strong style="font-size:15px;color:#10b981">⚽ CANLI ARENA & TAHMİN</strong><div style="font-size:11px;color:#94a3b8">Bakiye: <span id="gfm-bal" style="color:#fbbf24;font-weight:800">0 GFC</span></div></div><button id="gfm-close" style="background:#1e293b;border:1px solid #334155;color:#fff;width:30px;height:30px;border-radius:50%">✖</button></div><div class="gfm-nav"><div class="gfm-nav-btn active" data-v="matches">⚽ Maçlar</div><div class="gfm-nav-btn" data-v="mypicks">🎯 Tahminlerim</div><div class="gfm-nav-btn" data-v="standings">📊 Puan D.</div></div><div id="gfm-v-matches"><div class="gfm-pills" id="gfm-time-tabs"><div class="gfm-pill active" data-t="ALL">🔥 Tümü</div><div class="gfm-pill" data-t="live">🔴 Canlı</div><div class="gfm-pill" data-t="today">📅 Bugün</div></div><div class="gfm-pills" id="gfm-league-tabs"><div class="gfm-pill active" data-l="ALL">🌍 Tüm Ligler</div><div class="gfm-pill" data-l="Süper Lig">🇹🇷 Süper Lig</div><div class="gfm-pill" data-l="Avrupa">🏆 Avrupa</div></div><div id="gfm-list"></div></div><div id="gfm-v-mypicks" style="display:none"><div id="gfm-picks-list"></div></div><div id="gfm-v-standings" style="display:none"><div id="gfm-stand-list"></div></div>`;
  document.body.appendChild(modal);

  let MATCHES=[
    {id:"fb1",time:"live",league:"Süper Lig",status:"CANLI 67'",home:"Fenerbahçe",away:"Trabzonspor",score:"2 - 1",o1:1.75,ox:3.40,o2:4.10},
    {id:"fb2",time:"live",league:"Süper Lig",status:"CANLI 54'",home:"Galatasaray",away:"Beşiktaş",score:"1 - 1",o1:1.90,ox:3.30,o2:3.60},
    {id:"fb3",time:"today",league:"Avrupa",status:"23:00",home:"Real Madrid",away:"Arsenal",score:"- : -",o1:2.05,ox:3.45,o2:3.20},
    {id:"fb4",time:"today",league:"Avrupa",status:"23:00",home:"Inter",away:"Bayern Münih",score:"- : -",o1:2.45,ox:3.25,o2:2.65}
  ];

  async function fetchLive(){
    try{
      const urls=[
        {u:"https://espn.com",lg:"Süper Lig"},
        {u:"https://espn.com",lg:"Avrupa"}
      ];
      const arr=[];
      for(const it of urls){
        const r=await fetch(it.u),d=await r.json();
        (d.events||[]).forEach(ev=>{
          const c=ev.competitions?.[0];if(!c)return;
          const h=c.competitors?.find(x=>x.homeAway==="home"),a=c.competitors?.find(x=>x.homeAway==="away"),st=ev.status?.type?.state;
          arr.push({id:String(ev.id),time:st==="in"?"live":"today",league:it.lg,status:st==="in"?("CANLI "+(ev.status?.displayClock||"")):(ev.status?.type?.shortDetail||"Bugün"),home:h?.team?.shortDisplayName||"Ev",away:a?.team?.shortDisplayName||"Dep",score:st==="pre"?"- : -":`${h?.score||0} - ${a?.score||0}`,o1:1.95,ox:3.25,o2:3.10});
        });
      }
      if(arr.length)MATCHES=arr;
    }catch(_){}
    renderM();
  }

  let curT="ALL",curL="ALL";
  const picks=JSON.parse(localStorage.getItem("gf_picks_v2")||"{}");
  const findGfc=()=>Array.from(document.querySelectorAll("span,div,b")).find(e=>e.children.length===0&&/[\d.,]+\s*GFC/.test(e.textContent));
  const getGfc=()=>{const e=findGfc();return e?Number(e.textContent.replace(/[^0-9]/g,""))||0:0};
  const addGfc=(d)=>{const n=Math.max(0,getGfc()+d),e=findGfc();if(e)e.textContent=n.toLocaleString("tr-TR")+" GFC";document.getElementById("gfm-bal").textContent=n.toLocaleString("tr-TR")+" GFC"};

  function renderM(){
    const f=MATCHES.filter(m=>(curT==="ALL"||m.time===curT)&&(curL==="ALL"||m.league===curL));
    document.getElementById("gfm-list").innerHTML=f.length?f.map(m=>{
      const p=picks[m.id]?.choice;
      return `<div class="gfm-card"><div class="gfm-top"><span>🏆 ${m.league} • <strong style="color:${m.time==='live'?'#ef4444':'#38bdf8'}">${m.status}</strong></span><button class="gfm-gift-mini" onclick="window.gfMatchGift('${m.home} - ${m.away}')">🎁 Maça Hediye</button></div><div class="gfm-teams"><span>${m.home}</span><span class="gfm-score">${m.score}</span><span>${m.away}</span></div><div class="gfm-odds"><div class="gfm-btn ${p==='1'?'picked':''}" onclick="window.gfPick('${m.id}','1',${m.o1})">MS 1 (${m.o1})</div><div class="gfm-btn ${p==='X'?'picked':''}" onclick="window.gfPick('${m.id}','X',${m.ox})">MS X (${m.ox})</div><div class="gfm-btn ${p==='2'?'picked':''}" onclick="window.gfPick('${m.id}','2',${m.o2})">MS 2 (${m.o2})</div></div></div>`;
    }).join(""):`<div style="text-align:center;color:#64748b;padding:20px">Bu filtrede maç yok.</div>`;
  }

  window.gfMatchGift=(t)=>{modal.classList.remove("open");const i=document.getElementById("gf-rec"),gm=document.getElementById("gf-gift-modal");if(i&&gm){i.value=t+" Tribünü";gm.classList.add("open")}};
  window.gfPick=(id,ch,odd)=>{
    if(picks[id])return alert("Bu maça zaten tahmin yaptınız!");
    if(getGfc()<500)return alert("En az 500 GFC gerekiyor!");
    addGfc(-500);const m=MATCHES.find(x=>x.id===id);
    picks[id]={match:`${m.home} - ${m.away}`,choice:ch,odd,win:Math.round(500*odd)};
    localStorage.setItem("gf_picks_v2",JSON.stringify(picks));renderM();
    if(window.firebase&&firebase.firestore)firebase.firestore().collection("chat").add({user:"⚽ TAHMİN",text:`${myName}, ${m.home} - ${m.away} maçına MS ${ch} (${odd}x) oynadı!`,timestamp:firebase.firestore.FieldValue.serverTimestamp()}).catch(()=>{});
    alert(`✅ Tahmin Alındı! Olası Kazanç: ${picks[id].win} GFC`);
  };

  document.querySelectorAll(".gfm-nav-btn").forEach(b=>b.onclick=function(){
    document.querySelectorAll(".gfm-nav-btn").forEach(x=>x.classList.remove("active"));this.classList.add("active");
    const v=this.dataset.v;
    document.getElementById("gfm-v-matches").style.display=v==="matches"?"block":"none";
    document.getElementById("gfm-v-mypicks").style.display=v==="mypicks"?"block":"none";
    document.getElementById("gfm-v-standings").style.display=v==="standings"?"block":"none";
    if(v==="mypicks"){const a=Object.values(picks).reverse();document.getElementById("gfm-picks-list").innerHTML=a.length?a.map(p=>`<div class="gfm-row"><div><strong>${p.match}</strong><div style="font-size:11px;color:#94a3b8">MS ${p.choice} (${p.odd}x)</div></div><strong style="color:#fbbf24">+${p.win} GFC</strong></div>`).join(""):`<div style="text-align:center;color:#64748b;padding:20px">Henüz tahmin yok.</div>`}
    if(v==="standings"){document.getElementById("gfm-stand-list").innerHTML=[{n:"Galatasaray",p:41},{n:"Fenerbahçe",p:38},{n:"Samsunspor",p:32},{n:"Beşiktaş",p:29}].map((t,i)=>`<div class="gfm-row"><span><strong>${i+1}.</strong> ${t.n}</span><strong style="color:#fbbf24">${t.p} Puan</strong></div>`).join("")}
  });
  document.querySelectorAll("#gfm-time-tabs .gfm-pill").forEach(e=>e.onclick=function(){document.querySelectorAll("#gfm-time-tabs .gfm-pill").forEach(x=>x.classList.remove("active"));this.classList.add("active");curT=this.dataset.t;renderM()});
  document.querySelectorAll("#gfm-league-tabs .gfm-pill").forEach(e=>e.onclick=function(){document.querySelectorAll("#gfm-league-tabs .gfm-pill").forEach(x=>x.classList.remove("active"));this.classList.add("active");curL=this.dataset.l;renderM()});

