// 화면 방향. 0 기기 설정, 1 가로 고정, 2 세로 고정
// 아이폰 사파리는 방향 잠금을 허락하지 않으므로, 어긋날 때는 게임 화면을 통째로 90도 돌려 그린다
export const VIEWS = ['기기 설정', '가로 고정', '세로 고정'];
const KEY = 'nangin_view', st = () => document.body.style, coarse = matchMedia('(pointer:coarse)').matches;
export const view = { can: coarse, mode: 0, w: innerWidth, h: innerHeight, rot: 0, X: innerWidth, Y: innerHeight, hold: () => false };
try { view.mode = coarse ? +localStorage.getItem(KEY) % 3 || 0 : 0; } catch {}
// 돌린 화면에서는 너비·높이 조건이 거꾸로라, 게임이 보는 크기로 직접 따진다
const rules = []; for (const s of document.styleSheets) for (const r of s.cssRules) if (r.media) rules.push([r, r.media.mediaText]);
const holds = q => q.split(/\s+and\s+/).every(p => { const m = p.match(/(max|min)-(width|height):\s*([\d.]+)px/), o = p.match(/orientation:\s*(\w+)/); if (m) { const v = m[2] === 'width' ? view.w : view.h; return m[1] === 'max' ? v <= +m[3] : v >= +m[3]; } return o ? (view.w > view.h) === (o[1] === 'landscape') : matchMedia(p).matches; });
function lock() { try { const o = screen.orientation; if (!view.mode) o?.unlock?.(); else o?.lock?.(view.mode === 1 ? 'landscape' : 'portrait')?.catch?.(() => {}); } catch {} }
export function measure() {
  const q = document.documentElement.getBoundingClientRect(), X = view.X = Math.round(q.width) || innerWidth, Y = view.Y = Math.round(q.height) || innerHeight, was = view.rot;
  const off = view.mode && !view.hold() && (view.mode === 1 ? X < Y : X > Y), a = screen.orientation?.angle ?? window.orientation ?? 0;
  view.rot = !off ? 0 : view.mode === 1 ? 1 : a === 270 || a === -90 ? 1 : -1; [view.w, view.h] = view.rot ? [Y, X] : [X, Y];
  document.body.classList.toggle('cw', view.rot > 0); document.body.classList.toggle('ccw', view.rot < 0);
  if (view.rot) { Object.assign(st(), { position: 'fixed', left: 0, top: 0, width: view.w + 'px', height: view.h + 'px', transformOrigin: '0 0', transform: view.rot > 0 ? `translate(${X}px,0) rotate(90deg)` : `translate(0,${Y}px) rotate(-90deg)` }); st().setProperty('--vh', view.h / 100 + 'px'); st().setProperty('--vw', view.w / 100 + 'px'); }
  else if (was) for (const k of ['position', 'left', 'top', 'width', 'height', 'transform-origin', 'transform', '--vh', '--vw']) st().removeProperty(k);
  if (view.rot || was) for (const [r, t] of rules) { const v = !view.rot ? t : t.split(',').some(holds) ? 'all' : 'not all'; if (r.media.mediaText !== v) r.media.mediaText = v; }
}
export function setView(m) { view.mode = m; try { localStorage.setItem(KEY, m); } catch {} lock(); }
// 손가락 자리와 요소 자리를 게임 화면의 좌표로
export const pt = (x, y) => view.rot > 0 ? [y, view.X - x] : view.rot < 0 ? [view.Y - y, x] : [x, y];
export function rect(el) { const r = el.getBoundingClientRect(), a = pt(r.left, r.top), b = pt(r.right, r.bottom), left = Math.min(a[0], b[0]), top = Math.min(a[1], b[1]); return { left, top, right: Math.max(a[0], b[0]), bottom: Math.max(a[1], b[1]), width: Math.abs(a[0] - b[0]), height: Math.abs(a[1] - b[1]) }; }
