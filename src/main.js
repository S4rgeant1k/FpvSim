// Точка входа: рендерер, камера, игровой цикл, меню/пауза/финиш.
import * as THREE from './vendor/three.module.js';
import { CFG, QUALITY, loadSettings, saveSettings } from './config.js';
import { buildTrack } from './track.js';
import { createWorld } from './world.js';
import { Drone } from './drone.js';
import { Input } from './input.js';
import { Game, STATE, fmtTime } from './game.js';
import { Hud } from './hud.js';
import { DroneAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

const settings = loadSettings();
const canvas = $('scene');

// ------------------------------------------------------------------ renderer
let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: QUALITY[settings.quality].antialias,
    powerPreference: 'high-performance',
  });
} catch (err) {
  document.getElementById('loading').innerHTML =
    '<div class="panel">Не удалось запустить WebGL. Попробуй другой браузер или включи аппаратное ускорение.</div>';
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY[settings.quality].pixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QUALITY[settings.quality].shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(settings.fov, window.innerWidth / window.innerHeight, 0.05, 3000);

// ------------------------------------------------------------------ world
const track = buildTrack();
const world = createWorld(scene, renderer, settings, track);
const drone = new Drone(scene, track, settings);
const hud = new Hud(track);
const game = new Game(track, world, drone, hud);
const input = new Input(document.body);
const audio = new DroneAudio();

input.sensitivity = settings.sensitivity;
input.invertPitch = settings.invertPitch;

// ------------------------------------------------------------------ camera
let viewMode = 'fpv'; // 'fpv' | 'chase'
const camState = {
  quat: new THREE.Quaternion(),
  fov: settings.fov,
  pos: new THREE.Vector3(),
  shake: 0,
};
const camOffset = new THREE.Vector3();
const chaseOffset = new THREE.Vector3();

// Угол обзора задаём по горизонтали (как у FPV-камеры), вертикальный считаем
// от соотношения сторон и ограничиваем — иначе в портретном режиме видно
// слишком много неба.
function vfovFromH(hfovDeg, aspect) {
  const h = hfovDeg * Math.PI / 180;
  const v = 2 * Math.atan(Math.tan(h / 2) / Math.max(aspect, 0.42));
  return clamp(v * 180 / Math.PI, 50, 82);
}

function updateCamera(dt) {
  const tilt = CFG.camera.tilt * Math.PI / 180;
  const droneQuat = drone.quat;

  // FPV: камера стоит на носу, смотрит вперёд с наклоном вверх (для скорости)
  const localPos = new THREE.Vector3(0, 0.055, 0.085);
  const camPos = localPos.applyQuaternion(droneQuat).add(drone.pos);
  const camQuat = droneQuat.clone()
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), tilt));

  // тряска от скорости и газа
  const sp = drone.speed;
  const vib = Math.min(1, sp / 30) * 0.0016 + drone.throttle * 0.0009;
  camState.shake = lerp(camState.shake, vib, 1 - Math.exp(-dt * 8));
  const t = performance.now() * 0.001;
  const shakeQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(
    Math.sin(t * 61) * camState.shake,
    Math.sin(t * 47 + 1.3) * camState.shake,
    Math.sin(t * 53 + 2.7) * camState.shake,
  ));

  const targetFov = settings.fov + Math.min(sp * 0.42, 26);
  camState.fov = lerp(camState.fov, targetFov, 1 - Math.exp(-dt * 3));

  drone.mesh.visible = viewMode !== 'fpv';
  if (viewMode === 'fpv') {
    camState.quat.slerp(camQuat, 1 - Math.exp(-dt * 28));
    camera.position.copy(camPos);
    camera.quaternion.copy(camState.quat).multiply(shakeQ);
  } else {
    // вид от третьего лица — для обучения
    camOffset.set(0, 0.35, 1.9).applyQuaternion(droneQuat).add(drone.pos);
    chaseOffset.set(0, 0.12, 0.6).applyQuaternion(droneQuat).add(drone.pos);
    camera.position.lerp(camOffset, 1 - Math.exp(-dt * 9));
    camera.lookAt(chaseOffset);
  }

  const wantFov = vfovFromH(camState.fov, camera.aspect);
  if (Math.abs(camera.fov - wantFov) > 0.01) {
    camera.fov = wantFov;
    camera.updateProjectionMatrix();
  }
}

// ------------------------------------------------------------------ resize
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = vfovFromH(camState.fov, camera.aspect);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ------------------------------------------------------------------ UI
let acc = 0;
let last = performance.now();
const FIXED = 1 / 240;

const ui = {
  menu: $('menu'),
  pause: $('pause'),
  result: $('result'),
  touch: $('touch'),
  loading: $('loading'),
};

let started = false;
let paused = false;
let mode = 'race'; // 'race' | 'freestyle'

function showTouchControls() {
  const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  ui.touch.classList.toggle('hidden', !isTouch);
}

function setMenuTab(name) {
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
}
document.querySelectorAll('.tab').forEach((b) => {
  b.addEventListener('click', () => setMenuTab(b.dataset.tab));
});

// настройки в меню
const sSens = $('set-sens'), oSens = $('out-sens');
const sFov = $('set-fov'), oFov = $('out-fov');
const sStab = $('set-stab'), sInv = $('set-invert'), sMute = $('set-mute');

function syncSettingsUI() {
  sSens.value = settings.sensitivity;
  oSens.textContent = Number(settings.sensitivity).toFixed(2);
  sFov.value = settings.fov;
  oFov.textContent = `${Math.round(settings.fov)}°`;
  sStab.checked = settings.stability;
  sInv.checked = settings.invertPitch;
  sMute.checked = settings.muted;
  document.querySelectorAll('#set-quality button').forEach((b) => {
    b.classList.toggle('active', b.dataset.q === settings.quality);
  });
  const note = $('mode-note');
  note.innerHTML = settings.stability
    ? 'Режим: <b>стабилизация</b> — газ держит высоту, стики задают наклон. Как у DJI.'
    : 'Режим: <b>acro</b> — стики задают угловые скорости, газ напрямую тягу. Как у FPV-дрона.';
}

sSens.addEventListener('input', () => {
  settings.sensitivity = Number(sSens.value);
  input.sensitivity = settings.sensitivity;
  oSens.textContent = settings.sensitivity.toFixed(2);
  saveSettings(settings);
});
sFov.addEventListener('input', () => {
  settings.fov = Number(sFov.value);
  oFov.textContent = `${settings.fov}°`;
  saveSettings(settings);
});
sStab.addEventListener('change', () => { settings.stability = sStab.checked; saveSettings(settings); syncSettingsUI(); });
sInv.addEventListener('change', () => { settings.invertPitch = sInv.checked; input.invertPitch = settings.invertPitch; saveSettings(settings); });
sMute.addEventListener('change', () => { settings.muted = sMute.checked; audio.setMuted(settings.muted); saveSettings(settings); });
document.querySelectorAll('#set-quality button').forEach((b) => {
  b.addEventListener('click', () => {
    if (settings.quality === b.dataset.q) return;
    settings.quality = b.dataset.q;
    saveSettings(settings);
    syncSettingsUI();
    hud.toast('Качество применится после перезагрузки', '', 2200);
  });
});
syncSettingsUI();

// кнопки
function startGame(m) {
  mode = m;
  started = true;
  paused = false;
  ui.menu.classList.add('hidden');
  ui.pause.classList.add('hidden');
  ui.result.classList.add('hidden');
  hud.show(true);
  audio.init();
  audio.resume();
  audio.setMuted(settings.muted);
  audio.setActive(true);
  game.resetToStart();
  if (m === 'race') {
    game.arm();
  } else {
    game.state = STATE.FLYING;
    game.time = 0;
    hud.toast('Свободный полёт — ворота не считаются', '', 2600);
  }
  showTouchControls();
  camState.fov = settings.fov;
  camState.quat.copy(drone.quat);
  camState.quat.multiply(new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0, 0), CFG.camera.tilt * Math.PI / 180));
  acc = 0;
  updateCamera(0.016);
}

function backToMenu() {
  started = false;
  paused = false;
  ui.menu.classList.remove('hidden');
  ui.pause.classList.add('hidden');
  ui.result.classList.add('hidden');
  hud.show(false);
  audio.setActive(false);
  game.resetToStart();
  game.state = STATE.IDLE;
}

$('btn-start').addEventListener('click', () => startGame('race'));
$('btn-freestyle').addEventListener('click', () => startGame('free'));
$('btn-pause').addEventListener('click', () => togglePause(true));
$('btn-resume').addEventListener('click', () => togglePause(false));
$('btn-restart').addEventListener('click', () => { if (started) startGame(mode); });
$('btn-menu').addEventListener('click', backToMenu);
$('btn-again').addEventListener('click', () => { if (started) startGame(mode); });
$('btn-back').addEventListener('click', backToMenu);

function togglePause(p) {
  if (!started) return;
  paused = p;
  ui.pause.classList.toggle('hidden', !p);
  audio.setActive(!p && started);
}

// сохранение лучшего времени
function bestKey() { return 'fpvsim.best.v1'; }
function readBest() {
  try { return JSON.parse(localStorage.getItem(bestKey())) || null; } catch { return null; }
}
function writeBest(v) {
  try { localStorage.setItem(bestKey(), JSON.stringify(v)); } catch { /* ignore */ }
}
function renderBestLine() {
  const b = readBest();
  const el = $('best-line');
  if (!b) { el.textContent = ''; return; }
  el.textContent = `Личный рекорд: ${fmtTime(b.time)} · круг ${fmtTime(b.best)}`;
}
renderBestLine();

// ------------------------------------------------------------------ events
input.onKey = (e) => {
  if (e.code === 'Escape') { togglePause(!paused); return; }
  if (e.code === 'KeyV' && started) {
    viewMode = viewMode === 'fpv' ? 'chase' : 'fpv';
    hud.toast(viewMode === 'fpv' ? 'Вид: FPV' : 'Вид: от третьего лица', '', 1200);
    return;
  }
  if (e.code === 'KeyR' && started && !paused) {
    startGame(mode);
    return;
  }
  if (!started && (e.code === 'Enter' || e.code === 'NumpadEnter')) startGame('race');
  if (!started && e.code === 'KeyF') startGame('free');
};

let lastCount = -1;
game.on('countdown', ({ value }) => {
  if (value > 0 && value !== lastCount) {
    lastCount = value;
    hud.countdown(String(value));
    audio.beep(false);
  }
});
game.on('go', () => { lastCount = -1; });
game.on('go', () => {
  hud.countdown('GO!');
  hud.toast('GO!', 'good', 900);
  audio.beep(true);
});
game.on('gate', () => {
  audio.gate();
  const total = track.gates.length;
  if (game.nextGate === 0) return;
  hud.toast(`Ворота ${Math.min(game.nextGate, total)} / ${total}`, 'good', 700);
});
game.on('lap', ({ lap, time, best }) => {
  hud.toast(`Круг ${lap}: ${fmtTime(time)}${time === best ? ' — лучший!' : ''}`, 'good', 2200);
  audio.blip(880, 0.14, 'triangle', 0.12);
});
game.on('crash', () => {
  hud.toast(`Падение! +${CFG.race.crashPenalty.toFixed(0)} с`, 'bad', 1400);
  audio.crash();
  camState.shake = Math.max(camState.shake, 0.02);
});
game.on('finish', (res) => {
  ui.result.classList.remove('hidden');
  hud.show(false);
  audio.setActive(false);
  $('res-title').textContent = res.reason === 'battery' ? 'Батарея села' : 'Финиш!';
  $('res-total').textContent = fmtTime(res.time);
  $('res-best').textContent = isFinite(res.best) ? fmtTime(res.best) : '—';
  $('res-pen').textContent = `+${res.penalty.toFixed(1)} с`;
  $('res-crash').textContent = String(res.crashes);
  const list = $('res-laps');
  list.innerHTML = '';
  res.laps.forEach((t, i) => {
    const li = document.createElement('li');
    li.innerHTML = `Круг ${i + 1}: <b>${fmtTime(t)}</b>`;
    list.appendChild(li);
  });
  // рекорд
  const best = readBest();
  if (res.laps.length === CFG.race.laps && (!best || res.time < best.time)) {
    writeBest({ time: res.time, best: res.best, date: Date.now() });
    renderBestLine();
  }
});

// виртуальные стики
input.bindStick($('stick-left'), 'left');
input.bindStick($('stick-right'), 'right');

// debug-доступ (для тестов и отладки в консоли)
window.__fpv = { game, drone, world, track, settings, input, camera, get viewMode() { return viewMode; },
  setView(v) { viewMode = v; }, STATE };

// ------------------------------------------------------------------ loop
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (!isFinite(dt) || dt <= 0) dt = 1 / 60;
  // на слабых машинах не даём времени «замедляться»: ограничиваем только
  // разумным пределом (вкладка была в фоне и т.п.)
  dt = Math.min(dt, 0.2);

  const active = started && !paused;
  const finished = game.state === STATE.FINISHED;

  if (active && finished) {
    // после финиша замираем: только отрисовка
    drone.applyMesh(0);
  } else if (active) {
    const inp = input.poll();
    drone.input.roll = inp.roll;
    drone.input.pitch = inp.pitch;
    drone.input.yaw = inp.yaw;
    if (settings.stability) {
      drone.input.throttle = game.state === STATE.COUNTDOWN ? 0 : inp.throttle;
    } else {
      drone.input.throttle = game.state === STATE.COUNTDOWN ? -1 : inp.throttle;
    }

    // фиксированный шаг физики
    acc += dt;
    let steps = 0;
    const maxSteps = 40;
    while (acc >= FIXED && steps < maxSteps) {
      drone.step(FIXED, world.heightAt, {});
      acc -= FIXED;
      steps++;
    }
    if (steps >= maxSteps) acc = 0;
    game.update(dt);
    updateCamera(dt);
    const gi = game.nextGate % world.gates.length;
    if (mode === 'race' && game.state !== STATE.FINISHED) {
      hud.updateGateArrow(track.gates[gi], camera);
    }
    audio.update(drone.throttle, drone.speed, drone.armed && game.state !== STATE.FINISHED);
    world.followSun(drone.pos);
  } else {
    // в меню — плавный облёт трассы
    menuCamera(dt);
    drone.applyMesh(dt * 0.2);
    audio.update(0, 0, false);
  }

  renderer.render(scene, camera);
}

// камера в меню: медленный пролёт по трассе
let menuT = 0.02;
function menuCamera(dt) {
  menuT = (menuT + dt * 0.012) % 1;
  const p = track.posAt(menuT);
  const look = track.posAt((menuT + 0.035) % 1);
  const ahead = track.posAt((menuT + 0.06) % 1);
  const y = p.y + 16 + Math.sin(menuT * Math.PI * 4) * 4;
  camera.position.lerp(new THREE.Vector3(p.x - look.x * 0.15, y, p.z - look.z * 0.15), 1 - Math.exp(-dt * 2));
  camera.lookAt(ahead.x, ahead.y + 6, ahead.z);
  const menuFov = vfovFromH(92, camera.aspect);
  if (Math.abs(camera.fov - menuFov) > 0.01) {
    camera.fov = menuFov;
    camera.updateProjectionMatrix();
  }
}

// ------------------------------------------------------------------ start
requestAnimationFrame(() => {
  ui.loading.classList.add('hidden');
  renderBestLine();
  requestAnimationFrame(frame);
});

// первый клик/тап — разрешение на звук
const unlock = () => { audio.init(); audio.resume(); window.removeEventListener('pointerdown', unlock); };
window.addEventListener('pointerdown', unlock);

// авто-проверка контекста потерян
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  hud.toast('Графический контекст потерян — обнови страницу', 'bad', 4000);
});
