(() => {
const $ = id => document.getElementById(id);
const fx = window.__fx || {burst(){}};
const T = window.THREE;
const GOAL = 2000, LANES = [-2.2, 0, 2.2], SPAWN_Z = -150;
const BB = {
  nepal:{key:'nepal', name:'Nepal', sky:0xffc2d4, ground:0x7d9e4c, road:'#6a5a58'},
  texas:{key:'texas', name:'Texas', sky:0xffae7e, ground:0xe0b26a, road:'#5d5560'},
  casc:{key:'casc', name:'The Cascades', sky:0xa8d8ff, ground:0x4f9a43, road:'#555a63'},
  coast:{key:'coast', name:'The Pacific coast', sky:0x92d2ff, ground:0xefd7a6, road:'#6b6660'}
};
let BIOMES = [];
function route(w){
  const order = w === 'a' ? ['nepal','texas','casc','coast'] : ['nepal','coast','casc','texas'];
  const subs = ['where it all began', 'my side of the map', 'mountains, then you', 'almost there'];
  BIOMES = order.map((k,i) => Object.assign({}, BB[k], {at: i*500, sub: subs[i]}));
}
route('a');
let deck = [];
const nextPhoto = () => { if(!deck.length) deck = PH.slice().sort(() => Math.random() - .5); return deck.pop(); };
const PH = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32];

const css = `
#run{position:fixed;inset:0;z-index:12;background:#140b3d;opacity:0;pointer-events:none;transition:opacity .4s;touch-action:none;-webkit-user-select:none;user-select:none}
#run.on{opacity:1;pointer-events:auto}
#run canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}
.rhud{position:absolute;left:0;right:0;top:0;padding:calc(var(--top) + 10px) 12px 0;display:flex;align-items:center;gap:8px;pointer-events:none}
.rhud>*{pointer-events:auto}
.rpill{background:rgba(20,11,61,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border-radius:999px;padding:7px 12px;font-size:15px;font-weight:600;color:#fff;white-space:nowrap}
#rpause{border:0;background:rgba(20,11,61,.55);color:#fff;border-radius:999px;min-height:40px;min-width:40px;padding:6px 12px;font-size:13px;margin-left:auto;letter-spacing:-1px}
#rpause+#rclose{margin-left:0}
#rclose{border:0;background:rgba(20,11,61,.55);color:#fff;border-radius:999px;min-height:40px;padding:6px 14px;font-size:15px;margin-left:auto}
.rbar{position:absolute;left:14px;right:14px;top:calc(var(--top) + 60px);height:8px;border-radius:8px;background:rgba(20,11,61,.35);pointer-events:none}
.rbar i{display:block;height:100%;width:0;border-radius:8px;background:linear-gradient(90deg,#ffd166,#ff5d8f)}
.rbar img{position:absolute;top:50%;width:26px;height:26px;border-radius:50%;border:2px solid #fff;transform:translate(-50%,-50%)}
#rbanner{position:absolute;left:0;right:0;top:28%;text-align:center;pointer-events:none;opacity:0;transform:translateY(10px);transition:all .8s ease}
#rbanner.on{opacity:1;transform:none}
#rbanner b{display:block;font-family:Kalam,cursive;font-size:clamp(34px,10vw,52px);color:#fff;text-shadow:0 3px 14px rgba(40,10,60,.55);line-height:1.1}
#rbanner span{font-size:16px;color:#fff;text-shadow:0 2px 8px rgba(40,10,60,.6)}
#rcard{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(15,8,40,.55);opacity:0;pointer-events:none;transition:opacity .4s}
#rcard.on{opacity:1;pointer-events:auto}
#rcard .in{background:#fff;color:#2a1650;border-radius:24px;padding:22px 18px;max-width:360px;width:100%;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.4)}
#rcard h3{font-family:Kalam,cursive;font-size:30px;color:#5b4bd1;margin:0 0 6px;line-height:1.15}
#rcard p{margin:0 0 12px;font-size:16px;color:#4a3a6a}
#rcard .who{display:flex;gap:10px;justify-content:center;margin:8px 0 12px}
#rcard .who button{flex:1;border:2px solid #eee3ff;background:#faf6ff;border-radius:18px;padding:12px 8px;font-size:15px;font-weight:600;color:#2a1650}
#rcard .who button.on{border-color:#ff5d8f;background:#fff0f5}
#rcard .who img{width:56px;height:56px;border-radius:50%;display:block;margin:0 auto 6px;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.2)}
#rcard .go{border:0;border-radius:999px;padding:13px 28px;min-height:50px;font-size:18px;font-weight:600;color:#fff;background:linear-gradient(90deg,#6f8dff,#a979ff);margin:4px}
#rcard .go.g{background:#f0e8ff;color:#2a1650}
#rcard small{display:block;color:#7a6a9a;font-size:14px;margin-top:4px}
#rpic{position:absolute;top:calc(var(--top) + 84px);left:50%;width:120px;background:#fff;padding:6px 6px 20px;border-radius:4px;transform:translate(-50%,-220%) rotate(-4deg);transition:transform .45s cubic-bezier(.2,1.4,.4,1);box-shadow:0 10px 24px rgba(0,0,0,.35);pointer-events:none}
#rpic.on{transform:translate(-50%,0) rotate(-4deg)}
#rpic img{width:100%;aspect-ratio:1;object-fit:cover;display:block}
.rsay{position:absolute;left:0;top:0;transform:translate(-50%,-100%) scale(.5);opacity:0;background:#fff;color:#5b4bd1;font-family:Kalam,cursive;font-weight:700;font-size:20px;padding:6px 14px;border-radius:18px;white-space:nowrap;box-shadow:0 6px 16px rgba(0,0,0,.25);transition:opacity .4s,transform .4s cubic-bezier(.2,1.5,.4,1);pointer-events:none}
.rsay::after{content:"";position:absolute;left:50%;bottom:-6px;width:12px;height:12px;background:#fff;transform:translateX(-50%) rotate(45deg)}
.rsay.on{opacity:1;transform:translate(-50%,-100%) scale(1)}
.rsay.l{transform-origin:right bottom}.rsay.l.on{transform:translate(-88%,-100%) scale(1)}.rsay.l::after{left:auto;right:14px;transform:rotate(45deg)}
.rsay.r.on{transform:translate(-12%,-100%) scale(1)}.rsay.r::after{left:14px;transform:rotate(45deg)}
#ragain{position:absolute;left:50%;bottom:calc(var(--bot) + 24px);transform:translateX(-50%);border:0;border-radius:999px;padding:13px 28px;min-height:50px;font-size:17px;font-weight:600;color:#fff;background:linear-gradient(90deg,#6f8dff,#a979ff);box-shadow:0 8px 20px rgba(0,0,0,.25);display:none}
#ragain.on{display:block}
#rlook{position:absolute;left:50%;bottom:calc(var(--bot) + 86px);transform:translateX(-50%);background:rgba(20,11,61,.55);color:#fff;font-size:14px;border-radius:999px;padding:7px 14px;opacity:0;transition:opacity .6s;pointer-events:none;white-space:nowrap}
#rlook.on{opacity:1}
#rcard .in{position:relative}
#rcard .rx{position:absolute;top:10px;right:10px;width:36px;height:36px;border:0;border-radius:50%;background:#f0e8ff;color:#2a1650;font-size:20px;line-height:1}
.gov #rjour{position:absolute;inset:0;z-index:3;background:radial-gradient(ellipse at 50% 120%,#5a1f7a 0%,#2a1766 45%,#140b3d 85%);display:flex;flex-direction:column;align-items:center;padding:calc(var(--top) + 24px) 16px calc(var(--bot) + 18px);opacity:0;pointer-events:none;transition:opacity .9s ease}
.gov #rjour.on{opacity:1;pointer-events:auto}
#rjour .jx{position:absolute;top:calc(var(--top) + 12px);right:14px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:22px}
#rjour .jk{margin:6px 0 0;font-size:14px;letter-spacing:.06em;color:#cdbfe8;min-height:20px;text-transform:none}
#rjour h3{font-family:Kalam,cursive;font-size:clamp(28px,8vw,40px);color:#cbb8ff;margin:0;padding:0 44px;text-align:center;line-height:1.15;min-height:2.3em;display:flex;align-items:center;justify-content:center;transition:opacity .6s}
#jstage{position:relative;flex:1;min-height:0;width:100%;max-width:520px;margin:6px 0 10px;overflow:hidden}
.jp{position:absolute;background:#fff;padding:5px 5px 18px;border-radius:3px;box-shadow:0 10px 24px rgba(0,0,0,.4);opacity:0;transform:translate(-50%,-50%) translateY(-60vh) rotate(var(--r0));transition:transform 1.4s cubic-bezier(.2,.9,.3,1),opacity .6s ease}
.jp.in{opacity:1;transform:translate(-50%,-50%) rotate(var(--r))}
.jp img{width:100%;aspect-ratio:1;object-fit:cover;display:block}
.jp span{position:absolute;left:0;right:0;bottom:2px;text-align:center;font-family:Kalam,cursive;font-size:11px;color:#7a5aa8}
#jsum{flex:none;text-align:center;opacity:0;transform:translateY(10px);transition:all .9s ease;width:100%;max-width:360px}
#jsum.on{opacity:1;transform:none}
#jsum .n{display:flex;justify-content:center;gap:14px;font-size:16px;color:#fff;margin:0 0 6px;font-weight:600}
#jsum p{font-family:Kalam,cursive;font-size:20px;color:#ffd166;margin:0 0 12px}
#jsum button{border:0;border-radius:999px;padding:12px 24px;min-height:48px;font-size:17px;font-weight:600;color:#fff;background:linear-gradient(90deg,#6f8dff,#a979ff);margin:4px}
#jsum button.g{background:rgba(255,255,255,.14)}
#rflash{position:absolute;inset:0;background:rgba(255,60,90,.35);opacity:0;pointer-events:none;transition:opacity .25s}
#rflash.on{opacity:1;transition:none}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const root = document.createElement('div'); root.id = 'run'; root.className = 'gov'; root.setAttribute('role','dialog'); root.setAttribute('aria-label','Run to me');
root.innerHTML = `<div class="rhud"><span class="rpill" id="rt">0:00</span><span class="rpill" id="rmi">0 mi</span><span class="rpill" id="rh">♥ 0</span><span class="rpill" id="rl">❤❤❤</span><button id="rpause" aria-label="Pause">❚❚</button><button id="rclose">Close</button></div>
<div class="rbar"><i id="rbar"></i><img id="rme" alt="" style="left:0%"><img id="rthem" alt="" style="left:100%"></div>
<div id="rbanner"><b></b><span></span></div><div id="rpic"><img alt=""></div><div id="rflash"></div><div class="rsay" id="rs1"></div><div class="rsay" id="rs2"></div><button id="ragain">Play again</button><div id="rlook">Drag to look around</div><div id="rcard"><div class="in"></div></div><div id="rjour"><button class="jx" id="jx" aria-label="Close">×</button><p class="jk" id="jk"></p><h3 id="jh"></h3><div id="jstage"></div><div id="jsum"></div></div>`;
document.body.appendChild(root);

const renderer = new T.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
root.insertBefore(renderer.domElement, root.firstChild);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(62, 1, .1, 400);
scene.fog = new T.Fog(0xffc2d4, 55, 240);
scene.background = new T.Color(0xffc2d4);
scene.add(new T.HemisphereLight(0xffffff, 0x8a6a8a, .95));
const sun = new T.DirectionalLight(0xfff0dd, .75); sun.position.set(-6, 12, 8); scene.add(sun);

const tl = new T.TextureLoader();
const tex = {}; const getTex = src => tex[src] || (tex[src] = tl.load(src));
const M = c => new T.MeshLambertMaterial({color:c});
const mats = {white:M(0xf5f0ea), gold:M(0xffc233), pink:new T.MeshLambertMaterial({color:0xff4d7d, emissive:0x6a0f2a}), goldH:new T.MeshLambertMaterial({color:0xffc233, emissive:0x6a4a00}),
  green:M(0x3c9a4f), dgreen:M(0x1f6b45), trunk:M(0x6b4a2b), rock:M(0x9aa0aa), drock:M(0x6c707a), orange:M(0xff8a2a), red:M(0xe8443a), hay:M(0xe2c06a),
  mesa:M(0xc96a42), snow:M(0xffffff), mtn:M(0x8a8fb5), sea:M(0x2f86c9), sand:M(0xf1d9a8), wood:M(0x8b5a2b), dark:M(0x3b2f2a)};
const G = {box:new T.BoxGeometry(1,1,1), cyl:new T.CylinderGeometry(.5,.5,1,10), cone:new T.ConeGeometry(.5,1,10), sph:new T.SphereGeometry(.5,14,10), dode:new T.DodecahedronGeometry(.6,0), plane:new T.PlaneGeometry(1,1)};
const mesh = (g, m, sx=1, sy=1, sz=1, x=0, y=0, z=0) => { const o = new T.Mesh(g, m); o.scale.set(sx,sy,sz); o.position.set(x,y,z); return o; };

const hs = new T.Shape(); hs.moveTo(0,.25); hs.bezierCurveTo(0,.25,-.05,0,-.25,0); hs.bezierCurveTo(-.55,0,-.55,.35,-.55,.35); hs.bezierCurveTo(-.55,.55,-.35,.77,0,.95);
hs.bezierCurveTo(.35,.77,.55,.55,.55,.35); hs.bezierCurveTo(.55,.35,.55,0,.25,0); hs.bezierCurveTo(.1,0,0,.25,0,.25);
const gc = document.createElement('canvas'); gc.width = gc.height = 64; { const x = gc.getContext('2d'), gr = x.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.35,'rgba(255,255,255,.5)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0,0,64,64); }
const glowTex = new T.CanvasTexture(gc);
const glowMat = c => new T.SpriteMaterial({map:glowTex, color:c, transparent:true, depthWrite:false, blending:T.AdditiveBlending});
const GM = {h:glowMat(0xff7aa8), gold:glowMat(0xffd166), p:glowMat(0xfff3b0)};
const shadowM = new T.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.28, depthWrite:false});
const shadowG = new T.CircleGeometry(.7, 18);
const heartG = new T.ExtrudeGeometry(hs, {depth:.18, bevelEnabled:true, bevelSize:.06, bevelThickness:.06, bevelSegments:2, curveSegments:10}); heartG.center(); heartG.rotateZ(Math.PI);

const ground = mesh(new T.PlaneGeometry(400, 400), M(0x7d9e4c)); ground.rotation.x = -Math.PI/2; ground.position.z = -150; scene.add(ground);
const rc = document.createElement('canvas'); rc.width = 128; rc.height = 256; const rx = rc.getContext('2d');
const roadTex = new T.CanvasTexture(rc); roadTex.wrapS = roadTex.wrapT = T.RepeatWrapping; roadTex.repeat.set(1, 30);
function paintRoad(color){ rx.fillStyle = color; rx.fillRect(0,0,128,256); rx.fillStyle = 'rgba(255,255,255,.85)'; rx.fillRect(40,20,4,110); rx.fillRect(84,20,4,110); rx.fillStyle = 'rgba(255,255,255,.5)'; rx.fillRect(2,0,3,256); rx.fillRect(123,0,3,256); roadTex.needsUpdate = true; }
paintRoad(BIOMES[0].road);
const road = mesh(new T.PlaneGeometry(7.2, 400), new T.MeshLambertMaterial({map:roadTex})); road.rotation.x = -Math.PI/2; road.position.set(0,.01,-150); scene.add(road);
const sea = mesh(new T.PlaneGeometry(200, 400), mats.sea); sea.rotation.x = -Math.PI/2; sea.position.set(110, .02, -150); sea.visible = false; scene.add(sea);

const back = {};
function backdrop(){
  const n = new T.Group(), c = new T.Group(), t = new T.Group(), o = new T.Group();
  for(let i=0;i<9;i++){ const x = -110 + i*28 + (i%2)*6, h = 34 + (i*13)%22;
    const m = mesh(G.cone, mats.mtn, 34, h, 34, x, h/2-1, -200 - (i%3)*10); n.add(m); n.add(mesh(G.cone, mats.snow, 13, h*.38, 13, x, h - h*.19 - 1, m.position.z)); }
  for(let i=0;i<8;i++){ const x = -120 + i*34, h = 26 + (i*7)%14; const m = mesh(G.cone, M(0x7b93c4), 30, h, 30, x, h/2-1, -195 - (i%2)*12); c.add(m); c.add(mesh(G.cone, mats.snow, 10, h*.33, 10, x, h - h*.165 - 1, m.position.z)); }
  for(let i=0;i<7;i++){ const x = -110 + i*38, w = 18 + (i*5)%12, h = 8 + (i*3)%6; t.add(mesh(G.box, mats.mesa, w, h, 12, x, h/2, -185 - (i%2)*15)); t.add(mesh(G.box, M(0xb35a36), w*.7, 3, 10, x, h+1.5, -185 - (i%2)*15)); }
  const sunM = mesh(G.sph, new T.MeshBasicMaterial({color:0xffe27a, fog:false}), 26, 26, 26, 30, 24, -215); t.add(sunM);
  o.add(mesh(G.dode, mats.dark, 26, 34, 20, 40, 12, -175)); o.add(mesh(G.dode, mats.dark, 14, 18, 12, 58, 6, -168)); o.add(mesh(G.sph, M(0x4f8a3b), 12, 4, 9, 40, 27, -175));
  [n,c,t,o].forEach(g => { g.visible = false; scene.add(g); });
  back.nepal = n; back.casc = c; back.texas = t; back.coast = o;
}
backdrop();
const clouds = new T.Group();
const cloudM = new T.MeshLambertMaterial({color:0xffffff, emissive:0x777777, transparent:true, opacity:.92});
for(let i=0;i<14;i++){
  const c = new T.Group(), n = 3 + (i%3), w = 8 + (i*7)%9;
  for(let k=0;k<n;k++) c.add(mesh(G.sph, cloudM, w*(.7 + (k%2)*.3), w*.45, w*.5, (k - n/2)*w*.45, (k%2)*w*.12, 0));
  c.position.set(-140 + i*22 + (i%3)*7, 30 + (i*11)%22, -150 - (i%4)*14); c.userData.v = .6 + (i%5)*.25; clouds.add(c);
}
scene.add(clouds);

function buildRunner(who){
  const g = new T.Group();
  const pal = who === 'a' ? {top:0x23232b, pants:0x2d3a5a, skin:0xc98d5e, shoe:0xf2f2f2} : {top:0xff7aa8, pants:0x2b2b3a, skin:0xe0a982, shoe:0xffffff};
  const top = M(pal.top), pants = M(pal.pants), skin = M(pal.skin), shoe = M(pal.shoe);
  const torso = mesh(G.box, top, .8, .9, .45, 0, 1.25, 0); g.add(torso);
  const legs = [-1,1].map(s => { const p = new T.Group(); p.position.set(.2*s, .82, 0); p.add(mesh(G.box, pants, .26, .72, .3, 0, -.36, 0)); p.add(mesh(G.box, shoe, .28, .14, .42, 0, -.76, .05)); g.add(p); return p; });
  const arms = [-1,1].map(s => { const p = new T.Group(); p.position.set(.52*s, 1.6, 0); p.add(mesh(G.box, top, .2, .62, .24, 0, -.3, 0)); p.add(mesh(G.box, skin, .18, .16, .2, 0, -.66, 0)); g.add(p); return p; });
  const face = new T.Sprite(new T.SpriteMaterial({map:getTex(`img/face_${who}.png`)})); face.scale.set(1.15, 1.15, 1); face.position.set(0, 2.2, 0); g.add(face);
  const sh = mesh(new T.CircleGeometry(.55, 20), new T.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.22})); sh.rotation.x = -Math.PI/2; sh.position.y = .03; g.add(sh);
  g.userData = {legs, arms, sh}; return g;
}
let me = null, them = null, who = 'a';
try { who = localStorage.getItem('oursky-run-who') || 'a'; } catch(e) {}

let paused = false, pauseAt = 0, finale = null;
let orbit = {on:false, yaw:0, pitch:.32, dragging:false, lx:0, ly:0}, nextSign = 100, nextBill = 160, endSecs = 0, got = [], meetA = 0, objs = [], decor = [], state = 'idle', dist = 0, speed = 16, lane = 1, px = 0, py = 0, vy = 0, lives = 3, hearts = 0, pics = 0, inv = 0, nextObs = 60, nextDec = 0, nextPic = 120, nextFlag = 30, bi = 0, shake = 0, t0 = 0, raf = null, last = 0, clock = 0, ac = null, meetT = 0;
const sky = new T.Color(), skyA = new T.Color(), gnd = new T.Color();

function tone(f, d = .08, type = 'triangle', v = .045){ try{ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); }catch(e){} }

function addObj(o, z){ o.position.z = z; scene.add(o); objs.push(o); return o; }
function obstacle(kind, l, z){
  const g = new T.Group(); let h = 1, w = .9;
  if(kind === 'cactus'){ g.add(mesh(G.cyl, mats.green, .6, 2.6, .6, 0, 1.3, 0)); g.add(mesh(G.cyl, mats.green, .35, 1, .35, -.55, 1.5, 0)); g.add(mesh(G.cyl, mats.green, .35, .9, .35, .55, 1.8, 0)); g.add(mesh(G.box, mats.green, .5, .25, .3, -.35, 1.05, 0)); g.add(mesh(G.box, mats.green, .5, .25, .3, .35, 1.35, 0)); h = 3; }
  else if(kind === 'cone'){ g.add(mesh(G.cone, mats.orange, .8, 1, .8, 0, .5, 0)); g.add(mesh(G.cyl, mats.white, .52, .14, .52, 0, .5, 0)); g.add(mesh(G.box, mats.orange, 1, .08, 1, 0, .04, 0)); h = 1; }
  else if(kind === 'hay'){ g.add(mesh(G.box, mats.hay, 1.6, .9, 1, 0, .45, 0)); h = .9; w = 1.1; }
  else if(kind === 'rock'){ g.add(mesh(G.dode, mats.rock, 1.3, 1.1, 1.2, 0, .55, 0)); h = 1.05; }
  else if(kind === 'bigrock'){ g.add(mesh(G.dode, mats.drock, 1.9, 2.6, 1.6, 0, 1.3, 0)); h = 3; }
  else if(kind === 'log'){ const l2 = mesh(G.cyl, mats.wood, .55, 1.9, .55, 0, .3, 0); l2.rotation.z = Math.PI/2; g.add(l2); h = .62; w = 1.2; }
  else if(kind === 'pine'){ g.add(mesh(G.cyl, mats.trunk, .35, 1, .35, 0, .5, 0)); g.add(mesh(G.cone, mats.dgreen, 1.6, 2.4, 1.6, 0, 2, 0)); g.add(mesh(G.cone, mats.dgreen, 1.2, 1.8, 1.2, 0, 3, 0)); h = 4; }
  else if(kind === 'crab'){ g.add(mesh(G.sph, mats.red, 1.1, .5, .8, 0, .3, 0)); [-1,1].forEach(s => { g.add(mesh(G.sph, mats.red, .32, .32, .32, .62*s, .45, .25)); g.add(mesh(G.sph, mats.white, .14, .14, .14, .16*s, .62, .3)); }); h = .6; g.userData.crab = 1; }
  else if(kind === 'cow'){
    const wh = M(0xf4f1ea), bl = M(0x3a3030);
    g.add(mesh(G.box, wh, 1, .8, 1.8, 0, 1.15, 0)); g.add(mesh(G.box, bl, .5, .5, .6, .25, 1.3, .2)); g.add(mesh(G.box, wh, .62, .6, .7, 0, 1.45, 1.1)); g.add(mesh(G.box, M(0xf2b8b8), .5, .25, .2, 0, 1.3, 1.48));
    g.add(mesh(G.cone, M(0xe8dcc0), .12, .35, .12, -.25, 1.85, 1.1)); g.add(mesh(G.cone, M(0xe8dcc0), .12, .35, .12, .25, 1.85, 1.1));
    [[-.35,-.65],[.35,-.65],[-.35,.65],[.35,.65]].forEach(([a,b]) => g.add(mesh(G.box, wh, .2, .8, .2, a, .4, b))); g.rotation.y = (Math.random() - .5)*.8; h = 2; }
  else if(kind === 'momo'){ const bm = M(0xd9b77a), lid = M(0xc9a364); for(let k=0;k<3;k++) g.add(mesh(G.cyl, k === 2 ? lid : bm, 1.1, .32, 1.1, 0, .17 + k*.33, 0)); g.add(mesh(G.cone, lid, 1.1, .25, 1.1, 0, 1.12, 0)); h = 1.15; }
  else if(kind === 'tumble'){ const tw = new T.MeshLambertMaterial({color:0xa07a45, wireframe:true}); g.add(mesh(new T.IcosahedronGeometry(.55, 1), tw, 1, 1, 1, 0, .55, 0)); g.add(mesh(G.dode, M(0x8a6638), .7, .7, .7, 0, .55, 0)); h = 1.05; g.userData.tumble = 1; }
  else if(kind === 'snow'){ g.add(mesh(G.sph, mats.snow, 1.7, .75, 1.3, 0, .18, 0)); g.add(mesh(G.sph, mats.snow, .9, .5, .8, .3, .45, 0)); h = .75; }
  else if(kind === 'castle'){ const sd = M(0xe6c98a); g.add(mesh(G.box, sd, 1.3, .6, 1, 0, .3, 0)); [-.5,.5].forEach(x => { g.add(mesh(G.cyl, sd, .38, .9, .38, x, .45, 0)); g.add(mesh(G.cone, sd, .45, .35, .45, x, 1.07, 0)); }); g.add(mesh(G.plane, mats.red, .25, .18, 1, .62, 1.4, 0)); h = 1.1; }
  else if(kind === 'basket'){ g.add(mesh(G.cone, mats.wood, 1, 1.1, 1, 0, .55, 0)); g.children[0].rotation.x = Math.PI; g.add(mesh(G.cyl, mats.trunk, 1.05, .1, 1.05, 0, 1.08, 0)); h = 1.1; }
  const shd = mesh(shadowG, shadowM, 1.1, 1.1, 1, 0, .025, 0); shd.rotation.x = -Math.PI/2; g.add(shd);
  g.position.x = LANES[l]; g.userData = Object.assign(g.userData || {}, {k:'ob', l, h, w});
  return addObj(g, z);
}
function heart(l, z, y = 1.3, gold = false){
  const g = new T.Group(); const s = gold ? 1.05 : .85;
  const h = mesh(heartG, gold ? mats.goldH : mats.pink, s, s, s); h.userData.spin = 1; g.add(h);
  const gl = new T.Sprite(gold ? GM.gold : GM.h); gl.scale.set(gold ? 2.6 : 2, gold ? 2.6 : 2, 1); g.add(gl);
  g.position.set(LANES[l], y, 0); g.userData = {k: gold ? 'gold' : 'h', l, y}; return addObj(g, z);
}
function polaroid(l, z, y = 1.5){
  const p = nextPhoto();
  const g = new T.Group(); const gl = new T.Sprite(GM.p); gl.scale.set(2.6, 2.8, 1); g.add(gl);
  g.add(mesh(G.box, mats.gold, 1.22, 1.42, .05, 0, 0, -.02)); g.add(mesh(G.box, mats.white, 1.1, 1.3, .06, 0, 0, 0));
  const ph = mesh(G.plane, new T.MeshBasicMaterial({map:getTex(`img/t${p}.jpg`)}), .92, .92, 1, 0, .1, .035); g.add(ph);
  g.position.set(LANES[l], y, 0); g.userData = {k:'p', l, y, p}; return addObj(g, z);
}
function spawnRow(z){
  const pool = {nepal:['cow','momo','basket','rock'], texas:['cactus','cone','hay','tumble'], casc:['log','rock','pine','snow'], coast:['crab','castle','rock','bigrock']}[BIOMES[bi].key];
  const r = Math.random(), lvl = Math.min(1, dist/1400);
  if(dist > 800 && r < .08){ const low = {nepal:'momo', texas:'hay', casc:'log', coast:'castle'}[BIOMES[bi].key]; [0,1,2].forEach(l => obstacle(low, l, z)); for(let k=0;k<3;k++) heart(1, z - 1.2 + k*1.2, 1.9 + (k===1?.4:0)); return; }
  const n = Math.random() < .18 + lvl*.22 ? 2 : 1;
  const ls = [0,1,2].sort(() => Math.random() - .5), blocked = ls.slice(0, n), free = ls[2];
  blocked.forEach(l => obstacle(pool[Math.floor(Math.random()*pool.length)], l, z));
  const fl = n === 2 ? free : ls[n];
  for(let k=0;k<4;k++) heart(fl, z + 3 - k*2.6);
}
const DM = {roof:M(0x9a3b2a), roof2:M(0x7a2a20), wall:M(0xe9dcc6), brick:M(0xb4553a), win:[M(0x3d8bfd), M(0x3ccf91), M(0xffd166)], leaf:M(0x2f7a3a), bloom:M(0xe8344f), blue:M(0x4a6fe0), grass:M(0x6a9a3a), cabin:M(0x8b5a2b), umb:[M(0xff5d8f), M(0x3d8bfd), M(0xffd166)], stripe:M(0xe8443a), gull:M(0xffffff)};
const roofG = new T.ConeGeometry(.5, 1, 4); roofG.rotateY(Math.PI/4);
function spawnDecor(z){
  const key = BIOMES[bi].key;
  [-1,1].forEach(side => {
    if(key === 'coast' && side === 1){ if(Math.random() < .25){ const gl = new T.Group(); [-1,1].forEach(s2 => { const w = mesh(G.box, DM.gull, .9, .06, .25, s2*.42, 0, 0); w.rotation.z = s2*.35; gl.add(w); }); gl.position.set(6 + Math.random()*18, 6 + Math.random()*6, z); gl.userData.fly = Math.random()*6; scene.add(gl); decor.push(gl); } return; }
    const x = side*(8 + Math.random()*16), g = new T.Group(), r = Math.random();
    if(key === 'nepal'){
      if(r < .12){ g.add(mesh(G.box, mats.white, 3, 1.2, 3, 0, .6, 0)); g.add(mesh(G.sph, mats.white, 3, 2.4, 3, 0, 1.2, 0)); g.add(mesh(G.box, mats.gold, 1, .9, 1, 0, 2.7, 0)); g.add(mesh(G.cone, mats.gold, .8, 2.2, .8, 0, 4.2, 0)); }
      else if(r < .26){ g.add(mesh(G.box, DM.brick, 2.4, 1.6, 2.4, 0, .8, 0)); [0,1,2].forEach(k => { g.add(mesh(roofG, k%2 ? DM.roof2 : DM.roof, 4 - k*1, .9, 4 - k*1, 0, 2 + k*1.1, 0)); if(k < 2) g.add(mesh(G.box, DM.brick, 1.8 - k*.6, .6, 1.8 - k*.6, 0, 2.6 + k*1.1, 0)); }); g.add(mesh(G.cone, mats.gold, .3, .8, .3, 0, 5, 0)); }
      else if(r < .5){ const wm = DM.win[Math.floor(Math.random()*3)]; g.add(mesh(G.box, DM.wall, 2.4, 2.2, 2, 0, 1.1, 0)); g.add(mesh(roofG, DM.roof, 3.6, 1.1, 3, 0, 2.75, 0)); [-.6,.6].forEach(wx => g.add(mesh(G.box, wm, .45, .5, .1, wx, 1.4, -side*1.02))); g.add(mesh(G.box, DM.cabin, .6, .9, .1, 0, .45, -side*1.02)); g.rotation.y = side > 0 ? 0 : Math.PI; }
      else if(r < .75){ g.add(mesh(G.cyl, mats.trunk, .3, 1.4, .3, 0, .7, 0)); g.add(mesh(G.sph, DM.leaf, 2, 1.7, 2, 0, 2, 0)); for(let k=0;k<6;k++) g.add(mesh(G.sph, DM.bloom, .35, .35, .35, Math.cos(k)*.9, 2 + Math.sin(k*2)*.6, Math.sin(k)*.9)); }
      else { g.add(mesh(G.cone, M(0x5f8a3a), 2.6, 1.6, 2.6, 0, .8, 0)); }
    } else if(key === 'texas'){
      if(r < .1){ g.add(mesh(G.box, mats.drock, .15, 6, .15, -.5, 3, 0)); g.add(mesh(G.box, mats.drock, .15, 6, .15, .5, 3, 0)); g.add(mesh(G.box, mats.drock, .15, 6, .15, 0, 3, .6));
        const fan = new T.Group(); for(let k=0;k<8;k++){ const b = mesh(G.box, mats.white, .14, 1.3, .05, 0, .65, 0); const p = new T.Group(); p.rotation.z = k*Math.PI/4; p.add(b); fan.add(p); } fan.position.set(0, 6.2, .3); fan.userData.spin = 1; g.add(fan); g.add(mesh(G.box, mats.white, .1, .5, 1, 0, 6.2, -.4)); }
      else if(r < .45){ g.add(mesh(G.cyl, mats.green, .5, 2.2, .5, 0, 1.1, 0)); g.add(mesh(G.cyl, mats.green, .3, .8, .3, .45, 1.4, 0)); }
      else if(r < .7){ for(let k=0;k<9;k++){ const bx = (Math.random() - .5)*2.4, bz = (Math.random() - .5)*2.4; g.add(mesh(G.cyl, DM.grass, .05, .5, .05, bx, .25, bz)); g.add(mesh(G.sph, DM.blue, .28, .4, .28, bx, .55, bz)); } }
      else if(r < .85){ g.add(mesh(G.dode, M(0xc9935a), 1.4, .8, 1.2, 0, .3, 0)); }
      else { for(let k=0;k<3;k++) g.add(mesh(G.box, mats.wood, .15, 1.2, .15, 0, .6, k*1.6)); g.add(mesh(G.box, mats.wood, .1, .1, 3.4, 0, 1, 1.6)); g.add(mesh(G.box, mats.wood, .1, .1, 3.4, 0, .6, 1.6)); }
    } else if(key === 'casc'){
      if(r < .1){ g.add(mesh(G.box, DM.cabin, 3, 1.8, 2.4, 0, .9, 0)); g.add(mesh(roofG, M(0x5a3a22), 4.4, 1.3, 3.4, 0, 2.45, 0)); g.add(mesh(G.box, mats.white, .5, .5, .1, .7, 1, -side*1.22)); g.add(mesh(G.box, mats.drock, .4, 1.2, .4, -.9, 2.6, 0)); }
      else if(r < .25){ g.add(mesh(G.sph, mats.snow, 3, .5, 2.2, 0, .1, 0)); }
      else { const n = 1 + Math.floor(Math.random()*3); for(let k=0;k<n;k++){ const s = .8 + Math.random()*.9, ox = (k - (n-1)/2)*2.2, oz = (Math.random() - .5)*2; g.add(mesh(G.cyl, mats.trunk, .35*s, 1*s, .35*s, ox, .5*s, oz)); g.add(mesh(G.cone, mats.dgreen, 1.8*s, 2.6*s, 1.8*s, ox, 2.1*s, oz)); g.add(mesh(G.cone, mats.dgreen, 1.3*s, 2*s, 1.3*s, ox, 3.2*s, oz)); if(Math.random() < .3) g.add(mesh(G.cone, mats.snow, .7*s, .7*s, .7*s, ox, 3.95*s, oz)); } }
    } else {
      if(r < .07){ for(let k=0;k<5;k++) g.add(mesh(G.cyl, k%2 ? DM.stripe : mats.white, 1.4 - k*.08, 1.4, 1.4 - k*.08, 0, .7 + k*1.4, 0)); g.add(mesh(G.cyl, M(0xfff3b0), .9, .8, .9, 0, 7.4, 0)); g.add(mesh(G.cone, DM.stripe, 1.3, .8, 1.3, 0, 8.2, 0)); }
      else if(r < .3){ const um = DM.umb[Math.floor(Math.random()*3)]; g.add(mesh(G.cyl, mats.white, .07, 2.2, .07, 0, 1.1, 0)); g.add(mesh(G.cone, um, 2.4, .7, 2.4, 0, 2.3, 0)); g.add(mesh(G.box, DM.umb[Math.floor(Math.random()*3)], 1, .04, 1.9, .9, .02, .3)); }
      else if(r < .55){ g.add(mesh(G.dode, mats.drock, 1.6, 1.2, 1.4, 0, .5, 0)); }
      else if(r < .8){ for(let k=0;k<5;k++){ const b = mesh(G.cone, M(0x9bb56a), .12, .9, .12, (k-2)*.15, .45, 0); b.rotation.z = (k-2)*.15; g.add(b); } }
      else { const w = mesh(G.cyl, M(0xa98b6a), .3, 2.4, .3, 0, .15, 0); w.rotation.z = Math.PI/2; w.rotation.y = .6; g.add(w); }
    }
    g.position.set(x, 0, z); scene.add(g); decor.push(g);
  });
}
const signTex = {};
function textTex(lines, w, h, bg, fg){
  const key = lines.join('|') + bg; if(signTex[key]) return signTex[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0,0,w,h); x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(8,8,w-16,h-16);
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach((l,i) => { x.font = `600 ${i ? 44 : 52}px system-ui, sans-serif`; x.fillText(l, w/2, h*(lines.length === 1 ? .5 : (.36 + i*.32))); });
  return signTex[key] = new T.CanvasTexture(c);
}
function mileSign(z, left){
  const g = new T.Group(), dest = who === 'a' ? 'Auburn' : 'San Marcos';
  const t = textTex([dest, `${Math.max(0, Math.round(left)).toLocaleString()} mi`], 512, 256, '#0b6b3a', '#ffffff');
  g.add(mesh(G.cyl, mats.drock, .12, 3.2, .12, -1, 1.6, 0)); g.add(mesh(G.cyl, mats.drock, .12, 3.2, .12, 1, 1.6, 0));
  const p = mesh(G.plane, new T.MeshBasicMaterial({map:t}), 2.8, 1.4, 1, 0, 3.6, .08); g.add(p); g.add(mesh(G.box, M(0x0b6b3a), 2.9, 1.5, .1, 0, 3.6, 0));
  g.position.set(5.6, 0, z); scene.add(g); decor.push(g);
}
function billboard(z){
  const g = new T.Group(), p = nextPhoto();
  [-1.6,1.6].forEach(x => g.add(mesh(G.cyl, mats.drock, .18, 4, .18, x, 2, 0)));
  g.add(mesh(G.box, mats.white, 4.6, 3.4, .2, 0, 5.4, 0));
  g.add(mesh(G.plane, new T.MeshBasicMaterial({map:getTex(`img/t${p}.jpg`)}), 4.2, 3, 1, 0, 5.4, .11));
  g.position.set(-10, 0, z); g.rotation.y = .35; scene.add(g); decor.push(g);
}
const FC = [0x3d8bfd, 0xffffff, 0xef3e45, 0x3ccf91, 0xffd166];
const FM = FC.map(c => new T.MeshLambertMaterial({color:c, side:T.DoubleSide}));
function flags(z){
  const g = new T.Group();
  [-1,1].forEach(side => {
    const x = side*7.2;
    g.add(mesh(G.cyl, mats.wood, .14, 6, .14, x, 3, 0)); g.add(mesh(G.cyl, mats.wood, .14, 6, .14, x, 3, -16));
    for(let i=0;i<11;i++){ const zz = -1.3 - i*1.35, y = 5.7 - Math.sin(((i+1)/12)*Math.PI)*.7;
      const f = mesh(G.plane, FM[i%5], .55, .6, 1, x, y - .35, zz); f.rotation.y = Math.PI/2; f.userData.sw = i; g.add(f); }
  });
  g.position.z = z; g.userData.flags = 1; scene.add(g); decor.push(g);
}

function resize(){ const w = root.clientWidth, h = root.clientHeight; renderer.setSize(w, h, false); camera.aspect = w/h; camera.fov = w < h ? 70 : 58; camera.updateProjectionMatrix(); }
addEventListener('resize', () => { if(root.classList.contains('on')) resize(); });

function banner(b, s){ const e = $('rbanner'); e.querySelector('b').textContent = b; e.querySelector('span').textContent = s; e.classList.add('on'); clearTimeout(banner.t); banner.t = setTimeout(() => e.classList.remove('on'), 2400); }
function setBiome(i, instant){
  bi = i; const B = BIOMES[i];
  Object.keys(back).forEach(k => back[k].visible = k === B.key);
  sea.visible = B.key === 'coast'; paintRoad(B.road);
  if(instant){ sky.setHex(B.sky); gnd.setHex(B.ground); }
  banner(B.name, B.sub); tone(523,.15); setTimeout(() => tone(784,.22), 140);
}
let hudKey = '';
function hud(){
  const secs = state === 'run' ? ((paused ? pauseAt : performance.now()) - t0)/1000 : endSecs;
  const k = Math.floor(dist) + '|' + hearts + '|' + lives + '|' + Math.floor(secs); if(k === hudKey) return; hudKey = k;
  $('rt').textContent = fmt(secs);
  $('rmi').textContent = `${Math.floor(dist).toLocaleString()} mi`;
  $('rh').textContent = `♥ ${hearts}`;
  $('rl').textContent = '❤'.repeat(Math.max(0,lives)) + '♡'.repeat(Math.max(0,3-lives));
  const p = Math.min(1, dist/GOAL); $('rbar').style.width = (p*100) + '%'; $('rme').style.left = (p*100) + '%';
}
function showPic(p){ const b = $('rpic'); b.querySelector('img').src = `img/t${p}.jpg`; b.classList.add('on'); clearTimeout(showPic.t); showPic.t = setTimeout(() => b.classList.remove('on'), 1600); }
function hit(){
  lives--; inv = 1.3; shake = .5; tone(160,.2,'sawtooth',.05);
  const f = $('rflash'); f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 60);
  if(navigator.vibrate) try{ navigator.vibrate(40); }catch(e){}
  if(lives <= 0) over();
}
const fmt = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const theirName = () => who === 'a' ? 'Jenisha' : 'Alok';
function best(){ try { return JSON.parse(localStorage.getItem('oursky-run-best') || '{}'); } catch(e) { return {}; } }
function saveBest(b){ try { localStorage.setItem('oursky-run-best', JSON.stringify(b)); } catch(e) {} }

function card(html, closable){
  const c = $('rcard'); c.querySelector('.in').innerHTML = (closable ? '<button class="rx" aria-label="Close">×</button>' : '') + html; c.classList.add('on'); $('ragain').classList.remove('on');
  if(closable) c.querySelector('.rx').onclick = () => { c.classList.remove('on'); $('ragain').classList.add('on'); };
}
const v3 = new T.Vector3();
const handHeart = mesh(heartG, mats.pink, .5, .5, .5); handHeart.visible = false; scene.add(handHeart);
function place(el, obj){
  v3.set(obj.position.x, obj.position.y + 3.05, obj.position.z).project(camera);
  el.style.left = ((v3.x + 1)/2*root.clientWidth) + 'px'; el.style.top = ((1 - v3.y)/2*root.clientHeight) + 'px';
}
function says(on){
  const a = who === 'a' ? me : them, j = who === 'a' ? them : me;
  $('rs1').textContent = 'Mayaluu 💗'; $('rs2').textContent = 'Maya 💗';
  if(on && a && j){ const al = a.position.x < j.position.x; $('rs1').className = 'rsay ' + (al ? 'l' : 'r'); $('rs2').className = 'rsay ' + (al ? 'r' : 'l'); place($('rs1'), a); place($('rs2'), j); $('rs1').classList.add('on'); setTimeout(() => $('rs2').classList.add('on'), 600); }
  else { $('rs1').classList.remove('on'); $('rs2').classList.remove('on'); }
}
function startCard(){
  paused = false; clearFinale(); handHeart.visible = false; $('rjour').classList.remove('on');
  says(false); $('ragain').classList.remove('on');
  state = 'menu';
  const b = best();
  card(`<h3>Run to me</h3><p>From Nepal, across Texas and the mountains, all the way to the coast. Swipe left or right to switch lanes, swipe up or tap to jump.</p>
    <div class="who"><button data-w="a" class="${who==='a'?'on':''}"><img src="img/face_a.png" alt="">Run as Alok</button><button data-w="j" class="${who==='j'?'on':''}"><img src="img/face_j.png" alt="">Run as Jenisha</button></div>
    <button class="go" id="rgo">Start running</button><small>${b.time ? `Best: made it in ${fmt(b.time)}` : b.mi ? `Best: ${b.mi.toLocaleString()} miles` : 'Three lives. Golden hearts float up high and give a life back.'}</small>`);
  $('rcard').querySelectorAll('.who button').forEach(x => x.onclick = () => { who = x.dataset.w; try { localStorage.setItem('oursky-run-who', who); } catch(e) {} $('rcard').querySelectorAll('.who button').forEach(y => y.classList.toggle('on', y === x)); setRunner(); });
  $('rgo').onclick = () => { $('rcard').classList.remove('on'); begin(); };
}
function setRunner(){
  route(who);
  if(me) scene.remove(me); if(them) scene.remove(them);
  me = buildRunner(who); me.rotation.y = Math.PI; scene.add(me);
  them = null;
  $('rme').src = `img/face_${who}.png`; $('rthem').src = `img/face_${who === 'a' ? 'j' : 'a'}.png`;
}
function clearWorld(){ objs.forEach(o => scene.remove(o)); decor.forEach(o => scene.remove(o)); objs = []; decor = []; if(them){ scene.remove(them); them = null; } }
function begin(){
  clearWorld(); setRunner();
  deck = []; paused = false; clearFinale(); orbit.on = false; orbit.dragging = false; $('rlook').classList.remove('on'); nextSign = 100; nextBill = 160; got = []; endSecs = 0; meetA = 0; dist = 0; speed = 16; lane = 1; px = 0; py = 0; vy = 0; lives = 3; hearts = 0; pics = 0; inv = 0; nextObs = 55; nextPic = 110; nextFlag = 20; shake = 0; meetT = 0;
  for(let z = -8; z > SPAWN_Z; z -= 9){ bi = 0; spawnDecor(z); }
  nextDec = 7; setBiome(0, true); t0 = performance.now(); state = 'run'; hud();
}
function over(){
  state = 'over'; const b = best(), mi = Math.floor(dist);
  const nb = !b.mi || mi > b.mi; if(nb && !b.time){ b.mi = mi; saveBest(b); }
  card(`<h3>So close</h3><p>You ran <b>${mi.toLocaleString()} miles</b> toward ${theirName()}.${nb && !b.time ? '<br><b>New best!</b>' : ''}</p><p>♥ ${hearts} hearts · ${pics} photos</p>
    <button class="go" id="rre">Try again</button><button class="go g" id="rback">Back to our sky</button>`, true);
  $('rre').onclick = startCard; $('rback').onclick = closeRun;
}
function win(){
  state = 'won'; const secs = (performance.now() - t0)/1000, b = best(), nb = !b.time || secs < b.time;
  if(nb){ b.time = secs; b.mi = GOAL; saveBest(b); }
  [523,659,784,1047].forEach((f,i) => setTimeout(() => tone(f,.25), i*120));
  fx.burst(innerWidth/2, innerHeight*.55, 18);
  endSecs = secs; buildFinale(); hudKey = ''; hud();
  setTimeout(() => journey(secs, nb), 5200);
  setTimeout(() => says(true), 1300);
}

function clearFinale(){ if(finale){ scene.remove(finale); finale = null; } }
const lanternM = new T.MeshBasicMaterial({color:0xffb15c});
function buildFinale(){
  clearFinale();
  const F = new T.Group(), C = new T.Vector3(0, 0, -1.7), key = BIOMES[3].key;
  const ringPos = (r, a) => new T.Vector3(Math.sin(a)*r, 0, -1.7 + Math.cos(a)*r);
  for(let k=0;k<8;k++){
    const a = (k + .5)/8*Math.PI*2, g = new T.Group(), p = nextPhoto();
    [-1.6,1.6].forEach(x => g.add(mesh(G.cyl, mats.drock, .18, 4, .18, x, 2, 0)));
    g.add(mesh(G.box, mats.white, 4.6, 3.4, .2, 0, 5.4, 0));
    g.add(mesh(G.plane, new T.MeshBasicMaterial({map:getTex(`img/t${p}.jpg`)}), 4.2, 3, 1, 0, 5.4, .11));
    g.position.copy(ringPos(15, a)); g.lookAt(C.x, 0, C.z); F.add(g);
  }
  for(let k=0;k<4;k++){
    const a = k/4*Math.PI*2 + Math.PI/4, g = new T.Group();
    g.add(mesh(G.box, DM.brick, 3.2, 2, 3.2, 0, 1, 0));
    [0,1,2].forEach(j => { g.add(mesh(roofG, j%2 ? DM.roof2 : DM.roof, 5.2 - j*1.3, 1.1, 5.2 - j*1.3, 0, 2.5 + j*1.4, 0)); if(j < 2) g.add(mesh(G.box, DM.brick, 2.4 - j*.8, .8, 2.4 - j*.8, 0, 3.2 + j*1.4, 0)); });
    g.add(mesh(G.cone, mats.gold, .4, 1, .4, 0, 6.3, 0)); g.position.copy(ringPos(24, a)); F.add(g);
  }
  [Math.PI/2, -Math.PI/2].forEach(a => { const g = new T.Group(); g.add(mesh(G.box, mats.white, 4, 1.6, 4, 0, .8, 0)); g.add(mesh(G.sph, mats.white, 4, 3.2, 4, 0, 1.6, 0)); g.add(mesh(G.box, mats.gold, 1.4, 1.2, 1.4, 0, 3.6, 0)); g.add(mesh(G.cone, mats.gold, 1.1, 3, 1.1, 0, 5.6, 0)); g.position.copy(ringPos(28, a)); F.add(g); });
  const poles = []; for(let k=0;k<10;k++){ const a = k/10*Math.PI*2, p = ringPos(8.5, a); poles.push(p); F.add(mesh(G.cyl, mats.wood, .14, 6, .14, p.x, 3, p.z)); }
  poles.forEach((p, k) => { const q = poles[(k+1)%poles.length]; for(let j=1;j<8;j++){ const t = j/8, x = p.x + (q.x - p.x)*t, z = p.z + (q.z - p.z)*t, y = 5.6 - Math.sin(t*Math.PI)*.8;
    const f = mesh(G.plane, FM[(k*7 + j)%5], .55, .6, 1, x, y - .35, z); f.lookAt(C.x, y - .35, C.z); f.userData.sw = k*8 + j; F.add(f); } });
  for(let k=0;k<18;k++){
    const a = k/18*Math.PI*2 + .17, p = ringPos(33 + (k%3)*4, a), g = new T.Group();
    if(key === 'texas'){ g.add(mesh(G.cyl, mats.green, .6, 2.6, .6, 0, 1.3, 0)); g.add(mesh(G.cyl, mats.green, .35, 1, .35, .55, 1.7, 0)); }
    else { const s2 = 1 + (k%3)*.3; g.add(mesh(G.cyl, mats.trunk, .4*s2, 1.2*s2, .4*s2, 0, .6*s2, 0)); g.add(mesh(G.cone, mats.dgreen, 2.2*s2, 3*s2, 2.2*s2, 0, 2.5*s2, 0)); g.add(mesh(G.cone, mats.dgreen, 1.6*s2, 2.4*s2, 1.6*s2, 0, 3.8*s2, 0)); }
    g.position.copy(p); F.add(g);
  }
  for(let k=0;k<26;k++){ const a = k/26*Math.PI*2, p = ringPos(2.8, a); F.add(mesh(G.sph, k%2 ? mats.pink : DM.bloom, .22, .06, .3, p.x, .04, p.z)); }
  F.userData.lan = [];
  for(let k=0;k<18;k++){
    const g = new T.Group(); g.add(mesh(G.box, lanternM, .5, .65, .5)); const gl = new T.Sprite(GM.gold); gl.scale.set(1.8, 1.8, 1); g.add(gl);
    const a = Math.random()*Math.PI*2, r = 5 + Math.random()*20; g.position.set(Math.sin(a)*r, 1 + Math.random()*22, -1.7 + Math.cos(a)*r);
    g.userData.v = .5 + Math.random()*.7; g.userData.ph = Math.random()*6; F.add(g); F.userData.lan.push(g);
  }
  scene.add(F); finale = F;
}
let jt = [];
function journey(secs, nb){
  jt.forEach(clearTimeout); jt = [];
  says(false);
  const J = $('rjour'), stage = $('jstage'); stage.innerHTML = ''; $('jsum').classList.remove('on'); $('jsum').innerHTML = ''; $('jh').textContent = ''; $('jk').textContent = '';
  J.classList.add('on');
  let list = got.slice(), extra = false;
  if(!list.length){ extra = true; list = PH.slice().sort(() => Math.random() - .5).slice(0, 6).map((p,i) => ({p, b: Math.min(3, Math.floor(i/1.5))})); }
  list = list.slice(0, 12);
  const n = list.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n/cols);
  $('jsum').style.minHeight = '150px';
  const SW = stage.clientWidth, SH = stage.clientHeight, cw = SW/cols, ch = SH/rows;
  const pw = Math.max(60, Math.min(cw*.82, (ch*.86)/1.2));
  const at = (i) => { const c = i % cols, r = Math.floor(i/cols); return {x: (c + .5)*cw + (Math.random() - .5)*cw*.08, y: (r + .5)*ch + (Math.random() - .5)*ch*.06}; };
  let t = 400, idx = 0;
  BIOMES.forEach((B, bIdx) => {
    const mine = list.filter(x => x.b === bIdx);
    jt.push(setTimeout(() => { $('jh').style.opacity = 0; setTimeout(() => { $('jh').textContent = B.name; $('jk').textContent = `miles ${B.at.toLocaleString()} to ${(B.at + 500).toLocaleString()}`; $('jh').style.opacity = 1; }, 350); tone(523 + bIdx*90, .25, 'sine', .03); }, t));
    t += 1300;
    mine.forEach(x => {
      const i = idx++, pos = at(i), r = ((i*37) % 10) - 5;
      jt.push(setTimeout(() => {
        const d = document.createElement('div'); d.className = 'jp'; d.style.left = pos.x + 'px'; d.style.top = pos.y + 'px'; d.style.width = pw + 'px';
        d.style.setProperty('--r', r + 'deg'); d.style.setProperty('--r0', (r*3) + 'deg');
        d.innerHTML = `<img src="img/t${x.p}.jpg" alt=""><span>${B.name}</span>`; stage.appendChild(d);
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in'))); tone(880 + (i%4)*110, .08, 'triangle', .025);
      }, t));
      t += 1000;
    });
    t += 300;
  });
  jt.push(setTimeout(() => {
    $('jh').style.opacity = 0;
    setTimeout(() => { $('jh').textContent = `You made it to ${theirName()}`; $('jk').textContent = 'the whole journey'; $('jh').style.opacity = 1; }, 350);
    $('jsum').innerHTML = `<div class="n"><span>2,000 mi</span><span>${fmt(secs)}${nb ? ' · best!' : ''}</span><span>♥ ${hearts}</span><span>${extra ? 0 : got.length} photos</span></div>
      <p>${extra ? 'No photos caught this time, but you still made it to me.' : 'From Nepal to you. Every mile was worth it.'}</p>
      <button id="jagain">Play again</button><button class="g" id="jsky">Back to our sky</button>`;
    $('jsum').classList.add('on'); fx.burst(innerWidth/2, innerHeight*.4, 14);
    $('jagain').onclick = startCard; $('jsky').onclick = closeRun;
  }, t + 400));
}

function step(dt){
  if(paused) return;
  clock += dt;
  if(state === 'run' || state === 'meet'){
    if(state === 'run'){ speed = Math.min(24, 15 + dist/220); }
    let dz = speed*dt;
    if(state === 'meet' && them){
      const remain = Math.max(0, -1.7 - them.position.z);
      dz = Math.min(speed*dt, remain*Math.min(1, dt*2.4)); speed = dz/Math.max(dt, 1e-4);
      if(remain < .05 && !meetT){ meetT = 1; speed = 0; dz = 0; win(); }
    }
    dist += dz;
    roadTex.offset.y += dz/13.3;
    const nb = BIOMES.reduce((a,B,i) => dist >= B.at ? i : a, 0);
    if(nb !== bi) setBiome(nb);
    const B = BIOMES[bi];
    sky.lerp(skyA.setHex(B.sky), Math.min(1, dt*.8)); gnd.lerp(new T.Color(B.ground), Math.min(1, dt*.8));
    scene.background.copy(sky); scene.fog.color.copy(sky); ground.material.color.copy(gnd);
    if(state === 'run'){
      if(dist >= nextObs && dist < GOAL - 140){ spawnRow(SPAWN_Z); nextObs = dist + Math.max(19, 28 - dist/200) + Math.random()*7; }
      if(dist >= nextPic && dist < GOAL - 160){ polaroid(Math.floor(Math.random()*3), SPAWN_Z - 6, Math.random() < .35 ? 2.6 : 1.3); nextPic = dist + 120 + Math.random()*60; }
      if(Math.floor(dist/400) !== Math.floor((dist-dz)/400) && dist < GOAL - 160) heart(Math.floor(Math.random()*3), SPAWN_Z - 3, 3.1, true);
      if(bi === 0 && dist >= nextFlag){ flags(SPAWN_Z); nextFlag = dist + 38; }
      if(dist >= nextSign && dist < GOAL - 200){ mileSign(SPAWN_Z, GOAL - dist + SPAWN_Z); nextSign += 250; }
      if(dist >= nextBill && dist < GOAL - 200){ billboard(SPAWN_Z - 4); nextBill = dist + 230 + Math.random()*120; }
      if(dist >= nextDec){ spawnDecor(SPAWN_Z); nextDec = dist + 7 + Math.random()*5; }
      if(dist >= GOAL - 70 && !them){ them = buildRunner(who === 'a' ? 'j' : 'a'); them.position.set(0, 0, -(GOAL - dist) + 1.6); scene.add(them); lane = 1; }
      if(them && them.position.z > -16){ state = 'meet'; meetT = 0; objs.forEach(o => scene.remove(o)); objs = []; }
    }
    if(them && state === 'run') them.position.z += dz;
    for(let i = objs.length-1; i >= 0; i--){
      const o = objs[i], u = o.userData; o.position.z += dz;
      if(u.k === 'h' || u.k === 'gold'){ o.children[0].rotation.y += dt*2.6; o.position.y = u.y + Math.sin(clock*3 + i)*.15; }
      else if(u.k === 'p'){ o.rotation.y = Math.sin(clock*1.6 + i)*.35; o.position.y = u.y + Math.sin(clock*2.4 + i)*.12; }
      if(u.crab) o.position.x = LANES[u.l] + Math.sin(clock*3 + i)*.35;
      if(u.tumble){ o.position.x = LANES[u.l] + Math.sin(clock*1.6 + i)*.45; o.children[1].rotation.x -= dt*6; o.children[2].rotation.x -= dt*6; }
      if(o.position.z > 8){ scene.remove(o); objs.splice(i,1); continue; }
      if(u.done || state !== 'run') continue;
      if(Math.abs(o.position.z) < (u.k === 'ob' ? .6 : 1.1) && Math.abs(LANES[u.l] - px) < (u.k === 'ob' ? .95 : 1.2)){
        if(u.k === 'ob'){ if(py < u.h - .15 && inv <= 0){ u.done = true; hit(); } }
        else if(u.y >= py - .3 && u.y <= py + 2.8){
          u.done = true; o.visible = false;
          if(u.k === 'h'){ hearts++; tone(880,.06); }
          else if(u.k === 'gold'){ hearts += 10; if(lives < 3) lives++; [880,1100,1320,1760].forEach((f,k) => setTimeout(() => tone(f,.12), k*70)); fx.burst(innerWidth/2, innerHeight*.5, 8); banner('Golden heart', lives < 3 ? '+10 hearts' : '+10 hearts · full lives'); }
          else { pics++; got.push({p:u.p, b:bi}); showPic(u.p); tone(660,.08); setTimeout(() => tone(990,.12), 80); }
        }
      }
    }
    for(let i = decor.length-1; i >= 0; i--){
      const d = decor[i]; d.position.z += dz;
      if(d.userData.flags) d.children.forEach(c => { if(c.userData.sw !== undefined) c.rotation.x = Math.sin(clock*4 + c.userData.sw)*.35; });
      if(d.userData.fly !== undefined){ d.position.z += dt*4; d.children.forEach((w,k) => w.rotation.z = (k ? -1 : 1)*(.35 + Math.sin(clock*9 + d.userData.fly)*.45)); }
      else d.children.forEach(c => { if(c.userData.spin) c.rotation.z += dt*3; });
      if(d.position.z > 12){ scene.remove(d); decor.splice(i,1); }
    }
    if(state === 'meet' && them) them.position.z += dz;
  }
  if(me){
    px += (LANES[lane] - px) * Math.min(1, dt*12);
    vy -= 26*dt; py = Math.max(0, py + vy*dt); if(py === 0) vy = Math.max(vy, 0);
    me.position.set(px, py, 0);
    if(meetT && them){
      meetA = Math.min(1, meetA + dt*1.4); const e = meetA*meetA*(3 - 2*meetA);
      me.position.set(px + (-.95 - px)*e, 0, -1.7*e); me.rotation.y = Math.PI*(1 - e);
      them.position.x = .95*e; them.position.z = -1.7; them.rotation.y = 0;
    }
    const run = (state === 'run' || (state === 'meet' && speed > 1)) && py === 0, sw = run ? Math.sin(clock*13)*.8 : 0;
    me.userData.legs[0].rotation.x = sw; me.userData.legs[1].rotation.x = -sw;
    me.userData.arms[0].rotation.x = -sw*.8; me.userData.arms[1].rotation.x = sw*.8;
    if(py > 0){ me.userData.legs[0].rotation.x = .6; me.userData.legs[1].rotation.x = -.3; }
    me.userData.sh.position.y = .03 - py; me.userData.sh.scale.setScalar(Math.max(.4, 1 - py*.25));
    me.rotation.z = meetT ? 0 : (LANES[lane] - px)*-.08;
    me.visible = !(inv > 0 && Math.floor(clock*14)%2);
    if(inv > 0) inv -= dt;
    if(them && state !== 'meet'){ const s2 = Math.sin(clock*4)*.15; them.userData.arms[0].rotation.x = -2.6 + s2; }
    if(them && meetT){
      const e = Math.min(1, Math.max(0, (meetA - .6)/.4));
      const mi = me.userData.arms[1], ti = them.userData.arms[0];
      mi.rotation.x = 0; ti.rotation.x = 0; mi.rotation.z = .62*e; ti.rotation.z = -.62*e;
      me.userData.arms[0].rotation.x = 0; them.userData.arms[1].rotation.x = 0;
      me.userData.legs.forEach(l => l.rotation.x = 0); them.userData.legs.forEach(l => l.rotation.x = 0);
      if(e >= 1 && !handHeart.visible){ handHeart.visible = true; handHeart.scale.setScalar(.01); }
      if(handHeart.visible){ const hs2 = Math.min(.55, handHeart.scale.x + dt*.9); handHeart.scale.setScalar(hs2); handHeart.position.set(0, 1.25 + Math.sin(clock*2.4)*.08 + (hs2 - .55)*0, -1.5); handHeart.rotation.y += dt*1.8; }
    }
  }
  if(finale){
    finale.userData.lan.forEach(l => { l.position.y += l.userData.v*dt; l.position.x += Math.sin(clock*.6 + l.userData.ph)*dt*.3; if(l.position.y > 26) l.position.y = .5; });
    finale.children.forEach(c => { if(c.userData.sw !== undefined) c.rotation.z = Math.sin(clock*3 + c.userData.sw)*.25; });
  }
  clouds.children.forEach(c => { c.position.x += c.userData.v*dt; if(c.position.x > 160) c.position.x = -160; });
  shake = Math.max(0, shake - dt);
  const sx = (Math.random()-.5)*shake*.6, sy = (Math.random()-.5)*shake*.6;
  if(meetT && orbit.on){
    const r = 7.2, cy = Math.cos(orbit.pitch);
    camera.position.set(Math.sin(orbit.yaw)*r*cy, 1.4 + Math.sin(orbit.pitch)*r, -1.7 + Math.cos(orbit.yaw)*r*cy);
    camera.lookAt(0, 1.4, -1.7);
    if(!orbit.dragging && !$('rjour').classList.contains('on')) orbit.yaw += dt*.04;
  } else if(meetT){
    const e = meetA*meetA*(3 - 2*meetA);
    camera.position.set(0, 4.6 - 1.6*e, 8.4 - 2.6*e); camera.lookAt(0, 1.2 + .5*e, -14 + 12.3*e);
    if(meetA >= 1 && state === 'won'){ const dx = camera.position.x, dy = camera.position.y - 1.4, dz2 = camera.position.z + 1.7; orbit.yaw = Math.atan2(dx, dz2); orbit.pitch = Math.atan2(dy, Math.hypot(dx, dz2)); orbit.on = true; }
  } else {
    camera.position.set(px*.55 + sx, 4.6 + py*.25 + sy, 8.4);
    camera.lookAt(px*.35, 1.2, -14);
  }
  if(state === 'run' || state === 'meet') hud();
  if(state === 'won' && them && $('rs1').classList.contains('on')){ const a = who === 'a' ? me : them, j = who === 'a' ? them : me; place($('rs1'), a); place($('rs2'), j); }
}
function loop(t){ const dt = Math.min(.05, (t - last)/1000 || .016); last = t; if(!document.hidden) step(dt); renderer.render(scene, camera); raf = requestAnimationFrame(loop); }

const left = () => { if(state === 'run' && !paused && lane > 0){ lane--; tone(420,.04); } };
const right = () => { if(state === 'run' && !paused && lane < 2){ lane++; tone(420,.04); } };
const jump = () => { if(state === 'run' && !paused && py === 0){ vy = 10.5; tone(600,.08); } };
let tx = null, ty = null, tt = 0;
renderer.domElement.addEventListener('pointerdown', e => { tx = e.clientX; ty = e.clientY; tt = performance.now(); if(orbit.on){ orbit.dragging = true; orbit.lx = e.clientX; orbit.ly = e.clientY; $('rlook').classList.remove('on'); } });
renderer.domElement.addEventListener('pointercancel', () => { orbit.dragging = false; tx = null; });
renderer.domElement.addEventListener('pointerup', e => {
  if(orbit.on){ orbit.dragging = false; tx = null; return; }
  if(tx === null) return; const dx = e.clientX - tx, dy = e.clientY - ty; tx = null;
  if(Math.abs(dx) < 22 && Math.abs(dy) < 22){ jump(); return; }
  if(Math.abs(dx) > Math.abs(dy)) (dx < 0 ? left : right)(); else if(dy < 0) jump();
});
renderer.domElement.addEventListener('pointermove', e => {
  if(orbit.on && orbit.dragging){ orbit.yaw -= (e.clientX - orbit.lx)*.008; orbit.pitch = Math.max(.05, Math.min(1.2, orbit.pitch + (e.clientY - orbit.ly)*.006)); orbit.lx = e.clientX; orbit.ly = e.clientY; return; }
  if(tx === null) return; const dx = e.clientX - tx, dy = e.clientY - ty;
  if(Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)){ (dx < 0 ? left : right)(); tx = null; }
  else if(dy < -40 && Math.abs(dy) > Math.abs(dx)){ jump(); tx = null; }
});
addEventListener('keydown', e => {
  if(!root.classList.contains('on')) return;
  if(e.key === 'ArrowLeft' || e.key === 'a') left(); if(e.key === 'ArrowRight' || e.key === 'd') right();
  if(e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w'){ e.preventDefault(); jump(); }
  if(e.key === 'Escape') closeRun();
  if(e.key === 'p') paused ? resume() : pause();
});
function closeRun(){ paused = false; clearFinale(); orbit.on = false; $('rlook').classList.remove('on'); handHeart.visible = false; $('rjour').classList.remove('on'); says(false); $('ragain').classList.remove('on'); root.classList.remove('on'); state = 'idle'; if(raf){ cancelAnimationFrame(raf); raf = null; } $('rcard').classList.remove('on'); }
$('rclose').onclick = closeRun;
function pause(){
  if(state !== 'run' || paused) return; paused = true; pauseAt = performance.now();
  card(`<h3>Paused</h3><p>${Math.floor(dist).toLocaleString()} miles so far · ${fmt((pauseAt - t0)/1000)}</p><button class="go" id="rres">Resume</button><br><button class="go g" id="rnew">Start over</button><button class="go g" id="rsky2">Back to our sky</button>`);
  $('rres').onclick = resume; $('rnew').onclick = () => { paused = false; startCard(); }; $('rsky2').onclick = () => { paused = false; closeRun(); };
}
function resume(){ if(!paused) return; t0 += performance.now() - pauseAt; paused = false; $('rcard').classList.remove('on'); }
$('rpause').onclick = () => paused ? resume() : pause();
document.addEventListener('visibilitychange', () => { if(document.hidden && root.classList.contains('on')) pause(); });
$('ragain').onclick = startCard;
$('jx').onclick = () => { jt.forEach(clearTimeout); $('rjour').classList.remove('on'); orbit.yaw = 0; orbit.pitch = .3; $('ragain').classList.add('on'); says(false); $('rlook').classList.add('on'); setTimeout(() => $('rlook').classList.remove('on'), 4000); };
window.openRun = () => {
  root.classList.add('on'); resize(); setRunner(); setBiome(0, true); $('rbanner').classList.remove('on');
  clearWorld(); for(let z = -8; z > SPAWN_Z; z -= 7) spawnDecor(z); dist = 0; hud();
  if(!raf){ last = performance.now(); raf = requestAnimationFrame(loop); }
  startCard();
};
})();
