// Камера: орбитальный риг с поворотом мышью/стрелками и два вида —
// свободный (аркадный, дрон под камерой) и FPV (из кабины).
import * as THREE from './vendor/three.module.min.js';
import { CFG } from './config.js';

const D2R = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

export class CameraRig {
  constructor(camera, drone, settings) {
    this.camera = camera;
    this.drone = drone;
    this.settings = settings;
    this.yaw = 0;
    this.pitch = CFG.camera.startPitch * D2R;
    this.distance = 4.6;
    this.targetDistance = 4.6;
    this.mode = 'free'; // free | fpv
    this.shake = 0;
    this.fov = settings.fov;
    this.followPos = drone.pos.clone();
    this.lookAt = new THREE.Vector3();
    this._q = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this.fpvQuat = new THREE.Quaternion();
  }

  setMode(mode) { this.mode = mode; }

  reset(droneQuat) {
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(droneQuat);
    // камера сзади дрона: азимут = курс + 180°
    this.yaw = Math.atan2(-f.x, -f.z);
    this.pitch = CFG.camera.startPitch * D2R;
    this.followPos.copy(this.drone.pos);
  }

  update(dt, input) {
    // поворот мышью / стрелками
    const turnSpeed = CFG.camera.turnSpeed * D2R;
    this.yaw -= input.turn * turnSpeed * dt;
    this.yaw -= input.lookX * D2R;
    // мышь вверх — камера поднимается (смотрим сверху вниз)
    this.pitch -= input.lookY * D2R;
    this.pitch = clamp(this.pitch, CFG.camera.pitchMin * D2R, CFG.camera.pitchMax * D2R);

    const d = this.drone;
    const cam = this.camera;

    if (this.mode === 'fpv') {
      this.followPos.copy(d.pos);
      const tilt = CFG.camera.tilt * D2R;
      const offset = new THREE.Vector3(0, 0.1, 0.06).applyQuaternion(d.quat);
      cam.position.copy(d.pos).add(offset);
      // в FPV камера смотрит по курсу, мышь наклоняет взгляд
      this._e.set(-this.pitch + (CFG.camera.startPitch * D2R) + tilt, this.yaw, 0, 'YXZ');
      this._q.setFromEuler(this._e);
      cam.quaternion.slerp(this._q, 1 - Math.exp(-dt * 22));
      d.mesh.visible = false;
    } else {
      // сглаживаем точку слежения
      this.followPos.lerp(d.pos, 1 - Math.exp(-dt * CFG.camera.lag));
      const cp = Math.cos(this.pitch);
      const dist = this.distance;
      // сфера вокруг дрона: yaw — азимут, pitch — возвышение
      const offset = new THREE.Vector3(
        Math.sin(this.yaw) * cp * dist,
        Math.sin(this.pitch) * dist + 1.1,
        Math.cos(this.yaw) * cp * dist,
      );
      cam.position.copy(this.followPos).add(offset);

      // смотрим на дрон, чуть вперёд по движению
      const look = this._v0 || (this._v0 = new THREE.Vector3());
      look.copy(this.followPos);
      look.y += 0.55;
      const sp = Math.min(d.speed, 30);
      if (sp > 1) {
        look.x += (d.vel.x / sp) * sp * 0.13;
        look.z += (d.vel.z / sp) * sp * 0.13;
      }
      cam.lookAt(look);
      d.mesh.visible = true;
    }

    // сглаживание дистанции от скорости
    const speedFactor = clamp(d.speed / 30, 0, 1);
    this.distance = lerp(this.distance, 4.6 + speedFactor * 1.6, 1 - Math.exp(-dt * 2.5));

    // тряска
    const vib = this.mode === 'fpv' ? Math.min(1, d.speed / 35) * 0.0018 : 0;
    this.shake = lerp(this.shake, vib, 1 - Math.exp(-dt * 8));
    if (this.shake > 1e-5) {
      const t = performance.now() * 0.001;
      cam.rotateX(Math.sin(t * 61) * this.shake);
      cam.rotateY(Math.sin(t * 47 + 1.3) * this.shake);
    }

    // FOV: шире на скорости
    const targetFov = this.settings.fov + Math.min(d.speed * 0.32, 20);
    this.fov = lerp(this.fov, targetFov, 1 - Math.exp(-dt * 3));
    const v = 2 * Math.atan(Math.tan((this.fov * D2R) / 2) / Math.max(cam.aspect, 0.42));
    const wantFov = clamp(v * 180 / Math.PI, 48, 88);
    if (Math.abs(cam.fov - wantFov) > 0.01) {
      cam.fov = wantFov;
      cam.updateProjectionMatrix();
    }
  }

  kick(amount = 0.012) {
    this.shake = Math.max(this.shake, amount);
  }

  get camYaw() { return this.yaw; }
  get camPitch() { return this.pitch; }
}

export { wrap };
