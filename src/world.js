// Мир: небо, рельеф (выровненный вокруг трассы), деревья, горы, ворота, свет.
import * as THREE from './vendor/three.module.js';
import { CFG } from './config.js';
import { buildTrackField } from './track.js';

// --- детерминированный шум -------------------------------------------------
function hash2(x, z) {
  let h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}
function valueNoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}
function fbm(x, z) {
  let s = 0, amp = 0.5, f = 1;
  for (let i = 0; i < 4; i++) {
    s += amp * valueNoise(x * f, z * f);
    f *= 2.03; amp *= 0.5;
  }
  return s;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// --- вспомогательные текстуры ---------------------------------------------
function makeNoiseTexture(size = 128, contrast = 0.22) {
  const data = new Uint8Array(size * size * 4);
  const rnd = mulberry32(1337);
  for (let i = 0; i < size * size; i++) {
    const n = 200 + (rnd() - 0.5) * 255 * contrast;
    data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = n;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function makeNumberSprite(n) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(8, 20, 26, 0.72)';
  g.beginPath(); g.arc(64, 64, 46, 0, Math.PI * 2); g.fill();
  g.lineWidth = 5;
  g.strokeStyle = '#e9ff8a';
  g.beginPath(); g.arc(64, 64, 46, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#f2ffd0';
  g.font = 'bold 60px system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 64, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// --- рельеф -----------------------------------------------------------------
function makeTerrainHeight(track, trackField) {
  return function heightAt(x, z) {
    const near = trackField(x, z);
    const d = near.dist;
    const flat = near.y - 0.35;
    // дикая местность: пологие холмы + дальние гребни
    const ridge = fbm(x * 0.0024 + 10, z * 0.0024 - 5);
    const hills = fbm(x * 0.011, z * 0.011) * 9 - 3.5;
    const far = Math.hypot(x, z) / 620;
    const wild = flat + hills + (ridge - 0.42) * 58 * smoothstep(0.35, 1.6, far);
    const k = smoothstep(CFG.world.corridor, CFG.world.corridorFade, d);
    let h = flat * (1 - k) + wild * k;
    // глубокие долины у дальних краёв
    return h;
  };
}

function paintTerrainColors(geo, heightAt, trackField) {
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const grass = new THREE.Color(0x4e6b30);
  const grass2 = new THREE.Color(0x6f8440);
  const grass3 = new THREE.Color(0x8a9450);
  const dirt = new THREE.Color(0x9b8b63);
  const rock = new THREE.Color(0x8a8378);
  const snow = new THREE.Color(0xd8e2e6);
  const c = new THREE.Color();
  const c2 = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = pos.getY(i);
    const n = fbm(x * 0.028, z * 0.028);
    const patch = fbm(x * 0.006 + 40, z * 0.006 - 20);
    c.copy(grass).lerp(grass2, n);
    c.lerp(grass3, smoothstep(0.5, 0.78, patch) * 0.55);
    // лесные пятна
    c2.setRGB(0.16, 0.26, 0.35);
    if (y > 34) c.lerp(rock, smoothstep(34, 62, y));
    if (y > 70) c.lerp(snow, smoothstep(70, 105, y));
    if (trackField) {
      const d = trackField(x, z).dist;
      c.lerp(dirt, 1 - smoothstep(6, 20, d));
    }
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

function makeSky(scene) {
  const geo = new THREE.SphereGeometry(2600, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color(0x2f6fb5) },
      mid: { value: new THREE.Color(0x8ec2e8) },
      bottom: { value: new THREE.Color(0xdfe9ea) },
      sunDir: { value: new THREE.Vector3(0.5, 0.55, 0.35).normalize() },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 vDir;
      uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 sunDir;
      void main() {
        float h = clamp(vDir.y, -1.0, 1.0);
        vec3 col = mix(bottom, mid, smoothstep(-0.02, 0.22, h));
        col = mix(col, top, smoothstep(0.2, 0.85, h));
        float sd = max(dot(normalize(vDir), sunDir), 0.0);
        float sun = smoothstep(0.9985, 0.9995, sd);
        float halo = pow(sd, 14.0) * 0.10 + pow(sd, 3.0) * 0.04;
        col += vec3(1.0, 0.95, 0.82) * sun * 1.1 + vec3(1.0, 0.9, 0.7) * halo;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(geo, mat);
  sky.frustumCulled = false;
  scene.add(sky);
  return sky;
}

function makeMountains(scene, heightAt) {
  const group = new THREE.Group();
  const rnd = mulberry32(90210);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 1, metalness: 0, flatShading: true,
  });
  const count = 46;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.09;
    const ring = rnd() < 0.5 ? 0 : 1;
    const rad = 1050 + ring * 650 + rnd() * 550;
    const h = (ring ? 330 : 210) + rnd() * (ring ? 420 : 260);
    const r = 210 + rnd() * 300;
    const geo = new THREE.ConeGeometry(r, h, 4 + Math.floor(rnd() * 3), 1);
    geo.translate(0, h / 2, 0);
    // лёгкая «изломанность» силуэта
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const yy = p.getY(k);
      if (yy > 1) {
        p.setX(k, p.getX(k) * (0.8 + rnd() * 0.45));
        p.setZ(k, p.getZ(k) * (0.8 + rnd() * 0.45));
      }
    }
    geo.computeVertexNormals();
    // градиент по высоте: тёмное подножие, снежные вершины
    const pp = geo.attributes.position;
    const cols = new Float32Array(pp.count * 3);
    const shade = 0.82 + rnd() * 0.3;
    const rock = new THREE.Color(0.16 * shade, 0.20 * shade, 0.24 * shade);
    const mid = new THREE.Color(0.30 * shade, 0.35 * shade, 0.40 * shade);
    const snow = new THREE.Color(0.62, 0.67, 0.73);
    const tmp = new THREE.Color();
    const snowLine = h * (0.45 + rnd() * 0.2);
    for (let k = 0; k < pp.count; k++) {
      const yy = pp.getY(k);
      tmp.copy(rock).lerp(mid, smoothstep(0, snowLine * 0.9, yy));
      tmp.lerp(snow, smoothstep(snowLine, snowLine + h * 0.22, yy));
      cols[k * 3] = tmp.r; cols[k * 3 + 1] = tmp.g; cols[k * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const mat = baseMat.clone();
    mat.vertexColors = true;
    const m = new THREE.Mesh(geo, mat);
    const px = Math.cos(a) * rad, pz = Math.sin(a) * rad;
    m.position.set(px, heightAt(px, pz) - 30, pz);
    m.rotation.y = rnd() * Math.PI * 2;
    m.scale.set(1, 0.75 + rnd() * 0.6, 1);
    group.add(m);
  }
  scene.add(group);
  return group;
}

function makeTrees(scene, heightAt, trackField, gatePositions, quality) {
  const rnd = mulberry32(4242);
  const count = quality === 'low' ? 900 : CFG.world.trees;
  const trunkGeo = new THREE.CylinderGeometry(0.26, 0.46, 4.6, 5);
  trunkGeo.translate(0, 2.3, 0);
  const coneGeo = new THREE.ConeGeometry(2.6, 7.8, 7);
  coneGeo.translate(0, 6.4, 0);
  const cone2Geo = new THREE.ConeGeometry(1.9, 5.2, 7);
  cone2Geo.translate(0, 10.0, 0);
  const ballGeo = new THREE.SphereGeometry(2.9, 7, 5);
  ballGeo.translate(0, 7.4, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x54402d, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true });
  const leafMat2 = leafMat.clone();

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const conifers = new THREE.InstancedMesh(coneGeo, leafMat, count);
  const conifers2 = new THREE.InstancedMesh(cone2Geo, leafMat2, count);
  const broadleaf = new THREE.InstancedMesh(ballGeo, leafMat.clone(), count);
  for (const im of [conifers, conifers2, broadleaf]) {
    im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
    im.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  }
  trunks.instanceMatrix.setUsage(THREE.StaticDrawUsage);

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  const col = new THREE.Color();
  let placed = 0, nCon = 0, nBroad = 0;
  let guard = 0;
  const up = new THREE.Vector3(0, 1, 0);
  while (placed < count && guard < count * 30) {
    guard++;
    const r = 110 + Math.pow(rnd(), 0.55) * 600;
    const a = rnd() * Math.PI * 2;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (trackField(x, z).dist < 44) continue;
    let tooClose = false;
    for (const gp of gatePositions) {
      if (Math.hypot(gp.x - x, gp.z - z) < 16) { tooClose = true; break; }
    }
    if (tooClose) continue;
    const y = heightAt(x, z);
    if (y > 55) continue;
    const sc = 0.75 + rnd() * 0.85;
    p.set(x, y - 0.3, z);
    q.setFromAxisAngle(up, rnd() * Math.PI * 2);
    s.set(sc * (0.85 + rnd() * 0.3), sc * (0.85 + rnd() * 0.45), sc * (0.85 + rnd() * 0.3));
    m.compose(p, q, s);
    trunks.setMatrixAt(placed, m);
    const isBroad = rnd() < 0.28;
    col.setHSL(0.24 + rnd() * 0.08, 0.34 + rnd() * 0.22, 0.17 + rnd() * 0.13);
    if (isBroad) {
      broadleaf.setMatrixAt(nBroad, m);
      broadleaf.setColorAt(nBroad, col.offsetHSL(0.02, 0, 0.04));
      nBroad++;
    } else {
      conifers.setMatrixAt(nCon, m);
      conifers.setColorAt(nCon, col);
      conifers2.setMatrixAt(nCon, m);
      conifers2.setColorAt(nCon, col);
      nCon++;
    }
    placed++;
  }
  for (const im of [trunks, conifers, conifers2, broadleaf]) {
    im.instanceMatrix.needsUpdate = true;
  }
  conifers.count = nCon;
  conifers2.count = nCon;
  broadleaf.count = nBroad;
  trunks.count = placed;
  if (conifers.instanceColor) conifers.instanceColor.needsUpdate = true;
  if (conifers2.instanceColor) conifers2.instanceColor.needsUpdate = true;
  if (broadleaf.instanceColor) broadleaf.instanceColor.needsUpdate = true;
  const shadow = quality !== 'low';
  trunks.castShadow = shadow;
  conifers.castShadow = shadow;
  conifers2.castShadow = shadow;
  broadleaf.castShadow = shadow;
  scene.add(trunks, conifers, conifers2, broadleaf);
  return { trunks, conifers, conifers2, broadleaf, count: placed };
}

// --- трасса на земле --------------------------------------------------------
function makeTrackRibbon(scene, track, heightAt) {
  const width = 5.5;
  const n = track.pts.length;
  const positions = [];
  const colors = [];
  const uvs = [];
  const base = new THREE.Color(0x9c8b63);
  const edge = new THREE.Color(0x7d7250);
  const c = new THREE.Color();
  for (let i = 0; i <= n; i++) {
    const p = track.pts[i % n];
    const pPrev = track.pts[(i - 1 + n) % n];
    const pNext = track.pts[(i + 1) % n];
    let tx = pNext.x - pPrev.x, tz = pNext.z - pPrev.z;
    const l = Math.hypot(tx, tz) || 1;
    tx /= l; tz /= l;
    const nx = -tz, nz = tx;
    const yL = heightAt(p.x + nx * width, p.z + nz * width) + 0.09;
    const yR = heightAt(p.x - nx * width, p.z - nz * width) + 0.09;
    const yC = heightAt(p.x, p.z) + 0.12;
    // 4 полосы: край / центр / центр / край
    const lanes = [-1, -0.35, 0.35, 1];
    const ys = [yL, yC, yC, yR];
    for (let k = 0; k < 4; k++) {
      positions.push(p.x + nx * width * lanes[k], ys[k], p.z + nz * width * lanes[k]);
      c.copy(Math.abs(lanes[k]) > 0.9 ? edge : base);
      const v = 0.92 + hash2(i, k) * 0.12;
      colors.push(c.r * v, c.g * v, c.b * v);
      uvs.push(k / 3, i / 12);
    }
  }
  const idx = [];
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      const a = i * 4 + k, b = a + 1, d = a + 4, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// --- ворота -----------------------------------------------------------------
const GATE_COLORS = {
  idle: new THREE.Color(0x2ad4c8),
  active: new THREE.Color(0xffd23f),
  done: new THREE.Color(0x5a7d72),
  start: new THREE.Color(0xe8ff8a),
};

function makeGate(track, gate) {
  const group = new THREE.Group();
  const size = gate.size;
  const tube = 0.13;
  const frameMat = new THREE.MeshStandardMaterial({
    color: GATE_COLORS.idle.clone(), emissive: GATE_COLORS.idle.clone(),
    emissiveIntensity: 0.85, roughness: 0.45, metalness: 0.1,
  });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x2b3036, roughness: 0.9 });

  const half = size / 2;
  const sideGeo = new THREE.BoxGeometry(tube * 2, size, tube * 2);
  const topGeo = new THREE.BoxGeometry(size + tube * 2, tube * 2, tube * 2);

  const left = new THREE.Mesh(sideGeo, frameMat);
  left.position.set(-half, size / 2, 0);
  const right = new THREE.Mesh(sideGeo, frameMat);
  right.position.set(half, size / 2, 0);
  const top = new THREE.Mesh(topGeo, frameMat);
  top.position.set(0, size, 0);
  const bottom = new THREE.Mesh(topGeo, frameMat);
  bottom.position.set(0, 0, 0);

  // ножки доходят до земли под воротами
  const legLen = (gate) => Math.max(0.6, gate.y - gate.groundY - gate.size + 0.45);
  for (const sx of [-half, half]) {
    const ll = legLen(gate);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, ll, 7), legMat);
    leg.position.set(sx, -ll / 2 - 0.2, 0);
    group.add(leg);
  }

  // «сетка» внутри рамки — полупрозрачные полосы, чтобы ворота читались издалека
  const gridMat = new THREE.MeshBasicMaterial({
    color: GATE_COLORS.idle.clone(), transparent: true, opacity: 0.16,
    side: THREE.DoubleSide, depthWrite: false,
  });
  const membrane = new THREE.Mesh(new THREE.PlaneGeometry(size, size), gridMat);
  membrane.position.set(0, size / 2, 0);

  group.add(left, right, top, bottom, membrane);

  const numTex = makeNumberSprite(gate.index + 1);
  const numMat = new THREE.SpriteMaterial({
    map: numTex, transparent: true, depthTest: true, depthWrite: false,
  });
  const num = new THREE.Sprite(numMat);
  num.scale.set(1.5, 1.5, 1.5);
  num.position.set(0, size + 1.4, 0);
  group.add(num);

  group.position.set(gate.x, gate.y - size / 2, gate.z);
  group.lookAt(gate.x + gate.nx, gate.y - size / 2, gate.z + gate.nz);

  group.traverse((o) => {
    if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; }
  });

  return { group, frameMat, gridMat, num, gate, size };
}

function makeStartGateDecor(scene, track, heightAt) {
  // Стартовая арка + разметка
  const g = track.gates[0];
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x22282e, roughness: 0.8,
  });
  const bannerW = 12;
  const bannerH = 1.4;
  const banner = new THREE.Mesh(new THREE.BoxGeometry(bannerW, bannerH, 0.3), mat);
  banner.position.set(0, 6.9, 0);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xd64545, roughness: 0.85 });
  for (const sx of [-bannerW / 2, bannerW / 2]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 7.6, 10), poleMat);
    pole.position.set(sx, 3.8, 0);
    group.add(pole);
  }
  group.add(banner);

  // START / FINISH надпись
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#12181c'; ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? '#f4f4f0' : '#12181c';
    ctx.fillRect(i * 64, 0, 64, 16);
    ctx.fillStyle = i % 2 ? '#12181c' : '#f4f4f0';
    ctx.fillRect(i * 64, c.height - 16, 64, 16);
  }
  ctx.fillStyle = '#f6ff9e';
  ctx.font = 'bold 62px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('START / FINISH', 512, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(bannerW * 0.95, bannerH * 0.9),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }),
  );
  label.position.set(0, 6.9, -0.18);
  label.rotation.y = Math.PI; // надпись читается со стороны захода на трассу
  group.add(label);

  group.position.set(g.x, heightAt(g.x, g.z), g.z);
  group.lookAt(g.x + g.nx, heightAt(g.x, g.z), g.z + g.nz);
  scene.add(group);
  return group;
}

// --- публичное API ----------------------------------------------------------
export function createWorld(scene, renderer, settings, track) {
  const quality = settings.quality;
  scene.background = new THREE.Color(0xbcd6e6);
  scene.fog = new THREE.Fog(0xbfd6e4, 260, 3000);

  const trackField = buildTrackField(track);
  const heightAt = makeTerrainHeight(track, trackField);

  makeSky(scene);

  const hemi = new THREE.HemisphereLight(0xcfe6f5, 0x4a5334, 0.8);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2d8, 2.1);
  sun.position.set(120, 180, 90);
  if (quality !== 'low') {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const cam = sun.shadow.camera;
    cam.left = -110; cam.right = 110; cam.top = 110; cam.bottom = -110;
    cam.near = 1; cam.far = 520;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.9;
  }
  scene.add(sun);
  scene.add(sun.target);

  const ambient = new THREE.AmbientLight(0xffffff, 0.22);
  scene.add(ambient);

  // рельеф
  const noiseTex = makeNoiseTexture(128, 0.35);
  noiseTex.repeat.set(160, 160);
  const size = CFG.world.size;
  const seg = quality === 'low' ? 120 : CFG.world.segments;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = heightAt(x, z);
    // небольшая детализация поверхности
    const detail = (fbm(x * 0.09, z * 0.09) - 0.5) * 1.4 * smoothstep(CFG.world.corridor, CFG.world.corridorFade, trackField(x, z).dist);
    pos.setY(i, y + detail);
  }
  geo.computeVertexNormals();
  paintTerrainColors(geo, heightAt, trackField);
  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.98, metalness: 0,
    map: noiseTex,
  });
  const terrain = new THREE.Mesh(geo, terrainMat);
  terrain.receiveShadow = quality !== 'low';
  scene.add(terrain);

  // дальняя «земля» за пределами рельефа, чтобы не было пустоты у горизонта
  const farGeo = new THREE.CircleGeometry(4200, 48);
  farGeo.rotateX(-Math.PI / 2);
  const farMat = new THREE.MeshStandardMaterial({ color: 0x54683a, roughness: 1 });
  const farGround = new THREE.Mesh(farGeo, farMat);
  farGround.position.y = -24;
  scene.add(farGround);

  makeMountains(scene, heightAt);
  const gatePositions = track.gates.map(g => ({ x: g.x, z: g.z }));
  makeTrees(scene, heightAt, trackField, gatePositions, quality);
  makeTrackRibbon(scene, track, heightAt);
  makeStartGateDecor(scene, track, heightAt);

  const gates = track.gates.map((g) => {
    const gateObj = makeGate(track, g);
    scene.add(gateObj.group);
    return gateObj;
  });

  let activeIndex = 0;
  function setActiveGate(i) {
    activeIndex = i;
    gates.forEach((g, k) => {
      const isActive = k === i;
      const isDone = i > 0 ? (k < i) : false;
      const col = isActive ? GATE_COLORS.active : (isDone ? GATE_COLORS.done : GATE_COLORS.idle);
      g.frameMat.color.copy(col);
      g.frameMat.emissive.copy(col);
      g.frameMat.emissiveIntensity = isActive ? 1.5 : (isDone ? 0.15 : 0.55);
      g.gridMat.color.copy(col);
      g.gridMat.opacity = isActive ? 0.3 : 0.07;
      g.num.material.opacity = isActive ? 1 : 0.45;
      g.num.scale.setScalar(isActive ? 2.1 : 1.4);
    });
  }
  setActiveGate(0);

  // тень следует за дроном
  function followSun(target) {
    sun.position.set(target.x + 90, target.y + 150, target.z + 65);
    sun.target.position.set(target.x, target.y, target.z);
    sun.target.updateMatrixWorld();
  }

  return {
    heightAt, trackField, gates, setActiveGate, followSun,
    getActiveIndex: () => activeIndex,
    quality,
  };
}
