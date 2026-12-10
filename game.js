(() => {
const $ = id => document.getElementById(id);
const fx = window.__fx || {burst(){}, heart(){}};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const LEVELS = [
  {name:'Trip 1 · March 2025', sub:'San Marcos → Seattle', dest:'Seattle', theme:'texas', pics:[3,5,9,8],
   done:"You made it! March 2025, the first time I got to hold you 💗", say:["Finally","Professor!!"]},
  {name:'Trip 2 · August 2025', sub:'Up Crystal Mountain', dest:'Crystal Mt.', theme:'mountain', pics:[14,16,20,12],
   done:"August 2025, on top of the world with you", say:["Mayaluu!","Professor!"]},
  {name:'Trip 3 · August 2026', sub:'Cannon Beach and Diablo Lake', dest:'Cannon Beach', theme:'beach', pics:[22,25,28,30],
   done:"August 2026, the ocean, the lake, and you", say:["Merii parii 💗","Hehe, finally"]}
];
const LEN = 2300;

const ALOK = [
"....hhhh....","...hhhhhhh..","..hhhhhhhhh.","..hssssssh..","..skkskkss..","..ssssssss..","...ssmmss...","....ssss....",
"..jjjjjjjj..",".jjjJjjjjjj.",".sjjJjjjjjs.",".sjjjjjjjjs.","..jjjjjjjj..","..pppppppp..","..ppp..ppp..","..ppp..ppp..","..ww....ww.."];
const ALOK2 = ALOK.slice(0,14).concat(["...pp..ppp..","..ppp...pp..",".ww......ww."]);
const ALOKJ = ALOK.slice(0,14).concat([".ppp....ppp.","ww........ww","............"]);
const APAL = {h:'#1b1b1b',s:'#c98d5e',k:'#111',j:'#23232b',J:'#4a4a5c',p:'#2d3a5a',w:'#f2f2f2',m:'#8a4b35'};
const JEN = [
"...hhhhhh...","..hhhhhhhh..",".hhhhhhhhhh.",".hhsssssshh.",".hsksskssh..",".hsssssssh..",".hhsslsshh..",".hh.ssss.hh.",
".hhttttttthh",".htttttttth.","..sttttttts.","..sttttttts.","...tttttt...","...pppppp...","...pp..pp...","...pp..pp...","...ww..ww..."];
const JEN2 = JEN.slice(0,14).concat(["...pp...pp..","..pp....pp..","..ww....ww.."]);
const JPAL = {h:'#121212',s:'#e0a982',k:'#111',l:'#d4537e',t:'#ff7aa8',p:'#2b2b3a',w:'#fff'};
const HEART = [".rr.rr.","rwrrrrr","rrrrrrr",".rrrrr.","..rrr..","...r..."];
const HPAL = {r:'#ff4d7d',w:'#ffd0de'};
const GPAL = {r:'#ffc233',w:'#fff6c2'};
const CACTUS = ["..gg...","..gg...","..gg.g.","g.gg.g.","g.gggg.","gggg...","..gg...","..gg...","..gg...","..gg..."];
const CONE = ["..oo..","..oo..",".owwo.",".oooo.",".wwww.","oooooo"];
const ROCK = ["..XXXX....",".XXXXXXX..","XXXXXXXXX.","XXXXXXXXXd","XXXXXXXXdd"];
const LOG = ["bbbbbbbbbbbB","bBbbbbbbbbbB","bbbbbbbbbbbB","bbbbbbbbbbbB"];
const CRAB = ["r........r","rr......rr",".rrrrrrrr.","rrkrrrrkrr",".rrrrrrrr.","r.r....r.r"];
const OPAL = {g:'#3c9a4f',G:'#8a8f99',o:'#ff8a2a',w:'#fff',b:'#8b5a2b',B:'#c98a4b',r:'#e8443a',k:'#111',d:'#6c707a'};
OPAL.X = '#9aa0aa';

let gold = 0, goldLv = new Set();
let geo = {ox:0,oy:0,s:2}, cv, cx, VW = 220, VH = 300, GY, raf = null, last = 0;
let state = 'idle', L = 0, dist = 0, speed = 1.7, slow = 1, py = 0, vy = 0, jumps = 0, inv = 0, tick = 0;
let got = new Set(), allGot = new Set(), objs = [], hearts = 0, totalHearts = 0, pics = 0, totalPics = 0, jen = null, meetT = 0, ac = null, muted = false;
const imgs = {};

function tone(f, d = .08, type = 'square', v = .04){
  if(muted || !ac) return;
  try{ const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v;
    g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); }catch(e){}
}
function draw(map, x, y, pal, flip){
  const w = map[0].length;
  for(let r=0;r<map.length;r++) for(let c=0;c<w;c++){
    const ch = map[r][c]; if(!ch || ch === '.' || !pal[ch]) continue;
    cx.fillStyle = pal[ch]; cx.fillRect(Math.round(x + (flip ? w-1-c : c)), Math.round(y + r), 1, 1);
  }
}
function size(){
  const r = $('gwrap').getBoundingClientRect();
  VW = r.width > r.height ? 240 : 160;
  VH = Math.round(Math.min(VW * r.height / r.width, VW * 1.3));
  cv.width = VW; cv.height = VH; GY = VH - 30; cx.imageSmoothingEnabled = false;
  cv.style.height = Math.round(r.width * VH / VW) + 'px';
  requestAnimationFrame(() => { const c = cv.getBoundingClientRect(), w = $('gwrap').getBoundingClientRect(); geo = {ox:c.left-w.left, oy:c.top-w.top, s:c.width/VW}; });
}
function build(){
  objs = []; const th = LEVELS[L].theme;
  let x = 240;
  const rnd = (a,b) => a + Math.random()*(b-a);
  while(x < LEN - 140){
    let t;
    if(th === 'texas') t = x < LEN*.55 ? 'cactus' : 'cone';
    else if(th === 'mountain') t = Math.random() < .55 ? 'rock' : 'log';
    else t = 'crab';
    const m = {cactus:CACTUS,cone:CONE,rock:ROCK,log:LOG,crab:CRAB}[t];
    objs.push({k:'ob', t, x, y:GY - m.length, w:m[0].length, h:m.length, m, vx: t==='crab' ? -.35 : 0});
    const gap = rnd(120, 200) - L*12;
    const hx = x + gap/2, arc = Math.random() < .5;
    for(let i=0;i<3;i++) objs.push({k:'h', x: hx + (i-1)*12, y: GY - (arc ? 22 + (i===1?8:0) : 12), w:7, h:6});
    x += gap;
  }
  LEVELS[L].pics.forEach((p,i) => {
    const px = LEN*(i+1)/(LEVELS[L].pics.length+1) + 30;
    objs.push({k:'p', x:px, y:GY - 38, w:12, h:14, p});
    if(!imgs[p]){ const im = new Image(); im.src = `img/t${p}.jpg`; imgs[p] = im; }
  });
  objs.push({k:'g', x: LEN*.62, y: GY - 62, w:7, h:6});
  totalHearts += objs.filter(o => o.k === 'h').length; totalPics += LEVELS[L].pics.length;
}

function cloud(x, y, c){ cx.fillStyle = c; cx.fillRect(x, y+3, 22, 5); cx.fillRect(x+4, y, 10, 4); cx.fillRect(x+12, y+1, 6, 3); }
function bird(x, y, f, c){ cx.fillStyle = c; if(f){ cx.fillRect(x, y, 2, 1); cx.fillRect(x+2, y+1, 1, 1); cx.fillRect(x+3, y, 2, 1); } else { cx.fillRect(x, y+1, 2, 1); cx.fillRect(x+2, y, 1, 1); cx.fillRect(x+3, y+1, 2, 1); } }
function sky(){
  const th = LEVELS[L].theme, off = dist, wrap = (v, m) => ((v % m) + m) % m;
  const cc = th === 'texas' ? (dist/LEN > .55 ? '#e8f0ff' : '#ffe1cc') : '#ffffff';
  for(let i=0;i<5;i++) cloud(wrap(i*58 - off*.06 - tick*.05, VW+60) - 30, 14 + (i*23)%(GY*.45), cc);
  const f = Math.floor(tick/10)%2;
  if(th === 'texas'){
    const px = wrap(tick*.35, VW+80) - 40, py = 26;
    for(let k=1;k<6;k++){ cx.fillStyle = '#ff7aa8'; cx.fillRect(px - k*6, py + 2 + (k%2), 2, 2); }
    cx.fillStyle = '#fff'; cx.fillRect(px, py+1, 14, 3); cx.fillRect(px+12, py+2, 3, 2); cx.fillRect(px+5, py-2, 3, 3); cx.fillRect(px+5, py+4, 3, 3); cx.fillRect(px, py-2, 2, 3);
    cx.fillStyle = '#3d8bfd'; cx.fillRect(px+3, py+2, 8, 1);
    for(let i=0;i<3;i++) bird(wrap(i*40 - tick*.25, VW+40) - 20, 50 + i*9, (f+i)%2, 'rgba(60,30,40,.6)');
  } else if(th === 'mountain'){
    cx.fillStyle = '#ffe680'; cx.fillRect(VW-34, 14, 12, 12); cx.fillStyle = 'rgba(255,230,128,.5)'; cx.fillRect(VW-37, 18, 18, 4); cx.fillRect(VW-31, 11, 6, 18);
    for(let i=0;i<5;i++) bird(wrap(i*16 - tick*.3, VW+60) - 30, 40 + (i%3)*5 + Math.abs(2-i)*3, (f+i)%2, '#2b3a55');
  } else {
    const kx = VW*.68 + Math.sin(tick*.02)*8, ky = 34 + Math.cos(tick*.03)*5;
    cx.fillStyle = 'rgba(255,255,255,.7)'; for(let k=1;k<14;k++) cx.fillRect(kx - k*.6 + Math.sin(tick*.08 + k*.6)*2, ky + 6 + k*2, 1, 1);
    cx.fillStyle = '#ff5d8f'; cx.beginPath(); cx.moveTo(kx, ky-6); cx.lineTo(kx+5, ky); cx.lineTo(kx, ky+7); cx.lineTo(kx-5, ky); cx.fill();
    cx.fillStyle = '#ffd166'; cx.fillRect(kx-1, ky-1, 2, 2);
    for(let i=0;i<3;i++) bird(wrap(i*55 - tick*.4, VW+40) - 20, 58 + i*7, (f+i)%2, '#fff');
  }
}
function bg(){
  const th = LEVELS[L].theme, prog = Math.min(1, dist/LEN), off = dist;
  let g = cx.createLinearGradient(0,0,0,GY);
  if(th === 'texas'){
    const city = Math.max(0, Math.min(1, (prog - .5)/.15));
    g.addColorStop(0, city ? '#6b8fd6' : '#ff9a76'); g.addColorStop(1, city ? '#cfe0ff' : '#ffd29a');
    cx.fillStyle = g; cx.fillRect(0,0,VW,GY);
    cx.globalAlpha = 1 - city; cx.fillStyle = '#ffe27a'; cx.beginPath(); cx.arc(160, GY-70, 16, 0, 6.3); cx.fill();
    cx.fillStyle = '#d0794e';
    for(let i=-1;i<6;i++){ const x = ((i*70 - off*.15) % 420 + 420) % 420 - 60; cx.fillRect(x, GY-30, 46, 30); cx.fillRect(x+6, GY-38, 30, 8); }
    cx.globalAlpha = city;
    cx.fillStyle = '#5a6b8f';
    for(let i=0;i<14;i++){ const x = ((i*22 - off*.25) % 308 + 308) % 308 - 30, h = 18 + (i*37 % 30); cx.fillRect(x, GY-h, 16, h); }
    const nx = ((180 - off*.25) % 308 + 308) % 308 - 30;
    cx.fillStyle = '#41507a'; cx.fillRect(nx+7, GY-62, 3, 62); cx.fillRect(nx, GY-64, 17, 3); cx.fillRect(nx+3, GY-67, 11, 3); cx.fillRect(nx+8, GY-76, 1, 9);
    cx.fillRect(nx+3, GY-40, 2, 40); cx.fillRect(nx+12, GY-40, 2, 40);
    cx.globalAlpha = 1;
    cx.fillStyle = city ? '#6d6f7a' : '#e2b46d'; cx.fillRect(0, GY, VW, VH-GY);
    cx.fillStyle = city ? '#868895' : '#cf9e58';
    for(let i=0;i<12;i++) cx.fillRect(((i*24 - off) % 288 + 288) % 288 - 20, GY+6+(i%3)*7, 8, 2);
  } else if(th === 'mountain'){
    g.addColorStop(0,'#3d8bfd'); g.addColorStop(1,'#bfe0ff'); cx.fillStyle = g; cx.fillRect(0,0,VW,GY);
    for(let i=-1;i<5;i++){
      const x = ((i*110 - off*.1) % 440 + 440) % 440 - 110, h = 70 + (i&1)*20;
      cx.fillStyle = '#7a8fb5'; cx.beginPath(); cx.moveTo(x, GY); cx.lineTo(x+55, GY-h); cx.lineTo(x+110, GY); cx.fill();
      cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(x+40, GY-h+15*(1)); cx.lineTo(x+55, GY-h); cx.lineTo(x+70, GY-h+15); cx.lineTo(x+60, GY-h+12); cx.lineTo(x+52, GY-h+17); cx.fill();
    }
    for(let i=0;i<10;i++){
      const x = ((i*34 - off*.4) % 340 + 340) % 340 - 20;
      cx.fillStyle = '#1f6b45'; cx.beginPath(); cx.moveTo(x, GY); cx.lineTo(x+7, GY-26-(i%3)*5); cx.lineTo(x+14, GY); cx.fill();
      cx.fillStyle = '#6b4a2b'; cx.fillRect(x+6, GY-3, 2, 3);
    }
    cx.fillStyle = '#4c9a3f'; cx.fillRect(0, GY, VW, VH-GY);
    cx.fillStyle = '#3d8233'; for(let i=0;i<14;i++) cx.fillRect(((i*21 - off) % 294 + 294) % 294 - 14, GY+5+(i%3)*8, 4, 2);
  } else {
    g.addColorStop(0,'#7cc3ff'); g.addColorStop(1,'#e8f6ff'); cx.fillStyle = g; cx.fillRect(0,0,VW,GY);
    cx.fillStyle = '#fff'; for(let i=0;i<4;i++){ const x = ((i*80 - off*.05) % 320 + 320) % 320 - 40; cx.fillRect(x, 24+i*9, 26, 5); cx.fillRect(x+5, 20+i*9, 14, 4); }
    cx.fillStyle = '#2f86c9'; cx.fillRect(0, GY-30, VW, 30);
    const hx = ((150 - off*.12) % 360 + 360) % 360 - 60;
    cx.fillStyle = '#3b2f2a'; cx.beginPath(); cx.moveTo(hx, GY-10); cx.lineTo(hx+10, GY-52); cx.lineTo(hx+26, GY-64); cx.lineTo(hx+42, GY-50); cx.lineTo(hx+54, GY-10); cx.fill();
    cx.fillStyle = '#4f8a3b'; cx.fillRect(hx+18, GY-64, 12, 3);
    cx.fillStyle = '#d7f0ff'; for(let i=0;i<10;i++) cx.fillRect(((i*26 - off*.5 + Math.sin(tick*.05+i)*3) % 260 + 260) % 260 - 10, GY-12+(i%2)*4, 8, 1);
    cx.fillStyle = '#f1d9a8'; cx.fillRect(0, GY, VW, VH-GY);
    cx.fillStyle = '#e2c48c'; for(let i=0;i<14;i++) cx.fillRect(((i*21 - off) % 294 + 294) % 294 - 14, GY+5+(i%3)*8, 3, 2);
  }
}
function bgAndSky(){ bg(); sky(); }
function hud(){
  $('gh').textContent = `💗 ${hearts}`;
  $('gp').textContent = `📸 ${pics}/${totalPics}`;
  $('gbar').style.width = (Math.min(1, dist/LEN)*100).toFixed(1) + '%';
}
function showPic(p){
  const b = $('gpic'); b.querySelector('img').src = `img/t${p}.jpg`;
  b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  clearTimeout(showPic.t); showPic.t = setTimeout(() => b.classList.remove('on'), 1700);
}
function oops(){
  const o = $('goops'); o.classList.remove('on'); void o.offsetWidth; o.classList.add('on');
}
function jump(){
  if(state !== 'run') return;
  if(jumps < 2){ vy = jumps ? -3.4 : -4.1; jumps++; tone(jumps === 1 ? 520 : 700, .09); }
}
function step(dt){
  tick += dt;
  if(state === 'run'){
    slow = Math.min(1, slow + .01*dt);
    const sp = (speed + L*.25) * slow;
    dist += sp*dt;
    vy += .22*dt; py += vy*dt;
    if(py >= 0){ py = 0; vy = 0; jumps = 0; }
    if(inv > 0) inv -= dt;
    const P = {x:dist+40+1, y:GY-17+py+1, w:9, h:15};
    for(const o of objs){
      if(o.gone) continue;
      if(o.vx) o.x += o.vx*dt;
      if(o.x > dist+VW+20 || o.x < dist-30) continue;
      const hit = P.x < o.x+o.w-1 && P.x+P.w > o.x+1 && P.y < o.y+o.h && P.y+P.h > o.y+1;
      if(!hit) continue;
      if(o.k === 'h'){ o.gone = true; hearts++; tone(880,.06,'triangle'); }
      else if(o.k === 'g'){ o.gone = true; goldLv.add(L); [880,1100,1320,1760].forEach((f,i) => setTimeout(() => tone(f,.12,'triangle'), i*70));
        const r = cv.getBoundingClientRect(); fx.burst(r.left + (o.x-dist)/VW*r.width, r.top + o.y/VH*r.height, 8); showGold(); }
      else if(o.k === 'p'){ o.gone = true; pics++; got.add(o.p); allGot.add(o.p); showPic(o.p); tone(660,.08,'triangle'); setTimeout(() => tone(990,.12,'triangle'),80);
        const r = cv.getBoundingClientRect(); fx.burst(r.left + (o.x-dist)/VW*r.width, r.top + o.y/VH*r.height, 4); }
      else if(inv <= 0){ inv = 70; slow = .35; o.gone = true; o.fly = 1; oops(); tone(180,.15,'sawtooth'); if(navigator.vibrate) try{navigator.vibrate(30)}catch(e){} }
    }
    if(dist >= LEN){ state = 'meet'; jen = {x: VW + 8}; meetT = 0; py = 0; vy = 0; }
    hud();
  } else if(state === 'meet'){
    if(py < 0){ vy += .22*dt; py = Math.min(0, py + vy*dt); }
    if(jen.x > 40 + 13){ jen.x -= .9*dt; }
    else if(!meetT){ meetT = 1; tone(660,.12,'triangle'); setTimeout(() => tone(880,.12,'triangle'),130); setTimeout(() => tone(1180,.25,'triangle'),260);
      const r = cv.getBoundingClientRect(); fx.burst(r.left + 52/VW*r.width, r.top + (GY-24)/VH*r.height, 12); talk(); setTimeout(card, 2900); }
  }
}
function render(){
  bgAndSky();
  for(const o of objs){
    const x = o.x - dist; if(x < -20 || x > VW+20) continue;
    if(o.gone && !o.fly) continue;
    if(o.k === 'h'){ draw(HEART, x, o.y + Math.sin(tick*.1 + o.x)*1.2, HPAL); }
    else if(o.k === 'g'){ const y = o.y + Math.sin(tick*.08)*2; draw(HEART, x, y, GPAL);
      if(Math.floor(tick/6)%3 === 0){ cx.fillStyle = '#fff6c2'; cx.fillRect(x-2, y-2, 1, 1); cx.fillRect(x+8, y+1, 1, 1); cx.fillRect(x+3, y+8, 1, 1); } }
    else if(o.k === 'p'){
      const y = o.y + Math.sin(tick*.08 + o.x)*1.5;
      cx.fillStyle = 'rgba(0,0,0,.25)'; cx.fillRect(x+1, y+1, 12, 14);
      cx.fillStyle = '#fff'; cx.fillRect(x, y, 12, 14);
      const im = imgs[o.p]; if(im && im.complete && im.naturalWidth){ const s = Math.min(im.naturalWidth, im.naturalHeight);
        cx.drawImage(im, (im.naturalWidth-s)/2, (im.naturalHeight-s)/2, s, s, x+1, y+1, 10, 10); }
      if(Math.floor(tick/10)%2){ cx.fillStyle = '#ffd166'; cx.fillRect(x-2, y-2, 1, 1); cx.fillRect(x+13, y+15, 1, 1); }
    } else {
      if(o.fly){ o.fly += 1; if(o.fly > 30) { o.fly = 0; continue; } cx.globalAlpha = 1 - o.fly/30; draw(o.m, x + o.fly*1.5, o.y - o.fly*1.2, OPAL); cx.globalAlpha = 1; }
      else draw(o.m, x, o.t === 'crab' ? o.y + (Math.floor(tick/8)%2) : o.y, OPAL);
    }
  }
  const s1 = 60 - dist, s2 = LEN + 96 - dist;
  [s1, s2].forEach(sx => { if(sx > -40 && sx < VW+10){ cx.fillStyle = '#6b4a2b'; cx.fillRect(sx+14, GY-16, 2, 16); cx.fillStyle = '#f7f1e3'; cx.fillRect(sx, GY-26, 30, 11); cx.fillStyle = '#6b4a2b'; cx.fillRect(sx, GY-16, 30, 1); } });
  label($('sg1'), s1 + 15, GY-21, s1 > -30 && s1 < VW+10 && state !== 'idle');
  label($('sg2'), s2 + 15, GY-21, s2 > -30 && s2 < VW+10 && state !== 'idle');
  const run = state === 'run' && py === 0 ? (Math.floor(tick/7)%2 ? ALOK2 : ALOK) : (py < 0 ? ALOKJ : ALOK);
  const blink = inv > 0 && Math.floor(tick/4)%2;
  if(!blink){
    cx.fillStyle = 'rgba(0,0,0,.18)'; cx.fillRect(41, GY-1, 10, 2);
    draw(run.slice(8), 40, GY-9+py, APAL);
  }
  face($('fa'), 46, GY-15+py, !blink && state !== 'idle');
  if(jen){
    draw((Math.floor(tick/8)%2 && !meetT ? JEN2 : JEN).slice(8), jen.x, GY-9, JPAL, false);
    if(meetT){ meetT += 1; const hy = GY - 34 - Math.min(14, meetT*.4); draw(HEART, 49, hy, HPAL); }
  }
  face($('fj'), jen ? jen.x + 6 : 0, GY-15, !!jen);
}
function label(el, x, y, on){
  if(!on){ el.style.opacity = 0; return; }
  el.style.opacity = 1; el.style.width = (30*geo.s) + 'px'; el.style.height = (11*geo.s) + 'px';
  el.style.transform = `translate(${geo.ox + x*geo.s - 15*geo.s}px, ${geo.oy + y*geo.s - 5.5*geo.s}px)`;
}
function showGold(){ const b = $('ggold'); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
function face(el, x, y, on){
  if(!on){ el.style.opacity = 0; return; }
  const d = 15*geo.s;
  el.style.opacity = 1; el.style.width = el.style.height = d + 'px';
  el.style.transform = `translate(${geo.ox + x*geo.s - d/2}px, ${geo.oy + y*geo.s - d/2}px)`;
}
function loop(t){
  const dt = Math.min(3, (t - last)/16.67 || 1); last = t;
  step(dt); render();
  raf = requestAnimationFrame(loop);
}
function talk(){
  const w = $('gwrap').getBoundingClientRect(), c = cv.getBoundingClientRect(), s = LEVELS[L].say;
  const px = x => c.left - w.left + x/VW*c.width, py2 = y => c.top - w.top + y/VH*c.height;
  const b1 = $('gs1'), b2 = $('gs2');
  b1.textContent = s[0]; b2.textContent = s[1];
  b1.style.left = px(46) + 'px'; b1.style.top = py2(GY-26) + 'px';
  b2.style.left = px(jen.x + 6) + 'px'; b2.style.top = py2(GY-26) + 'px';
  b1.classList.add('on'); setTimeout(() => b2.classList.add('on'), 700);
  setTimeout(() => { b1.classList.remove('on'); b2.classList.remove('on'); }, 2700);
}
function strip(list, have){
  return `<div class="pols">${list.map((p,i) => have.has(p)
    ? `<button class="pol" data-p="${p}" style="--r:${(i%2?1:-1)*(3+i%3*2)}deg;--d:${(i*.12).toFixed(2)}s"><img src="img/t${p}.jpg" alt=""></button>`
    : `<button class="pol miss" data-p="${p}" style="--r:${(i%2?1:-1)*(3+i%3*2)}deg;--d:${(i*.12).toFixed(2)}s"><img src="img/t${p}.jpg" alt=""><span>missed</span></button>`).join('')}</div>`;
}
function card(){
  state = 'card';
  const lv = LEVELS[L], lastL = L === LEVELS.length-1;
  const n = got.size, tot = lv.pics.length;
  if(!lastL){
    showCard(`<p class="gk">Level ${L+1} complete</p><h3>${lv.done}</h3>${strip(lv.pics, got)}
      <p class="gs">${n === tot ? 'You caught every photo' : `You caught ${n} of ${tot} photos. Tap the missed ones to see them anyway`}<br>${hearts} hearts so far</p>
      <button class="gb" id="gnext">Next trip</button>`);
    $('gnext').onclick = () => startLevel(L+1);
  } else {
    const all = LEVELS.flatMap(l => l.pics);
    showCard(`<p class="gk">You made it, all three times</p><h3>${lv.done}</h3>${strip(lv.pics, got)}
      <p class="gk" style="margin-top:14px">Our three trips</p><div class="allp">${all.map(p => `<button class="pol mini${allGot.has(p)?'':' miss'}" data-p="${p}"><img src="img/t${p}.jpg" alt=""></button>`).join('')}</div>
      <p class="gs">${hearts} of ${totalHearts} hearts · ${pics} of ${totalPics} photos · ${goldLv.size} of 3 golden hearts</p>
      ${goldLv.size === 3 ? '<p class="gm gold">You found all three golden hearts. The real one has been yours since November 18, 2024.</p>' : '<p class="gs">Find all three golden hearts for a secret.</p>'}
      <p class="gm">Three trips, and every time I ran straight to you. Level 4 is still loading… it unlocks the day I book my next flight to you.</p>
      <div class="grow"><button class="gb ghost" id="gagain">Play again</button><button class="gb" id="gsky">Back to our sky</button></div>`);
    fx.burst(innerWidth/2, innerHeight/2, 16);
    $('gagain').onclick = () => { goldLv = new Set(); hearts = 0; pics = 0; totalHearts = 0; totalPics = 0; allGot = new Set(); startLevel(0); };
    $('gsky').onclick = closeGame;
  }
  $('gcard').querySelectorAll('.pol').forEach(b => b.onclick = () => { $('gview').querySelector('img').src = `img/p${b.dataset.p}.jpg`; $('gview').classList.add('on'); });
}
function showCard(h){ const c = $('gcard'); c.innerHTML = `<div class="gin">${h}</div>`; c.classList.add('on'); }
function startLevel(i){
  got = new Set(); L = i; dist = 0; py = 0; vy = 0; jumps = 0; inv = 0; slow = 1; jen = null; meetT = 0;
  build(); hud();
  $('glv').textContent = LEVELS[L].name; $('gsub').textContent = LEVELS[L].sub; $('sg2').textContent = LEVELS[L].dest;
  $('gcard').classList.remove('on'); state = 'card';
  const pl = $('gplane'); pl.querySelector('p').textContent = `San Marcos → ${LEVELS[L].dest}`;
  pl.classList.remove('on'); void pl.offsetWidth; pl.classList.add('on');
  tone(330,.4,'sine',.03); setTimeout(() => tone(440,.5,'sine',.03), 300);
  clearTimeout(startLevel.t);
  startLevel.t = setTimeout(() => {
    pl.classList.remove('on');
    showCard(`<p class="gk">${LEVELS[L].name}</p><h3>${LEVELS[L].sub}</h3><p class="gs">Collect the hearts and our 4 photos. There's one golden heart hidden up high.</p><button class="gb" id="ggo">Go</button>`);
    $('ggo').onclick = () => { $('gcard').classList.remove('on'); state = 'run'; };
  }, reduce ? 200 : 2300);
}
function openGame(){
  $('game').classList.add('on');
  try{ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume && ac.resume(); }catch(e){ ac = null; }
  cv = $('gc'); cx = cv.getContext('2d'); size();
  hearts = 0; pics = 0; totalHearts = 0; totalPics = 0; L = 0; dist = 0; objs = []; build(); totalHearts = 0; totalPics = 0;
  state = 'card'; tick = 0;
  showCard(`<p class="gk">A tiny game for you</p><h3>Help me get to you, merii parii 💗</h3>
    <p class="gs">Three trips from San Marcos to you. Tap anywhere to jump, and tap again in the air to jump higher. Grab the hearts and our photos on the way.</p>
    <button class="gb" id="gstart">Start</button>`);
  $('gstart').onclick = () => { goldLv = new Set(); allGot = new Set(); hearts = 0; pics = 0; totalHearts = 0; totalPics = 0; startLevel(0); };
  if(!raf){ last = performance.now(); raf = requestAnimationFrame(loop); }
}
function closeGame(){
  $('fa').style.opacity = 0; $('fj').style.opacity = 0; $('sg1').style.opacity = 0; $('sg2').style.opacity = 0;
  $('game').classList.remove('on'); $('gcard').classList.remove('on'); state = 'idle';
  if(raf){ cancelAnimationFrame(raf); raf = null; }
}
$('gopen').addEventListener('click', openGame);
$('gclose').addEventListener('click', closeGame);
$('gview').addEventListener('click', () => $('gview').classList.remove('on'));
$('gmute').addEventListener('click', () => { muted = !muted; $('gmute').textContent = muted ? '🔇' : '🔊'; });
$('gc').addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
addEventListener('keydown', e => { if($('game').classList.contains('on') && (e.key === ' ' || e.key === 'ArrowUp')){ e.preventDefault(); jump(); } if(e.key === 'Escape' && $('game').classList.contains('on')) closeGame(); });
addEventListener('resize', () => { if($('game').classList.contains('on')) size(); });
})();
