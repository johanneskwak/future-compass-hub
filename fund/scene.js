// 항구 도시 3D 장면. 종목마다 건물이 하나씩 있고, 넣은 돈만큼 옆에 금화가 쌓인다.
import * as T from './three.module.min.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOODS = {
  clear: { sky: '#8fd0e6', low: '#e9f5ee', sun: '#fff2d6', si: 3.1, amb: 1.25, sea: '#1b8a9a', glow: 0.1, sunAt: [16, 26, 14] },
  dawn: { sky: '#f3a684', low: '#ffe6c2', sun: '#ffc48a', si: 3.2, amb: 1.05, sea: '#2f8fa0', glow: 0.5, sunAt: [24, 12, 10] },
  dusk: { sky: '#5d4a7d', low: '#f08a63', sun: '#ff9a62', si: 2.6, amb: 0.95, sea: '#27577f', glow: 1.2, sunAt: [-24, 10, 12] },
  night: { sky: '#101c3d', low: '#2c4a78', sun: '#a9c4ff', si: 2.4, amb: 2.2, sea: '#2a6aa0', glow: 2.4, sunAt: [-12, 24, 10] },
  fog: { sky: '#b9c6c8', low: '#dfe5e1', sun: '#ffffff', si: 1.3, amb: 1.5, sea: '#5f8f97', glow: 0.7, sunAt: [8, 26, 12], fog: [30, 78] },
  rain: { sky: '#64808f', low: '#a9bcc0', sun: '#dbe8ef', si: 1.2, amb: 1.2, sea: '#2d6577', glow: 1.2, sunAt: [8, 26, 12], rain: 1 },
  storm: { sky: '#2c3747', low: '#66778a', sun: '#c4d3e6', si: 1.9, amb: 2, sea: '#3a7a94', glow: 1.9, sunAt: [-8, 26, 10], rain: 2, wave: 2.4 },
};
let renderer, scene, cam, sun, hemi, sea, sky, rain, host, labels = {}, spots = {}, coins = {}, glow = [], spin = [], bob = [], clouds = [], cur, goal, raf = 0, visible = true, t0 = 0;
const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, flatShading: true, ...o });
const mat = {};
const m = (c, o) => mat[c + JSON.stringify(o || '')] ||= M(c, o);
function add(g, geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const o = new T.Mesh(geo, material); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
const box = (g, w, h, d, c, x, y, z, ry = 0, o) => add(g, new T.BoxGeometry(w, h, d), m(c, o), x, y + h / 2, z, 0, ry);
const cyl = (g, a, b, h, c, x, y, z, s = 16, o) => add(g, new T.CylinderGeometry(a, b, h, s), m(c, o), x, y + h / 2, z);
function lit(g, w, h, d, x, y, z, c = '#ffd98a', ry = 0) { const k = new T.MeshStandardMaterial({ color: '#33485c', emissive: c, emissiveIntensity: 0.3, roughness: 0.3 }); glow.push(k); const o = add(g, new T.BoxGeometry(w, h, d), k, x, y, z, 0, ry); o.castShadow = false; return o; }
function tree(g, x, z, s = 1, y = 0) { cyl(g, 0.07 * s, 0.1 * s, 0.4 * s, '#76533a', x, y, z, 6); add(g, new T.IcosahedronGeometry(0.42 * s, 0), m(['#3f8f5f', '#5aa564', '#2f7a5a'][Math.floor(Math.abs(x * 7 + z * 3)) % 3]), x, y + 0.72 * s, z, 0, x); }
function group(id, x, z, y = 0.9) { const g = new T.Group(); g.position.set(x, y, z); scene.add(g); spots[id] = g; return g; }
function gable(g, w, h, d, c, x, y, z, ry = 0) { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); const geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2); return add(g, geo, m(c), x, y, z, 0, ry); }

function build() {
  // 섬: 모래, 풀밭, 광장
  const land = (r, h, c, y, seg = 40, k = 0) => { const s = new T.Shape(); for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, q = r * (1 + 0.05 * Math.sin(a * 3 + 1) + 0.035 * Math.sin(a * 5) + k); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q * 1.28, Math.sin(a) * q); } const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.2, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); return add(scene, g, m(c), 0, y, 0); };
  land(10.4, 0.5, '#e6cf9c', -0.35); land(9.7, 0.45, '#7fb86c', 0.25);
  const road = m('#d8d2c2');
  add(scene, new T.TorusGeometry(4.6, 0.42, 4, 60), road, 0, 0.9, 0.3, Math.PI / 2).scale.set(1.45, 0.92, 0.12);
  add(scene, new T.CylinderGeometry(2.1, 2.1, 0.1, 40), m('#efe6d2'), 0, 0.93, 0.3);
  // 광장의 펀드 회사
  const hq = new T.Group(); hq.position.set(0, 0.95, 0.3); scene.add(hq);
  cyl(hq, 1.05, 1.15, 0.35, '#cfc5ae', 0, 0, 0, 8);
  for (let i = 0; i < 5; i++) { const w = 1.5 - i * 0.12; box(hq, w, 0.72, w, i % 2 ? '#1f5b66' : '#26717c', 0, 0.35 + i * 0.78, 0, i * 0.13); lit(hq, w + 0.03, 0.34, w * 0.8, 0, 0.72 + i * 0.78, 0, '#ffe2a0', i * 0.13); lit(hq, w * 0.8, 0.34, w + 0.03, 0, 0.72 + i * 0.78, 0, '#ffe2a0', i * 0.13); }
  add(hq, new T.ConeGeometry(0.62, 1.1, 4), m('#e2643f'), 0, 4.8, 0, 0, 0.9); cyl(hq, 0.03, 0.03, 0.9, '#f5efe0', 0, 5.2, 0, 6);

  // 나라 채권: 기둥이 있는 금고 건물
  let g = group('bond', -3.1, -5.2);
  box(g, 3.6, 0.3, 2.4, '#d9d0bd', 0, 0, 0); box(g, 3.2, 0.2, 2.1, '#e8e0cf', 0, 0.3, 0); box(g, 2.7, 1.5, 1.5, '#f2ebdc', 0, 0.5, -0.15);
  for (let i = 0; i < 6; i++) cyl(g, 0.13, 0.15, 1.45, '#fbf6ea', -1.3 + i * 0.52, 0.5, 0.82, 10);
  box(g, 3.1, 0.22, 2.05, '#e8e0cf', 0, 1.95, 0); gable(g, 3.1, 0.7, 0.4, '#d9d0bd', 0, 2.17, 0.75);
  add(g, new T.SphereGeometry(0.85, 20, 10, 0, 6.3, 0, 1.57), m('#4f9c8c'), 0, 2.15, -0.2); cyl(g, 0.12, 0.16, 0.4, '#f0c14b', 0, 2.95, -0.2, 8, { metalness: 0.6, roughness: 0.3 });
  lit(g, 0.5, 1, 0.06, 0, 1.05, 0.63);

  // 식품: 온실, 가게, 밭
  g = group('food', -7.6, 1.5);
  const glass = new T.MeshStandardMaterial({ color: '#c8f0e4', transparent: true, opacity: 0.55, roughness: 0.1, side: T.DoubleSide });
  for (let i = 0; i < 2; i++) { add(g, new T.CylinderGeometry(0.75, 0.75, 2.6, 16, 1, false, 0, Math.PI), glass, -0.9 + i * 1.65, 0.05, -1.1, Math.PI / 2, 0, Math.PI / 2 * 0).rotation.set(-Math.PI / 2, Math.PI / 2, 0); for (let j = 0; j < 4; j++) add(g, new T.IcosahedronGeometry(0.22, 0), m('#4fa35a'), -0.9 + i * 1.65, 0.25, -2 + j * 0.6); }
  box(g, 2.2, 1.1, 1.3, '#f4e3c0', 0.1, 0, 1.2); for (let i = 0; i < 6; i++) box(g, 0.38, 0.08, 0.7, i % 2 ? '#fff7e6' : '#d9533c', -0.85 + i * 0.38, 0.92, 2.05).rotation.x = 0.35;
  gable(g, 1.6, 0.7, 2.4, '#c9573d', 0.1, 1.1, 1.2, Math.PI / 2); lit(g, 1.7, 0.42, 0.05, 0.1, 0.62, 1.87);
  for (let i = 0; i < 3; i++) box(g, 0.45, 0.28, 0.35, ['#e98b3a', '#7cb34a', '#d94b4b'][i], -0.6 + i * 0.6, 0, 2.55);

  // 금: 산과 광산
  g = group('gold', -7.2, -3.4);
  const rock = (r, h, x, z, c) => { const q = add(g, new T.ConeGeometry(r, h, 7), m(c), x, h / 2 - 0.1, z, 0, x); return q; };
  rock(1.9, 3.7, -0.3, -0.7, '#7c7f86'); rock(1.35, 2.5, 1.2, -0.3, '#8b8d92'); rock(1.2, 2, -1.6, 0.3, '#6e727b');
  add(g, new T.ConeGeometry(0.62, 1.15, 7), m('#f5f7f6'), -0.3, 3.1, -0.7, 0, -0.3);
  box(g, 0.95, 0.95, 0.3, '#5a4030', 0.35, 0, 0.95); box(g, 0.65, 0.75, 0.34, '#15181d', 0.35, 0, 0.96);
  for (let i = 0; i < 7; i++) add(g, new T.DodecahedronGeometry(0.16 + 0.04 * (i % 3), 0), m('#f2bd3a', { metalness: 0.75, roughness: 0.25 }), 0.9 + (i % 3) * 0.28, 0.12 + Math.floor(i / 3) * 0.2, 1.45 + (i % 2) * 0.24, i, i);
  box(g, 0.1, 0.06, 1.8, '#4a4d55', 0.15, 0.02, 1.9); box(g, 0.1, 0.06, 1.8, '#4a4d55', 0.55, 0.02, 1.9);

  // 조선: 부두, 배, 크레인
  g = group('ship', 5.7, 4.9, 0.6);
  box(g, 5.6, 0.45, 1.5, '#b9b2a4', 0, 0, -0.7);
  const hull = new T.Shape(); hull.moveTo(-2.3, 0.75); hull.lineTo(-2, 0); hull.lineTo(1.9, 0); hull.lineTo(2.7, 0.85); hull.closePath();
  const hg = new T.ExtrudeGeometry(hull, { depth: 1.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.12, bevelSegments: 1 });
  const boat = new T.Group(); boat.position.set(0, -0.35, 0.65); g.add(boat); bob.push([boat, -0.35, 0]);
  add(boat, hg, m('#c8412f'), 0, 0, 0); box(boat, 4.3, 0.12, 1.2, '#f2e8d4', 0.05, 0.78, 0.62); box(boat, 0.85, 1.05, 1, '#fbf7ec', -1.5, 0.9, 0.62); lit(boat, 0.9, 0.2, 0.9, -1.5, 1.7, 0.62); cyl(boat, 0.17, 0.2, 0.6, '#1f5b66', -1.7, 1.95, 0.62, 10);
  ['#e98b3a', '#2f8fa0', '#f2bd3a', '#4f9c8c', '#d9533c', '#f2e8d4'].forEach((c, i) => box(boat, 0.7, 0.36, 0.95, c, -0.45 + (i % 3) * 0.8, 0.9 + Math.floor(i / 3) * 0.37, 0.62));
  const cr = new T.Group(); cr.position.set(1.1, 0.45, -0.7); g.add(cr);
  [[-0.7, -0.45], [0.7, -0.45], [-0.7, 0.45], [0.7, 0.45]].forEach(([x, z]) => box(cr, 0.16, 3, 0.16, '#f0a52b', x, 0, z)); box(cr, 1.7, 0.2, 1.1, '#f0a52b', 0, 2.9, 0); box(cr, 0.26, 0.24, 4, '#f7bd4c', 0, 3.1, 0.9); box(cr, 0.6, 0.45, 0.6, '#1f5b66', 0, 3.1, -0.4); box(cr, 0.03, 1, 0.03, '#333', 0, 2.1, 2.2);

  // 에너지: 풍력발전기와 저장 탱크
  g = group('energy', 7.3, -1.2);
  [[-0.6, -1.7, 4], [1.2, -0.7, 3.4]].forEach(([x, z, h], i) => { cyl(g, 0.07, 0.16, h, '#f7f7f2', x, 0, z, 10); const r = new T.Group(); r.position.set(x, h, z + 0.22); g.add(r); add(r, new T.SphereGeometry(0.15, 10, 8), m('#f7f7f2')); for (let k = 0; k < 3; k++) { const b = new T.Group(); b.rotation.z = k * Math.PI * 2 / 3; r.add(b); add(b, new T.BoxGeometry(0.17, 1.5, 0.05), m('#ffffff'), 0, 0.8, 0); } spin.push([r, 1.1 + i * 0.3]); });
  [[-1, 0.7], [0.1, 1]].forEach(([x, z]) => { cyl(g, 0.6, 0.6, 0.95, '#f2ebdc', x, 0, z, 20); cyl(g, 0.62, 0.62, 0.16, '#e2643f', x, 0.55, z, 20); add(g, new T.SphereGeometry(0.6, 20, 8, 0, 6.3, 0, 1.57), m('#e8e0cf'), x, 0.95, z).scale.y = 0.35; });
  cyl(g, 0.16, 0.22, 2.3, '#c9b8a0', 1.2, 0, 0.8, 10); cyl(g, 0.18, 0.18, 0.3, '#d9533c', 1.2, 1.95, 0.8, 10); box(g, 2.4, 0.09, 0.09, '#8b8d92', 0.1, 0.35, 0.1);

  // 반도체: 유리 공장
  g = group('chip', 3.2, -5.3);
  box(g, 3.8, 0.16, 2.6, '#d3dadb', 0, 0, 0); box(g, 2.5, 1.35, 1.7, '#eef3f2', -0.4, 0.16, -0.2); box(g, 1.1, 2.3, 1.2, '#dfe8e8', 1.2, 0.16, -0.4);
  [0.55, 0.95, 1.3].forEach(y => lit(g, 2.56, 0.12, 1.76, -0.4, y, -0.2, '#5fe3ff')); [0.6, 1.1, 1.6, 2.1].forEach(y => lit(g, 1.15, 0.16, 1.25, 1.2, y, -0.4, '#5fe3ff'));
  box(g, 0.9, 0.12, 0.9, '#1c3f4a', -0.4, 1.51, -0.2); box(g, 0.5, 0.1, 0.5, '#f2bd3a', -0.4, 1.63, -0.2, 0, { metalness: 0.6, roughness: 0.3 }); for (let i = 0; i < 4; i++) { box(g, 0.05, 0.05, 1.25, '#f2bd3a', -0.67 + i * 0.18, 1.52, -0.2); box(g, 1.25, 0.05, 0.05, '#f2bd3a', -0.4, 1.52, -0.47 + i * 0.18); }

  // 집과 나무
  const roofs = ['#d9533c', '#e98b3a', '#2f7f8a', '#8a4f6d'];
  [[-3.6, 3.9], [-2.4, 4.7], [-1, 5.3], [-4.7, 5], [-3.2, 6], [0.6, 6], [-1.9, 6.8], [1.6, 7.1], [4.3, 1.9], [5.1, 2.7], [-4.3, -2], [3.9, -2.3], [-0.2, 7.6], [2.1, 5.1]].forEach(([x, z], i) => { const h = 0.7 + (i % 3) * 0.22, k = new T.Group(); k.position.set(x, 0.9, z); k.rotation.y = (i % 5 - 2) * 0.14; scene.add(k); box(k, 0.85, h, 0.75, ['#fbf3e2', '#f1dfc0', '#e8ede6'][i % 3], 0, 0, 0); gable(k, 1.05, 0.5, 0.9, roofs[i % 4], 0, h, 0); lit(k, 0.22, 0.24, 0.04, -0.18, h * 0.55, 0.38); lit(k, 0.22, 0.24, 0.04, 0.2, h * 0.55, 0.38); });
  for (let i = 0; i < 74; i++) { const a = i * 2.399, r = 4.4 + (i * 1.37 % 5), x = Math.cos(a) * r * 1.22, z = Math.sin(a) * r * 0.95; if (Object.values(spots).some(s => Math.abs(s.position.x - x) < 2.5 && Math.abs(s.position.z - z) < 2.9)) continue; tree(scene, x, z, 0.75 + (i % 4) * 0.16, 0.9); }
  // 등대와 작은 배
  const lh = new T.Group(); lh.position.set(-11.6, 0.1, 6.2); scene.add(lh); add(lh, new T.DodecahedronGeometry(1.3, 0), m('#8b8d92'), 0, 0, 0).scale.y = 0.5; for (let i = 0; i < 4; i++) cyl(lh, 0.36 - i * 0.04, 0.4 - i * 0.04, 0.7, i % 2 ? '#d9533c' : '#fbf6ea', 0, 0.5 + i * 0.7, 0, 14); lit(lh, 0.36, 0.36, 0.36, 0, 3.5, 0); add(lh, new T.ConeGeometry(0.36, 0.4, 12), m('#d9533c'), 0, 3.9, 0);
  [[-4.5, 11.6, 0.5], [10.5, 9.2, -0.6], [-13.8, -1.5, 1.4], [14.2, 2.5, 2.2]].forEach(([x, z, r], i) => { const b = new T.Group(); b.position.set(x, 0, z); b.rotation.y = r; scene.add(b); box(b, 1.2, 0.28, 0.5, '#fbf6ea', 0, 0, 0); cyl(b, 0.03, 0.03, 1.5, '#76533a', 0, 0.2, 0, 6); const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.75, 0); s.lineTo(0, 1.25); add(b, new T.ShapeGeometry(s), m(['#e2643f', '#f2bd3a', '#fbf6ea', '#4f9c8c'][i], { side: T.DoubleSide }), 0.05, 0.42, 0); bob.push([b, 0.02, i]); });
  for (let i = 0; i < 6; i++) { const c = new T.Group(); [[0, 0, 1], [1, -0.1, 0.72], [-1, -0.12, 0.7], [0.4, 0.4, 0.66]].forEach(([x, y, s]) => { const p = add(c, new T.IcosahedronGeometry(s, 1), m('#ffffff', { roughness: 1 }), x, y, 0); p.scale.y = 0.62; p.castShadow = p.receiveShadow = false; }); c.position.set(-22 + i * 9, 8.4 + (i % 3) * 1.1, -10 - (i % 2) * 4); scene.add(c); clouds.push(c); }
  // 금화 더미 자리
  const at = { bond: [2.35, 0, 1.1], food: [1.9, 0, 0.2], gold: [-0.7, 0, 1.75], ship: [-1.9, 0.45, -0.95], energy: [-1.75, 0, 1.75], chip: [-2.4, 0, 1.1] };
  const cg = new T.CylinderGeometry(0.44, 0.44, 0.15, 24), cm = m('#f6c343', { metalness: 0.65, roughness: 0.28, flatShading: false });
  for (const k in at) { coins[k] = []; for (let i = 0; i < 10; i++) { const o = new T.Mesh(cg, cm); o.castShadow = true; o.position.set(at[k][0] + Math.sin(i * 2.1) * 0.05, at[k][1] + 0.1 + i * 0.175, at[k][2] + Math.cos(i * 1.7) * 0.05); o.scale.setScalar(0.001); spots[k].add(o); coins[k].push({ o, on: 0 }); } }
}
function env() {
  sea = new T.Mesh(new T.PlaneGeometry(130, 130, 70, 70), new T.MeshStandardMaterial({ color: '#1b8a9a', roughness: 0.32, metalness: 0.1, flatShading: true })); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.05; sea.receiveShadow = true; scene.add(sea);
  sky = new T.Mesh(new T.SphereGeometry(90, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.05,.42,h)),1.);\n#include <colorspace_fragment>\n}' })); scene.add(sky);
  const p = new Float32Array(900 * 6); for (let i = 0; i < 900; i++) { const x = Math.random() * 44 - 22, y = Math.random() * 24, z = Math.random() * 36 - 16; p.set([x, y, z, x - 0.12, y + 0.7, z], i * 6); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); rain = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#d5e8f2', transparent: true, opacity: 0 })); rain.visible = false; scene.add(rain);
}
const parse = k => { const q = MOODS[k] || MOODS.clear; return { sky: new T.Color(q.sky), low: new T.Color(q.low), sun: new T.Color(q.sun), sea: new T.Color(q.sea), si: q.si, amb: q.amb, glow: q.glow, at: new T.Vector3(...q.sunAt), near: (q.fog || [55, 130])[0], far: (q.fog || [55, 130])[1], rain: q.rain || 0, wave: q.wave || 1 }; };
function mix(k) { ['sky', 'low', 'sun', 'sea'].forEach(x => cur[x].lerp(goal[x], k)); cur.at.lerp(goal.at, k); ['si', 'amb', 'glow', 'near', 'far', 'rain', 'wave'].forEach(x => { cur[x] += (goal[x] - cur[x]) * k; }); }
function paint() {
  sky.material.uniforms.a.value.copy(cur.sky); sky.material.uniforms.b.value.copy(cur.low); scene.fog.color.copy(cur.low); scene.fog.near = cur.near; scene.fog.far = cur.far;
  sun.color.copy(cur.sun); sun.intensity = cur.si; sun.position.copy(cur.at); hemi.color.copy(cur.low); hemi.groundColor.set('#6d7f6a'); hemi.intensity = cur.amb; sea.material.color.copy(cur.sea); glow.forEach(g => { g.emissiveIntensity = 0.12 + cur.glow; });
  rain.visible = cur.rain > 0.05; rain.material.opacity = Math.min(0.55, cur.rain * 0.32);
}
function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; const a = w / h; cam.fov = a < 1.05 ? 46 : a < 1.5 ? 34 : 27; cam.userData.d = a < 1.05 ? 34 : a < 1.5 ? 37 : 37; cam.updateProjectionMatrix(); }
const v = new T.Vector3();
function place() {
  const w = host.clientWidth, h = host.clientHeight, up = { gold: 4.2, bond: 4, chip: 3, energy: 5, ship: 4.6, food: 2.6 }, hudH = document.getElementById('hud').offsetHeight + 24, B = [];
  for (const k in labels) { v.copy(spots[k].position); v.y += up[k]; v.project(cam); const L = labels[k]; B.push({ L, x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, a: L.offsetWidth / 2 + 3, b: L.offsetHeight / 2 + 3 }); }
  // 이름표가 겹치면 덜 겹친 방향으로 서로 밀어낸다.
  for (let n = 0; n < 30; n++) {
    B.forEach((p, i) => B.slice(i + 1).forEach(q => { const ox = p.a + q.a - Math.abs(p.x - q.x), oy = p.b + q.b - Math.abs(p.y - q.y); if (ox <= 0 || oy <= 0) return; if (ox < oy) { const d = ox / 2 * (p.x < q.x ? 1 : -1); p.x -= d; q.x += d; } else { const d = oy / 2 * (p.y < q.y ? 1 : -1); p.y -= d; q.y += d; } }));
    B.forEach(p => { p.x = Math.max(p.a, Math.min(w - p.a, p.x)); p.y = Math.max(p.b, Math.min(h - hudH - p.b, p.y)); });
  }
  B.forEach(p => { p.L.style.transform = `translate(${(p.x - p.a + 3).toFixed(1)}px,${(p.y - p.b + 3).toFixed(1)}px)`; });
}
function frame(now) {
  raf = 0; const t = now / 1000, dt = Math.min(0.05, t - t0 || 0.016); t0 = t;
  mix(calm ? 1 : 1 - Math.exp(-dt * 2.2)); paint();
  const a = sea.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, (Math.sin(x * 0.55 + t * 0.9) + Math.cos(y * 0.7 + t * 0.7)) * 0.075 * cur.wave); } a.needsUpdate = true;
  spin.forEach(([r, s]) => { r.rotation.z -= dt * s * (0.7 + cur.wave * 0.6); }); bob.forEach(([b, y, p]) => { b.position.y = y + Math.sin(t * 1.1 + p) * 0.06 * cur.wave; b.rotation.z = Math.sin(t * 0.8 + p) * 0.018 * cur.wave; });
  clouds.forEach((c, i) => { c.position.x += dt * (0.25 + i * 0.03) * cur.wave; if (c.position.x > 30) c.position.x = -30; });
  if (rain.visible) { const p = rain.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { let y = p.getY(i) - dt * 19; if (y < 0) y += 24; p.setY(i, y); p.setY(i + 1, y + 0.7); } p.needsUpdate = true; }
  for (const k in coins) coins[k].forEach((c, i) => { const s = c.o.scale.x, q = c.on ? 1 : 0.001; c.o.scale.setScalar(calm ? q : s + (q - s) * Math.min(1, dt * (9 - i * 0.4))); c.o.visible = c.o.scale.x > 0.02; });
  const sw = calm ? 0 : Math.sin(t * 0.12) * 0.13, d = cam.userData.d; cam.position.set(Math.sin(0.16 + sw) * d * 0.83, d * 0.56, Math.cos(0.16 + sw) * d * 0.83); cam.lookAt(0, 0.7, 1);
  cam.updateMatrixWorld(); renderer.render(scene, cam); place(); kick();
}
function kick() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
function init(el, names, onPick) {
  host = el; renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.domElement.setAttribute('aria-hidden', 'true'); el.prepend(renderer.domElement);
  scene = new T.Scene(); scene.fog = new T.Fog('#fff', 55, 130); cam = new T.PerspectiveCamera(27, 2, 1, 200); hemi = new T.HemisphereLight('#fff', '#687', 1); scene.add(hemi);
  sun = new T.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 70 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; scene.add(sun);
  env(); build(); cur = parse('clear'); goal = parse('clear');
  names.forEach(a => { const b = document.createElement('button'); b.className = 'tag'; b.type = 'button'; b.onclick = () => onPick(a.id); el.append(b); labels[a.id] = b; });
  new ResizeObserver(() => { size(); kick(); }).observe(el); new IntersectionObserver(e => { visible = e[0].isIntersecting; kick(); }).observe(el); document.addEventListener('visibilitychange', kick); size(); kick();
}
window.CITY = {
  init, mood(k) { goal = parse(k); kick(); },
  update(w, ret, names) { names.forEach(a => { coins[a.id].forEach((c, i) => { c.on = i < Math.round(w[a.id] / 5); }); const r = ret && ret[a.id]; labels[a.id].innerHTML = `${a.n} <b>${w[a.id]}%</b>${ret ? `<i class="${r >= 0 ? 'up' : 'down'}">${r >= 0 ? '▲' : '▼'}${Math.abs(r).toFixed(1)}</i>` : ''}`; }); kick(); },
};
window.dispatchEvent(new Event('city-ready'));
