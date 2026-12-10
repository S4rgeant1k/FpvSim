// База с врагами: режим «зачистка». Враги — дроны-охранники, которые
// патрулируют территорию, замечают игрока, стреляют и маневрируют.
import * as THREE from './vendor/three.module.js';
import { CFG } from './config.js';

const D2R = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);

// минимальное расстояние от точки до отрезка a-b
function pointSegmentDist(p, a, b) {
  const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z;
  const apx = p.x - a.x, apy = p.y - a.y, apz = p.z - a.z;
  const ab2 = abx * abx + aby * aby + abz * abz;
  let t = ab2 > 1e-9 ? (apx * abx + apy * aby + apz * abz) / ab2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const cx = a.x + abx * t - p.x, cy = a.y + aby * t - p.y, cz = a.z + abz * t - p.z;
  return Math.sqrt(cx * cx + cy * cy + cz * cz);
}

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

// --- вспомогательные меши ---------------------------------------------------
function boxMesh(w, h, d, color, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color, roughness: opts.rough ?? 0.6, metalness: opts.metal ?? 0.25,
    emissive: opts.emissive ?? 0x000000, emissiveIntensity: opts.emissiveIntensity ?? 1,
    flatShading: true,
  });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
}

function makeTextSprite(text, { fg = '#ff6b5e', bg = 'rgba(10,6,8,0.75)' } = {}) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect ? g.roundRect(4, 8, 248, 48, 12) : g.rect(4, 8, 248, 48);
  g.fill();
  g.strokeStyle = fg; g.lineWidth = 3; g.stroke();
  g.fillStyle = fg;
  g.font = 'bold 30px system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 128, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex, transparent: true, depthWrite: false, depthTest: true,
  }));
  sprite.scale.set(2.6, 0.65, 1);
  return sprite;
}

// --- обломки дрона ----------------------------------------------------------
class Debris {
  constructor(scene, pos, vel, color, scale = 1) {
    this.mesh = boxMesh(rand(0.09, 0.22), rand(0.05, 0.12), rand(0.09, 0.22), color, { flatShading: true });
    this.mesh.scale.setScalar(scale);
    this.mesh.position.copy(pos);
    this.vel = vel.clone();
    this.spin = new THREE.Vector3(rand(-9, 9), rand(-9, 9), rand(-9, 9));
    this.life = rand(1.5, 2.6);
    this.maxLife = this.life;
    scene.add(this.mesh);
    this.dead = false;
  }
  update(dt) {
    this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    this.vel.y -= 9.81 * dt;
    this.mesh.position.addScaledVector(this.vel, dt);
    this.mesh.rotation.x += this.spin.x * dt;
    this.mesh.rotation.y += this.spin.y * dt;
    this.mesh.rotation.z += this.spin.z * dt;
    const s = clamp(this.life / this.maxLife, 0, 1);
    this.mesh.scale.setScalar(s * 0.9 + 0.1);
    if (this.mesh.position.y < 0.1) { this.mesh.position.y = 0.1; this.vel.multiplyScalar(0.5); }
  }
  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.removeFromParent();
  }
}

// --- враг -------------------------------------------------------------------
export const ENEMY_TYPES = {
  patrol: {
    hp: 3, speed: 12, hpBar: true, size: 1.5, color: 0x323a44, accent: 0xff5d4a,
    fireRange: 28, fireRate: 3.4, burst: 2, burstGap: 0.16, spread: 0.035,
    name: 'ДОЗОРНЫЙ', label: 'ДОЗОР',
  },
  fast: {
    hp: 3, speed: 19, hpBar: true, size: 1.2, color: 0x3a3348, accent: 0xffa14a,
    fireRange: 24, fireRate: 4.2, burst: 3, burstGap: 0.11, spread: 0.055,
    name: 'ПЕРЕХВАТЧИК', label: 'ПЕРЕХВАТ',
  },
  heavy: {
    hp: 8, speed: 8, hpBar: true, size: 2.4, color: 0x2e333a, accent: 0xff3b6b,
    fireRange: 31, fireRate: 2.6, burst: 3, burstGap: 0.2, spread: 0.03,
    name: 'ТЯЖЁЛЫЙ', label: 'ТЯЖЁЛЫЙ',
  },
  turret: {
    hp: 6, speed: 0, hpBar: false, size: 1.0, color: 0x3b3f45, accent: 0xff3b3b,
    fireRange: 42, fireRate: 2.0, burst: 3, burstGap: 0.12, spread: 0.05,
    name: 'ТУРЕЛЬ', label: 'ТУРЕЛЬ',
  },
};

function buildEnemyMesh(type, accentColor) {
  const g = new THREE.Group();
  const accent = new THREE.MeshStandardMaterial({
    color: accentColor, emissive: accentColor, emissiveIntensity: 1.4,
    roughness: 0.4, metalness: 0.1,
  });
  const dark = new THREE.MeshStandardMaterial({ color: 0x232830, roughness: 0.7, metalness: 0.3 });

  if (type === 'turret') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.6, 0.6, 8), dark);
    base.position.y = -0.9;
    g.add(base);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.5, 8), dark);
    post.position.y = -0.1;
    g.add(post);
    const head = boxMesh(1.5, 0.9, 1.9, 0x2b3038);
    head.position.y = 0.85;
    g.add(head);
    for (const sx of [-0.45, 0.45]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.5, 8), dark);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(sx, 0.9, 1.3);
      g.add(barrel);
    }
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), accent);
    eye.position.set(0, 1.15, 0.9);
    g.add(eye);
    g.userData.eye = eye;
    return g;
  }

  // корпус
  const body = boxMesh(1.0, 0.3, 1.3, 0x2b3038);
  g.add(body);
  // «голова» с глазом
  const head = boxMesh(0.6, 0.3, 0.5, 0x353b45);
  head.position.set(0, 0.16, 0.45);
  g.add(head);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), accent);
  eye.position.set(0, 0.2, 0.72);
  g.add(eye);
  g.userData.eye = eye;

  // моторы + лучи
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 1.0), dark);
    arm.position.set(sx * 0.55, 0.05, sz * 0.55);
    arm.rotation.y = Math.atan2(sx, sz);
    g.add(arm);
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.16, 8), dark);
    motor.position.set(sx * 0.98, 0.12, sz * 0.98);
    g.add(motor);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 14), accent);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(sx * 0.98, 0.17, sz * 0.98);
    g.add(ring);
  }

  if (type === 'heavy') {
    const shield = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 
      new THREE.MeshStandardMaterial({ color: 0x8a2b3a, roughness: 0.5, metalness: 0.4, translucent: true, transparent: true, opacity: 0.55 }));
    shield.position.y = 0.05;
    g.add(shield);
    const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 8), dark);
    gun.rotation.x = Math.PI / 2;
    gun.position.set(0, 0.02, 0.8);
    g.add(gun);
  }
  if (type === 'fast') {
    const fin = boxMesh(0.08, 0.5, 0.7, 0x3a3348);
    fin.position.set(0, 0.3, -0.3);
    g.add(fin);
  }

  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  return g;
}

class Enemy {
  constructor(scene, type, home, opts) {
    this.scene = scene;
    this.typeName = type;
    this.type = ENEMY_TYPES[type];
    this.hp = this.type.hp;
    this.maxHp = this.hp;
    this.pos = home.clone();
    this.home = home.clone();
    this.vel = new THREE.Vector3();
    this.yaw = rand(0, Math.PI * 2);
    this.mesh = buildEnemyMesh(type, this.type.accent);
    this.mesh.scale.setScalar(this.type.size);
    this.mesh.position.copy(this.pos);
    scene.add(this.mesh);

    this.radius = (type === 'heavy' ? 1.5 : type === 'turret' ? 1.5 : 0.95) * Math.min(1.2, this.type.size);
    this.state = 'patrol';
    this.fireCd = rand(0.4, 1.6);
    this.burstLeft = 0;
    this.burstCd = 0;
    this.dead = false;
    this.flash = 0;
    this.phase = rand(0, Math.PI * 2);
    this.orbitDir = Math.random() < 0.5 ? 1 : -1;
    this.hitRadius = type === 'heavy' ? 1.7 : type === 'turret' ? 1.6 : 1.05;

    // маркер: красное свечение над врагом — видно издалека
    if (!this.halo) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255,140,120,0.95)');
      grad.addColorStop(0.35, 'rgba(255,70,60,0.55)');
      grad.addColorStop(1, 'rgba(255,60,50,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      halo.scale.setScalar(2.6);
      halo.position.y = 1.5;
      this.mesh.add(halo);
      this.halo = halo;
    }

    if (this.type.hpBar) {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 22;
      this.hpCanvas = c;
      this.hpCtx = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.hpMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      this.hpSprite = new THREE.Sprite(this.hpMat);
      this.hpSprite.scale.set(1.5, 0.26, 1);
      this.hpSprite.position.y = 1.1;
      this.mesh.add(this.hpSprite);
      this.drawHpBar();
    }
    void opts;
  }

  drawHpBar() {
    if (!this.hpCtx) return;
    const g = this.hpCtx;
    g.clearRect(0, 0, 128, 22);
    g.fillStyle = 'rgba(8,10,14,0.75)';
    g.fillRect(0, 0, 128, 22);
    const w = Math.max(0, (this.hp / this.maxHp)) * 120;
    const grad = g.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, '#ff8a5e');
    grad.addColorStop(1, '#ff3b4e');
    g.fillStyle = grad;
    g.fillRect(4, 5, w, 12);
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.lineWidth = 2;
    g.strokeRect(4, 5, 120, 12);
    this.hpMat.map.needsUpdate = true;
  }

  hit(dmg) {
    if (this.dead) return false;
    this.hp -= dmg;
    this.flash = 0.12;
    this.drawHpBar();
    if (this.hp <= 0) { this.die(); return true; }
    this.state = 'chase';
    return false;
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    this.mesh.visible = false;
  }
}

// --- база -------------------------------------------------------------------
export class Arena {
  constructor(scene, track, heightAt, settings, world) {
    this.scene = scene;
    this.track = track;
    this.heightAt = heightAt;
    this.settings = settings;
    this.world = world;

    const site = CFG.arena;
    this.center = new THREE.Vector3(site.x, heightAt(site.x, site.z), site.z);
    this.radius = site.radius;
    this.phase = 'idle'; // idle | countdown | fight | won | lost
    this.countdown = 0;
    this.enemies = [];
    this.debris = [];
    this.effects = [];
    this.bolts = [];
    this.playerBolts = [];
    this.kills = 0;
    this.total = 0;
    this.time = 0;
    this.ammo = 0;
    this.ammoMax = 0;
    this.ammoRegen = 0;
    this.playerHp = 3;
    this.playerMaxHp = 3;
    this.hitFlash = 0;
    this.listeners = {};
    this.build();
  }

  on(name, fn) { (this.listeners[name] ||= []).push(fn); }
  emit(name, data) { (this.listeners[name] || []).forEach((fn) => fn(data)); }

  // ------------------------------------------------------------ геометрия
  build() {
    const scene = this.scene;
    const c = this.center;
    const h = this.heightAt;
    const r = this.radius;

    // освещение базы холодным светом
    const glow = new THREE.PointLight(0xff4a5a, 90, 70, 1.6);
    glow.position.set(c.x, c.y + 12, c.z);
    scene.add(glow);
    this.glow = glow;

    // платформа
    const padGeo = new THREE.CylinderGeometry(r * 0.72, r * 0.74, 0.5, 16);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x585c5e, roughness: 0.95, metalness: 0.05 });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(c.x, c.y - 0.05, c.z);
    pad.receiveShadow = true;
    scene.add(pad);

    // разметка площадки
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xd7cfa8, transparent: true, opacity: 0.55 });
    for (let i = 0; i < 2; i++) {
      const ringLine = new THREE.Mesh(new THREE.RingGeometry(r * (0.42 + i * 0.2), r * (0.42 + i * 0.2) + 0.5, 48), lineMat);
      ringLine.rotation.x = -Math.PI / 2;
      ringLine.position.set(c.x, c.y + 0.22, c.z);
      scene.add(ringLine);
    }

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xff5a4a, emissive: 0xff3b30, emissiveIntensity: 1.2,
      roughness: 0.4, metalness: 0.2,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.64, 0.16, 6, 32), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(c.x, c.y + 0.45, c.z);
    scene.add(ring);
    this.ring = ring;

    // ангары
    const hallMat = new THREE.MeshStandardMaterial({ color: 0x4a4f57, roughness: 0.85, metalness: 0.15, flatShading: true });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xff5a4a, emissive: 0xff3b30, emissiveIntensity: 0.7 });
    const halls = [
      { a: Math.PI * 0.25, len: 9, w: 6, hh: 3.2 },
      { a: Math.PI * 0.75, len: 7, w: 5, hh: 2.6 },
      { a: Math.PI * 1.35, len: 8, w: 5.5, hh: 2.9 },
    ];
    for (const hall of halls) {
      const hx = c.x + Math.cos(hall.a) * r * 0.42;
      const hz = c.z + Math.sin(hall.a) * r * 0.42;
      const hy = h(hx, hz);
      const g = new THREE.Group();
      const body = boxMesh(hall.w, hall.hh, hall.len, 0x8a8f92, { flatShading: true });
      body.position.y = hall.hh / 2;
      body.castShadow = true; body.receiveShadow = true;
      g.add(body);
      const roof = boxMesh(hall.w + 0.5, 0.35, hall.len + 0.5, 0x5a5f63, { flatShading: true });
      roof.position.y = hall.hh + 0.15;
      g.add(roof);
      const stripe = boxMesh(hall.w + 0.1, 0.22, 0.3, 0xff5a4a, { emissive: 0xff3b30, emissiveIntensity: 0.8 });
      stripe.position.set(0, hall.hh - 0.35, hall.len / 2 + 0.02);
      g.add(stripe);
      g.add(stripe);
      g.position.set(hx, hy, hz);
      g.rotation.y = -hall.a;
      scene.add(g);
      void trimMat;
    }

    // мачты с прожекторами
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const px = c.x + Math.cos(a) * r * 0.92;
      const pz = c.z + Math.sin(a) * r * 0.92;
      const py = h(px, pz);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 7, 6), new THREE.MeshStandardMaterial({ color: 0x33383e, roughness: 0.9 }));
      mast.position.set(px, py + 3.5, pz);
      scene.add(mast);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshStandardMaterial({
        color: 0xffd9c0, emissive: 0xffb390, emissiveIntensity: 2.0,
      }));
      lamp.position.set(px, py + 7.1, pz);
      scene.add(lamp);
      // столб света
      const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 8, 10, 1, true), new THREE.MeshBasicMaterial({
        color: 0xffb390, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      beam.position.set(px, py + 3.2, pz);
      scene.add(beam);
    }

    // контейнеры
    const rnd = (i) => Math.sin(i * 12.9898) * 43758.5453 % 1;
    for (let i = 0; i < 14; i++) {
      const a = rnd(i + 1) * Math.PI * 2;
      const rr = r * (0.3 + Math.abs(rnd(i + 7)) * 0.5);
      const px = c.x + Math.cos(a) * rr;
      const pz = c.z + Math.sin(a) * rr;
      const py = h(px, pz);
      const w = 1.6 + Math.abs(rnd(i + 3)) * 1.4;
      const hh = 1.1 + Math.abs(rnd(i + 5)) * 1.0;
      const box = boxMesh(w, hh, w * 1.6, i % 3 === 0 ? 0x8a4a3a : 0x3f4550, { flatShading: true });
      box.position.set(px, py + hh / 2, pz);
      box.rotation.y = a * 2;
      box.castShadow = true;
      scene.add(box);
    }

    // бочки и ящики для укрытий
    for (let i = 0; i < 10; i++) {
      const a = rnd(i + 21) * Math.PI * 2;
      const rr = r * (0.25 + Math.abs(rnd(i + 31)) * 0.55);
      const px = c.x + Math.cos(a) * rr;
      const pz = c.z + Math.sin(a) * rr;
      const py = h(px, pz);
      const kind = i % 2;
      let ob;
      if (kind === 0) {
        ob = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0x6b5a3a, roughness: 0.9 }));
        ob.position.set(px, py + 0.6, pz);
      } else {
        ob = boxMesh(1.1, 1.1, 1.1, 0x4a4438, { flatShading: true });
        ob.position.set(px, py + 0.55, pz);
        ob.rotation.y = a;
      }
      ob.castShadow = true;
      scene.add(ob);
    }

    // вышка связи (цель)
    const towerH = 13;
    const tower = new THREE.Group();
    const legMat = new THREE.MeshStandardMaterial({ color: 0x4c5158, roughness: 0.8, metalness: 0.4 });
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, towerH, 6), legMat);
      leg.position.set(sx * 1.1, towerH / 2, sz * 1.1);
      leg.rotation.z = -sx * 0.035;
      leg.rotation.x = sz * 0.035;
      tower.add(leg);
    }
    for (let i = 1; i <= 4; i++) {
      const y = (towerH / 5) * i;
      const l = 2.0 - i * 0.25;
      for (const [rx, rz, w] of [[0, l, 2.2 - i * 0.28], [0, -l, 2.2 - i * 0.28], [l, 0, 0.1], [-l, 0, 0.1]]) {
        const bar = boxMesh(w, 0.1, 0.1, 0x565b62);
        bar.position.set(rx, y, rz);
        if (w === 0.1) bar.rotation.y = Math.PI / 2;
        tower.add(bar);
      }
    }
    const dish = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({
      color: 0x9aa4ae, roughness: 0.5, metalness: 0.6, side: THREE.DoubleSide,
    }));
    dish.position.set(0, towerH + 0.6, 0);
    dish.rotation.x = -0.9;
    tower.add(dish);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshStandardMaterial({
      color: 0xff3b30, emissive: 0xff3b30, emissiveIntensity: 2.4,
    }));
    beacon.position.set(0, towerH + 2.2, 0);
    tower.add(beacon);
    this.beacon = beacon;
    tower.position.set(c.x + 4, h(c.x + 4, c.z + 6), c.z + 6);
    scene.add(tower);
    this.tower = tower;

    // забор-периметр
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x55595f, roughness: 0.9, metalness: 0.3 });
    const postGeo = new THREE.CylinderGeometry(0.09, 0.09, 2.4, 5);
    const segs = 40;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const px = c.x + Math.cos(a) * r * 1.02;
      const pz = c.z + Math.sin(a) * r * 1.02;
      const py = h(px, pz);
      const post = new THREE.Mesh(postGeo, fenceMat);
      post.position.set(px, py + 1.2, pz);
      scene.add(post);
      if (i % 4 === 0) {
        const flare = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 5), new THREE.MeshStandardMaterial({
          color: 0xffb020, emissive: 0xffb020, emissiveIntensity: 2.2,
        }));
        flare.position.set(px, py + 2.5, pz);
        scene.add(flare);
      }
    }

    // граница зоны (визуальный купол)
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0xff5a4a, transparent: true, opacity: 0.025, side: THREE.BackSide, depthWrite: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    dome.position.set(c.x, c.y + 0.5, c.z);
    scene.add(dome);
    this.dome = dome;
  }

  // ------------------------------------------------------------ бой
  spawnWave() {
    const c = this.center;
    const h = this.heightAt;
    const wave = CFG.arena.wave;
    this.enemies.forEach((e) => e.mesh.removeFromParent());
    this.enemies = [];
    this.kills = 0;

    const place = (type, angleFrac, distFrac, height) => {
      const a = angleFrac * Math.PI * 2;
      const rr = this.radius * distFrac;
      const x = c.x + Math.cos(a) * rr;
      const z = c.z + Math.sin(a) * rr;
      const y = (type === 'turret' ? h(x, z) + 1.2 : c.y + height);
      return new THREE.Vector3(x, y, z);
    };

    const defs = [
      ['patrol', 0.0, 0.45, 9],
      ['patrol', 0.5, 0.55, 10],
      ['fast', 0.25, 0.6, 8],
      ['fast', 0.75, 0.4, 12],
      ['heavy', 0.35, 0.5, 13],
      ['turret', 0.15, 0.62, 0],
      ['turret', 0.65, 0.55, 0],
      ['turret', 0.88, 0.4, 0],
    ];
    for (const [type, af, df, hh] of defs) {
      const e = new Enemy(this.scene, type, place(type, af, df, hh), {});
      this.enemies.push(e);
    }
    this.total = this.enemies.length;
    this.ammo = this.ammoMax = CFG.arena.ammoMax;
    this.ammoRegen = 0;
    this.playerHp = this.playerMaxHp = CFG.arena.playerHp;
    this.hitFlash = 0;
    this.phase = 'countdown';
    this.countdown = 3;
    this.time = 0;
    this.wave = (this.wave || 0) + 1;
    void wave;
    this.emit('spawn', { total: this.total });
  }

  start() {
    if (this.phase === 'fight' || this.phase === 'countdown') return;
    this.spawnWave();
  }

  reset() {
    this.enemies.forEach((e) => e.mesh.removeFromParent());
    this.enemies = [];
    this.bolts.forEach((b) => b.mesh.removeFromParent());
    this.bolts = [];
    this.playerBolts.forEach((b) => b.mesh.removeFromParent());
    this.playerBolts = [];
    this.debris.forEach((d) => d.dispose());
    this.debris = [];
    this.phase = 'idle';
    this.kills = 0;
    this.time = 0;
    this.hitFlash = 0;
  }

  enemyAlive() {
    let n = 0;
    for (const e of this.enemies) if (!e.dead) n++;
    return n;
  }

  // выстрел в точку под курсором (или вперёд, если точка не задана)
  playerShootAt(drone, aimPoint) {
    if (this.phase !== 'fight') return;
    if (this.ammo < 1) return;
    this.ammo -= 1;
    this.emit('shoot');
    const start = drone.pos.clone();
    const spread = CFG.arena.spread;
    let dir;
    if (aimPoint) {
      dir = aimPoint.clone().sub(start).normalize();
      // автодоводка: если прицел почти на враге, целимся точно в него —
      // на низком FPS и при быстром маневрировании это критично
      let best = null, bestAng = 0.05;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const toE = e.mesh.position.clone().sub(start);
        const d = toE.length();
        if (d > 170) continue;
        const ang = toE.normalize().angleTo(dir);
        if (ang < bestAng) { bestAng = ang; best = e; }
      }
      if (best) dir = best.mesh.position.clone().sub(start).normalize();
    } else {
      dir = new THREE.Vector3(0, 0, -1).applyQuaternion(drone.quat);
    }
    dir.add(new THREE.Vector3(rand(-spread, spread), rand(-spread, spread), rand(-spread, spread))).normalize();
    const mat = new THREE.MeshBasicMaterial({ color: 0xd8ff6a });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), mat);
    mesh.position.copy(start).addScaledVector(dir, 0.9);
    this.scene.add(mesh);
    // трассер
    const trail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.2, 5), new THREE.MeshBasicMaterial({
      color: 0xd8ff6a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    trail.quaternion.copy(q);
    trail.position.copy(start).addScaledVector(dir, 1.9);
    this.scene.add(trail);
    this.playerBolts.push({
      mesh, trail, dir, life: 1.6, speed: 118,
      origin: start.clone(),
    });
    // отдача камеры
    if (this.world && this.world.onShoot) this.world.onShoot();
  }

  takeCoverHit(drone) {
    // столкновение игрока с препятствием базы — небольшой отскок
    const c = this.center;
    const d = Math.hypot(drone.pos.x - c.x, drone.pos.z - c.z);
    if (d < this.radius * 1.05 && drone.pos.y < c.y + 2.5) {
      const push = new THREE.Vector3(drone.pos.x - c.x, 0, drone.pos.z - c.z).normalize();
      drone.vel.addScaledVector(push, 8);
    }
  }

  damagePlayer(amount) {
    if (this.phase !== 'fight') return;
    if (this.invuln > 0) return;
    this.playerHp -= amount;
    this.hitFlash = 1;
    this.invuln = 0.55;
    this.emit('playerHit', { hp: this.playerHp });
    if (this.playerHp <= 0) {
      this.playerHp = 0;
      this.phase = 'lost';
      this.emit('lost', {});
    }
  }

  // ------------------------------------------------------------ тик
  update(dt, drone, camera, playerInput) {
    this.time += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt * 3);
    this.invuln = Math.max(0, (this.invuln || 0) - dt);

    // анимация базы
    if (this.beacon) {
      const t = performance.now() * 0.002;
      this.beacon.material.emissiveIntensity = 1.4 + Math.sin(t * 3) * 1.1;
    }
    if (this.ring) this.ring.rotation.z += dt * 0.25;

    const inCountdown = this.phase === 'countdown';
    if (inCountdown) {
      this.countdown -= dt;
      if (this.countdown <= 0) {
        this.phase = 'fight';
        this.emit('fight');
      }
    }

    // реген боезапаса
    if (this.phase === 'fight' && this.ammo < this.ammoMax) {
      this.ammoRegen += dt;
      if (this.ammoRegen > 0.16) {
        this.ammoRegen = 0;
        this.ammo = Math.min(this.ammoMax, this.ammo + 1);
      }
    }

    // враги
    const playerPos = drone.pos;
    for (const e of this.enemies) {
      if (e.dead) continue;
      this.updateEnemy(e, dt, playerPos, camera, playerInput, drone);
    }

    // пули врагов
    for (const b of this.bolts) {
      b.life -= dt;
      b.mesh.position.addScaledVector(b.dir, b.speed * dt);
      if (b.life <= 0) { b.dead = true; continue; }
      // попадание в игрока
      const d = b.mesh.position.distanceTo(drone.pos);
      if (d < 0.85) {
        b.dead = true;
        this.damagePlayer(1);
      }
      // попадание в землю
      if (b.mesh.position.y < this.heightAt(b.mesh.position.x, b.mesh.position.z)) {
        b.dead = true;
        this.spawnSpark(b.mesh.position, 6, 0xff6a4a);
      }
    }
    for (const b of this.bolts) if (b.dead) b.mesh.removeFromParent();
    this.bolts = this.bolts.filter((b) => !b.dead);

    // выстрелы игрока: двигаем подшагами, чтобы не промахиваться за кадр
    for (const b of this.playerBolts) {
      b.life -= dt;
      if (b.life <= 0) { b.dead = true; continue; }
      let remaining = b.speed * dt;
      const stepLen = 2.2;
      while (remaining > 0 && !b.dead) {
        const step = Math.min(stepLen, remaining);
        remaining -= step;
        const prev = b.mesh.position.clone();
        b.mesh.position.addScaledVector(b.dir, step);
        for (const e of this.enemies) {
          if (e.dead) continue;
          const rad = pointSegmentDist(e.mesh.position, prev, b.mesh.position);
        if (rad < e.hitRadius * 1.35) {
            b.dead = true;
            const killed = e.hit(CFG.arena.playerDamage);
            this.spawnSpark(b.mesh.position, killed ? 26 : 10, killed ? 0xffb04a : 0xfff0a0);
            if (killed) this.onKill(e);
            break;
          }
        }
        if (b.dead) break;
        if (b.mesh.position.distanceTo(b.origin) > 190) { b.dead = true; break; }
        if (b.mesh.position.y < this.heightAt(b.mesh.position.x, b.mesh.position.z)) {
          b.dead = true;
          this.spawnSpark(b.mesh.position, 5, 0xd8ff6a);
          break;
        }
      }
    }
    for (const b of this.playerBolts) {
      if (b.dead) { b.mesh.removeFromParent(); b.trail.removeFromParent(); }
    }
    this.playerBolts = this.playerBolts.filter((b) => !b.dead);

    // обломки
    for (const d of this.debris) d.update(dt);
    for (const d of this.debris) if (d.dead) d.dispose();
    this.debris = this.debris.filter((d) => !d.dead);

    // искры
    for (const fx of this.effects) {
      fx.life -= dt;
      fx.mesh.position.addScaledVector(fx.vel, dt);
      fx.mesh.scale.multiplyScalar(1 - dt * 1.6);
      fx.mesh.material.opacity = Math.max(0, fx.life / fx.maxLife);
    }
    for (const fx of this.effects) if (fx.life <= 0) fx.mesh.removeFromParent();
    this.effects = this.effects.filter((fx) => fx.life > 0);

    // победа
    if (this.phase === 'fight' && this.enemyAlive() === 0) {
      this.phase = 'won';
      this.emit('won', { time: this.time });
    }
  }

  spawnSpark(pos, n, color) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 4, 3), mat.clone());
      m.position.copy(pos);
      const v = new THREE.Vector3(rand(-1, 1), rand(-0.4, 1), rand(-1, 1)).normalize().multiplyScalar(rand(3, 11));
      this.scene.add(m);
      this.effects.push({ mesh: m, vel: v, life: rand(0.25, 0.6), maxLife: 0.6 });
    }
  }

  onKill(e) {
    this.kills++;
    this.debris.push(...this.makeDebris(e));
    this.spawnSpark(e.mesh.position, 22, 0xffd27a);
    this.emit('kill', { kills: this.kills, total: this.total, type: e.type.name });
  }

  makeDebris(e) {
    const out = [];
    const pieces = e.typeName === 'heavy' ? 9 : e.typeName === 'turret' ? 7 : 6;
    for (let i = 0; i < pieces; i++) {
      const v = new THREE.Vector3(rand(-3, 3), rand(1, 6), rand(-3, 3)).multiplyScalar(e.type.size);
      out.push(new Debris(this.scene, e.mesh.position, v, i % 2 ? 0x2b3038 : e.type.accent, e.type.size));
    }
    return out;
  }

  updateEnemy(e, dt, playerPos, camera, playerInput, drone) {
    const c = this.center;
    const t = this.type(e);
    const dPlayer = e.pos.distanceTo(playerPos);
    const canSee = dPlayer < t.fireRange * 1.35;

    // переключение состояний
    if (e.state === 'patrol' && canSee && dPlayer < t.fireRange * 0.85) e.state = 'chase';
    if (e.state === 'chase' && dPlayer > t.fireRange * 1.7) e.state = 'patrol';

    const aim = new THREE.Vector3();
    if (e.state === 'chase') {
      // держимся на дистанции огня, кружа вокруг игрока
      aim.copy(playerPos);
      const toP = new THREE.Vector3().subVectors(playerPos, e.pos).normalize();
      const side = new THREE.Vector3(-toP.z, 0, toP.x).multiplyScalar(e.orbitDir);
      const desiredDist = t.fireRange * 0.62;
      const radial = toP.clone().multiplyScalar((desiredDist - dPlayer) * 0.5);
      aim.copy(e.pos).add(radial).addScaledVector(side, 6);
      // не выходим за пределы базы
      const dCenter = Math.hypot(aim.x - c.x, aim.z - c.z);
      if (dCenter > this.radius * 0.95) {
        const k = (this.radius * 0.95) / dCenter;
        aim.x = c.x + (aim.x - c.x) * k;
        aim.z = c.z + (aim.z - c.z) * k;
      }
    } else {
      const a = this.time * 0.35 * e.orbitDir + e.phase;
      aim.set(c.x + Math.cos(a) * this.radius * 0.62, c.y + 6 + Math.sin(this.time * 0.8 + e.phase) * 3.5, c.z + Math.sin(a) * this.radius * 0.62);
    }
    // высота держится в пределах
    aim.y = clamp(aim.y, c.y + 2.5, c.y + 17);

    if (t.speed > 0) {
      const to = new THREE.Vector3().subVectors(aim, e.pos);
      const dist = to.length();
      const speed = t.speed * (e.state === 'chase' ? 1 : 0.5);
      if (dist > 0.4) {
        to.multiplyScalar(1 / dist);
        e.vel.lerp(to.multiplyScalar(speed), 1 - Math.exp(-dt * 2.2));
      } else {
        e.vel.multiplyScalar(0.9);
      }
      e.pos.addScaledVector(e.vel, dt);
    } else {
      // турель вращает голову
      e.pos.copy(e.home);
    }

    // поворот на игрока (или по движению)
    let targetYaw = e.yaw;
    if (e.state === 'chase') {
      targetYaw = Math.atan2(playerPos.x - e.pos.x, playerPos.z - e.pos.z);
    } else if (e.vel.lengthSq() > 0.3) {
      targetYaw = Math.atan2(e.vel.x, e.vel.z);
    }
    e.yaw += wrapAngle(targetYaw - e.yaw) * Math.min(1, dt * 3.4);

    // визуал
    e.mesh.position.copy(e.pos);
    if (t.speed > 0) {
      // наклон в сторону движения
      const bank = clamp(e.vel.length() / 40, 0, 0.35) * e.orbitDir;
      e.mesh.rotation.set(clamp(-e.vel.y * 0.02, -0.3, 0.3), e.yaw, bank);
    } else {
      e.mesh.rotation.y = e.yaw;
    }
    if (e.flash > 0) {
      e.flash -= dt;
      e.mesh.scale.setScalar(t.size * (1 + e.flash * 0.8));
    } else {
      e.mesh.scale.setScalar(t.size);
    }
    if (e.mesh.userData.eye) {
      const pulse = e.state === 'chase' ? 2.2 + Math.sin(performance.now() * 0.02) * 0.8 : 1.2;
      e.mesh.userData.eye.material.emissiveIntensity = pulse;
    }
    if (e.hpSprite) e.hpSprite.visible = e.state === 'chase' || e.hp < e.maxHp;

    // стрельба
    e.fireCd -= dt;
    if (e.burstLeft > 0) {
      e.burstCd -= dt;
      if (e.burstCd <= 0) {
        e.burstLeft--;
        e.burstCd = t.burstGap;
        this.enemyShoot(e, t, playerPos);
      }
    } else if (e.state === 'chase' && dPlayer < t.fireRange && e.fireCd <= 0) {
      e.fireCd = 1 / t.fireRate;
      e.burstLeft = t.burst;
      e.burstCd = 0;
    }
    void camera; void playerInput; void drone;
  }

  type(e) { return e.type; }

  enemyShoot(e, t, playerPos) {
    const from = e.pos.clone();
    from.y += 0.2 * t.size;
    const to = playerPos.clone();
    // предсказание
    const dist = from.distanceTo(to);
    const lead = dist / 62;
    to.addScaledVector(new THREE.Vector3(), 0);
    const dir = to.sub(from).normalize();
    dir.x += rand(-t.spread, t.spread) * lead * 10;
    dir.y += rand(-t.spread, t.spread) * lead * 10;
    dir.z += rand(-t.spread, t.spread) * lead * 10;
    dir.normalize();
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 5), new THREE.MeshBasicMaterial({ color: 0xff6a5a }));
    mesh.position.copy(from).addScaledVector(dir, 0.8);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.5, 6, 5), new THREE.MeshBasicMaterial({
      color: 0xff3b30, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    mesh.add(glow);
    this.scene.add(mesh);
    this.bolts.push({ mesh, dir, speed: 52, life: 1.6, dead: false });
    this.spawnSpark(from, 3, 0xff8a5a);
    this.emit('enemyShoot');
  }

  // ------------------------------------------------------------ подсказки
  status() {
    return {
      phase: this.phase,
      kills: this.kills,
      total: this.total,
      alive: this.enemyAlive(),
      ammo: this.ammo,
      ammoMax: this.ammoMax,
      hp: this.playerHp,
      hpMax: this.playerMaxHp,
      countdown: this.countdown,
      time: this.time,
      hitFlash: this.hitFlash,
    };
  }
}

export { D2R, lerp };
