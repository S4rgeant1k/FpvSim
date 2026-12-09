// Логика заезда: обратный отсчёт, прохождение ворот по порядку, круги, время,
// штрафы за падения. Трасса — замкнутая петля, финиш = повторный проезд ворот №1
// после всех остальных.
import { CFG } from './config.js';

export const STATE = {
  IDLE: 'idle',
  COUNTDOWN: 'countdown',
  FLYING: 'flying',
  FINISHED: 'finished',
};

function fmtTime(sec) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const cs = Math.floor((sec * 100) % 100);
  return `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}
export { fmtTime };

export class Game {
  constructor(track, world, drone, hud) {
    this.track = track;
    this.world = world;
    this.drone = drone;
    this.hud = hud;
    this.state = STATE.IDLE;
    this.lap = 1;
    this.laps = CFG.race.laps;
    this.nextGate = 0;
    this.time = 0;
    this.countdown = 0;
    this.lapStart = 0;
    this.lapTimes = [];
    this.bestLap = Infinity;
    this.penalty = 0;
    this.crashes = 0;
    this.gatesHit = 0;
    this.lastGateTime = 0;
    this.prevPos = null;
    this.listeners = {};
    this.resetToStart();
  }

  on(name, fn) { (this.listeners[name] ||= []).push(fn); }
  emit(name, data) { (this.listeners[name] || []).forEach(fn => fn(data)); }

  resetToStart() {
    const t = this.track;
    const g = t.gates[0];
    // курс = направление трассы (в Three.js «вперёд» — это -Z)
    const heading = Math.atan2(-g.nx, -g.nz);
    const x = g.x - g.nx * 26;
    const z = g.z - g.nz * 26;
    const y = g.y + 2.2;
    this.drone.reset(x, y, z, heading);
    this.drone.armed = true;
    this.state = STATE.IDLE;
    this.lap = 1;
    this.nextGate = 0;
    this.time = 0;
    this.lapStart = 0;
    this.lapTimes = [];
    this.penalty = 0;
    this.crashes = 0;
    this.gatesHit = 0;
    this.lapBest = Infinity;
    this.prevPos = null;
    this.world.setActiveGate(0);
    this.emit('reset');
  }

  arm() {
    if (this.state !== STATE.IDLE) return;
    this.state = STATE.COUNTDOWN;
    this.countdown = CFG.race.countdown;
    this.emit('countdown', { value: Math.ceil(this.countdown) });
  }

  // Единый тик логики. Вызывается после физики.
  update(dt) {
    const d = this.drone;
    const hud = this.hud;

    if (this.state === STATE.COUNTDOWN) {
      this.countdown -= dt;
      // на земле до старта
      d.vel.multiplyScalar(0.85);
      if (this.countdown <= 0) {
        this.state = STATE.FLYING;
        this.time = 0;
        this.lapStart = 0;
        this.emit('go');
      } else {
        this.emit('countdown', { value: Math.ceil(this.countdown) });
      }
    }

    if (this.state === STATE.FLYING) {
      this.time += dt;
      if (d.crashed) {
        d.crashed = false;
        this.crashes++;
        this.penalty += CFG.race.crashPenalty;
        this.emit('crash', { count: this.crashes });
      }
      this.checkGates();
    }

    if (d.battery <= 0) {
      if (this.state === STATE.FLYING) this.finish('battery');
    }

    hud.update(dt, this);
  }

  checkGates() {
    if (!this.prevPos) { this.prevPos = this.drone.pos.clone(); return; }
    const p = this.drone.pos;
    const prev = this.prevPos;

    const gateIndex = this.nextGate % this.track.gates.length;
    const g = this.world.gates[gateIndex];
    // плоскость ворот: точка в центре, нормаль — направление трассы
    const d0 = (prev.x - g.gate.x) * g.gate.nx + (prev.z - g.gate.z) * g.gate.nz;
    const d1 = (p.x - g.gate.x) * g.gate.nx + (p.z - g.gate.z) * g.gate.nz;
    if (d0 <= 0 && d1 > 0) {
      // точка пересечения плоскости
      const u = d0 / (d0 - d1);
      const cx = prev.x + (p.x - prev.x) * u;
      const cy = prev.y + (p.y - prev.y) * u;
      const cz = prev.z + (p.z - prev.z) * u;
      // локальные координаты в рамке
      const half = g.size / 2 + 0.45;
      const lx = (cx - g.gate.x) * g.gate.rx + (cz - g.gate.z) * g.gate.rz;
      const ly = cy - (g.gate.y - g.size / 2);
      const inside = Math.abs(lx) < half && ly > -0.45 && ly < g.size + 0.45;
      if (inside) this.passGate(gateIndex);
    }
    this.prevPos.copy(p);
  }

  passGate(index) {
    const total = this.track.gates.length;
    const g = this.world.gates[index];
    this.gatesHit++;
    g.num.material.opacity = 1;
    this.emit('gate', { index });

    if (index === 0 && this.nextGate >= total) {
      // финиш круга
      const lapTime = this.time - this.lapStart;
      this.lapTimes.push(lapTime);
      if (lapTime < this.bestLap) this.bestLap = lapTime;
      this.emit('lap', { lap: this.lap, time: lapTime, best: this.bestLap });

      if (this.lap >= this.laps) {
        this.finish('laps');
        return;
      }
      this.lap++;
      this.lapStart = this.time;
      this.nextGate = 0;
      this.world.setActiveGate(this.nextGate);
      return;
    }

    this.nextGate++;
    if (this.nextGate >= total) {
      this.world.setActiveGate(0);
    } else {
      this.world.setActiveGate(this.nextGate);
    }
  }

  finish(reason) {
    if (this.state === STATE.FINISHED) return;
    this.state = STATE.FINISHED;
    this.emit('finish', {
      reason,
      time: this.time + this.penalty,
      raw: this.time,
      penalty: this.penalty,
      laps: this.lapTimes,
      best: this.bestLap,
      crashes: this.crashes,
    });
  }
}
