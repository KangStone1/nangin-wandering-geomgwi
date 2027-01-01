// 궁극기 단추의 그림: 갈래마다 그 궁극기의 몸짓을 22칸 도트로
const N = 22, K = '#14151f', R = '#d0281a', W = '#fff8ee';
const ART = {
  oni: ['#...........#', '##.........##', '.##.......##.', '.###########.', '#############', '#############', '#rr#######rr#', '#rrr#####rrr#', '##rr#####rr##', '#############', '##w#######w##', '#ww#rrrrr#ww#', '.w#########w.', '...#######...'],
  bolt: ['......#####', '.....#####.', '....#####..', '...#####...', '..########.', '.########..', '.....###...', '....###....', '...###.....', '..###......', '..##.......', '.##........', '.#.........'],
  fist: ['..###.###.....', '.#ww#ww######.', '.#ww#ww#ww#ww#', '.#ww#ww#ww#ww#', '##ww#ww#ww#ww#', '#w##########w#', '#wwwwwwwwwww##', '#www#######ww#', '.#wwwwwwwww##.', '.##wwwwwwww#..', '..#########...', '..#rrrrrrr#...', '..#########...'],
  palm: ['....##.##.....', '...#ww#ww###..', '.###ww#ww#ww#.', '#ww#ww#ww#ww#.', '#ww#ww#ww#ww#.', '#ww#ww#ww#ww##', '#ww#ww#ww#ww#w', '#wwwwwwwwww##w', '#www#rrr#wwwww', '#ww#rrrrr#www#', '.#ww#rrr#www#.', '..#wwwwwwww#..', '...########...'],
};
function pen(g) {
  const dot = (x, y, c, w = 1) => { g.fillStyle = c; g.fillRect(Math.round(x - (w - 1) / 2), Math.round(y - (w - 1) / 2), w, w); };
  const line = (x0, y0, x1, y1, c, w = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w); };
  const arc = (cx, cy, r, a, b, c, w = 1, ry = r) => { for (let i = 0; i <= 60; i++) { const q = a + (b - a) * i / 60; dot(cx + Math.cos(q) * r, cy + Math.sin(q) * ry, c, w); } };
  const art = k => { const A = ART[k], x = N - A[0].length >> 1, y = N - A.length >> 1; A.forEach((s, j) => [...s].forEach((c, i) => { if (c !== '.') dot(x + i, y + j, c === 'r' ? R : c === 'w' ? W : K); })); };
  // 아래를 향한 칼 한 자루
  const sword = (x, y, n, c = K) => { line(x, y, x, y + 2, R); line(x - 1, y + 3, x + 1, y + 3, K); line(x, y + 4, x, y + n, c); };
  return { dot, line, arc, art, sword };
}
// 차례는 commands.js 의 ULTS 와 같다
const DRAW = [
  ({ line }) => { line(4, 5, 17, 16, K, 2); line(17, 4, 4, 17, K, 2); line(3, 11, 18, 10, R, 1); line(11, 3, 10, 18, W, 1); },
  ({ line, dot }) => { line(3, 18, 18, 3, K, 3); line(4, 17, 17, 4, W, 1); line(6, 13, 9, 16, R, 2); dot(18, 3, W, 2); },
  ({ art }) => art('oni'),
  ({ sword }) => { sword(5, 6, 10); sword(11, 2, 16); sword(17, 6, 10); },
  ({ arc, line, dot }) => { arc(10.5, 10.5, 7.5, .3, 2.7, K, 2); arc(10.5, 10.5, 7.5, 3.45, 5.85, K, 2); arc(10.5, 10.5, 4, 1, 3.4, R, 1); arc(10.5, 10.5, 4, 4.1, 6.5, R, 1); dot(10, 10, K, 2); line(17, 13, 18, 15, K, 2); line(4, 7, 3, 5, K, 2); },
  ({ line }) => { line(10.5, 2, 10.5, 4, R, 2); line(7, 5, 14, 5, K, 2); line(10.5, 7, 10.5, 15, K, 4); line(10, 7, 10, 14, W, 1); line(10.5, 16, 10.5, 17, K, 2); line(2, 18, 7, 17, K, 2); line(19, 18, 14, 17, K, 2); line(5, 14, 3, 12, R); line(16, 14, 18, 12, R); },
  ({ art }) => art('bolt'),
  ({ line, dot }) => { for (const [x, y] of [[8, 3], [15, 3], [14, 11]]) { line(x + 1, y - 1, x - 4, y + 6, K); line(x - 5, y + 4, x - 5, y + 7, K); line(x - 5, y + 7, x - 2, y + 7, K); dot(x + 2, y - 1, R, 2); } },
  ({ line, arc, dot }) => { for (let r = 0; r < 6; r++) arc(10, 12, r, 0, 6.3, K, 1); dot(8, 10, W, 2); line(13, 7, 15, 4, K, 2); dot(17, 3, R, 2); line(18, 5, 19, 6, R); line(14, 2, 15, 2, R); line(2, 18, 4, 16, R); line(18, 18, 16, 16, R); },
  ({ line, dot }) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); line(10.5 + c * 3, 10.5 + s * 3, 10.5 + c * 8, 10.5 + s * 8, K, 2); dot(10.5 + c * 8.6, 10.5 + s * 8.6, W); } dot(10, 10, R, 2); },
  ({ art }) => art('fist'),
  ({ arc, line, dot }) => { arc(10.5, 16, 3, 0, 3.3, K, 2, 2); arc(10.5, 13, 5, -.2, 3.2, K, 2, 2); arc(10.5, 9.5, 6.5, -.2, 3.2, K, 2, 2.4); arc(10.5, 6, 8, -.2, 3.2, K, 2, 2.6); line(4, 3, 17, 3, R); dot(18, 4, R, 2); dot(3, 4, R, 2); },
  ({ art }) => art('palm'),
];
export function ultIcon(cv, k) { cv.width = cv.height = N; const g = cv.getContext('2d'); g.clearRect(0, 0, N, N); (DRAW[k] || DRAW[0])(pen(g)); }
