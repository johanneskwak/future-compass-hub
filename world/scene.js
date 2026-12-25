// 여섯 나라가 떠 있는 3D 세계 지도. 팀이 투자한 만큼 팀 색 탑이 나라 위에 쌓인다.
import * as T from '../fund/three.module.min.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TEAM = ['#2f6fe0', '#f07a24', '#2fa565', '#9a55d6'];
const MOODS = {
  clear: { sea: '#2aa3b8', low: '#d8f1f0', sun: '#fff3da', si: 3, amb: 1.4, glow: 0.15, at: [12, 26, 14] },
  dawn: { sea: '#3f9fb5', low: '#ffe0c4', sun: '#ffd0a0', si: 3.2, amb: 1.2, glow: 0.5, at: [24, 15, 10] },
  dusk: { sea: '#4f93e8', low: '#ffb491', sun: '#ffc09a', si: 2.7, amb: 1.4, glow: 1.2, at: [-24, 14, 12] },
  night: { sea: '#2d62a3', low: '#6c8fca', sun: '#bcd0ff', si: 2.2, amb: 2.1, glow: 2.4, at: [-12, 24, 10] },
  fog: { sea: '#7fabb3', low: '#e6eceb', sun: '#ffffff', si: 1.6, amb: 1.8, glow: 0.7, at: [8, 26, 12], fog: [30, 85] },
  rain: { sea: '#3f7f98', low: '#bccfd6', sun: '#e3edf2', si: 1.7, amb: 1.7, glow: 1, at: [8, 26, 12], rain: 1 },
  storm: { sea: '#38708c', low: '#8a9db2', sun: '#cfdcec', si: 1.9, amb: 1.9, glow: 1.8, at: [-8, 26, 10], rain: 2, wave: 2.4 },
};
const POS = { verd: [-9.3, -4.6], arkan: [0, -5.6], sola: [9.3, -4.6], coral: [-9.3, 4.4], nuri: [0, 4.6], mirko: [9.3, 4.4] };
let renderer, scene, cam, sun, hemi, sea, rain, host, cur, goal, raf = 0, visible = true, t0 = 0, labels = {}, lands = {}, stacks = {}, rings = {}, glow = [], spin = [], ships = [], clouds = [], smoke = [];
const cache = {}, m = (c, o) => cache[c + JSON.stringify(o || '')] ||= new T.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true, ...o });
function add(g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
const box = (g, w, h, d, c, x, y, z, ry = 0, o) => add(g, new T.BoxGeometry(w, h, d), m(c, o), x, y + h / 2, z, 0, ry);
const cyl = (g, a, b, h, c, x, y, z, s = 14, o) => add(g, new T.CylinderGeometry(a, b, h, s), m(c, o), x, y + h / 2, z);
const cone = (g, r, h, c, x, y, z, s = 7, ry = 0) => add(g, new T.ConeGeometry(r, h, s), m(c), x, y + h / 2, z, 0, ry);
function lit(g, w, h, d, x, y, z, c = '#ffe09a') { const k = new T.MeshStandardMaterial({ color: '#3b5068', emissive: c, emissiveIntensity: 0.3, roughness: 0.3 }); glow.push(k); const o = add(g, new T.BoxGeometry(w, h, d), k, x, y, z); o.castShadow = false; return o; }
const tower = (g, x, z, w, h, c) => { box(g, w, h, w, c, x, 0, z); const n = Math.floor(h / 0.42); for (let i = 0; i < n; i++) lit(g, w + 0.03, 0.15, w + 0.03, x, 0.3 + i * 0.42, z); };
const tree = (g, x, z, s = 1, c = '#3f8f5f') => { cyl(g, 0.05 * s, 0.08 * s, 0.35 * s, '#76533a', x, 0, z, 6); add(g, new T.IcosahedronGeometry(0.34 * s, 0), m(c), x, 0.58 * s, z, 0, x); };
const palm = (g, x, z, s = 1) => { cyl(g, 0.05 * s, 0.08 * s, 1.05 * s, '#9a6b42', x, 0, z, 6); for (let i = 0; i < 6; i++) { const b = new T.Group(); b.position.set(x, 1.05 * s, z); b.rotation.y = i * 1.047; g.add(b); add(b, new T.ConeGeometry(0.13 * s, 0.75 * s, 4), m('#3f9a57'), 0.32 * s, -0.05, 0, 0, 0, -1.95).scale.z = 0.35; } };
function island(id, top, edge, seed) {
  const g = new T.Group(); g.position.set(POS[id][0], 0, POS[id][1]); scene.add(g);
  const slab = (r, h, c, y) => { const s = new T.Shape(); for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2, q = r * (1 + 0.07 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 5 + seed * 2)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q * 1.22, Math.sin(a) * q * 0.92); } const k = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.12, bevelSegments: 2 }); k.rotateX(-Math.PI / 2); return add(g, k, m(c), 0, y, 0); };
  slab(3.05, 0.35, edge, -0.2); slab(2.72, 0.3, top, 0.2);
  const r = new T.Mesh(new T.TorusGeometry(3.45, 0.14, 6, 48), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0 })); r.rotation.x = Math.PI / 2; r.scale.set(1.22, 0.95, 1); r.position.y = 0.14; g.add(r); rings[id] = { o: r, on: 0 };
  const t = new T.Group(); t.position.y = 0.63; g.add(t); lands[id] = g; return t;
}
function build() {
  let g = island('verd', '#8cc063', '#d9c38a', 1);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) cone(g, 0.12, 0.3, i % 2 ? '#e8bf45' : '#d9a632', -2.3 + j * 0.27, 0, -0.9 + i * 0.32, 4); // 밀밭
  for (let i = 0; i < 6; i++) tree(g, 0.9 + (i % 3) * 0.6, -1.4 + Math.floor(i / 3) * 0.6, 0.85, i % 2 ? '#d9583c' : '#4f9d56');
  cyl(g, 0.3, 0.42, 1.35, '#fbf3e2', -0.4, 0, -1.55, 8); cone(g, 0.4, 0.45, '#c4502f', -0.4, 1.35, -1.55, 8);
  const mill = new T.Group(); mill.position.set(-0.4, 1.25, -1.1); g.add(mill); for (let i = 0; i < 4; i++) { const b = new T.Group(); b.rotation.z = i * Math.PI / 2; mill.add(b); add(b, new T.BoxGeometry(0.2, 0.85, 0.04), m('#fff'), 0, 0.5, 0); } spin.push([mill, 0.8]);
  box(g, 0.9, 0.6, 0.7, '#c4502f', 1.6, 0, 0.4); add(g, new T.CylinderGeometry(0.48, 0.48, 0.95, 3), m('#f7ead0'), 1.6, 0.72, 0.4, 0, 0, Math.PI / 2).scale.y = 1;

  g = island('arkan', '#a9c795', '#cdbf9f', 2);
  [[-1.6, -0.9, 0.62, 1.7, '#3e5f8f'], [-0.8, -1.4, 0.7, 2.7, '#50779f'], [0.1, -1.0, 0.75, 2.1, '#2f4d78'], [0.95, -1.5, 0.6, 3.1, '#6b8fb3'], [1.75, -0.8, 0.66, 1.5, '#3e5f8f']].forEach(a => tower(g, ...a));
  cone(g, 0.32, 0.6, '#f2bd3a', 0.95, 3.1, -1.5, 4, 0.78);
  box(g, 1.7, 0.16, 1, '#e8e0cf', -1.7, 0, 0.35); box(g, 1.3, 0.6, 0.65, '#f7f1e3', -1.7, 0.16, 0.3); for (let i = 0; i < 4; i++) cyl(g, 0.07, 0.07, 0.6, '#fff', -2.2 + i * 0.33, 0.16, 0.72, 8); add(g, new T.SphereGeometry(0.4, 16, 8, 0, 6.3, 0, 1.57), m('#f2bd3a', { metalness: 0.4, roughness: 0.35 }), -1.7, 0.76, 0.3);
  [[1.3, 0.3], [1.8, 0.2], [2.3, 0]].forEach(p => tree(g, p[0], p[1], 0.8));

  g = island('sola', '#eac27a', '#d59f5a', 3);
  [[-1.5, -1.3, 1.1, 0.8], [0.6, -1.7, 1.3, 0.95], [2.1, -0.9, 0.8, 0.55]].forEach(([x, z, r, h]) => cone(g, r, h, '#dcae62', x, 0, z, 6, x));
  [[-0.7, -0.6], [1.3, -0.4]].forEach(([x, z]) => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(g, new T.CylinderGeometry(0.035, 0.035, 1.75, 5), m('#4a4350'), x + a * 0.17, 0.85, z + b * 0.17, b * -0.17, 0, a * 0.17); box(g, 0.4, 0.08, 0.4, '#4a4350', x, 0.7, z); cyl(g, 0.05, 0.05, 0.4, '#e04f2f', x, 1.65, z, 6); });
  [[-2.1, 0.1], [-1.45, 0.45]].forEach(([x, z]) => { cyl(g, 0.38, 0.38, 0.55, '#f7ead0', x, 0, z, 18); cyl(g, 0.4, 0.4, 0.1, '#e04f2f', x, 0.32, z, 18); }); palm(g, 2.2, 0.2, 0.9); palm(g, 0.3, 0.2, 0.75);

  g = island('coral', '#7cc77d', '#f5dfa8', 4);
  cone(g, 1.25, 1.9, '#5f8f66', -1.1, 0, -1.1, 8); cone(g, 0.52, 0.55, '#7a5a4c', -1.1, 1.42, -1.1, 8);
  [[0.4, -1.4, 1], [1, -1.0, 0.85], [2.3, -0.5, 0.95], [-2.4, 0.2, 0.8]].forEach(a => palm(g, ...a));
  box(g, 1.1, 1.1, 0.5, '#fff6ea', 1.6, 0, -1.35); [0.25, 0.55, 0.85].forEach(y => lit(g, 1.13, 0.12, 0.53, 1.6, y, -1.35, '#ffd27a')); box(g, 1.25, 0.1, 0.62, '#f0795b', 1.6, 1.1, -1.35);
  [['#f0624a', -0.4, 0], ['#f2bd3a', 0.5, 0.1], ['#3aa0c4', 1.4, 0]].forEach(([c, x, z]) => { cyl(g, 0.025, 0.025, 0.6, '#fff', x, 0, z, 5); cone(g, 0.42, 0.22, c, x, 0.55, z, 8); });

  g = island('nuri', '#8fcf9a', '#cfc7b4', 5);
  [[-1.9, -1.0, 0.6, 1.4, '#e9f2f2'], [-1.15, -1.4, 0.62, 2.2, '#d2e4e8'], [-0.35, -1.0, 0.6, 1.65, '#f4f7f5']].forEach(a => tower(g, ...a));
  cyl(g, 0.07, 0.13, 2.7, '#f4f7f5', 0.45, 0, -1.6, 10); add(g, new T.SphereGeometry(0.27, 14, 10), m('#e2483d'), 0.45, 2.3, -1.6); cone(g, 0.06, 0.6, '#e2483d', 0.45, 2.65, -1.6, 6);
  box(g, 1.7, 0.75, 1, '#eef4f4', 1.55, 0, -1.05); [0.25, 0.5].forEach(y => lit(g, 1.73, 0.1, 1.03, 1.55, y, -1.05, '#5fe3ff')); box(g, 0.62, 0.08, 0.62, '#1c3f4a', 1.55, 0.75, -1.05); box(g, 0.34, 0.08, 0.34, '#f2bd3a', 1.55, 0.83, -1.05, 0, { metalness: 0.6, roughness: 0.3 });
  [[2.4, 0.1], [-2.3, 0], [2, 0.3]].forEach(p => tree(g, p[0], p[1], 0.75, '#e58fae'));

  g = island('mirko', '#b7c08a', '#a99c86', 6);
  [[-1.6, -1.1], [0.2, -1.3]].forEach(([x, z], k) => { box(g, 1.5, 0.8, 0.95, ['#c96a4a', '#8a5f7d'][k], x, 0, z); for (let i = 0; i < 3; i++) add(g, new T.CylinderGeometry(0.3, 0.3, 0.95, 3), m('#ece5d6'), x - 0.5 + i * 0.5, 0.92, z, Math.PI / 2, 0, 0).scale.x = 0.9; lit(g, 1.2, 0.2, 0.03, x, 0.42, z + 0.49); });
  [[1.4, -1.5], [1.95, -1.2], [-0.7, -1.7]].forEach(([x, z], i) => { cyl(g, 0.13, 0.2, 1.8, '#e3d6c4', x, 0, z, 10); cyl(g, 0.15, 0.15, 0.2, '#c4382f', x, 1.5, z, 10); for (let k = 0; k < 3; k++) { const p = add(g, new T.IcosahedronGeometry(0.2, 0), new T.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: 0.8 }), x, 2, z); p.castShadow = false; smoke.push([p, x, (k + i * 0.4) / 3]); } });
  ['#e8743b', '#2f8fa0', '#f2bd3a', '#5b8f5a', '#e8743b'].forEach((c, i) => box(g, 0.55, 0.28, 0.32, c, 1.3 + (i % 3) * 0.6 - (i > 2 ? -0.3 : 0), i > 2 ? 0.28 : 0, 0));

  // 투자 탑: 나라마다 네 자리
  for (const id in lands) { stacks[id] = []; for (let c = 0; c < 4; c++) { const k = new T.Group(); k.position.set(-1.35 + c * 0.9, 0.63, 1.35); lands[id].add(k); const b = []; for (let i = 0; i < 12; i++) { const o = add(k, new T.CylinderGeometry(0.3, 0.32, 0.17, 8), m(TEAM[c], { roughness: 0.4 }), 0, 0.09 + i * 0.185, 0); o.scale.setScalar(0.001); b.push({ o, on: 0 }); } stacks[id].push(b); } }
  // 바닷길을 오가는 배
  [[['verd', 'nuri'], '#2f8fa0'], [['mirko', 'arkan'], '#e8743b'], [['sola', 'mirko'], '#4a4350'], [['coral', 'arkan'], '#f7f1e3'], [['nuri', 'sola'], '#e2483d']].forEach(([[a, b], c], i) => {
    const A = POS[a], B = POS[b], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), P = k => new T.Vector3(A[0] + dx * k - dz / L * Math.sin(k * Math.PI) * 1.6, 0.02, A[1] + dz * k + dx / L * Math.sin(k * Math.PI) * 1.6), path = new T.CatmullRomCurve3([0.27, 0.4, 0.5, 0.6, 0.73].map(P));
    const pts = path.getPoints(22); for (let k = 0; k < 22; k += 2) { const d = new T.Mesh(new T.SphereGeometry(0.07, 6, 4), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 })); d.position.copy(pts[k]).setY(0.12); scene.add(d); }
    const s = new T.Group(); box(s, 1.25, 0.26, 0.4, c, 0, 0, 0); box(s, 0.25, 0.4, 0.3, '#fff', -0.42, 0.26, 0); ['#f2bd3a', '#5b8f5a', '#3a7fc4'].forEach((q, k) => box(s, 0.24, 0.22, 0.3, q, -0.08 + k * 0.26, 0.26, 0)); scene.add(s); ships.push([s, path, i / 5]);
  });
  for (let i = 0; i < 7; i++) { const c = new T.Group(); [[0, 0, 0.8], [0.8, -0.1, 0.55], [-0.8, -0.1, 0.55]].forEach(([x, y, s]) => { const p = add(c, new T.IcosahedronGeometry(s, 1), m('#ffffff', { roughness: 1 }), x, y, 0); p.scale.y = 0.6; p.castShadow = p.receiveShadow = false; }); c.position.set(-26 + i * 8, 4.6, -13.5 - (i % 2) * 2.5); scene.add(c); clouds.push(c); }
}
function env() {
  sea = new T.Mesh(new T.PlaneGeometry(140, 140, 64, 64), new T.MeshStandardMaterial({ roughness: 0.35, metalness: 0.05, flatShading: true })); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.06; sea.receiveShadow = true; scene.add(sea);
  const p = new Float32Array(5400); for (let i = 0; i < 900; i++) { const x = Math.random() * 50 - 25, y = Math.random() * 22, z = Math.random() * 38 - 17; p.set([x, y, z, x - 0.12, y + 0.7, z], i * 6); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); rain = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#e5f1f7', transparent: true, opacity: 0 })); rain.visible = false; scene.add(rain);
}
const parse = k => { const q = MOODS[k] || MOODS.clear; return { sea: new T.Color(q.sea), low: new T.Color(q.low), sun: new T.Color(q.sun), si: q.si, amb: q.amb, glow: q.glow, at: new T.Vector3(...q.at), near: (q.fog || [48, 110])[0], far: (q.fog || [48, 110])[1], rain: q.rain || 0, wave: q.wave || 1 }; };
function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = w / h; cam.aspect = a; cam.fov = 28; cam.userData.d = Math.max(34, 58 / a); cam.updateProjectionMatrix(); }
const v = new T.Vector3();
function place() {
  const w = host.clientWidth, h = host.clientHeight, B = [];
  for (const k in labels) { v.set(POS[k][0], 0, POS[k][1] + 3.3).project(cam); const L = labels[k]; B.push({ L, x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, a: L.offsetWidth / 2 + 2, b: L.offsetHeight / 2 + 2 }); }
  for (let n = 0; n < 20; n++) { B.forEach((p, i) => B.slice(i + 1).forEach(q => { const ox = p.a + q.a - Math.abs(p.x - q.x), oy = p.b + q.b - Math.abs(p.y - q.y); if (ox <= 0 || oy <= 0) return; if (ox < oy) { const d = ox / 2 * (p.x < q.x ? 1 : -1); p.x -= d; q.x += d; } else { const d = oy / 2 * (p.y < q.y ? 1 : -1); p.y -= d; q.y += d; } })); B.forEach(p => { p.x = Math.max(p.a, Math.min(w - p.a, p.x)); p.y = Math.max(p.b, Math.min(h - p.b, p.y)); }); }
  B.forEach(p => { p.L.style.transform = `translate(${(p.x - p.a + 2).toFixed(1)}px,${(p.y - p.b + 2).toFixed(1)}px)`; });
}
function frame(now) {
  raf = 0; const t = now / 1000, dt = Math.min(0.05, t - t0 || 0.016), k = calm ? 1 : 1 - Math.exp(-dt * 2.2); t0 = t;
  ['sea', 'low', 'sun'].forEach(x => cur[x].lerp(goal[x], k)); cur.at.lerp(goal.at, k); ['si', 'amb', 'glow', 'near', 'far', 'rain', 'wave'].forEach(x => { cur[x] += (goal[x] - cur[x]) * k; });
  scene.background.copy(cur.low); scene.fog.color.copy(cur.low); scene.fog.near = cur.near; scene.fog.far = cur.far; sun.color.copy(cur.sun); sun.intensity = cur.si; sun.position.copy(cur.at); hemi.color.copy(cur.low); hemi.intensity = cur.amb; sea.material.color.copy(cur.sea); glow.forEach(g => { g.emissiveIntensity = 0.12 + cur.glow; }); rain.visible = cur.rain > 0.05; rain.material.opacity = Math.min(0.55, cur.rain * 0.3);
  const s = calm ? 0 : t, a = sea.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, (Math.sin(x * 0.55 + s * 0.9) + Math.cos(y * 0.7 + s * 0.7)) * 0.07 * cur.wave); } a.needsUpdate = true;
  if (!calm) {
    spin.forEach(([r, q]) => { r.rotation.z -= dt * q; }); clouds.forEach((c, i) => { c.position.x += dt * (0.3 + i * 0.03) * cur.wave; if (c.position.x > 30) c.position.x = -30; });
    smoke.forEach(([p, x, o]) => { const q = (t * 0.25 + o) % 1; p.position.set(x + q * 0.5, 1.95 + q * 1.3, p.position.z); p.scale.setScalar(0.5 + q); p.material.opacity = 0.75 * (1 - q); });
    if (rain.visible) { const p = rain.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { let y = p.getY(i) - dt * 19; if (y < 0) y += 22; p.setY(i, y); p.setY(i + 1, y + 0.7); } p.needsUpdate = true; }
  }
  ships.forEach(([o, path, q]) => { const u = (s * 0.035 + q) % 2, f = u < 1 ? u : 2 - u; path.getPointAt(f, o.position); path.getTangentAt(f, v); if (u >= 1) v.negate(); o.rotation.y = Math.atan2(-v.z, v.x); o.position.y = Math.sin(s * 1.2 + q * 9) * 0.05 * cur.wave; });
  for (const id in stacks) { stacks[id].forEach(b => b.forEach((c, i) => { const q = c.on ? 1 : 0.001, x = c.o.scale.x; c.o.scale.setScalar(calm ? q : x + (q - x) * Math.min(1, dt * (10 - i * 0.4))); c.o.visible = c.o.scale.x > 0.02; })); const r = rings[id]; r.o.material.opacity = r.on ? 0.65 + (calm ? 0 : Math.sin(t * 4) * 0.25) : 0; r.o.visible = !!r.on; }
  const d = cam.userData.d, w = calm ? 0 : Math.sin(t * 0.15) * 0.05; cam.position.set(Math.sin(w) * d * 0.72, d * 0.69, Math.cos(w) * d * 0.72); cam.lookAt(0, 0, 0.4); cam.updateMatrixWorld(); renderer.render(scene, cam); place(); kick();
}
function kick() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
function init(el, list, onPick) {
  host = el; renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1; renderer.domElement.setAttribute('aria-hidden', 'true'); el.prepend(renderer.domElement);
  scene = new T.Scene(); scene.background = new T.Color('#d8f1f0'); scene.fog = new T.Fog('#fff', 48, 110); cam = new T.PerspectiveCamera(28, 2, 1, 260); hemi = new T.HemisphereLight('#fff', '#6d7f6a', 1); scene.add(hemi);
  sun = new T.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 16, bottom: -16, near: 1, far: 75 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; scene.add(sun);
  env(); build(); cur = parse('clear'); goal = parse('clear');
  list.forEach(l => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.onclick = () => onPick(l.id); el.append(b); labels[l.id] = b; });
  new ResizeObserver(() => { size(); kick(); }).observe(el); new IntersectionObserver(e => { visible = e[0].isIntersecting; kick(); }).observe(el); document.addEventListener('visibilitychange', kick); size(); kick();
}
window.GLOBE = {
  init, mood(k) { goal = parse(k); kick(); },
  update({ own, text, ring }) { for (const id in stacks) { stacks[id].forEach((b, c) => b.forEach((x, i) => { x.on = i < ((own[c] || {})[id] || 0); })); labels[id].innerHTML = text[id]; const r = ring && ring[id]; rings[id].on = !!r; if (r) rings[id].o.material.color.set(r); } kick(); },
};
window.dispatchEvent(new Event('globe-ready'));
