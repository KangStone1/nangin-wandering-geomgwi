// 여자 캐릭터가 함께 쓰는 얼굴. 머리뼈(B.Head)에 붙인다. 머리 모양은 캐릭터마다 따로 얹는다
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// 얼굴: 작고 갸름하게 따로 빚는다. 높이마다 [y, 너비 절반, 앞, 뒤], 코는 그 위에 얹는다. 법선은 둥근 공에 가깝게 눌러 그늘이 한 줄로 떨어진다. uv.x 가 1 이면 귀와 목(맨살), uv.y 는 늘 1(이 얼굴이라는 표시)
const FACE = [[1.58, .014, .082, .05], [1.588, .03, .095, .034], [1.6, .044, .101, .016], [1.617, .057, .103, -.012], [1.64, .068, .103, -.048], [1.665, .075, .103, -.08], [1.69, .078, .102, -.097], [1.72, .079, .105, -.104], [1.755, .078, .102, -.104], [1.79, .068, .086, -.09], [1.815, .046, .058, -.062], [1.83, .004, .002, -.004]];
export const face = () => { const P = [], N = [], U = [], I = [], row = y => { let i = 0; while (i < FACE.length - 2 && y > FACE[i + 1][0]) i++; const a = FACE[i], b = FACE[i + 1], t = (y - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(k => mix(a[k], b[k], t)); }, grid = (n, m, f) => { const o = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const [p, q, u] = f(j / n, i / m * 6.28319); P.push(...p); q.normalize(); N.push(q.x, q.y, q.z); U.push(u, 1); if (j < n && i < m) { const k = o + j * (m + 1) + i; I.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); } } };
  grid(44, 40, (t, a) => { const y = mix(1.58, 1.83, t), [w, f, b] = row(y), c = (f + b) / 2 * .5, s = Math.cos(a), x = w * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .9, z = c + (s > 0 ? (f - c) * s ** .72 : (c - b) * s), nose = s > 0 ? .0145 * Math.exp(-((x / .012) ** 2)) * sm(1.638, 1.654, y) * (1 - sm(1.652, 1.7, y)) : 0; return [[x, y, z + nose], V(x / .07, (y - 1.68) * 4, (z + .01) / .1), 0]; });
  grid(6, 14, (t, a) => { const y = mix(1.44, 1.66, t), r = mix(.05, .041, sm(0, .5, t)); return [[Math.sin(a) * r, y, -.022 + .012 * t + Math.cos(a) * r * 1.08], V(Math.sin(a), -.35, Math.cos(a)), 1]; });
  for (const e of [-1, 1]) grid(6, 8, (t, a) => { const p = t * 3.1416, x = Math.sin(p) * Math.cos(a), y = Math.cos(p), z = -Math.sin(p) * Math.sin(a); return [[e * .08 + x * .009, 1.677 + y * .021, -.012 + z * .013], V(x + e, y, z), 1]; });
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setAttribute('rest', new THREE.Float32BufferAttribute(P.slice(), 3)); q.setIndex(I); return q; };
// 그리기. uMake = [눈동자, 입술, 눈두덩, 머리카락] 의 색 번호. 살 151 그늘 152 바탕 153 홍조 161 윤기, 입술 154(밝음)·155(어두움), 눈동자 156, 머리 157~159, 눈두덩 160
export const PAINT = `float lady(float sh,float s1){ float ax=abs(vR.x), sd=sign(vR.x), y=vR.y, hair=uMake.w+sh, tone=sh>.5?152.:151.; if(vUv.x>.5) return tone; vec2 e=vec2(ax-.0365,y-1.679);
  if(y>1.765||(vR.z<.0&&y>1.65)) return hair; if(vR.z<=.03) return tone;
  float b=length((vec2(ax,y)-vec2(.05,1.654))*vec2(.8,1.5)); if(b<.0105) tone=153.; if(sh>.5&&length((vec2(ax,y)-vec2(.05,1.6635))*vec2(.55,1.6))<.006) tone=161.;
  if(sh>.5&&ax<.0028&&y>1.657&&y<1.69) tone=161.; if(y<1.6495&&y>1.6455&&ax>.003&&ax<.009) tone=151.;
  // 입술: 윗입술은 가운데가 살짝 파이고 아랫입술은 도톰하다
  float m=1.6245+ax*ax*9.; if(ax<.0185&&y>=m&&y<m+.0062*(1.-pow(ax/.0185,2.))+(ax>.002&&ax<.008?.0012:0.)) tone=uMake.y+1.; if(ax<.0155&&y<m&&y>m-.0095*sqrt(max(0.,1.-pow(ax/.0155,2.)))) tone=y<m-.003&&y>m-.0055&&ax<.006?153.:uMake.y;
  // 눈: 둥글고 크지 않게. 갈색 눈동자에 흰 점, 얇은 눈꺼풀 선, 연한 눈두덩과 눈 밑
  float ex=abs(e.x), u=ex/.0185, up=.0098*sqrt(max(0.,1.-u*u*.9))+max(0.,e.x)*.05, lo=-.0088*sqrt(max(0.,1.-u*u));
  if(ex<.0185&&e.y<up&&e.y>lo){ float r=length(vec2(e.x,e.y-.0008)); tone=r<.0112?(r<.0048||e.y>.0062?0.:r>.0096?157.:uMake.x):5.; if(length(vec2(e.x*sd-.0035,e.y-.0042))<.003) tone=5.; }
  else if(e.x>-.0195&&e.x<.0255&&e.y>=up-.0005&&e.y<up+.0046+max(0.,e.x-.01)*.12) tone=0.;
  else if(e.x>-.015&&e.x<.021&&e.y>=up&&e.y<up+.0085) tone=e.y>up+.0062?151.:uMake.z;
  else if(ex<.013&&e.y<=lo&&e.y>lo-.0035) tone=sh>.5?161.:tone;
  // 눈썹: 일자에 가깝고 연하다
  if(abs(e.y-.0305+max(0.,e.x-.008)*.28)<.0034-max(0.,e.x)*.05&&e.x>-.02&&e.x<.025) tone=uMake.w>100.?158.:3.;
  return tone; }`;
// 화장: 캐릭터마다 이 한 줄만 바꾼다
export const MAKE = { base: [156, 154, 160, 157], white: [76, 154, 160, 2], black: [156, 154, 160, 0] };
