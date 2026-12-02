/* Snak v2 · голографические значки тезисов (Three.js r160).
   Один WebGL-рендер на всю страницу: его холст переезжает в «слот» той главы,
   которая сейчас в центре экрана. У каждой главы своя хореография значка,
   все движения вычисляются из прокрутки (p от 0 до 1) плюс лёгкое «дыхание» по времени.
   Свет голограммы рисуется отдельным слоем .glow поверх фотографии (режим screen),
   поэтому он «ложится» на комнату и сдвигается, когда значок поворачивают.
   Движок scrollcraft.js не трогаем. */
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const docEl = document.documentElement;

function fail(err) {
  // Без WebGL страница остаётся целой: в слотах видны SVG-значки (см. .no-gl в site.css)
  docEl.classList.add('no-gl');
  if (err) console.warn('[snak marks] 3D отключено:', err);
  // указатель глав работает и без 3D: подсвечиваем текущую главу по прокрутке
  const order = ['vault', 'zerowall', 'sunshift', 'host', 'care'];
  const secs = [...document.querySelectorAll('[data-chapter]')];
  const mark = () => {
    const mid = innerHeight / 2;
    const cur = (secs.find(s => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; }) || {}).dataset;
    const key = cur ? cur.chapter : '';
    docEl.dataset.chapter = key || '';
    document.querySelectorAll('.index a').forEach(a => {
      a.classList.toggle('is-current', a.dataset.mark === key);
      a.classList.toggle('is-done', order.indexOf(key) > order.indexOf(a.dataset.mark) || key === 'close');
    });
  };
  addEventListener('scroll', mark, { passive: true }); mark();
}

/* ---------------------------------------------------------------- */
/* Палитра значков                                                   */
/* ---------------------------------------------------------------- */
const DEF = {
  vault:    { name: 'VAULT',     color: 0x8fe3ff, rgb: '143,226,255' },
  zerowall: { name: 'ZEROWALL',  color: 0x8a6232, rgb: '255,226,170', light: true },
  sunshift: { name: 'SUNSHIFT',  color: 0xffc46b, rgb: '255,196,107' },
  host:     { name: 'HOST',      color: 0xc8b6ff, rgb: '200,182,255' },
  care:     { name: 'CARE 24/7', color: 0x9ff0cc, rgb: '159,240,204' }
};
const ORDER = ['vault', 'zerowall', 'sunshift', 'host', 'care'];

/* ---------------------------------------------------------------- */
/* Мелкие помощники                                                  */
/* ---------------------------------------------------------------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);

function pinP(sec) {
  const r = sec.getBoundingClientRect();
  const travel = r.height - innerHeight;
  if (travel <= 0) return r.top <= 0 ? 1 : 0;
  return clamp(-r.top / travel);
}
function flowP(el) {   // прохождение элемента через экран: 0 — верх элемента у нижнего края, 1 — низ у верхнего
  const r = el.getBoundingClientRect();
  return clamp((innerHeight - r.top) / (innerHeight + r.height));
}

/* ---------------------------------------------------------------- */
/* Запуск                                                            */
/* ---------------------------------------------------------------- */
async function main() {
  // ?nogl в адресе — проверить, как страница выглядит без 3D (так её увидит устройство без WebGL)
  if (new URLSearchParams(location.search).has('nogl')) { fail('отключено параметром nogl'); return; }
  let renderer;
  try {
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('нет WebGL');
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { fail(e); return; }

  const small = Math.min(innerWidth, innerHeight) < 600;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'gl';
  docEl.classList.add('has-gl');

  // Подписи значков рисуются шрифтом сайта: ждём шрифты, но не дольше 1,5 с
  if (document.fonts && document.fonts.ready) {
    await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 120);
  camera.position.set(0, 0, 10);

  /* ---------------- материалы ---------------- */
  const holoMats = [];
  function holoMat(color, o = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uOpacity: { value: 1 },
        uBase: { value: o.base ?? 0.1 }, uRim: { value: o.rim ?? 0.95 }
      },
      vertexShader: `
        varying vec3 vN; varying vec3 vV;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uTime, uOpacity, uBase, uRim;
        varying vec3 vN; varying vec3 vV;
        void main() {
          float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
          float scan = 0.8 + 0.2 * sin(gl_FragCoord.y * 0.85 - uTime * 5.0);
          float flick = 0.95 + 0.05 * sin(uTime * 21.0) * sin(uTime * 6.3);
          float a = (uBase + f * uRim) * scan * flick * uOpacity;
          gl_FragColor = vec4(uColor * (0.55 + f * 1.1), a);
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: o.normal ? THREE.NormalBlending : THREE.AdditiveBlending
    });
    holoMats.push(m);
    return m;
  }
  function labelMat(tex, color, normal) {
    const m = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: tex }, uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uOpacity: { value: 1 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform sampler2D uMap; uniform vec3 uColor; uniform float uTime, uOpacity; varying vec2 vUv;
        void main(){
          float a = texture2D(uMap, vUv).a;
          float scan = 0.82 + 0.18 * sin(gl_FragCoord.y * 0.85 - uTime * 5.0);
          gl_FragColor = vec4(uColor * 1.15, a * scan * uOpacity);
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: normal ? THREE.NormalBlending : THREE.AdditiveBlending
    });
    holoMats.push(m);
    return m;
  }
  function edgeMat(color, normal) {
    return new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false,
      blending: normal ? THREE.NormalBlending : THREE.AdditiveBlending });
  }
  const dot = (() => {     // круглая точка для частиц и ореола
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); return t;
  })();

  function labelTexture(name, sub = 'snak') {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if ('letterSpacing' in g) g.letterSpacing = '14px';
    g.globalAlpha = 0.7; g.font = '500 50px Geist, system-ui, sans-serif'; g.fillText(sub, 512, 82);
    if ('letterSpacing' in g) g.letterSpacing = '10px';
    g.globalAlpha = 1; g.font = '600 112px Geist, system-ui, sans-serif'; g.fillText(name, 512, 206);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }

  /* ---------------- геометрия ---------------- */
  function extrude(shape, depth = 0.12, bevel = 0.03) {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 32 });
    g.translate(0, 0, -depth / 2);
    return g;
  }
  function solid(geo, color, o = {}) {
    const grp = new THREE.Group();
    grp.add(new THREE.Mesh(geo, holoMat(color, o)));
    grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), edgeMat(color, o.normal)));
    return grp;
  }
  function roundRect(w, h, r) {
    const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function roundRectPath(w, h, r) { const s = roundRect(w, h, r); const p = new THREE.Path(); p.curves = s.curves; return p; }
  function ring(ro, ri) { const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, Math.PI * 2, false); const h = new THREE.Path(); h.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(h); return s; }
  function label(name, color, normal, y = -1.55, w = 2.6) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), labelMat(labelTexture(name), color, normal));
    m.position.set(0, y, 0.05);
    return m;
  }
  function glowSprite(color, size, normal) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color, transparent: true, depthWrite: false, opacity: 0.55,
      blending: normal ? THREE.NormalBlending : THREE.AdditiveBlending }));
    s.scale.set(size, size, 1); return s;
  }
  function particles(n, radius, color, size = 0.06) {
    const pos = new Float32Array(n * 3), seed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1), r = radius * (0.5 + Math.random() * 0.5);
      seed[i * 3] = u; seed[i * 3 + 1] = v; seed[i * 3 + 2] = r;
      pos[i * 3] = r * Math.sin(v) * Math.cos(u); pos[i * 3 + 1] = r * Math.cos(v); pos[i * 3 + 2] = r * Math.sin(v) * Math.sin(u);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, color, size, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    p.userData.seed = seed; return p;
  }

  /* ---------------- пять значков ---------------- */
  const N = small ? 70 : 140;

  function buildVault() {
    const c = DEF.vault.color, grp = new THREE.Group();
    const sh = new THREE.Shape();
    sh.moveTo(-0.85, 0.85); sh.quadraticCurveTo(-0.4, 0.93, 0, 1.08); sh.quadraticCurveTo(0.4, 0.93, 0.85, 0.85);
    sh.lineTo(0.82, 0.05); sh.bezierCurveTo(0.78, -0.55, 0.42, -0.86, 0, -1.1); sh.bezierCurveTo(-0.42, -0.86, -0.78, -0.55, -0.82, 0.05);
    sh.closePath();
    grp.add(solid(extrude(sh, 0.12), c, { base: 0.07, rim: 1.0 }));
    const house = new THREE.Shape();
    const hp = [[-0.42, -0.4], [0.42, -0.4], [0.42, 0.07], [0, 0.44], [-0.42, 0.07]];
    house.moveTo(...hp[0]); hp.slice(1).forEach(q => house.lineTo(...q)); house.closePath();
    const hole = new THREE.Path(); const hi = hp.map(([x, y]) => [x * 0.78, y * 0.78 - 0.02]);
    hole.moveTo(...hi[0]); hi.slice(1).reverse().forEach(q => hole.lineTo(...q)); hole.closePath();
    house.holes.push(hole);
    const e1 = solid(extrude(house, 0.05, 0.01), c, { base: 0.35, rim: 0.8 }); e1.position.z = 0.12; grp.add(e1);
    const key = new THREE.Shape(); key.absarc(0, -0.03, 0.085, 0, Math.PI * 2, false);
    const kb = new THREE.Shape(); kb.moveTo(-0.04, -0.06); kb.lineTo(0.04, -0.06); kb.lineTo(0.07, -0.27); kb.lineTo(-0.07, -0.27); kb.closePath();
    const e2 = solid(extrude(key, 0.05, 0.01), c, { base: 0.6, rim: 0.6 }); e2.position.z = 0.12; grp.add(e2);
    const e3 = solid(extrude(kb, 0.05, 0.01), c, { base: 0.6, rim: 0.6 }); e3.position.z = 0.12; grp.add(e3);
    grp.add(label('VAULT', c));
    const halo = glowSprite(c, 4.2); halo.position.z = -0.3; grp.add(halo);
    // купол над домом: появляется в середине главы
    const domeGeo = new THREE.SphereGeometry(1, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const dome = new THREE.Group();
    dome.add(new THREE.Mesh(domeGeo, holoMat(c, { base: 0.02, rim: 0.55 })));
    dome.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2)),
      new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending })));
    dome.visible = false;
    const pts = particles(N, 1.6, c, 0.07);
    return { key: 'vault', grp, dome, pts, halo };
  }

  function buildZero() {
    const c = DEF.zerowall.color, grp = new THREE.Group(), o = { normal: true, base: 0.22, rim: 0.75 };
    const plate = roundRect(1.8, 1.8, 0.28); plate.holes.push(roundRectPath(0.98, 1.18, 0.14));
    const front = solid(extrude(plate, 0.07, 0.02), c, o);
    const mod = new THREE.Group();
    mod.add(solid(extrude(roundRect(0.88, 1.08, 0.1), 0.22, 0.02), c, { normal: true, base: 0.3, rim: 0.7 }));
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.5 - i * 0.1, 0.05, 0.03), holoMat(c, { normal: true, base: 0.85, rim: 0.2 }));
      b.position.set(-0.04 * i, 0.22 - i * 0.2, 0.13); mod.add(b);
    }
    const back = solid(extrude(ring(0.98, 0.84), 0.05, 0.015), c, o);
    back.scale.set(1, 1, 1);
    grp.add(front, mod, back);
    const lab = label('ZEROWALL', c, true, -1.55, 2.9); grp.add(lab);
    return { key: 'zerowall', grp, front, mod, back, lab };
  }

  function buildSun() {
    // диск, лучи и стрелка вращаются отдельно (body), подпись под ними стоит ровно
    const c = DEF.sunshift.color, grp = new THREE.Group(), body = new THREE.Group(); grp.add(body);
    const disc = new THREE.Shape(); disc.absarc(0, 0, 0.62, 0, Math.PI * 2, false);
    body.add(solid(extrude(disc, 0.12), c, { base: 0.2, rim: 1.0 }));
    const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.022, 8, 96), holoMat(c, { base: 0.7, rim: 0.4 })); body.add(ringM);
    const rays = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.05), holoMat(c, { base: 0.55, rim: 0.5 }));
      const a = (i / 12) * Math.PI * 2; r.position.set(Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0); r.rotation.z = a - Math.PI / 2;
      rays.add(r);
    }
    body.add(rays);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.018, 6, 80, 1.25), holoMat(c, { base: 0.7, rim: 0.3 }));
    arc.rotation.z = Math.PI * 0.32; body.add(arc);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 12), holoMat(c, { base: 0.8, rim: 0.3 }));
    const ha = Math.PI * 0.32 + 1.25; head.position.set(Math.cos(ha) * 1.5, Math.sin(ha) * 1.5, 0); head.rotation.z = ha; body.add(head);
    grp.add(label('SUNSHIFT', c, false, -2.05, 2.9));
    const halo = glowSprite(c, 5.5); halo.position.z = -0.4; grp.add(halo);
    return { key: 'sunshift', grp, body, rays, halo };
  }

  function buildHost() {
    const c = DEF.host.color, grp = new THREE.Group();
    const pill = roundRect(2.1, 1.2, 0.6); pill.holes.push(roundRectPath(1.86, 0.96, 0.48));
    grp.add(solid(extrude(pill, 0.1), c, { base: 0.12, rim: 1.0 }));
    const bars = [];
    for (let i = 0; i < 7; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.08), holoMat(c, { base: 0.75, rim: 0.4 }));
      b.position.x = (i - 3) * 0.2; b.scale.y = 0.2; grp.add(b); bars.push(b);
    }
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.012, 6, 96), holoMat(c, { base: 0.8, rim: 0.2 }));
      r.scale.set(1, 0.62, 1); grp.add(r); rings.push(r);
    }
    grp.add(label('HOST', c, false, -1.25, 2.4));
    const halo = glowSprite(c, 4.6); halo.position.z = -0.3; grp.add(halo);
    return { key: 'host', grp, bars, rings, halo };
  }

  function buildCare() {
    const c = DEF.care.color, grp = new THREE.Group();
    grp.add(solid(extrude(ring(1.0, 0.8), 0.12), c, { base: 0.12, rim: 1.0 }));
    const ticks = [];
    for (let i = 0; i < 24; i++) {
      const m = holoMat(c, { base: 0.9, rim: 0.2 });
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.045, i % 6 === 0 ? 0.26 : 0.16, 0.05), m);
      const a = Math.PI / 2 - (i / 24) * Math.PI * 2; const R = 1.2;
      t.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); t.rotation.z = a - Math.PI / 2; grp.add(t); ticks.push(t);
    }
    const mid = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), labelMat(labelTexture('24/7', ' '), c)); mid.position.z = 0.08; grp.add(mid);
    grp.add(label('CARE 24/7', c, false, -1.85, 2.8));
    const halo = glowSprite(c, 4.4); halo.position.z = -0.3; grp.add(halo);
    return { key: 'care', grp, ticks };
  }

  const M = { vault: buildVault(), zerowall: buildZero(), sunshift: buildSun(), host: buildHost(), care: buildCare() };
  // вторые экземпляры для первого экрана и финала: тот же значок, свои положения
  const groupsAll = [];
  ORDER.forEach(k => { scene.add(M[k].grp); groupsAll.push(M[k].grp); });
  scene.add(M.vault.dome, M.vault.pts);
  const dust = particles(small ? 60 : 120, 6, 0xffe6c0, 0.045); dust.material.opacity = 0.5; scene.add(dust);

  // у каждого меша свой материал: прозрачность значка = множитель на всех его материалах
  function setOpacity(obj, a) {
    obj.traverse(o => {
      const m = o.material; if (!m) return;
      if (m.uniforms && m.uniforms.uOpacity) m.uniforms.uOpacity.value = a;
      else { if (m.userData.base === undefined) m.userData.base = m.opacity; m.opacity = m.userData.base * a; }
    });
    obj.visible = a > 0.003;
  }

  /* ---------------- слоты, главы, указатель ---------------- */
  const slots = {}; document.querySelectorAll('.gl-slot').forEach(el => { slots[el.dataset.slot] = el; });
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const navLinks = {}; document.querySelectorAll('.index a[data-mark]').forEach(a => { navLinks[a.dataset.mark] = a; });
  const plateSlots = {}; document.querySelectorAll('[data-plate]').forEach(s => { plateSlots[s.dataset.plate] = s; });
  let active = null, W = 1, H = 1, slotRect = null;

  function pickChapter() {
    const mid = innerHeight / 2;
    for (const s of chapters) {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) return s.dataset.chapter;
    }
    return null;
  }
  function mountInto(key) {
    const slot = slots[key]; if (!slot) return;
    if (canvas.parentNode !== slot) slot.appendChild(canvas);
    resize();
  }
  function resize() {
    const slot = canvas.parentNode; if (!slot) return;
    W = Math.max(1, slot.clientWidth); H = Math.max(1, slot.clientHeight);
    renderer.setSize(W, H, false);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    camera.aspect = W / H;
    // на узком портретном экране отодвигаем камеру, чтобы значки не обрезались
    camera.position.z = camera.aspect < 0.8 ? 13 : 10;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', () => { resize(); }, { passive: true });

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), tmpV = new THREE.Vector3(), ndc = new THREE.Vector2();
  function worldAt(px, py, z = 0, out = new THREE.Vector3()) {
    ndc.set(px / W * 2 - 1, -(py / H) * 2 + 1);
    ray.setFromCamera(ndc, camera); plane.constant = -z;
    ray.ray.intersectPlane(plane, out) || out.set(0, 0, z);
    return out;
  }
  function screenOf(v) { tmpV.copy(v).project(camera); return [(tmpV.x + 1) / 2 * W, (1 - tmpV.y) / 2 * H]; }
  function unitsPerPx(z = 0) { const d = camera.position.z - z; return 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / H; }
  function slotPx(el) {   // центр элемента в координатах текущего слота
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2 - slotRect.left, r.top + r.height / 2 - slotRect.top, r.width];
  }
  function navTarget(k, z = 1.5) {
    const a = navLinks[k]; if (!a) return worldAt(W * 0.05, H * 0.5, z);
    const ic = a.querySelector('svg') || a; const [x, y] = slotPx(ic);
    return worldAt(x, y, z);
  }

  /* ---------------- вращение пальцем/мышью (фирменный приём) ---------------- */
  const spin = { v: 0, a: 0, drag: false, lastX: 0, hit: null };
  function markHit(x, y) {   // попали ли в значок текущей главы (по его экранному кругу)
    if (!spin.hit) return false;
    const [cx, cy, rad] = spin.hit;
    return Math.hypot(x - cx, y - cy) < rad;
  }
  document.addEventListener('pointerdown', e => {
    if (!slotRect || !active || active === 'hero' || active === 'sunshift' || active === 'zerowall') return;
    if (e.target.closest('a,button,input,label,.panel')) return;
    const x = e.clientX - slotRect.left, y = e.clientY - slotRect.top;
    if (!markHit(x, y)) return;
    spin.drag = true; spin.lastX = e.clientX; spin.v = 0;
  });
  addEventListener('pointermove', e => {
    if (!spin.drag) return;
    const dx = e.clientX - spin.lastX; spin.lastX = e.clientX;
    spin.a += dx * 0.012; spin.v = dx * 0.012;
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { spin.drag = false; }, { passive: true }));

  // курсор-подсказка над значком (только мышь)
  if (fine) addEventListener('pointermove', e => {
    if (!slotRect || spin.drag) return;
    const over = markHit(e.clientX - slotRect.left, e.clientY - slotRect.top) && active && !['hero', 'sunshift', 'zerowall'].includes(active);
    docEl.classList.toggle('is-over-mark', !!over);
  }, { passive: true });

  const pointer = { x: 0, y: 0 };
  if (fine && !reduce) addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; }, { passive: true });

  /* ---------------- 3D-солнце SUNSHIFT можно тянуть ---------------- */
  const sunGrab = document.querySelector('.sun-grab');
  const sunArc = { x0: 0, x1: 0 };
  if (sunGrab) {
    let dragging = false;
    sunGrab.addEventListener('pointerdown', e => { dragging = true; sunGrab.setPointerCapture && sunGrab.setPointerCapture(e.pointerId); e.preventDefault(); });
    sunGrab.addEventListener('pointermove', e => {
      if (!dragging || !window.SNAK || !window.SNAK.energy || !slotRect) return;
      const x = e.clientX - slotRect.left;
      const u = clamp((x - sunArc.x0) / Math.max(1, sunArc.x1 - sunArc.x0));
      window.SNAK.energy.setHour(6 + u * 16);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => sunGrab.addEventListener(n, () => { dragging = false; }));
  }

  /* ---------------- свет на комнату ---------------- */
  function glowCss(list) {
    return list.filter(g => g.a > 0.004).map(g => {
      const rx = Math.round(g.rx), ry = Math.round(g.ry ?? g.rx);
      return `radial-gradient(${rx}px ${ry}px at ${Math.round(g.x)}px ${Math.round(g.y)}px, rgba(${g.rgb},${(g.a).toFixed(3)}) 0%, rgba(${g.rgb},${(g.a * 0.32).toFixed(3)}) 45%, rgba(${g.rgb},0) 100%)`;
    }).join(',') || 'none';
  }
  function setGlow(list) {
    const slot = canvas.parentNode; if (!slot) return;
    const el = slot.parentNode.querySelector(':scope > .glow'); if (!el) return;
    el.style.background = glowCss(list);
  }
  // пятно света от значка + отсвет ниже (на мебель/пол); смещается, когда значок повёрнут
  function markGlow(obj, rgb, a, rPx, rot) {
    const [x, y] = screenOf(obj.position);
    const off = Math.sin(rot) * rPx * 0.55;
    const face = 0.65 + 0.35 * Math.abs(Math.cos(rot));
    return [
      { x: x + off * 0.4, y, rx: rPx * 1.25, ry: rPx * 1.1, rgb, a: 0.42 * a * face },
      { x: x + off, y: y + rPx * 1.15, rx: rPx * 2.2, ry: rPx * 0.6, rgb, a: 0.22 * a * face }
    ];
  }

  /* ---------------- хореография по главам ---------------- */
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  let t = 0;
  const portrait = () => W / H < 0.85;

  function hideAll() {
    groupsAll.forEach(g => { g.visible = false; });
    M.vault.dome.visible = false; M.vault.pts.visible = false; dust.visible = false;
  }
  function px2scale(px, nominal, z = 0) { return px * unitsPerPx(z) / nominal; }

  // 0 · первый экран: пять значков загораются вместе со светом и улетают в указатель
  function sceneHero(p) {
    const port = portrait();
    const spots = port
      ? [[0.14, 0.2], [0.32, 0.16], [0.5, 0.14], [0.68, 0.16], [0.86, 0.2]]
      : [[0.4, 0.3], [0.5, 0.21], [0.6, 0.17], [0.7, 0.21], [0.79, 0.3]];
    const sizePx = port ? W * 0.15 : Math.min(W * 0.085, H * 0.16);
    const out = [];
    ORDER.forEach((k, i) => {
      const g = M[k].grp;
      const on = reduce ? sm(0.12 + i * 0.1, 0.2 + i * 0.1, p) : easeOut((p - (0.14 + i * 0.1)) / 0.1);
      const leave = reduce ? 0 : sm(0.86 + i * 0.015, 0.98, p);
      const base = worldAt(W * spots[i][0], H * spots[i][1], -1, tmp);
      base.y += Math.sin(t * 0.9 + i * 1.3) * 0.05 + pointer.y * -0.15;
      base.x += pointer.x * 0.25;
      const target = navTarget(k, 1.5);
      g.position.lerpVectors(base, target, leave);
      const s = px2scale(sizePx, 2.3, -1) * (0.6 + 0.4 * on) * lerp(1, 0.22, leave);
      g.scale.setScalar(s);
      g.rotation.set(0, (1 - on) * Math.PI * 1.5 + Math.sin(t * 0.5 + i) * 0.3 + pointer.x * 0.4, leave * Math.PI);
      setOpacity(g, on * (1 - leave * 0.6));
      if (k === 'zerowall') { M.zerowall.front.position.z = 0.1; M.zerowall.back.position.z = -0.1; M.zerowall.mod.position.z = 0; M.zerowall.front.rotation.y = 0; M.zerowall.back.rotation.y = 0; M.zerowall.lab.visible = true; }
      const [x, y] = screenOf(g.position);
      if (on > 0.01) out.push({ x, y, rx: sizePx * 1.6, ry: sizePx * 1.3, rgb: DEF[k].rgb === '255,226,170' ? '255,220,170' : DEF[k].rgb, a: 0.22 * on * (1 - leave) });
    });
    // пыль в воздухе гостиной (атмосферный план)
    dust.visible = true; dust.position.set(0, 0, -2); dust.rotation.y = t * 0.02; setOpacity(dust, 0.35 * sm(0.05, 0.4, p) * (1 - sm(0.85, 1, p)));
    setGlow(out);
  }

  // 1 · VAULT: прилёт из глубины с оборотами, купол над домом, уход в указатель
  function sceneVault(p) {
    const port = portrait(), V = M.vault, g = V.grp;
    const enter = reduce ? sm(0, 0.12, p) : easeOut(p / 0.18);
    const domeIn = sm(0.3, 0.56, p), leave = reduce ? 0 : sm(0.86, 0.99, p);
    const hold = worldAt(W * (port ? 0.5 : 0.7), H * (port ? 0.6 : 0.4), 0, tmp);
    // купол: основание на уровне бассейна перед домом, радиус почти на всю ширину дома
    const baseC = worldAt(W * 0.5, H * (port ? 0.72 : 0.74), -3, tmp2.set(0, 0, 0)).clone();
    const R = Math.abs(worldAt(W * (port ? 1.05 : 0.93), H * 0.74, -3).x - baseC.x);
    const apex = baseC.clone(); apex.y += R * 0.86 * domeIn; apex.z = -3;
    const pos = new THREE.Vector3().copy(hold);
    pos.z = lerp(-30, 0, enter);
    pos.lerp(apex, domeIn * 0.85);
    const nav = navTarget('vault');
    pos.lerp(nav, leave);
    g.position.copy(pos);
    if (!spin.drag) { spin.v *= 0.94; spin.a += spin.v; spin.a *= 0.985; }
    const rotY = (1 - enter) * Math.PI * 4 + Math.sin(t * 0.6) * 0.18 + spin.a;
    g.rotation.set(leave * Math.PI * 2, rotY, 0);
    const sizePx = port ? W * 0.42 : H * 0.36;
    g.scale.setScalar(px2scale(sizePx, 2.3, 0) * lerp(1, 0.55, domeIn) * lerp(1, 0.12, leave));
    setOpacity(g, enter * (1 - leave * 0.5));
    // купол
    const d = V.dome; d.visible = domeIn > 0.001;
    d.position.copy(baseC); d.scale.set(R * domeIn, R * 0.86 * domeIn, R * domeIn * 0.6);
    d.rotation.y = t * 0.05;
    setOpacity(d, domeIn * (1 - sm(0.82, 0.95, p)));
    // данные: до купола кружат у щита, под куполом отскакивают от его стенок
    const pts = V.pts; pts.visible = !reduce && enter > 0.05;
    const arr = pts.geometry.attributes.position.array, seed = pts.userData.seed;
    for (let i = 0; i < seed.length / 3; i++) {
      const u = seed[i * 3] + t * (0.3 + (i % 5) * 0.06), v = seed[i * 3 + 1], r = seed[i * 3 + 2];
      let x = r * Math.sin(v) * Math.cos(u), y = r * Math.cos(v), z = r * Math.sin(v) * Math.sin(u);
      if (domeIn > 0.2) {   // под куполом: точки летят вверх и отражаются от стенки
        const h = ((t * 0.25 + seed[i * 3] / 6.28) % 1);
        const ang = seed[i * 3] , rr = R * 0.78 * Math.sqrt(seed[i * 3 + 2] / 1.6);
        const lim = Math.sqrt(Math.max(0, 1 - (rr / R) ** 2)) * R * 0.84;
        const yy = lim * (1 - Math.abs(1 - 2 * h));
        x = Math.cos(ang) * rr + baseC.x - pos.x; y = yy + baseC.y - pos.y; z = Math.sin(ang) * rr * 0.5 - 3 - pos.z;
      }
      arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z;
    }
    pts.geometry.attributes.position.needsUpdate = true;
    pts.position.copy(pos); setOpacity(pts, 0.8 * enter * (1 - leave));
    const rPx = sizePx * lerp(1, 0.55, domeIn) * lerp(1, 0.12, leave) * 0.6;
    const [bx, by] = screenOf(baseC);
    const list = markGlow(g, DEF.vault.rgb, enter * (1 - leave), rPx, spin.a);
    list.push({ x: bx, y: by - R / unitsPerPx(-3) * 0.4, rx: R / unitsPerPx(-3) * 1.1, ry: R / unitsPerPx(-3) * 0.7, rgb: DEF.vault.rgb, a: 0.2 * domeIn * (1 - sm(0.82, 0.95, p)) });
    setGlow(list);
    spin.hit = [...screenOf(g.position), rPx * 1.6];
  }

  // 2 · ZEROWALL: разобранный модуль собирается и уходит в выключатель на стене
  function sceneZero(p) {
    const Z = M.zerowall, g = Z.grp;
    const inn = reduce ? sm(0.05, 0.2, p) : easeOut((p - 0.08) / 0.2);
    const asm = sm(0.22, 0.46, p), go = sm(0.48, 0.64, p), gone = sm(0.62, 0.7, p);
    const start = worldAt(W * 0.66, H * 0.46, 0, tmp);
    const sw = worldAt(W * 0.358, H * 0.497, 0, tmp2);        // выключатель на фотографии
    const from = worldAt(W * 1.25, H * 0.2, -4);
    const pos = new THREE.Vector3().lerpVectors(from, start, inn).lerp(sw, go);
    g.position.copy(pos);
    const sizePx = Math.min(W, H) * 0.5, swPx = W * 0.032;
    g.scale.setScalar(px2scale(lerp(sizePx, swPx * 1.25, go), 2.0, 0));
    const ex = reduce ? 0 : (1 - asm) * 1.1;
    Z.front.position.z = 0.1 + ex; Z.back.position.z = -0.1 - ex; Z.mod.position.z = 0;
    Z.front.rotation.y = (1 - asm) * 0.5; Z.back.rotation.y = -(1 - asm) * 0.5;
    g.rotation.set(-(1 - asm) * 0.35 + Math.sin(t * 0.7) * 0.03, (1 - asm) * -0.9 + (1 - inn) * 1.4, 0);
    Z.lab.visible = go < 0.5;
    setOpacity(g, inn * (1 - gone));
    // модуль встал в стену: у выключателя расходится кольцо (на светлом фото вспышку света не видно)
    const room = slots.zerowall && slots.zerowall.parentNode;
    if (room) room.classList.toggle('is-installed', gone > 0.6 && p < 0.92);
    // когда модуль «встал» в стену — тёплая вспышка вокруг выключателя
    const [sx, sy] = screenOf(sw);
    setGlow([{ x: sx, y: sy, rx: W * 0.09, ry: W * 0.09, rgb: '255,214,150', a: 0.55 * gone * (1 - sm(0.72, 0.9, p)) },
             { x: screenOf(pos)[0], y: screenOf(pos)[1], rx: sizePx * 0.9, rgb: '255,226,170', a: 0.18 * inn * (1 - go) }]);
    spin.hit = null;
  }

  // 3 · SUNSHIFT: значок и есть солнце над домом; идёт по небу вместе с часом схемы
  function sceneSun(p) {
    const S = M.sunshift, g = S.grp, port = portrait();
    const en = window.SNAK && window.SNAK.energy;
    const hour = en ? en.hour : 9, solar = en ? en.solar : 0.5;
    const u = clamp((hour - 6) / 16);
    const rise = reduce ? 1 : sm(0, 0.08, p), leave = reduce ? 0 : sm(0.92, 0.995, p);
    const x0 = W * (port ? 0.1 : 0.06), x1 = W * (port ? 0.9 : 0.56);
    sunArc.x0 = x0; sunArc.x1 = x1;
    const yTop = H * (port ? 0.3 : 0.12), yLow = H * (port ? 0.46 : 0.5);
    const px = lerp(x0, x1, u), py = lerp(yLow, yTop, Math.sin(Math.PI * u)) + (1 - rise) * H * 0.25;
    const pos = worldAt(px, py, -1, tmp).clone();
    pos.lerp(navTarget('sunshift'), leave);
    g.position.copy(pos);
    const sizePx = port ? W * 0.3 : H * 0.24;
    g.scale.setScalar(px2scale(sizePx, 3.0, -1) * lerp(1, 0.12, leave));
    g.rotation.set(0, Math.sin(t * 0.4) * 0.25, 0);
    S.body.rotation.z = -u * Math.PI * 0.6 + leave * Math.PI;
    S.rays.children.forEach((r, i) => { r.scale.y = 0.35 + 0.9 * solar + 0.12 * Math.sin(t * 2 + i); });
    const day = clamp(solar * 1.6);
    setOpacity(g, rise * (0.35 + 0.65 * day) * (1 - leave * 0.5));
    const col = new THREE.Color(DEF.sunshift.color).lerp(new THREE.Color(0xff8a4a), 1 - day);
    g.traverse(o => { const m = o.material; if (m && m.uniforms && m.uniforms.uColor) m.uniforms.uColor.value.copy(col); else if (m && m.color && o.type !== 'Sprite') m.color.copy(col); });
    // ручка для перетаскивания стоит над 3D-солнцем
    if (sunGrab) {
      const [sx, sy] = screenOf(g.position);
      sunGrab.style.transform = `translate(${Math.round(sx + slotRect.left - slots.sunshift.getBoundingClientRect().left)}px, ${Math.round(sy)}px)`;
      sunGrab.style.width = sunGrab.style.height = Math.round(sizePx * 0.7) + 'px';
      sunGrab.hidden = leave > 0.3;
    }
    const [sx, sy] = screenOf(g.position);
    setGlow([{ x: sx, y: sy, rx: sizePx * 1.6, rgb: DEF.sunshift.rgb, a: 0.35 * rise * day * (1 - leave) },
             { x: sx + W * 0.08, y: H * 0.62, rx: W * 0.45, ry: H * 0.22, rgb: DEF.sunshift.rgb, a: 0.16 * rise * day * (1 - leave) }]);
    spin.hit = null;
  }

  // 4 · HOST: разворачивается из точки, кольца голоса расходятся в такт репликам
  const lines = [[0.34, 0.42], [0.44, 0.58], [0.66, 0.74], [0.76, 0.9]];
  function sceneHost(p) {
    const Hh = M.host, g = Hh.grp, port = portrait();
    const open = reduce ? sm(0, 0.1, p) : easeOut(p / 0.14), leave = reduce ? 0 : sm(0.9, 0.995, p);
    const pos = worldAt(W * (port ? 0.5 : 0.25), H * (port ? 0.22 : 0.3), 0, tmp).clone();
    pos.lerp(navTarget('host'), leave);
    g.position.copy(pos);
    const sizePx = port ? W * 0.5 : H * 0.3;
    if (!spin.drag) { spin.v *= 0.94; spin.a += spin.v; spin.a *= 0.985; }
    g.scale.setScalar(px2scale(sizePx, 2.4, 0) * open * lerp(1, 0.14, leave));
    g.rotation.set(Math.sin(t * 0.5) * 0.08, Math.sin(t * 0.35) * 0.25 + spin.a, 0);
    let speak = 0, since = 9;
    lines.forEach(([a, b]) => { if (p >= a && p <= b) { speak = 1; since = Math.min(since, (p - a) * 30); } });
    Hh.bars.forEach((b, i) => {
      const wave = Math.abs(Math.sin(t * (6 + i * 1.7) + i * 0.9));
      b.scale.y = 0.18 + (reduce ? 0.3 : speak * 0.85 * wave);
    });
    Hh.rings.forEach((r, i) => {
      const ph = reduce ? 0.5 : ((t * 0.55 + i / 3) % 1);
      const s = 0.9 + ph * 0.9; r.scale.set(s, s * 0.62, 1);
      setOpacity(r, (1 - ph) * (0.25 + 0.75 * speak));
    });
    setOpacity(g, open * (1 - leave * 0.5));
    Hh.rings.forEach((r, i) => { const ph = reduce ? 0.5 : ((t * 0.55 + i / 3) % 1); setOpacity(r, (1 - ph) * (0.25 + 0.75 * speak) * open * (1 - leave)); });
    setGlow(markGlow(g, DEF.host.rgb, open * (1 - leave) * (0.7 + 0.3 * speak), sizePx * 0.55, spin.a));
    spin.hit = [...screenOf(g.position), sizePx * 0.6];
  }

  // 5 · CARE 24/7: вкатывается колесом, деления загораются, как часы, пока листаешь сценарии
  const careMark = document.querySelector('.care__mark');
  const careDock = new THREE.Vector3(); let careInit = false;
  function sceneCare(p) {
    const C = M.care, g = C.grp, port = portrait();
    const roll = reduce ? sm(0, 0.08, p) : easeOut(p / 0.16), leave = reduce ? 0 : sm(0.92, 0.995, p);
    let target;
    const [mx, my, mw] = careMark ? slotPx(careMark) : [W * 0.2, H * 0.3, 120];
    const dockPx = port ? [W * 0.82, H * 0.82] : [W * 0.9, H * 0.84];   // угол под карточками, где их нет
    const onLead = careMark && mx > W * 0.06;
    target = onLead ? worldAt(mx, my, 0) : worldAt(dockPx[0], dockPx[1], 0);
    if (!careInit) { careDock.copy(target); careInit = true; }
    careDock.lerp(target, 0.12);
    const from = worldAt(W * 1.2, my || H * 0.3, 0);
    const pos = new THREE.Vector3().lerpVectors(from, careDock, roll).lerp(navTarget('care'), leave);
    g.position.copy(pos);
    const sizePx = onLead ? (mw || 140) : (port ? W * 0.16 : H * 0.12);
    if (!spin.drag) { spin.v *= 0.94; spin.a += spin.v; spin.a *= 0.985; }
    g.scale.setScalar(px2scale(sizePx, 2.6, 0) * lerp(1, 0.2, leave));
    g.rotation.set(0, Math.sin(t * 0.45) * 0.3 + spin.a, (1 - roll) * Math.PI * 3);
    const lit = Math.floor(sm(0.1, 0.9, p) * 24.999);
    C.ticks.forEach((tk, i) => { setOpacity(tk, i < lit ? 1 : 0.18); });
    setOpacity(g, roll * (1 - leave * 0.5));
    C.ticks.forEach((tk, i) => { setOpacity(tk, (i < lit ? 1 : 0.18) * roll * (1 - leave * 0.5)); });
    setGlow(markGlow(g, DEF.care.rgb, roll * (1 - leave), sizePx * 0.55, spin.a));
    spin.hit = [...screenOf(g.position), sizePx * 0.6];
  }

  // 6 · финал: значки слетаются из указателя на табличку состава
  function sceneClose(p) {
    const out = [];
    ORDER.forEach((k, i) => {
      const g = M[k].grp, slot = plateSlots[k];
      const arrive = reduce ? 1 : easeOut((p - i * 0.05) / 0.32);
      if (!slot) return;
      const [x, y, w] = slotPx(slot);
      const dest = worldAt(x, y, 0);
      const from = navTarget(k, 1.5);
      g.position.lerpVectors(from, dest, arrive);
      g.position.y += Math.sin(t * 0.9 + i) * 0.02 * arrive;
      g.scale.setScalar(px2scale(w * 1.05, k === 'sunshift' ? 3.4 : k === 'care' ? 2.9 : 2.6, 0) * lerp(0.3, 1, arrive));
      g.rotation.set(0, (1 - arrive) * Math.PI * 2 + Math.sin(t * 0.6 + i) * 0.35, 0);
      if (k === 'zerowall') { M.zerowall.front.position.z = 0.1; M.zerowall.back.position.z = -0.1; M.zerowall.lab.visible = true; }
      if (k === 'host') M.host.rings.forEach(r => setOpacity(r, 0));
      if (k === 'care') M.care.ticks.forEach(tk => setOpacity(tk, arrive));
      setOpacity(g, arrive);
      out.push({ x, y, rx: w * 1.3, ry: w * 1.1, rgb: k === 'zerowall' ? '255,220,170' : DEF[k].rgb, a: 0.2 * arrive });
    });
    setGlow(out);
    spin.hit = null;
  }

  const SCENES = { hero: sceneHero, vault: sceneVault, zerowall: sceneZero, sunshift: sceneSun, host: sceneHost, care: sceneCare, close: sceneClose };
  function progressOf(key) {
    const sec = chapters.find(s => s.dataset.chapter === key);
    if (!sec) return 0;
    if (key === 'zerowall') return flowP(sec.querySelector('.zero__room') || sec);
    return pinP(sec);
  }

  // цвет значка ZEROWALL меняется для тёмных глав (на первом экране и в финале он светится, а не темнеет)
  function zeroTint(dark) {
    const col = new THREE.Color(dark ? 0xf0d6a6 : DEF.zerowall.color);
    M.zerowall.grp.traverse(o => {
      const m = o.material; if (!m) return;
      if (m.uniforms && m.uniforms.uColor) m.uniforms.uColor.value.copy(col); else if (m.color) m.color.copy(col);
      m.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending; m.needsUpdate = true;
    });
  }
  let zeroDark = null;

  /* ---------------- цикл кадров ---------------- */
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduce) t += dt;
    const key = pickChapter();
    if (key !== active) {
      active = key; spin.a = 0; spin.v = 0; careInit = false;
      if (key) mountInto(key);
      document.querySelectorAll('.index a').forEach(a => {
        const i = ORDER.indexOf(a.dataset.mark), ai = ORDER.indexOf(key);
        a.classList.toggle('is-current', a.dataset.mark === key);
        a.classList.toggle('is-done', ai > i || key === 'close');
      });
      docEl.dataset.chapter = key || '';
    }
    if (!active || !SCENES[active]) return;
    const slot = canvas.parentNode; if (!slot) return;
    slotRect = slot.getBoundingClientRect();
    if (slotRect.bottom < 0 || slotRect.top > innerHeight) return;
    if (Math.abs(slot.clientWidth - W) > 1 || Math.abs(slot.clientHeight - H) > 1) resize();
    const dark = active !== 'zerowall';
    if (dark !== zeroDark) { zeroTint(dark); zeroDark = dark; }
    hideAll();
    holoMats.forEach(m => { m.uniforms.uTime.value = t; });
    SCENES[active](progressOf(active));
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}

main().catch(fail);
