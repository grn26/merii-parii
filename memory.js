(() => {
const $ = id => document.getElementById(id);
const fx = window.__fx || {burst(){}};
const PHOTOS = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32];
const CAP = {};
const setCap = (ids, text, ord) => ids.forEach((p,i) => CAP[p] = {t:text, o:ord + i*.01});
setCap([0], 'Half a heart each · December 2024', 1);
setCap([1,3,4,5,6,7,8,9,10,2], 'First visit · Seattle · March 2025', 2);
setCap([12], 'Dinner together · August 2025', 3);
setCap([13,14,15,16,17,18,19,20], 'Crystal Mountain · August 2025', 3.1);
setCap([21], 'Your first ring · August 2025', 3.5);
setCap([11], 'Our first anniversary · November 2025', 4);
setCap([32], 'Your name in the sand · March 2026', 5);
setCap([22,23,24,25,26,27], 'Cannon Beach · August 2026', 6);
setCap([28,29,30], 'Diablo Lake · August 2026', 6.1);
setCap([31], 'Your second ring · August 2026', 6.5);
const SIZES = {easy:{pairs:6, cols:3}, normal:{pairs:8, cols:4}, hard:{pairs:10, cols:4}};
const big = {};
let streak = 0, peeked = false, matched = [], mode = 'normal', first = null, lock = false, moves = 0, found = 0, t0 = 0, timer = null, ac = null;
try { mode = localStorage.getItem('oursky-mm-mode') || 'normal'; } catch(e) {}
if(!SIZES[mode]) mode = 'normal';

const css = `
#mm{position:fixed;inset:0;z-index:12;background:linear-gradient(180deg,#140b3d,#2a1766 60%,#4a1f6e);display:flex;flex-direction:column;opacity:0;pointer-events:none;transition:opacity .4s;padding:var(--top) 0 var(--bot)}
#mm.on{opacity:1;pointer-events:auto}
.mmtop{display:flex;align-items:center;gap:8px;padding:12px 14px 6px}
.mmtop h3{flex:1;margin:0;font-family:Kalam,cursive;font-size:22px;white-space:nowrap;color:var(--pink);font-weight:700}
.mmtop button,.mmmodes button{background:rgba(255,255,255,.12);border:0;border-radius:999px;min-height:40px;padding:6px 16px;font-size:15px;color:var(--ink)}
.mmstats{display:flex;gap:16px;padding:0 16px 8px;font-size:15px;color:var(--soft)}
.mmstats b{color:var(--ink);font-weight:600}
.mmmodes{display:flex;gap:6px;padding:0 14px 10px}
.mmmodes button{min-height:34px;padding:4px 14px;font-size:14px;color:var(--soft)}
.mmmodes button.on{background:var(--pink);color:#2a1650;font-weight:600}
#mmgrid{flex:1;min-height:0;display:grid;gap:8px;padding:4px 14px 14px;align-content:center;perspective:900px}
.mc{position:relative;aspect-ratio:3/4;border:0;padding:0;background:none;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;transition:transform .5s cubic-bezier(.3,.7,.3,1);will-change:transform;-webkit-tap-highlight-color:transparent}
.mc.up,.mc.ok{transform:rotateY(180deg)}
.mc .f,.mc .b{position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;transform:translateZ(0)}
.mc .b{background:radial-gradient(circle at 50% 40%,#3b2290,#1c0f4d);border:1px solid rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center}
.mc .b::before{content:"";width:34%;aspect-ratio:1;background:radial-gradient(circle,#fff7e8 0%,#ffd166 40%,rgba(255,209,102,0) 70%);border-radius:50%}
.mc .b::after{content:"A & J";position:absolute;bottom:8px;left:0;right:0;text-align:center;font-family:Kalam,cursive;font-size:12px;color:rgba(255,179,200,.7)}
.mc .f{transform:rotateY(180deg) translateZ(0);transition:box-shadow .4s;background:#fff;padding:4px 4px 14px;border-radius:6px}
.mc .f img{width:100%;height:100%;object-fit:cover;display:block;border-radius:3px}
.mc.ok .f{box-shadow:0 0 0 3px var(--gold),0 0 18px rgba(255,209,102,.6)}
#mmwin{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,5,30,.6);opacity:0;pointer-events:none;transition:opacity .5s}
#mmwin.on{opacity:1;pointer-events:auto}
#mmwin .in{position:relative;background:#fff;color:#2a1650;border-radius:22px;padding:22px 20px;max-width:340px;width:100%;text-align:center}
#mmwin h4{font-family:Kalam,cursive;font-size:28px;color:#5b4bd1;margin:0 0 6px}
#mmwin p{margin:0 0 14px;font-size:16px}
#mmwin button{border:0;border-radius:999px;padding:12px 24px;min-height:48px;font-size:17px;font-weight:600;color:#fff;background:linear-gradient(90deg,#6f8dff,#a979ff);margin:4px}
#mmwin button.g{background:#f0e8ff;color:#2a1650}
#mmwin .x{position:absolute;top:10px;right:10px;width:36px;height:36px;min-height:0;padding:0;margin:0;border-radius:50%;background:#f0e8ff;color:#2a1650;font-size:20px;font-weight:400;line-height:1}
#mmzoom{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0;transition:opacity .3s}
#mmzoom.on{opacity:1}
#mmzoom img{opacity:0;transition:opacity .2s,transform .35s cubic-bezier(.2,1.4,.4,1);max-width:78%;max-height:62%;border:6px solid #fff;border-bottom-width:26px;border-radius:6px;transform:rotate(-3deg) scale(.9);transition:transform .35s cubic-bezier(.2,1.4,.4,1);box-shadow:0 20px 50px rgba(0,0,0,.5)}
#mmzoom.on img{transform:rotate(-3deg) scale(1)}
#mmzoom img.ready{opacity:1}
#mmzoom{flex-direction:column}
#mmcap{margin-top:-6px;background:#fff;color:#2a1650;font-family:Kalam,cursive;font-size:17px;padding:2px 14px 6px;border-radius:0 0 6px 6px;transform:rotate(-3deg);opacity:0;transition:opacity .25s;max-width:78%;text-align:center}
#mmzoom.on #mmcap.ready{opacity:1}
#mmstreak{position:absolute;left:0;right:0;top:calc(var(--top) + 118px);text-align:center;font-family:Kalam,cursive;font-size:clamp(26px,8vw,36px);color:#ffd166;text-shadow:0 3px 14px rgba(20,10,50,.7);opacity:0;transform:translateY(10px) scale(.9);transition:all .45s cubic-bezier(.2,1.4,.4,1);pointer-events:none}
#mmstreak.on{opacity:1;transform:none}
#mmpeek{margin-left:auto}
#mmpeek:disabled{opacity:.4}
#mmwin .in{max-height:calc(100% - 20px);overflow-y:auto;-webkit-overflow-scrolling:touch}
.lane{position:relative;text-align:left;margin:6px 0 16px;padding-left:22px}
.lane::before{content:"";position:absolute;left:8px;top:6px;bottom:6px;width:2px;background:linear-gradient(#ff5d8f,#ffd166)}
.li{position:relative;display:flex;align-items:center;gap:10px;margin:0 0 10px;opacity:0;transform:translateX(10px);animation:liin .5s ease forwards}
.li::before{content:"";position:absolute;left:-19px;width:10px;height:10px;border-radius:50%;background:#ff5d8f;box-shadow:0 0 0 3px #ffe0ea}
.li img{width:54px;height:54px;border-radius:8px;object-fit:cover;flex:none;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.18)}
.li span{font-size:14px;color:#2a1650;line-height:1.3}
@keyframes liin{to{opacity:1;transform:none}}
#mmwin h5{font-family:Kalam,cursive;font-size:20px;color:#7a3fd1;margin:4px 0 8px;text-align:left}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const root = document.createElement('div'); root.id = 'mm'; root.className = 'gov'; root.setAttribute('role','dialog'); root.setAttribute('aria-label','Memory match');
root.innerHTML = `<div class="mmtop"><h3>Memory match</h3><button id="mmnew">New game</button><button id="mmclose">Close</button></div>
<div class="mmmodes"><button data-m="easy">Easy</button><button data-m="normal">Normal</button><button data-m="hard">Hard</button><button id="mmpeek">Peek</button></div>
<div class="mmstats"><span>Moves <b id="mmmoves">0</b></span><span>Time <b id="mmtime">0:00</b></span><span>Best <b id="mmbest">–</b></span></div>
<div id="mmgrid"></div><div id="mmzoom"><img alt=""><div id="mmcap"></div></div><div id="mmstreak"></div><div id="mmwin"><div class="in"></div></div>`;
document.body.appendChild(root);

function tone(f, d = .1, v = .04){ try{ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.value = v; g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); }catch(e){} }
const fmt = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const bestKey = () => 'oursky-mm-best-' + mode;
function showBest(){ let b = null; try { b = JSON.parse(localStorage.getItem(bestKey())); } catch(e) {} $('mmbest').textContent = b ? `${b.m} moves` : '–'; return b; }
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; }

function deal(){
  const {pairs, cols} = SIZES[mode];
  root.querySelectorAll('.mmmodes button[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  const pick = shuffle(PHOTOS.slice()).slice(0, pairs);
  pick.forEach(p => { if(!big[p]){ const im = new Image(); im.decoding = 'async'; im.src = `img/p${p}.jpg`; big[p] = im; } });
  const cards = shuffle(pick.concat(pick));
  const g = $('mmgrid');
  g.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
  const rows = Math.ceil(cards.length/cols);
  const maxW = Math.min(g.clientWidth - 28, (g.clientHeight - 18) * cols * .75 / rows);
  g.style.width = '100%'; g.style.maxWidth = (maxW > 0 ? maxW + 28 : 520) + 'px'; g.style.margin = '0 auto';
  g.innerHTML = cards.map((p,i) => `<button class="mc" data-p="${p}" aria-label="Card ${i+1}"><span class="b"></span><span class="f"><img src="img/t${p}.jpg" alt="" loading="eager"></span></button>`).join('');
  first = null; lock = false; moves = 0; found = 0; t0 = 0; streak = 0; peeked = false; matched = []; $('mmpeek').disabled = false; $('mmpeek').textContent = 'Peek';
  $('mmmoves').textContent = '0'; $('mmtime').textContent = '0:00'; clearInterval(timer); timer = null;
  $('mmwin').classList.remove('on'); showBest();
}
function flip(c){
  if(lock || c.classList.contains('up') || c.classList.contains('ok')) return;
  if(!t0){ t0 = Date.now(); timer = setInterval(() => { $('mmtime').textContent = fmt(Math.floor((Date.now()-t0)/1000)); }, 500); }
  c.classList.add('up'); tone(520, .06);
  if(!first){ first = c; return; }
  moves++; $('mmmoves').textContent = moves;
  const a = first; first = null;
  if(a.dataset.p === c.dataset.p){
    lock = true;
    setTimeout(() => {
      a.classList.add('ok'); c.classList.add('ok'); a.classList.remove('up'); c.classList.remove('up');
      tone(660,.1); setTimeout(() => tone(990,.16), 90);
      const r = c.getBoundingClientRect(); fx.burst(r.left + r.width/2, r.top + r.height/2, 4);
      const z = $('mmzoom'), zi = z.querySelector('img'), p = c.dataset.p, im = big[p], cap = $('mmcap');
      matched.push(+p); streak++; cheer(streak);
      zi.classList.remove('ready'); cap.classList.remove('ready'); zi.removeAttribute('src'); cap.textContent = (CAP[p] || {}).t || '';
      const show = src => { zi.src = src; const go = () => { zi.classList.add('ready'); cap.classList.add('ready'); z.classList.add('on'); }; (zi.decode ? zi.decode().then(go, go) : go()); };
      if(im && im.complete && im.naturalWidth) show(im.src); else show(`img/t${p}.jpg`);
      setTimeout(() => { z.classList.remove('on'); zi.classList.remove('ready'); cap.classList.remove('ready'); lock = false; found++; if(found === SIZES[mode].pairs) win(); }, 1500);
    }, 480);
  } else {
    lock = true; streak = 0;
    setTimeout(() => { a.classList.remove('up'); c.classList.remove('up'); lock = false; }, 850);
  }
}
const CHEERS = {2:'Two in a row!', 3:'On a roll, mayaluu', 4:'Four in a row!', 5:'You remember everything 💗'};
function cheer(n){
  const t = CHEERS[Math.min(n, 5)]; if(n < 2 || !t) return;
  const e = $('mmstreak'); e.textContent = n > 5 ? `${n} in a row 💗` : t; e.classList.add('on');
  clearTimeout(cheer.t); cheer.t = setTimeout(() => e.classList.remove('on'), 1300);
}
function peek(){
  if(peeked || lock) return; peeked = true; lock = true; $('mmpeek').disabled = true; $('mmpeek').textContent = 'Peek used';
  if(first){ first.classList.remove('up'); first = null; }
  const cs = [...root.querySelectorAll('.mc:not(.ok)')]; cs.forEach(c => c.classList.add('up')); tone(440, .12);
  setTimeout(() => { cs.forEach(c => c.classList.remove('up')); setTimeout(() => lock = false, 450); }, 1200);
}
function win(){
  clearInterval(timer);
  const secs = Math.floor((Date.now()-t0)/1000), prev = showBest();
  const better = !prev || moves < prev.m || (moves === prev.m && secs < prev.s);
  if(better){ try { localStorage.setItem(bestKey(), JSON.stringify({m:moves, s:secs})); } catch(e) {} showBest(); }
  const lane = matched.slice().sort((a,b) => ((CAP[a]||{}).o||9) - ((CAP[b]||{}).o||9));
  $('mmwin').querySelector('.in').innerHTML = `<button class="x" id="mmx" aria-label="Close">×</button><h4>All matched</h4><p>${moves} moves in ${fmt(secs)}${better ? ' · <b>new best!</b>' : ''}</p>
    <h5>Memory lane</h5><div class="lane">${lane.map((p,i) => `<div class="li" style="animation-delay:${(.3 + i*.18).toFixed(2)}s"><img src="img/t${p}.jpg" alt=""><span>${(CAP[p]||{}).t || ''}</span></div>`).join('')}</div>
    <p>Every one of these is a memory with you.</p><button id="mmagain">Play again</button><button class="g" id="mmback">Back to our sky</button>`;
  $('mmwin').classList.add('on');
  fx.burst(innerWidth/2, innerHeight/2, 14);
  $('mmagain').onclick = deal; $('mmback').onclick = close; $('mmx').onclick = () => $('mmwin').classList.remove('on');
}
function close(){ root.classList.remove('on'); clearInterval(timer); }
$('mmgrid').addEventListener('click', e => { const c = e.target.closest('.mc'); if(c) flip(c); });
$('mmnew').onclick = deal; $('mmclose').onclick = close; $('mmpeek').onclick = peek;
root.querySelectorAll('.mmmodes button[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; try { localStorage.setItem('oursky-mm-mode', mode); } catch(e) {} deal(); });
addEventListener('keydown', e => { if(e.key === 'Escape' && root.classList.contains('on')) close(); });
window.openMatch = () => { root.classList.add('on'); requestAnimationFrame(deal); };
})();
