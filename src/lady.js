// 여자 캐릭터가 함께 쓰는 얼굴. 머리뼈(B.Head)에 붙인다. 머리 모양은 캐릭터마다 따로 얹는다
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// 얼굴: 작고 갸름하게 따로 빚는다. 높이마다 [y, 너비 절반, 앞, 뒤], 코는 그 위에 얹는다. 법선은 둥근 공에 가깝게 눌러 그늘이 한 줄로 떨어진다. uv.x 가 1 이면 귀와 목(맨살), uv.y 는 늘 1(이 얼굴이라는 표시)
const FACE = [[1.584, .012, .084, .056], [1.592, .024, .096, .038], [1.604, .036, .101, .02], [1.62, .05, .102, -.008], [1.64, .063, .102, -.045], [1.665, .073, .103, -.08], [1.69, .078, .103, -.097], [1.72, .08, .106, -.104], [1.755, .08, .104, -.104], [1.79, .07, .088, -.09], [1.815, .048, .06, -.062], [1.83, .004, .002, -.004]];
export const face = () => { const P = [], N = [], U = [], I = [], row = y => { let i = 0; while (i < FACE.length - 2 && y > FACE[i + 1][0]) i++; const a = FACE[i], b = FACE[i + 1], t = (y - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(k => mix(a[k], b[k], t)); }, grid = (n, m, f) => { const o = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const [p, q, u] = f(j / n, i / m * 6.28319); P.push(...p); q.normalize(); N.push(q.x, q.y, q.z); U.push(u, 1); if (j < n && i < m) { const k = o + j * (m + 1) + i; I.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); } } };
  grid(44, 40, (t, a) => { const y = mix(1.584, 1.83, t), [w, f, b] = row(y), c = (f + b) / 2 * .5, s = Math.cos(a), x = w * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .9, z = c + (s > 0 ? (f - c) * s ** .72 : (c - b) * s), nose = s > 0 ? .021 * Math.exp(-((x / .0105) ** 2)) * sm(1.642, 1.653, y) * (1 - sm(1.655, 1.698, y)) : 0; return [[x, y, z + nose], V(x / .07, (y - 1.68) * 4, (z + .01) / .1), 0]; });
  grid(6, 14, (t, a) => { const y = mix(1.44, 1.66, t), r = mix(.05, .041, sm(0, .5, t)); return [[Math.sin(a) * r, y, -.022 + .012 * t + Math.cos(a) * r * 1.08], V(Math.sin(a), -.35, Math.cos(a)), 1]; });
  for (const e of [-1, 1]) grid(6, 8, (t, a) => { const p = t * 3.1416, x = Math.sin(p) * Math.cos(a), y = Math.cos(p), z = -Math.sin(p) * Math.sin(a); return [[e * .08 + x * .009, 1.677 + y * .021, -.012 + z * .013], V(x + e, y, z), 1]; });
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setAttribute('rest', new THREE.Float32BufferAttribute(P.slice(), 3)); q.setIndex(I); return q; };
// 그리기. uMake = [눈동자, 입술, 눈두덩, 머리카락] 의 색 번호. 낮은 살 151~153, 입술 154(밝음)·155(어두움), 눈동자 156, 눈두덩 157
export const PAINT = `float lady(float sh,float s1){ float ax=abs(vR.x), sd=sign(vR.x), hair=uMake.w>1.5?uMake.w+sh:min(1.,s1), tone=sh>.5?152.:151.; if(vUv.x>.5) return tone; vec2 e=vec2(ax-.036,vR.y-1.681);
  if(vR.y>1.762||(vR.z<.0&&vR.y>1.65)) return hair; if(vR.z<=.03) return tone;
  if(length((vec2(ax,vR.y)-vec2(.05,1.654))*vec2(.8,1.5))<.0115) tone=153.;
  if(vR.y<1.652&&vR.y>1.644&&ax<.008) tone=151.;
  if(ax<.0145-abs(vR.y-1.624)*.7&&abs(vR.y-1.624)<.0075) tone=uMake.y+(vR.y>1.6255?1.:0.);
  float ex=abs(e.x), up=.0105-(ex/.021)*(ex/.021)*.006+max(0.,e.x)*.1;
  if(ex<.019&&e.y<up&&e.y>-.0095+ex*.25) tone=ex<.0105?(e.y>.001||ex<.004?0.:uMake.x):5.;
  if(e.x*sd>.001&&e.x*sd<.007&&e.y>.001&&e.y<.007) tone=5.;
  if(e.x>-.021&&e.x<.027&&e.y>=up-.001&&e.y<up+.0075) tone=0.; else if(e.x>-.016&&e.x<.027&&e.y>=up&&e.y<up+.0135) tone=uMake.z;
  if(abs(e.y-.034+abs(e.x-.004)*.22)<.0036&&e.x>-.02&&e.x<.026) tone=uMake.w>1.5?2.:0.;
  return tone; }`;
// 화장: 캐릭터마다 이 한 줄만 바꾼다
export const MAKE = { base: [156, 154, 157, 0], white: [76, 154, 157, 2] };
