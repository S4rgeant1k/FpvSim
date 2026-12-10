// HUD: показания телеметрии + мини-карта с трассой и воротами.
import { fmtTime } from './game.js';

const $ = (id) => document.getElementById(id);

export class Hud {
  constructor(track) {
    this.track = track;
    this.root = $('hud');
    this.el = {
      lap: $('hud-lap'),
      time: $('hud-time'),
      lapTime: $('hud-laptime'),
      best: $('hud-best'),
      speed: $('hud-speed'),
      alt: $('hud-alt'),
      pen: $('hud-pen'),
      batt: $('hud-batt'),
      battTxt: $('hud-batt-txt'),
      battWrap: $('hud-batt-wrap'),
      thr: $('hud-thr'),
      gate: $('hud-gate'),
      toast: $('hud-toast'),
      countdown: $('hud-countdown'),
      warn: $('hud-warn'),
      combat: $('combat'),
      mission: $('mission'),
      enemies: $('hud-enemies'),
      combatTime: $('hud-combat-time'),
      hp: $('hud-hp'),
      ammo: $('hud-ammo'),
      ammoTxt: $('hud-ammo-txt'),
      vignette: $('hit-vignette'),
      missionArrow: $('mission-arrow'),
      arrow: $('gate-arrow'),
      fps: $('hud-fps'),
    };
    this.minimap = $('minimap');
    this.mctx = this.minimap.getContext('2d');
    this.frame = 0;
    this.fpsAcc = 0;
    this.fpsN = 0;
    this.toastTimer = 0;

    this.bounds = this.computeBounds();
    this.drawMinimapBase();
  }

  show(v) { this.root.classList.toggle('hidden', !v); }

  computeBounds() {
    const pts = this.track.pts;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of pts) {
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
    }
    const pad = 18;
    return { minX: minX - pad, maxX: maxX + pad, minZ: minZ - pad, maxZ: maxZ + pad };
  }

  project(x, z, w, h) {
    const b = this.bounds;
    const sx = w / (b.maxX - b.minX);
    const sz = h / (b.maxZ - b.minZ);
    const s = Math.min(sx, sz);
    const ox = (w - (b.maxX - b.minX) * s) / 2;
    const oz = (h - (b.maxZ - b.minZ) * s) / 2;
    return [ox + (x - b.minX) * s, oz + (z - b.minZ) * s];
  }

  drawMinimapBase() {
    const c = this.minimap;
    const w = c.width, h = c.height;
    const ctx = this.mctx;
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 9;
    this.tracePath(ctx, w, h);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(42,212,200,0.55)';
    ctx.lineWidth = 3;
    this.tracePath(ctx, w, h);
    ctx.stroke();
  }

  tracePath(ctx, w, h) {
    const pts = this.track.pts;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 4) {
      const [x, y] = this.project(pts[i].x, pts[i].z, w, h);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  drawMinimap(drone, game) {
    const c = this.minimap;
    const w = c.width, h = c.height;
    this.drawMinimapBase();
    const ctx = this.mctx;

    // ворота
    for (let i = 0; i < this.track.gates.length; i++) {
      const g = this.track.gates[i];
      const [x, y] = this.project(g.x, g.z, w, h);
      const active = i === game.nextGate % this.track.gates.length;
      ctx.beginPath();
      ctx.arc(x, y, active ? 6 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = active ? '#ffd23f' : 'rgba(233,255,92,0.45)';
      ctx.fill();
      if (active) {
        ctx.strokeStyle = 'rgba(255,210,63,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // дрон
    const [dx, dy] = this.project(drone.pos.x, drone.pos.z, w, h);
    const v = drone.vel;
    const ang = Math.atan2(v.z, v.x);
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(8, 0); ctx.lineTo(-5, 5); ctx.lineTo(-2, 0); ctx.lineTo(-5, -5);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(255,255,255,0.8)';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  }

  update(dt, game) {
    const d = game.drone;
    const e = this.el;
    this.frame++;

    e.speed.textContent = Math.round(d.speed * 3.6);
    e.alt.textContent = Math.max(0, d.altitude).toFixed(1);
    e.pen.textContent = game.penalty.toFixed(1);
    e.batt.style.width = `${(d.battery * 100).toFixed(1)}%`;
    e.battTxt.textContent = `${Math.round(d.battery * 100)}%`;
    e.battWrap.classList.toggle('low', d.battery < 0.25);
    e.thr.style.width = `${(d.throttle * 100).toFixed(0)}%`;
    e.lap.textContent = `${Math.min(game.lap, game.laps)}/${game.laps}`;

    // предупреждения
    const outOfBounds = Math.abs(d.pos.x) > 430 || Math.abs(d.pos.z) > 430;
    let warn = '';
    if (outOfBounds) warn = 'ВЫ ЗА ПРЕДЕЛАМИ ТРАССЫ — ВЕРНИТЕСЬ';
    else if (d.battery < 0.2) warn = 'НИЗКИЙ ЗАРЯД — САДИТЕСЬ';
    if (warn !== this._warn) {
      this._warn = warn;
      if (warn) { e.warn.textContent = warn; e.warn.classList.add('show'); }
      else e.warn.classList.remove('show');
    }

    if (game.state === 'flying') {
      e.time.textContent = fmtTime(game.time + game.penalty);
      e.lapTime.textContent = fmtTime(game.time - game.lapStart);
    } else if (game.state === 'idle' || game.state === 'countdown') {
      e.time.textContent = fmtTime(0);
      e.lapTime.textContent = fmtTime(0);
    }
    e.best.textContent = isFinite(game.bestLap) ? fmtTime(game.bestLap) : '—';

    const gi = game.nextGate % this.track.gates.length;
    const gateNo = gi + 1;
    const gateObj = this.track.gates[gi];
    const dist = Math.hypot(gateObj.x - d.pos.x, gateObj.y - d.pos.y, gateObj.z - d.pos.z);
    e.gate.textContent = `ВОРОТА ${gateNo} / ${this.track.gates.length} · ${dist.toFixed(0)} м`;

    // fps
    this.fpsAcc += dt; this.fpsN++;
    if (this.fpsAcc > 0.5) {
      e.fps.textContent = `${Math.round(this.fpsN / this.fpsAcc)} fps`;
      this.fpsAcc = 0; this.fpsN = 0;
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) e.toast.classList.remove('show');
    }

    if (this.frame % 2 === 0) this.drawMinimap(d, game);
  }

  // панель боя: враги, щит, боезапас, красная вспышка при попадании
  updateCombat(arena, dt, drone) {
    const st = arena.status();
    const active = st.phase === 'fight' || st.phase === 'countdown' || st.phase === 'won';
    this.el.combat.classList.toggle('hidden', !active);
    this.el.mission.classList.toggle('hidden', active);
    if (active) {
      this.el.enemies.textContent = String(st.alive);
      this.el.hp.style.width = `${(st.hp / st.hpMax) * 100}%`;
      this.el.ammo.style.width = `${(st.ammo / st.ammoMax) * 100}%`;
      this.el.ammo.style.background = st.ammo < 6
        ? 'linear-gradient(90deg, #ffb347, #ff7a5e)'
        : 'linear-gradient(90deg, #d8ff6a, #f7ffd0)';
      this.el.ammoTxt.textContent = String(Math.round(st.ammo));
      this.el.combatTime.textContent = `${st.time.toFixed(1)} с`;
    }
    this.el.vignette.style.opacity = String(Math.min(1, st.hitFlash) * 0.85);

    // подсказка-стрелка на базу, пока игрок далеко
    if (!active) {
      const d = Math.hypot(drone.pos.x - arena.center.x, drone.pos.z - arena.center.z);
      if (this.el.missionArrow) {
        this.el.missionArrow.textContent = d > 70
          ? `База в ${Math.round(d)} м — лети на красное свечение`
          : 'База рядом — заходи на цель';
      }
    }
    void dt;
  }

  // стрелка на базу во время задания
  updateMissionArrow(center, camera) {
    const e = this.el.arrow;
    this._vec = this._vec || new camera.position.constructor();
    const v = this._vec.set(center.x, center.y + 8, center.z).project(camera);
    const behind = v.z > 1;
    const onScreen = !behind && Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.86;
    if (onScreen) { e.classList.remove('show'); return; }
    let ax = v.x, ay = -v.y;
    if (behind) { ax = -ax; ay = -ay; }
    if (!isFinite(ax) || !isFinite(ay) || (ax === 0 && ay === 0)) { ay = 1; }
    const len = Math.hypot(ax, ay) || 1;
    ax /= len; ay /= len;
    const w = window.innerWidth, h = window.innerHeight;
    const scale = Math.min(w, h) * 0.33;
    const rot = Math.atan2(ay, ax) * 180 / Math.PI + 90;
    e.style.transform = `translate(${w / 2 + ax * scale - 23}px, ${h / 2 + ay * scale - 23}px) rotate(${rot}deg)`;
    e.classList.add('show');
  }

  clearMarkers() {
    document.querySelectorAll('.target-marker').forEach((m) => { m.style.display = 'none'; });
  }

  crosshairAt(x, y) {
    let el = this._cross;
    if (!el) {
      el = document.createElement('div');
      el.className = 'crosshair';
      document.getElementById('hud').appendChild(el);
      this._cross = el;
    }
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.display = 'block';
  }

  hideCrosshair() {
    if (this._cross) this._cross.style.display = 'none';
  }

  toast(text, cls = '', ms = 1400) {
    const e = this.el.toast;
    e.textContent = text;
    e.className = `toast show ${cls}`;
    this.toastTimer = ms / 1000;
  }

  // Стрелка к активным воротам, когда они вне кадра.
  updateGateArrow(gate, camera) {
    const e = this.el.arrow;
    this._vec = this._vec || new camera.position.constructor();
    const v = this._vec.set(gate.x, gate.y, gate.z).project(camera);
    const behind = v.z > 1;
    const onScreen = !behind && Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.88;
    if (onScreen) { e.classList.remove('show'); return; }
    let ax = v.x, ay = -v.y;
    if (behind) { ax = -ax; ay = -ay; }
    if (!isFinite(ax) || !isFinite(ay) || (ax === 0 && ay === 0)) { ay = 1; }
    const len = Math.hypot(ax, ay) || 1;
    ax /= len; ay /= len;
    const w = window.innerWidth, h = window.innerHeight;
    const scale = Math.min(w, h) * 0.33;
    const rot = Math.atan2(ay, ax) * 180 / Math.PI + 90;
    e.style.transform = `translate(${w / 2 + ax * scale - 23}px, ${h / 2 + ay * scale - 23}px) rotate(${rot}deg)`;
    e.classList.add('show');
  }

  countdown(text) {
    const e = this.el.countdown;
    e.textContent = text;
    e.classList.remove('show');
    void e.offsetWidth;
    e.classList.add('show');
  }
}
