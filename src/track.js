// Трасса: замкнутая кривая Catmull-Rom + ворота. Всё считается в мировых
// координатах (X/Z — горизонталь, Y — высота), поэтому модуль не зависит от Three.js.

const CONTROL = [
  [   0,   50], [  70,   26], [ 112,  -16], [  96,  -74],
  [  46, -102], [  -6, -112], [ -52, -134], [-104, -128],
  [-138,  -84], [-128,  -26], [-150,   26], [-112,   72], [ -52,   84],
];

// t по трассе, высота ворот над землёй, половинный размер рамки (м)
export const GATES = [
  { t: 0.000, h: 3.5,  size: 3.8 },   // старт/финиш
  { t: 0.065, h: 5.0,  size: 3.2 },
  { t: 0.140, h: 7.5,  size: 3.2 },
  { t: 0.210, h: 3.0,  size: 2.8, tag: 'низкие' },
  { t: 0.285, h: 6.0,  size: 3.2 },
  { t: 0.355, h: 10.0, size: 3.2, tag: 'высокие' },
  { t: 0.425, h: 4.5,  size: 3.0 },
  { t: 0.495, h: 3.2,  size: 2.8, tag: 'низкие' },
  { t: 0.565, h: 7.0,  size: 3.2 },
  { t: 0.635, h: 9.0,  size: 3.2, tag: 'высокие' },
  { t: 0.710, h: 4.0,  size: 3.0 },
  { t: 0.780, h: 6.0,  size: 3.2 },
  { t: 0.855, h: 4.5,  size: 3.0 },
  { t: 0.925, h: 4.0,  size: 3.2 },
];

function catmull(p0, p1, p2, p3, u) {
  const u2 = u * u, u3 = u2 * u;
  return 0.5 * ((2 * p1) + (-p0 + p2) * u +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
}

// Плавный профиль высоты трассы (метры над нулём).
export function trackHeightAt(t) {
  const a = t * Math.PI * 2;
  return 2.4 * Math.sin(a * 2 + 0.7) + 1.4 * Math.sin(a * 5 + 2.1) - 1.1 * Math.cos(a * 3);
}

export function buildTrack(samples = 900) {
  const n = CONTROL.length;
  const pts = [];
  for (let i = 0; i < samples; i++) {
    const t = i / samples;
    const s = t * n;
    const i1 = Math.floor(s) % n;
    const u = s - Math.floor(s);
    const x = catmull(CONTROL[(i1 - 1 + n) % n][0], CONTROL[i1][0], CONTROL[(i1 + 1) % n][0], CONTROL[(i1 + 2) % n][0], u);
    const z = catmull(CONTROL[(i1 - 1 + n) % n][1], CONTROL[i1][1], CONTROL[(i1 + 1) % n][1], CONTROL[(i1 + 2) % n][1], u);
    pts.push({ x, z, y: trackHeightAt(t), t });
  }

  const lengths = [0];
  for (let i = 1; i <= samples; i++) {
    const a = pts[i - 1], b = pts[i % samples];
    lengths.push(lengths[i - 1] + Math.hypot(b.x - a.x, b.z - a.z));
  }
  const total = lengths[samples];

  // Производная по t (для ориентации ворот и стартового направления).
  const tangentAt = (t) => {
    const i = Math.round(t * samples) % samples;
    const a = pts[(i - 4 + samples) % samples], b = pts[(i + 4) % samples];
    const dx = b.x - a.x, dz = b.z - a.z;
    const l = Math.hypot(dx, dz) || 1;
    return { x: dx / l, z: dz / l };
  };

  const posAt = (t) => {
    const f = ((t % 1) + 1) % 1;
    const s = f * samples;
    const i = Math.floor(s) % samples;
    const u = s - Math.floor(s);
    const a = pts[i], b = pts[(i + 1) % samples];
    return {
      x: a.x + (b.x - a.x) * u,
      z: a.z + (b.z - a.z) * u,
      y: a.y + (b.y - a.y) * u,
    };
  };

  const gates = GATES.map((g, i) => {
    const p = posAt(g.t);
    const tan = tangentAt(g.t);
    return {
      index: i,
      x: p.x,
      z: p.z,
      y: p.y + g.h,
      size: g.size,
      tag: g.tag || null,
      groundY: p.y,
      t: g.t,
      // нормаль ворот = направление движения (горизонтальное)
      nx: tan.x,
      nz: tan.z,
      // горизонтальная ось рамки
      rx: -tan.z,
      rz: tan.x,
    };
  });

  const start = posAt(0);
  const startDir = tangentAt(0);

  return { pts, lengths, total, posAt, tangentAt, gates, start, startDir, heightAt: trackHeightAt };
}

// Быстрый поиск ближайшей точки трассы: равномерная сетка по XZ.
export function buildTrackField(track, cell = 24) {
  const minX = Math.min(...track.pts.map(p => p.x)) - 60;
  const maxX = Math.max(...track.pts.map(p => p.x)) + 60;
  const minZ = Math.min(...track.pts.map(p => p.z)) - 60;
  const maxZ = Math.max(...track.pts.map(p => p.z)) + 60;
  const cols = Math.ceil((maxX - minX) / cell);
  const rows = Math.ceil((maxZ - minZ) / cell);
  const buckets = Array.from({ length: cols * rows }, () => []);
  track.pts.forEach((p, i) => {
    const c = Math.min(cols - 1, Math.max(0, Math.floor((p.x - minX) / cell)));
    const r = Math.min(rows - 1, Math.max(0, Math.floor((p.z - minZ) / cell)));
    // точка попадает в 1 корзину, но радиус поиска 1 корзина = 24 м, поэтому
    // для устойчивости дублируем в соседние
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      const cc = c + dc, rr = r + dr;
      if (cc >= 0 && cc < cols && rr >= 0 && rr < rows) buckets[cc * rows + rr].push(i);
    }
  });

  // Возвращает {dist, y, t} до ближайшей точки трассы.
  return function nearest(x, z) {
    const c = Math.min(cols - 1, Math.max(0, Math.floor((x - minX) / cell)));
    const r = Math.min(rows - 1, Math.max(0, Math.floor((z - minZ) / cell)));
    // NaN/Infinity не должны превращаться в «пустой» индекс
    const idx = Number.isFinite(c) && Number.isFinite(r) ? c * rows + r : -1;
    const list = (idx >= 0 && buckets[idx]) || [];
    let best = Infinity, bi = 0;
    for (let k = 0; k < list.length; k++) {
      const p = track.pts[list[k]];
      const d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z);
      if (d < best) { best = d; bi = list[k]; }
    }
    if (best === Infinity) {
      // далеко от трассы — грубый поиск по всем точкам
      for (let k = 0; k < track.pts.length; k += 3) {
        const p = track.pts[k];
        const d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z);
        if (d < best) { best = d; bi = k; }
      }
    }
    return { dist: Math.sqrt(best), y: track.pts[bi].y, t: track.pts[bi].t };
  };
}
