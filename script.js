
document.addEventListener('DOMContentLoaded', () => {
  const user = { id: 'you', name: 'You', points: 30 };
  let leaderboard = [
    { id: 'a', name: 'Alex', points: 120 },
    { id: 'b', name: 'Blake', points: 95 },
    { id: 'c', name: 'Casey', points: 60 },
    user
  ];
  let poolAmount = 50;

  function renderLeaderboard() {
    const tbody = document.querySelector('#leaderboardTable tbody');
    tbody.innerHTML = '';
    leaderboard.sort((x,y)=>y.points-x.points);
    leaderboard.forEach((p,i)=>{
      const tr = document.createElement('tr');
      if(p.id === user.id) tr.classList.add('highlight');
      tr.innerHTML = `<td>${i+1}</td><td>${p.name}</td><td>${p.points}</td>`;
      tbody.appendChild(tr);
    });
  }

  function renderPool(){
    document.getElementById('poolAmount').textContent = `$${poolAmount}`;
    const poolVisual = document.getElementById('poolVisual');
    poolVisual.innerHTML = '';
    const top = leaderboard.slice().sort((a,b)=>b.points-a.points).slice(0,4);
    const total = top.reduce((s,p)=>s+p.points,0) || 1;
    top.forEach(p=>{
      const share = Math.round((p.points/total)*100);
      const dollars = Math.round((p.points/total)*poolAmount);
      const wrapper = document.createElement('div');
      wrapper.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:.95rem"><div>${p.name}</div><div>${dollars}$ • ${share}%</div></div><div class="pool-bar"><span style="width:${share}%;"></span></div>`;
      poolVisual.appendChild(wrapper);
    });
  }

  renderLeaderboard();
  renderPool();

  // interactions
  document.getElementById('btnLogWin').addEventListener('click', ()=> {
    user.points += 10;
    poolAmount += 2;
    renderLeaderboard();
    renderPool();
    flash('You logged a win! +10 points. Pool +$2.');
  });

  document.getElementById('btnPlayExercise').addEventListener('click', ()=> {
    openOverlay('Mini Decompression', 'Play a short breathing exercise (demo). Closes automatically after 10s.');
    setTimeout(()=>{ flash('Exercise complete (demo)'); closeOverlay(); }, 10000);
  });

  document.getElementById('btnViewPool').addEventListener('click', ()=>{
    document.getElementById('pool').scrollIntoView({behavior:'smooth', block:'center'});
    const el = document.getElementById('pool');
    el.classList.add('highlight-target');
    setTimeout(()=> el.classList.remove('highlight-target'), 1800);
  });

  document.getElementById('viewPoolBig').addEventListener('click', ()=> {
    openOverlay('Reward Pool Distribution', `Pool: $${poolAmount}. Distribution is based on current leaderboard.`);
  });

  document.getElementById('topUpPool').addEventListener('click', ()=> {
    poolAmount += 10;
    renderPool();
    flash('Pool topped up +$10 (demo).');
  });

  document.getElementById('simulateWin').addEventListener('click', ()=> {
    user.points += 10;
    poolAmount += 1;
    renderLeaderboard();
    renderPool();
  });

  document.getElementById('simulateOther').addEventListener('click', ()=> {
    const others = leaderboard.filter(l=>l.id!==user.id);
    const pick = others[Math.floor(Math.random()*others.length)];
    pick.points += Math.floor(Math.random()*15)+5;
    if(Math.random()<0.4) poolAmount += 2;
    renderLeaderboard();
    renderPool();
  });

  document.getElementById('signupForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = e.target.name.value.trim();
    const email = e.target.email.value.trim();
    flash(`Thanks ${name||'friend'}! You're on the waitlist (demo).`);
    e.target.reset();
  });

  function flash(msg){
    const el = document.getElementById('msg');
    el.textContent = msg;
    setTimeout(()=>{ if(el.textContent===msg) el.textContent=''; }, 3500);
  }

  // overlay and prototype steps (manual)
  const steps = [
    { title:'Welcome', text:'This guided prototype shows logging a win, leaderboard updates, and the reward pool.', focus:'.hero-actions' },
    { title:'Log a Win', text:'Click Next to log a win. This will add points and increase the pool.', focus:'#card-checkin', action: ()=>{ document.getElementById('btnLogWin').click(); } },
    { title:'Leaderboard', text:'Your score appears on the leaderboard in real time.', focus:'#leaderboardTable' },
    { title:'Reward Pool', text:'The pool is prominent here — view distribution and top it up to demonstrate.', focus:'#pool' },
    { title:'Signup', text:'Show the signup flow (demo).', focus:'#signupForm' },
    { title:'Complete', text:'You finished the walkthrough. Explore the app manually or replay.', focus:'.hero-actions' }
  ];

  let current = 0;
  const overlay = document.getElementById('overlay');
  const titleEl = document.getElementById('overlayTitle');
  const textEl = document.getElementById('overlayText');
  const next = document.getElementById('nextStep');
  const prev = document.getElementById('prevStep');
  const close = document.getElementById('closeOverlay');

  function show(i){
    if(i<0 || i>=steps.length) return;
    current = i;
    const s = steps[i];
    titleEl.textContent = s.title;
    textEl.textContent = s.text;
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden','false');
    document.querySelectorAll('.highlight-target').forEach(el=>el.classList.remove('highlight-target'));
    if(s.focus){
      const el = document.querySelector(s.focus);
      if(el){ el.classList.add('highlight-target'); el.scrollIntoView({behavior:'smooth', block:'center'}); }
    }
    prev.disabled = (i===0);
    next.textContent = (i===steps.length-1)?'Finish':'Next';
  }

  next.addEventListener('click', ()=> {
    const s = steps[current];
    if(s && typeof s.action === 'function'){
      try{ s.action(); } catch(e){ console.error(e); }
      renderLeaderboard(); renderPool();
    }
    if(current < steps.length-1) show(current+1); else closeOverlay();
  });

  prev.addEventListener('click', ()=> { if(current>0) show(current-1); });
  close.addEventListener('click', closeOverlay);

  function openOverlay(t, txt){ titleEl.textContent = t; textEl.textContent = txt; overlay.classList.remove('hidden'); overlay.setAttribute('aria-hidden','false'); }
  function closeOverlay(){ overlay.classList.add('hidden'); overlay.setAttribute('aria-hidden','true'); document.querySelectorAll('.highlight-target').forEach(el=>el.classList.remove('highlight-target')); }

  document.getElementById('playPrototype').addEventListener('click', ()=> { show(0); });
  document.getElementById('resetPrototype').addEventListener('click', ()=> {
    user.points = 30;
    leaderboard = [{ id:'a', name:'Alex', points:120 },{ id:'b', name:'Blake', points:95 },{ id:'c', name:'Casey', points:60 }, user];
    poolAmount = 50;
    renderLeaderboard(); renderPool(); closeOverlay(); flash('Prototype reset.');
  });

  document.addEventListener('keydown', (e)=> { if(e.key==='Escape') closeOverlay(); });
});
