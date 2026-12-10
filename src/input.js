// Ввод: клавиатура, мышь (поворот камеры), виртуальные стики, геймпад.
// В «камерном» режиме: W/S — вперёд/назад, A/D — высота, мышь/стрелки — обзор.
// В режиме FPV-стиков остаются классические оси.

const KEY_MAP = {
  KeyW: 'forward', ArrowUp: 'forward',
  KeyS: 'back', ArrowDown: 'back',
  KeyA: 'down', KeyD: 'up',
  Space: 'fire',
  KeyQ: 'turnLeft', KeyE: 'turnRight',
  KeyR: 'restart',
};

export class Input {
  constructor(root, settings) {
    this.root = root;
    this.settings = settings;
    this.keys = new Set();
    this.state = {
      // «камерный» режим
      forward: 0, strafe: 0, lift: 0,
      lookX: 0, lookY: 0, turn: 0,
      // FPV-режим
      roll: 0, pitch: 0, yaw: 0, throttle: 0,
      fire: false, firePressed: false,
    };
    this.sticks = new Map();
    this.keyboardActive = true;
    this.enabled = true;
    this.sensitivity = 1;
    this.invertPitch = false;
    this.pointerLocked = false;
    this.mouseDelta = { x: 0, y: 0 };
    this.mouseHeld = false;
    this.lastFire = false;
    this.onKey = null;
    this.onShoot = null;
    this.aimX = root.clientWidth ? root.clientWidth / 2 : 0;
    this.aimY = root.clientHeight ? root.clientHeight / 2 : 0;
    this.pointerActive = false;
    this.onLockChange = null;

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      if (!this.keys.has(e.code) && this.onKey) this.onKey(e, true);
      this.keys.add(e.code);
      this.keyboardActive = true;
      if ((e.code === 'KeyV' || e.code === 'KeyT' || e.code === 'KeyF' || e.code === 'KeyR' || e.code === 'Escape' || e.code === 'Enter' || e.code === 'Tab') && this.onKey) this.onKey(e, false);
    });
    window.addEventListener('keyup', (e) => { this.keys.delete(e.code); });
    window.addEventListener('blur', () => { this.keys.clear(); this.mouseHeld = false; });

    // мышь: зажатая ЛКМ / pointer lock
    window.addEventListener('mousemove', (e) => {
      // позиция прицела (относительно окна)
      this.aimX = e.clientX;
      this.aimY = e.clientY;
      this.pointerActive = true;
      if (this.pointerLocked) {
        this.mouseDelta.x += e.movementX || 0;
        this.mouseDelta.y += e.movementY || 0;
      } else if (this.mouseHeld) {
        // без захвата курсора камера поворачивается тягой мыши
        this.mouseDelta.x += (e.movementX || 0) * 0.45;
        this.mouseDelta.y += (e.movementY || 0) * 0.45;
      }
    });
    window.addEventListener('mousedown', (e) => {
      if (e.button === 0) { this.mouseHeld = true; }
      if (e.button === 2) { this.mouseHeld = true; }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0 || e.button === 2) this.mouseHeld = false;
    });
    window.addEventListener('contextmenu', (e) => {
      if (e.target === this.root || e.target.id === 'scene') e.preventDefault();
    });
    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.root;
      if (this.onLockChange) this.onLockChange(this.pointerLocked);
    });
  }

  requestLock() {
    if (this.root.requestPointerLock) {
      const p = this.root.requestPointerLock();
      if (p && p.catch) p.catch(() => {});
    }
  }
  exitLock() {
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
  }

  bindAimPad(el) {
    const move = (e) => {
      this.aimX = e.clientX;
      this.aimY = e.clientY;
      this.pointerActive = true;
    };
    el.addEventListener('pointerdown', (e) => {
      move(e);
      this.fireTouch = true;
      this.fireHold = true;
    });
    el.addEventListener('pointermove', (e) => {
      move(e);
      if (this.fireHold) this.fireTouch = true;
    });
    const end = () => { this.fireHold = false; };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  bindStick(el, kind) {
    let active = null;
    const R = () => el.clientWidth * 0.42;
    const elem = el.querySelector('.stick-knob') || el;
    const setFromEvent = (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let x = (e.clientX - cx) / R();
      let y = (e.clientY - cy) / R();
      const len = Math.hypot(x, y);
      if (len > 1) { x /= len; y /= len; }
      elem.style.setProperty('--kx', `${x * R()}px`);
      elem.style.setProperty('--ky', `${y * R()}px`);
      this.sticks.set(kind, { x, y });
    };
    el.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      active = e.pointerId;
      el.setPointerCapture(e.pointerId);
      el.classList.add('active');
      this.keyboardActive = false;
      setFromEvent(e);
      e.preventDefault();
    });
    el.addEventListener('pointermove', (e) => {
      if (active !== e.pointerId) return;
      setFromEvent(e);
    });
    const end = (e) => {
      if (active !== e.pointerId) return;
      active = null;
      el.classList.remove('active');
      elem.style.setProperty('--kx', '0px');
      elem.style.setProperty('--ky', '0px');
      this.sticks.delete(kind);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  }

  poll() {
    const s = this.state;
    const camMode = this.settings.control === 'camera';
    let forward = 0, strafe = 0, lift = 0, turn = 0;
    let roll = 0, pitch = 0, yaw = 0, thr = 0;
    let fireKey = false;

    if (this.keyboardActive) {
      const k = this.keys;
      if (k.has('KeyW') || k.has('ArrowUp')) forward += 1;
      if (k.has('KeyS') || k.has('ArrowDown')) forward -= 1;
      const swap = this.settings.swapAD;
      if (k.has('KeyD')) swap ? lift -= 1 : lift += 1;
      if (k.has('KeyA')) swap ? lift += 1 : lift -= 1;
      if (k.has('KeyQ')) turn -= 1;
      if (k.has('KeyE')) turn += 1;
      if (k.has('Space')) fireKey = true;

      // классические FPV-оси (для режима стиков)
      if (k.has('ArrowRight')) roll += 1;
      if (k.has('ArrowLeft')) roll -= 1;
      if (k.has('ShiftLeft') || k.has('ShiftRight') || k.has('KeyC')) thr -= 1;
    }

    const left = this.sticks.get('left');
    const right = this.sticks.get('right');
    if (camMode) {
      if (right) { forward += -right.y; strafe += right.x; }
      if (left) { lift += -left.y; turn += left.x; }
    } else {
      if (right) { roll += right.x; pitch += -right.y; }
      if (left) { yaw += left.x; thr += -left.y; }
    }

    // геймпад
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      const dz = (v) => Math.abs(v) < 0.1 ? 0 : v;
      const ax = pad.axes;
      if (camMode) {
        forward += -dz(ax[1] || 0);
        strafe += dz(ax[0] || 0);
        turn += dz(ax[2] || 0);
        lift += -dz(ax[3] || 0);
      } else {
        roll += dz(ax[0] || 0);
        pitch += -dz(ax[1] || 0);
        yaw += dz(ax[2] || 0);
        thr += -dz(ax[3] || 0);
      }
      if (pad.buttons[7] && pad.buttons[7].value > 0.5) fireKey = true;
      if (pad.buttons[0] && pad.buttons[0].pressed) fireKey = true;
      break;
    }

    // мышь
    const ms = this.settings.mouseSens ?? 0.16;
    s.lookX = this.mouseDelta.x * ms * this.sensitivity;
    s.lookY = this.mouseDelta.y * ms * this.sensitivity;
    this.mouseDelta.x = 0;
    this.mouseDelta.y = 0;

    if (this.keyboardActive) {
      if (this.keys.has('ArrowLeft')) turn -= 1;
      if (this.keys.has('ArrowRight')) turn += 1;
    }

    const sens = this.sensitivity;
    s.forward = clamp(forward * sens, -1, 1);
    s.strafe = clamp(strafe * sens, -1, 1);
    s.lift = clamp(lift, -1, 1);
    s.turn = clamp(turn, -1, 1);
    s.roll = clamp(roll * sens, -1, 1);
    s.pitch = clamp((this.invertPitch ? -pitch : pitch) * sens, -1, 1);
    s.yaw = clamp(yaw * sens, -1, 1);
    s.throttle = clamp(thr, -1, 1);
    s.fire = fireKey || this.mouseHeld || !!this.fireTouch;
    s.firePressed = s.fire && !this.lastFire;
    this.fireTouch = false;
    s.pointerX = this.aimX;
    s.pointerY = this.aimY;
    this.lastFire = s.fire;
    return s;
  }
}

function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
