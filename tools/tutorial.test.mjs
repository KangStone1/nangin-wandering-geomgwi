// node tools/tutorial.test.mjs [w,h,d,x0,x3] [그림 폴더] → 처음 온 사람처럼 튜토리얼을 끝까지 해 본다. 서버에는 잇지 않는다
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const S = (process.argv[3] || '/tmp') + '/', only = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const shots = [[874, 402, 'w', 4], [402, 874, 'h', 2], [1280, 720, 'd', 1]], rest = [[874, 402, 'x0', 0], [874, 402, 'x3', 3]];
await Promise.all((only ? [...shots, ...rest].filter(x => only.split(',').includes(x[2])) : shots).map(async ([w, h, n, hero]) => {
  const t = w < 900, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: t, isMobile: t }), p = await c.newPage(), log = [];
  p.on('pageerror', e => console.log('ERR', n, (e.stack || '').slice(0, 500)));
  await p.route('**/*', r => r.request().url().startsWith('file') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.claude = {}; });
  await p.goto(new URL('../index.html', import.meta.url).href); await p.waitForFunction(() => window.G && window.ready !== 0 && document.querySelector('#play'), null, { timeout: 40000 }); await p.waitForTimeout(1200);
  const shot = async k => p.screenshot({ path: `${S}${n}_${k}.png` }), name = () => p.evaluate(() => document.querySelector('#tut').hidden ? '' : document.querySelector('#tut h2').textContent), press = (q, ms = 60) => p.evaluate(([q, ms]) => { const e = document.querySelector(q), r = e.getBoundingClientRect(), o = { bubbles: true, pointerId: 7, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }; e.dispatchEvent(new PointerEvent('pointerdown', o)); setTimeout(() => window.dispatchEvent(new PointerEvent('pointerup', o)), ms); }, [q, ms]);
  const B = k => t ? press(`[data-act=${k}]`) : p.keyboard.press({ A: 'j', B: 'k', G: 'l', R: 'Space' }[k]);
  const till = async (ko, act, lim = 24000) => { const at = Date.now(); while (Date.now() - at < lim) { const s = await name(); if (s === ko) return true; await act?.(s); await p.waitForTimeout(160); } log.push('멈춤:' + ko + ' 앞에서 ' + await name()); return false; };
  // 폰은 터치로 누른다. 실제 단추를 눌러 가려진 것이 있으면 여기서 걸린다
  const tap = q => t ? p.tap(q, { timeout: 5000 }) : p.click(q, { timeout: 5000 });
  await tap('#play'); await p.waitForTimeout(900); await shot('0a'); await tap(`[data-h="${hero}"]`); await p.waitForTimeout(900); await (t || p.waitForTimeout(0), shot('0b')); await tap('[data-go]');
  await till('움직이기'); await p.waitForTimeout(500); await shot(1);
  const walk = on => p.evaluate(on => { const e = (k) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: k })); e('KeyW'); }, on);
  await walk(1); await till('빠른 공격'); await walk(0); await shot(2);
  await till('강한 공격', () => B('A')); await shot(3);
  await till('커맨드', () => B('B')); await shot(4);
  await walk(1); await till('구르기', () => B('B')); await walk(0); await shot(5);
  await till('방패', () => B('R')); if (t) { await press('[data-act=G]', 2500); } else { await p.keyboard.down('l'); setTimeout(() => p.keyboard.up('l'), 2500); } await p.waitForTimeout(700); await shot(6);
  await till('패링'); await p.waitForTimeout(700); await shot(7); let cue = 0;
  await till('궁극기', async s => { if (s === '지금!') { if (!cue++) await shot('7c'); await B('G'); await p.waitForTimeout(500); } }, 40000); await p.waitForTimeout(400); await shot(8);
  await till('전직', async s => { if (s === '궁극기') t ? await tap('#ult').catch(e => log.push('궁극기 단추 안 눌림')) : await p.keyboard.press('e'); }); await shot('9a');
  for (let q = 1; q < 4; q++) { await tap(`[data-j="${hero * 10 + q}"]`); await p.waitForTimeout(500); const j = await p.evaluate(() => window.log.job); if (j !== hero * 10 + q) log.push('전직 안 바뀜 ' + j); if (q === 2) { await B('A'); await p.waitForTimeout(700); await shot('9b'); } }
  await tap('[data-go]'); await till('준비가 끝났다'); await shot('10'); await tap('[data-end="1"]'); await p.waitForTimeout(1500); await shot('11');
  const r = await p.evaluate(() => ({ mode: G.mode, job: log.job, hero: log.hero, exp: log.exp, tut: document.body.className, hp: G.hp, guard: G.dummies.map(d => !!d.onHit), build: log.build, seen: localStorage.nangin_tut, hint: document.querySelectorAll('.hint').length }));
  // 두 번째부터는 곧장 고르는 창
  await p.evaluate(() => document.querySelector('#quit').click()); await p.waitForTimeout(500); await tap('#play'); await p.waitForTimeout(300); const again = await p.evaluate(() => !document.querySelector('#pick').hidden); await p.evaluate(() => document.querySelector('#pickx').click());
  await p.evaluate(() => document.querySelector('#gear').click()); await p.waitForTimeout(300); await shot('12'); await tap('#tg'); await p.waitForTimeout(500); const re = await name(); await tap('#tutx'); await p.waitForTimeout(400); const back = await p.evaluate(() => [G.mode, log.job, log.hero, document.querySelector('#tut').hidden]);
  console.log(n, JSON.stringify(r), 'again', again, re, back.join(), log.join(' / ') || '막힘 없음', 'cue', cue); await c.close();
})); await b.close();
