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
import { Arena } from './arena.js';
import { CameraRig } from './cameraRig.js';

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
const arena = new Arena(scene, track, world.heightAt, settings, world);
world.arena = arena;
const hud = new Hud(track);
const game = new Game(track, world, drone, hud);
const input = new Input(document.body, settings);
const audio = new DroneAudio();

input.sensitivity = settings.sensitivity;
input.invertPitch = settings.invertPitch;

// ------------------------------------------------------------------ camera
const rig = new CameraRig(camera, drone, settings);
let viewMode = 'free'; // free (аркадный обзор) | fpv
const droneFwd = new THREE.Vector3();
const droneRight = new THREE.Vector3();

function updateCamera(dt) {
  if (viewMode === 'fpv' && settings.control !== 'camera') {
    // в режиме FPV-стиков камера жёстко привязана к курсу дрона
    droneFwd.set(0, 0, -1).applyQuaternion(drone.quat);
    rig.yaw = Math.atan2(-droneFwd.x, -droneFwd.z);
  }
  rig.update(dt, camInput);
}

const camInput = { lookX: 0, lookY: 0, turn: 0 };

// Угол обзора...
function vfovFromH(hfovDeg, aspect) {
  const h = hfovDeg * Math.PI / 180;
  const v = 2 * Math.atan(Math.tan(h / 2) / Math.max(aspect, 0.42));
  return clamp(v * 180 / Math.PI, 50, 82);
}

// ------------------------------------------------------------------ resize
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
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
  missionEnd: $('mission-end'),
};

let started = false;
let paused = false;
let mode = 'race'; // 'race' | 'free' | 'mission'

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
const sSwapAD = $('set-swapad');

function syncSettingsUI() {
  sSens.value = settings.sensitivity;
  oSens.textContent = Number(settings.sensitivity).toFixed(2);
  sFov.value = settings.fov;
  oFov.textContent = `${Math.round(settings.fov)}°`;
  sStab.checked = settings.stability;
  sInv.checked = settings.invertPitch;
  sMute.checked = settings.muted;
  if (sSwapAD) sSwapAD.checked = settings.swapAD;
  document.querySelectorAll('#set-quality button').forEach((b) => {
    b.classList.toggle('active', b.dataset.q === settings.quality);
  });
  document.querySelectorAll('#set-control button').forEach((b) => {
    b.classList.toggle('active', b.dataset.c === settings.control);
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
if (sSwapAD) sSwapAD.addEventListener('change', () => { settings.swapAD = sSwapAD.checked; saveSettings(settings); });
document.querySelectorAll('#set-control button').forEach((b) => {
  b.addEventListener('click', () => {
    settings.control = b.dataset.c;
    saveSettings(settings);
    syncSettingsUI();
  });
});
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
  ui.missionEnd.classList.add('hidden');
  hud.show(true);
  audio.init();
  audio.resume();
  audio.setMuted(settings.muted);
  audio.setActive(true);
  arena.reset();

  if (m === 'mission') {
    // вылетаем на подлёте к базе, лицом к ней
    const c = arena.center;
    game.resetToStart();
    const a = Math.PI * 0.25;
    const px = c.x + Math.cos(a) * (arena.radius + 22);
    const pz = c.z + Math.sin(a) * (arena.radius + 22);
    // курс на базу: forward = (-sin yaw, 0, -cos yaw) должен смотреть в центр
    drone.reset(px, c.y + 14, pz, Math.atan2(px - c.x, pz - c.z));
    game.state = STATE.FLYING;
    game.time = 0;
    drone.armed = true;
    rig.setMode(settings.control === 'camera' ? 'free' : 'fpv');
    viewMode = settings.control === 'camera' ? 'free' : 'fpv';
    hud.toast('Задание: зачистить базу', 'good', 2600);
    arena.start();
  } else {
    game.resetToStart();
    if (m === 'race') {
      game.arm();
    } else {
      game.state = STATE.FLYING;
      game.time = 0;
      hud.toast('Свободный полёт — ворота не считаются', '', 2600);
    }
  }
  showTouchControls();
  document.body.classList.toggle('mission-mode', m === 'mission');
  rig.fov = settings.fov;
  rig.reset(drone.quat);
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
  arena.reset();
  ui.missionEnd.classList.add('hidden');
  hud.hideCrosshair();
  document.body.classList.remove('mission-mode');
}

$('btn-start').addEventListener('click', () => startGame('race'));
$('btn-mission').addEventListener('click', () => startGame('mission'));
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
    viewMode = viewMode === 'fpv' ? 'free' : 'fpv';
    rig.setMode(viewMode);
    hud.toast(viewMode === 'fpv' ? 'Вид: FPV' : 'Вид: свободная камера', '', 1200);
    return;
  }
  if (e.code === 'KeyC' && started) {
    settings.control = settings.control === 'camera' ? 'sticks' : 'camera';
    saveSettings(settings);
    hud.toast(settings.control === 'camera' ? 'Управление: камера (W/S + A/D)' : 'Управление: FPV-стики', '', 1800);
    return;
  }
  if (e.code === 'KeyR' && started && !paused) {
    startGame(mode);
    return;
  }
  if (!started && (e.code === 'Enter' || e.code === 'NumpadEnter')) startGame('race');
  if (!started && e.code === 'KeyF') startGame('free');
  if (!started && e.code === 'KeyM') startGame('mission');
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
  rig.kick(0.02);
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

// ------------------------------------------------------------------ бой
input.onShoot = () => {};

arena.on('spawn', ({ total }) => {
  hud.toast(`Врагов на базе: ${total}`, '', 2000);
});
arena.on('fight', () => {
  hud.toast('БОЙ!', 'good', 1400);
  audio.blip(520, 0.2, 'square', 0.12);
});
arena.on('kill', ({ kills, total, type }) => {
  audio.blip(300, 0.12, 'square', 0.14);
  setTimeout(() => audio.blip(520, 0.1, 'square', 0.1), 70);
  hud.toast(`${type} уничтожен · ${kills}/${total}`, 'good', 1300);
});
arena.on('playerHit', ({ hp }) => {
  audio.crash();
  rig.kick(0.03);
  hud.toast(hp > 0 ? `Попадание! Щит ${hp}` : 'Щит пробит', 'bad', 1100);
});
arena.on('won', ({ time }) => {
  showMissionResult(true, time);
});
arena.on('lost', () => {
  showMissionResult(false, arena.time);
});

function showMissionResult(won, time) {
  ui.missionEnd.classList.remove('hidden');
  document.body.classList.remove('mission-mode');
  hud.show(false);
  hud.hideCrosshair();
  audio.setActive(false);
  $('me-title').textContent = won ? 'База зачищена!' : 'Дрон сбит';
  $('me-sub').textContent = won
    ? 'Все враги уничтожены. Можно попробовать быстрее.'
    : 'Щит не выдержал. Попробуй держаться дальше и маневрировать.';
  $('me-time').textContent = `${time.toFixed(1)} с`;
  $('me-kills').textContent = `${arena.kills}/${arena.total}`;
  const best = readMissionBest();
  if (won && (!best || time < best)) {
    writeMissionBest(time);
    $('me-record').textContent = 'Новый рекорд!';
  } else {
    $('me-record').textContent = best ? `Рекорд: ${best.toFixed(1)} с` : '';
  }
}
function readMissionBest() {
  try { return Number(localStorage.getItem('fpvsim.mission.best')) || null; } catch { return null; }
}
function writeMissionBest(t) {
  try { localStorage.setItem('fpvsim.mission.best', String(t)); } catch { /* ignore */ }
}
function renderMissionBest() {
  const b = readMissionBest();
  const el = $('mission-best');
  if (el) el.textContent = b ? `Лучшая зачистка: ${b.toFixed(1)} с` : '';
}
renderMissionBest();

$('me-again').addEventListener('click', () => startGame('mission'));
$('me-menu').addEventListener('click', backToMenu);

// виртуальные стики
input.bindAimPad(document.getElementById('scene'));
input.bindStick($('stick-left'), 'left');
input.bindStick($('stick-right'), 'right');

// debug-доступ (для тестов и отладки в консоли)
window.__fpv = {
  game, drone, world, track, settings, input, camera, arena, rig,
  get viewMode() { return viewMode; },
  setView(v) { viewMode = v; rig.setMode(v); }, STATE,
};

// --- маркеры врагов на экране: рамка + полоска HP, чтобы попадать с мыши
const markers = [];
function makeMarker() {
  const wrap = document.createElement('div');
  wrap.className = 'target-marker';
  const hp = document.createElement('i');
  const label = document.createElement('span');
  wrap.appendChild(label);
  wrap.appendChild(hp);
  document.getElementById('hud').appendChild(wrap);
  return { wrap, hp, label, used: false };
}
let markedEnemies = null;
function updateTargetMarkers() {
  const p = window.__fpv;
  const en = arena.enemies;
  if (!markedEnemies) markedEnemies = en;
  let n = 0;
  for (const e of en) {
    if (e.dead) continue;
    const v = e.pos.clone().project(camera);
    const onScreen = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
    if (!onScreen) continue;
    if (n >= markers.length) markers.push(makeMarker());
    const m = markers[n];
    m.wrap.style.display = 'block';
    const x = (v.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-v.y * 0.5 + 0.5) * window.innerHeight;
    const dist = Math.round(e.pos.distanceTo(drone.pos));
    const size = Math.max(26, Math.min(90, 1400 / Math.max(dist, 6)));
    m.wrap.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`;
    m.wrap.style.width = `${size}px`;
    m.wrap.style.height = `${size}px`;
    m.wrap.dataset.kind = e.typeName;
    m.wrap.classList.toggle('heavy', e.typeName === 'heavy');
    m.label.textContent = `${e.type.label} · ${dist}м`;
    m.hp.style.width = `${Math.max(0, (e.hp / e.maxHp) * 100)}%`;
    n++;
  }
  for (let i = n; i < markers.length; i++) markers[i].wrap.style.display = 'none';
  void p;
}

// прицеливание: точка под курсором или по центру экрана
const raycaster = new THREE.Raycaster();
const aimNdc = new THREE.Vector2(0, 0);

function getAimPoint() {
  aimNdc.set(0, 0);
  if (input.pointerActive && viewMode !== 'fpv') {
    aimNdc.set(
      (input.pointerX / window.innerWidth) * 2 - 1,
      -(input.pointerY / window.innerHeight) * 2 + 1,
    );
  }
  raycaster.setFromCamera(aimNdc, camera);
  return raycaster.ray.at(120, new THREE.Vector3());
}

let fireCd = 0;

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
    const cameraMode = settings.control === 'camera';

    if (cameraMode) {
      // --- аркадный режим: камера рулит, дрон летит за ней
      camInput.lookX = inp.lookX;
      camInput.lookY = inp.lookY;
      camInput.turn = inp.turn;
      camInput.lookX = inp.lookX;
      camInput.lookY = inp.lookY;
      camInput.turn = inp.turn;
      drone.stepArcade(dt, inp, rig.camYaw, rig.camPitch, world.heightAt);
      updateCamera(dt);
    } else {
      // --- классические FPV-стики
      drone.input.roll = inp.roll;
      drone.input.pitch = inp.pitch;
      drone.input.yaw = inp.yaw;
      if (settings.stability) {
        drone.input.throttle = game.state === STATE.COUNTDOWN ? 0 : inp.throttle;
      } else {
        drone.input.throttle = game.state === STATE.COUNTDOWN ? -1 : inp.throttle;
      }
      acc += dt;
      let steps = 0;
      const maxSteps = 40;
      while (acc >= FIXED && steps < maxSteps) {
        drone.step(FIXED, world.heightAt, {});
        acc -= FIXED;
        steps++;
      }
      if (steps >= maxSteps) acc = 0;
      camInput.lookX = inp.lookX;
      camInput.lookY = inp.lookY;
      camInput.turn = inp.turn;
      updateCamera(dt);
    }

    game.update(dt);
    arena.update(dt, drone, camera, inp);

    // стрельба: ЛКМ/Space/тап по цели — в точку под курсором
    if (arena.phase === 'fight') {
      const aim = getAimPoint();
      if (inp.fire && fireCd <= 0 && arena.ammo >= 1) audio.shoot();
      hud.crosshairAt(inp.pointerX ?? window.innerWidth / 2, inp.pointerY ?? window.innerHeight / 2);
      if (inp.fire && fireCd <= 0 && arena.ammo >= 1) {
        fireCd = CFG.arena.fireCooldown;
        arena.playerShootAt(drone, aim);
      }
    } else {
      hud.hideCrosshair();
    }
    fireCd = Math.max(0, fireCd - dt);
    hud.updateCombat(arena, dt, drone);

    const gi = game.nextGate % world.gates.length;
    if (mode === 'race' && game.state !== STATE.FINISHED) {
      hud.updateGateArrow(track.gates[gi], camera);
    }
    if (mode === 'mission') {
      hud.updateMissionArrow(arena.center, camera);
      updateTargetMarkers();
    } else {
      hud.clearMarkers();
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
