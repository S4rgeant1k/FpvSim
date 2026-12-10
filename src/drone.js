// Дрон: модель + физика. Физика намеренно «аркадно-честная»: инерция,
// гравитация, сопротивление и угловые скорости как у реального квадрокоптера,
// но без симуляции моторов по отдельности.
import * as THREE from './vendor/three.module.js';
import { CFG } from './config.js';

const GRAVITY = 9.81;
const D2R = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

// Кривая газа: ховер примерно на 45% стика при тяговооружённости 4.5
const HOVER_T = 0.45;
const THROTTLE_EXP = Math.log(1 / 4.5) / Math.log(HOVER_T); // ≈1.88
export function throttleCurve(t) { return Math.pow(clamp(t, 0, 1), THROTTLE_EXP); }

function buildDroneMesh() {
  const group = new THREE.Group();
  const carbon = new THREE.MeshStandardMaterial({ color: 0x1d2126, roughness: 0.5, metalness: 0.35 });
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2c3238, roughness: 0.6, metalness: 0.2 });
  const accent = new THREE.MeshStandardMaterial({ color: 0xe9ff5c, roughness: 0.4, metalness: 0.1 });
  const propMat = new THREE.MeshStandardMaterial({
    color: 0xc9d4dd, roughness: 0.35, metalness: 0.2, transparent: true, opacity: 0.82,
    side: THREE.DoubleSide,
  });

  const armLen = 0.135;
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.014, armLen * 2.05), carbon);
    arm.position.set(sx * armLen * 0.52, 0, sz * armLen * 0.52);
    arm.rotation.y = Math.atan2(sx, sz);
    group.add(arm);

    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.024, 10), bodyMat);
    motor.position.set(sx * armLen, 0.006, sz * armLen);
    group.add(motor);

    const prop = new THREE.Mesh(new THREE.CircleGeometry(0.068, 20), propMat);
    prop.rotation.x = -Math.PI / 2;
    prop.position.set(sx * armLen, 0.022, sz * armLen);
    prop.name = 'prop';
    group.add(prop);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 6), accent);
    hub.position.copy(prop.position);
    group.add(hub);
  }

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.028, 0.12), bodyMat);
  body.position.y = 0.005;
  group.add(body);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), accent);
  canopy.scale.set(1, 0.7, 1.25);
  canopy.position.set(0, 0.02, -0.005);
  group.add(canopy);

  // камера
  const cam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.028, 0.03), carbon);
  cam.position.set(0, 0.03, 0.06);
  cam.rotation.x = -CFG.camera.tilt * D2R;
  group.add(cam);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 10), new THREE.MeshStandardMaterial({
    color: 0x0a0d10, roughness: 0.2, metalness: 0.6,
  }));
  lens.rotation.x = Math.PI / 2 - CFG.camera.tilt * D2R;
  lens.position.set(0, 0.033, 0.078);
  group.add(lens);

  // антенны
  const antMat = new THREE.MeshStandardMaterial({ color: 0x333a40, roughness: 0.7 });
  for (const sx of [-1, 1]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.075, 5), antMat);
    ant.position.set(sx * 0.015, 0.05, -0.05);
    ant.rotation.x = -0.55;
    ant.rotation.z = sx * 0.35;
    group.add(ant);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), accent);
    tip.position.set(sx * 0.029, 0.078, -0.072);
    group.add(tip);
  }

  group.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; }
  });
  return group;
}

export class Drone {
  constructor(scene, track, settings) {
    this.scene = scene;
    this.track = track;
    this.settings = settings;
    this.mesh = buildDroneMesh();
    scene.add(this.mesh);

    this.props = [];
    this.mesh.traverse((o) => { if (o.name === 'prop') this.props.push(o); });

    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.quat = new THREE.Quaternion();
    this.angVel = new THREE.Vector3(); // локальные рад/с: x=roll, y=yaw, z=pitch
    this.throttle = 0;
    this.battery = 1;          // 1..0
    this.armed = false;
    this.crashed = false;
    this.propAngle = 0;
    this.prevPos = new THREE.Vector3();
    this.tiltDeg = 0;

    this.input = { roll: 0, pitch: 0, yaw: 0, throttle: 0 };

    // временные векторы, чтобы не мусорить в heap
    this._v1 = new THREE.Vector3();
    this._v2 = new THREE.Vector3();
    this._v3 = new THREE.Vector3();
    this._q1 = new THREE.Quaternion();
    this._q2 = new THREE.Quaternion();
    this._quatInv = new THREE.Quaternion();
    this._up = new THREE.Vector3();
    this._fwd = new THREE.Vector3();
    this._desired = new THREE.Vector3();
    this._dLocal = new THREE.Vector3();
    this._axisX = new THREE.Vector3(1, 0, 0);
    this._axisY = new THREE.Vector3(0, 1, 0);
    this._axisZ = new THREE.Vector3(0, 0, 1);
    this._m = new THREE.Matrix4();
  }

  reset(x, y, z, heading) {
    this.pos.set(x, y, z);
    this.vel.set(0, 0, 0);
    this.angVel.set(0, 0, 0);
    this.quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), heading);
    this.battery = 1;
    this.crashed = false;
    this.armed = true;
    this.prevPos.copy(this.pos);
    this.syncMesh();
  }

  get up() { return this._v1.set(0, 1, 0).applyQuaternion(this.quat); }
  get forward() { return this._v2.set(0, 0, -1).applyQuaternion(this.quat); }
  get right() { return this._v3.set(1, 0, 0).applyQuaternion(this.quat); }

  get speed() { return this.vel.length(); }
  get altitude() { return this.pos.y; }

  step(dt, heightAt, ctx) {
    const cfg = CFG.drone;
    const s = this.settings;
    const inp = this.input;
    this.prevPos.copy(this.pos);

    if (!this.armed) { this.applyMesh(dt); return; }

    // ---- угловые скорости ----
    // angVel в связанных осях: x — тангаж (+ = нос вверх),
    // y — рыскание (+ = влево), z — крен (+ = влево)
    const maxRate = cfg.maxRate;
    const expo = cfg.expo;
    const shape = (v) => Math.sign(v) * (Math.abs(v) ** 1.6) * (1 - expo) + v * expo;

    let ratePitch, rateRoll, rateYaw;
    const upNow = this._up.set(0, 1, 0).applyQuaternion(this.quat);

    if (s.stability) {
      // --- Стабилизация: стики задают углы наклона, газ — вертикальную скорость.
      // Ошибку считаем вектором в связанной СК: без разложения в эйлеровы углы,
      // иначе при наклоне появляется паразитное рыскание и дрон кувыркается.
      const maxTilt = cfg.angle.maxTilt * D2R;
      const pitchCmd = -inp.pitch * maxTilt;  // стик вперёд = нос вниз
      const rollCmd = -inp.roll * maxTilt;    // стик вправо = крен вправо

      const fwd = this._fwd.set(0, 0, -1).applyQuaternion(this.quat);
      // курс в соглашении Three.js: при fwd = (0,0,-1) угол равен 0
      const heading = Math.atan2(-fwd.x, -fwd.z);
      const desired = this._desired.set(0, 1, 0)
        .applyAxisAngle(this._axisX, pitchCmd)
        .applyAxisAngle(this._axisZ, rollCmd)
        .applyAxisAngle(this._axisY, heading);

      const dLocal = this._dLocal.copy(desired)
        .applyQuaternion(this._quatInv.copy(this.quat).invert());
      const sin = Math.hypot(dLocal.z, dLocal.x);
      const theta = Math.atan2(sin, dLocal.y);
      let errP = 0, errR = 0;
      if (sin > 1e-5) {
        errP = theta * dLocal.z / sin;    // вокруг связанной X
        errR = -theta * dLocal.x / sin;   // вокруг связанной Z
      }
      const maxRoll = maxRate.roll * D2R;
      const maxPitch = maxRate.pitch * D2R;
      ratePitch = clamp(errP * cfg.angle.kp, -maxPitch, maxPitch);
      rateRoll = clamp(errR * cfg.angle.kp, -maxRoll, maxRoll);
      rateYaw = inp.yaw * cfg.angle.maxYaw * D2R; // стик вправо = вправо

      const vzTarget = inp.throttle * cfg.angle.maxClimb;
      const accelNeeded = GRAVITY + cfg.angle.vzGain * (vzTarget - this.vel.y);
      const tiltComp = 1 / Math.max(0.62, upNow.y);
      const maxAccel = cfg.twr * GRAVITY * this.powerFactor();
      this._thrustCmd = clamp(accelNeeded * tiltComp, 0, maxAccel);
    } else {
      // --- Акро: стики задают напрямую угловые скорости
      ratePitch = -shape(inp.pitch) * maxRate.pitch * D2R; // нос вниз
      rateRoll = -shape(inp.roll) * maxRate.roll * D2R;    // крен вправо
      rateYaw = shape(inp.yaw) * maxRate.yaw * D2R;        // вправо
      const t = (inp.throttle + 1) / 2;
      this._thrustCmd = throttleCurve(t) * cfg.twr * GRAVITY * this.powerFactor();
    }

    // инерция отклика
    const k = 1 - Math.exp(-dt / cfg.rateTau);
    this.angVel.x = lerp(this.angVel.x, ratePitch, k);
    this.angVel.y = lerp(this.angVel.y, rateYaw, k);
    this.angVel.z = lerp(this.angVel.z, rateRoll, k);
    if (this.crashed) this.angVel.multiplyScalar(0.6);

    // интегрируем ориентацию по связанным осям
    this._q1.setFromAxisAngle(this._axisX, this.angVel.x * dt);
    this._q2.setFromAxisAngle(this._axisY, this.angVel.y * dt);
    this._q1.multiply(this._q2);
    this._q2.setFromAxisAngle(this._axisZ, this.angVel.z * dt);
    this._q1.multiply(this._q2);
    this.quat.multiply(this._q1).normalize();

    // ---- силы ----
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.quat);
    const acc = new THREE.Vector3(0, -GRAVITY, 0);
    acc.addScaledVector(up, this._thrustCmd);

    // сопротивление: квадратичное + линейное
    const sp = this.vel.length();
    const dragMag = cfg.dragQuad * sp * sp + cfg.dragLin * sp;
    if (sp > 1e-4) acc.addScaledVector(this.vel, -dragMag / Math.max(sp, 1e-4));

    // ветерок (слабый)
    if (ctx && ctx.wind) acc.addScaledVector(ctx.wind, 0.6);

    this.vel.addScaledVector(acc, dt);
    this.pos.addScaledVector(this.vel, dt);

    // ---- земля и вода ----
    const groundY = heightAt(this.pos.x, this.pos.z);
    const floor = groundY + 0.09;
    if (this.pos.y < floor) {
      if (this.vel.length() > 2.6 || this.vel.y < -3.2) {
        this.crashed = true;
        this.pos.y = floor;
        this.vel.multiplyScalar(0.1);
        this.vel.y = 0;
      } else {
        this.pos.y = floor;
        if (this.vel.y < 0) this.vel.y = 0;
        this.vel.x *= 0.86; this.vel.z *= 0.86;
        // на земле выравниваемся
        this.angVel.multiplyScalar(0.8);
      }
    }

    // ограничение мира
    const lim = 620;
    if (Math.abs(this.pos.x) > lim || Math.abs(this.pos.z) > lim || this.pos.y > 320) {
      this.pos.x = clamp(this.pos.x, -lim, lim);
      this.pos.z = clamp(this.pos.z, -lim, lim);
      this.pos.y = Math.min(this.pos.y, 320);
      this.vel.multiplyScalar(0.4);
    }

    // ---- расход батареи ----
    const load = clamp(this._thrustCmd / (cfg.twr * GRAVITY), 0, 1.4);
    const dtBatt = (cfg.battery.drainIdle + cfg.battery.drainThrottle * load) * dt;
    this.battery = Math.max(0, this.battery - dtBatt);

    // наклон для HUD
    this.tiltDeg = Math.acos(clamp(up.y, -1, 1)) / D2R;
    this.throttle = clamp(this._thrustCmd / (cfg.twr * GRAVITY), 0, 1);
    this.applyMesh(dt);
  }

  // Аркадный полёт: W/S — вперёд/назад относительно камеры, A/D — высота.
  // Дрон всегда развёрнут по камере, модель наклоняется по ускорению.
  stepArcade(dt, input, camYaw, camPitch, heightAt) {
    const cfg = CFG.arcade;
    const s = this.settings;
    this.prevPos.copy(this.pos);

    const fwd = this._v1.set(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    const right = this._v2.set(Math.cos(camYaw), 0, -Math.sin(camYaw));

    let speed = 0;
    if (input.forward > 0) speed = input.forward * cfg.speedForward * (0.55 + 0.45 * s.sensitivity);
    else speed = input.forward * cfg.speedBack * (0.55 + 0.45 * s.sensitivity);
    const strafeSpeed = input.strafe * cfg.speedForward * 0.7;

    // немного летим вверх, когда смотрим вверх (как в аркадных дронах)
    const pitchBoost = Math.max(0, Math.sin(camPitch)) * Math.abs(input.forward) * cfg.climb * 0.55;

    const target = new THREE.Vector3()
      .addScaledVector(fwd, speed)
      .addScaledVector(right, strafeSpeed);
    target.y = input.lift * cfg.climb + pitchBoost;

    const k = 1 - Math.exp(-dt * cfg.accel / 10);
    this.vel.x = lerp(this.vel.x, target.x, k);
    this.vel.z = lerp(this.vel.z, target.z, k);
    this.vel.y = lerp(this.vel.y, target.y, 1 - Math.exp(-dt * 6));

    this.pos.addScaledVector(this.vel, dt);

    // земля и мягкое «шасси»
    const groundY = heightAt(this.pos.x, this.pos.z);
    const floor = groundY + 0.45;
    if (this.pos.y < floor) {
      this.pos.y = floor;
      if (this.vel.y < 0) this.vel.y = 0;
    }
    if (this.pos.y > 200) { this.pos.y = 200; if (this.vel.y > 0) this.vel.y = 0; }
    const lim = 640;
    this.pos.x = clamp(this.pos.x, -lim, lim);
    this.pos.z = clamp(this.pos.z, -lim, lim);

    // ориентация: курс по камере, наклон по скорости
    const vf = this.vel.x * fwd.x + this.vel.z * fwd.z;
    const vr = this.vel.x * right.x + this.vel.z * right.z;
    const maxTilt = cfg.maxTiltVisual * D2R;
    const tiltPitch = clamp(-vf / cfg.speedForward, -1, 1) * maxTilt * 0.8;
    const tiltRoll = clamp(vr / cfg.speedForward, -1, 1) * maxTilt * 0.6;
    const targetQ = this._q1.setFromEuler(new THREE.Euler(tiltPitch, camYaw, tiltRoll, 'YXZ'));
    this.quat.slerp(targetQ, 1 - Math.exp(-dt * 7));

    this.angVel.set(0, 0, 0);
    const wantThrottle = clamp(0.4 + input.lift * 0.4, 0, 1);
    this.throttle = lerp(this.throttle, wantThrottle, 1 - Math.exp(-dt * 5));
    this.tiltDeg = Math.acos(clamp(this._up.set(0, 1, 0).applyQuaternion(this.quat).y, -1, 1)) / D2R;
    this.battery = Math.max(0, this.battery - (CFG.drone.battery.drainIdle * 0.6) * dt);
    this.applyMesh(dt);
  }

  powerFactor() {
    // просадка по напряжению на низком заряде
    const b = CFG.drone.battery.lowVoltageThrust;
    if (this.battery > 0.45) return 1;
    return lerp(b, 1, (this.battery - 0.0) / 0.45);
  }

  syncMesh() {
    this.mesh.position.copy(this.pos);
    this.mesh.quaternion.copy(this.quat);
  }

  applyMesh(dt) {
    this.syncMesh();
    this.propAngle += dt * (this.armed ? 40 + this.throttle * 120 : 0);
    for (let i = 0; i < this.props.length; i++) {
      this.props[i].rotation.z = this.propAngle * (i % 2 ? 1 : -1);
    }
  }
}
