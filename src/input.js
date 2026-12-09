// Ввод: клавиатура (WASD/стрелки + пробел/Shift), виртуальные стики (мышь/тач),
// геймпад. Все источники складываются в нормализованные оси -1..1.

const KEY_MAP = {
  KeyW: 'pitchFwd', ArrowUp: 'pitchFwd',
  KeyS: 'pitchBack', ArrowDown: 'pitchBack',
  KeyA: 'rollLeft', ArrowLeft: 'rollLeft',
  KeyD: 'rollRight', ArrowRight: 'rollRight',
  KeyQ: 'yawLeft', KeyE: 'yawRight',
  Space: 'throttleUp', ShiftLeft: 'throttleDown', ShiftRight: 'throttleDown',
  KeyC: 'throttleUp', KeyZ: 'throttleDown',
};

export class Input {
  constructor(root) {
    this.root = root;
    this.keys = new Set();
    this.state = { roll: 0, pitch: 0, yaw: 0, throttle: 0 };
    this.sticks = new Map();       // id -> {x, y, kind}
    this.keyboardActive = true;
    this.enabled = true;
    this.sensitivity = 1;
    this.invertPitch = false;

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      this.keys.add(e.code);
      this.keyboardActive = true;
      if (this.onKey) this.onKey(e);
    });
    window.addEventListener('keyup', (e) => { this.keys.delete(e.code); });
    window.addEventListener('blur', () => this.keys.clear());
  }

  // привязка к DOM-элементу-джойстику
  bindStick(el, kind) {
    let active = null;
    const R = () => el.clientWidth * 0.42;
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
    const elem = el.querySelector('.stick-knob') || el;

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
    let roll = 0, pitch = 0, yaw = 0, thr = 0;

    if (this.keyboardActive) {
      const k = this.keys;
      if (k.has('KeyD') || k.has('ArrowRight')) roll += 1;
      if (k.has('KeyA') || k.has('ArrowLeft')) roll -= 1;
      if (k.has('KeyW') || k.has('ArrowUp')) pitch += 1;
      if (k.has('KeyS') || k.has('ArrowDown')) pitch -= 1;
      if (k.has('KeyE')) yaw += 1;
      if (k.has('KeyQ')) yaw -= 1;
      if (k.has('Space') || k.has('KeyC')) thr += 1;
      if (k.has('ShiftLeft') || k.has('ShiftRight') || k.has('KeyZ')) thr -= 1;
    }

    const left = this.sticks.get('left');
    const right = this.sticks.get('right');
    if (left) { yaw += left.x; thr += -left.y; }
    if (right) { roll += right.x; pitch += -right.y; }

    // геймпад
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      const dz = (v) => Math.abs(v) < 0.08 ? 0 : v;
      const ax = pad.axes;
      roll += dz(ax[0] || 0);
      pitch += -dz(ax[1] || 0);
      yaw += dz(ax[2] || 0);
      thr += -dz(ax[3] || 0);
      break;
    }

    const sens = this.sensitivity;
    s.roll = Math.max(-1, Math.min(1, roll * sens));
    s.pitch = Math.max(-1, Math.min(1, (this.invertPitch ? -pitch : pitch) * sens));
    s.yaw = Math.max(-1, Math.min(1, yaw * sens));
    s.throttle = Math.max(-1, Math.min(1, thr));
    return s;
  }
}
