// Единые настройки симулятора. Все величины в метрах / секундах / радианах,
// если не указано иное.

export const CFG = {
  drone: {
    mass: 0.66,            // кг
    twr: 7.2,              // тяговооружённость (тяга / вес)
    dragQuad: 0.0072,      // квадратичное сопротивление
    dragLin: 0.055,        // линейное сопротивление
    maxRate: {             // максимальные угловые скорости, град/с (acro)
      roll: 900,
      pitch: 900,
      yaw: 520,
    },
    expo: 0.35,            // экспонента стиков
    rateTau: 0.045,        // инерция отклика по угловым скоростям, с
    angle: {               // режим стабилизации
      maxTilt: 40,         // максимальный наклон, град
      maxYaw: 210,         // макс. скорость рыскания, град/с
      kp: 11,              // коэффициент отработки угла
      maxClimb: 5.0,       // макс. вертикальная скорость по стику газа, м/с
      vzGain: 3.4,
    },
    battery: {
      // 4S LiPo, 1300 мАч — примерно 3.5 минуты смешанного полёта
      drainIdle: 0.0022,
      drainThrottle: 0.0042,
      lowVoltageThrust: 0.7,
    },
  },
  camera: {
    fov: 104,
    tilt: 22,              // наклон FPV-камеры, град
    chaseDistance: 3.2,
    pitchMin: -35,         // пределы возвышения камеры, град (ниже — из-под дрона)
    pitchMax: 78,          // выше — вид сверху
    startPitch: 16,       // возвышение камеры над дроном, град
    turnSpeed: 150,        // скорость поворота камеры стрелками, град/с
    mouseSens: 0.16,       // град на пиксель мыши
    lag: 17,               // сглаживание положения дрона относительно камеры
  },
  arcade: {
    // «камера-ориентированное» управление: W/S вперёд-назад, A/D высота
    speedForward: 24,
    speedBack: 10,
    climb: 9,
    accel: 34,
    turnDroneRate: 260,    // град/с, разворот дрона к камере
    maxTiltVisual: 42,
  },
  arena: {
    x: -40,
    z: -30,
    radius: 62,
    wave: 1,
    ammoMax: 30,
    playerHp: 5,
    playerDamage: 1,
    spread: 0.012,
    fireCooldown: 0.11,
  },
  race: {
    laps: 3,
    countdown: 3.0,
    crashPenalty: 3.0,
  },
  world: {
    size: 1400,
    segments: 200,
    corridor: 26,          // полностью выровненная зона вокруг трассы
    corridorFade: 78,      // радиус плавного перехода к рельефу
    trees: 1500,
  },
};

export const QUALITY = {
  // пресеты графики: pixelRatio + сглаживание
  low:    { pixelRatio: 0.85, antialias: false, shadows: false },
  medium: { pixelRatio: 1.15, antialias: true,  shadows: true  },
  high:   { pixelRatio: 1.6,  antialias: true,  shadows: true  },
};

const LS_KEY = 'fpvsim.settings.v1';

export function loadSettings() {
  const def = {
    sensitivity: 1.0,
    stability: true,
    control: 'camera',     // 'camera' (W/S — вперёд-назад, A/D — высота) | 'sticks' (FPV)
    swapAD: false,
    fov: CFG.camera.fov,
    quality: 'medium',
    invertPitch: false,
    muted: false,
  };
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return def;
    return Object.assign(def, JSON.parse(raw));
  } catch { return def; }
}

export function saveSettings(s) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch { /* ignore */ }
}
