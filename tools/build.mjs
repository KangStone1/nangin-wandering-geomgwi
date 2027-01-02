import { build } from 'esbuild'; import subset from 'subset-font'; import fs from 'fs'; import { createHash } from 'crypto'; import path from 'path'; const r = path.resolve(import.meta.dirname, '..');
const js = (await build({ entryPoints: [r + '/src/app.js'], bundle: true, minify: true, write: false, format: 'iife', charset: 'utf8', legalComments: 'none', define: { __EMU__: process.env.EMU ? 'true' : 'false' }, loader: { '.png': 'dataurl', '.mp3': 'dataurl' } })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
let page = fs.readFileSync(r + '/src/page.html', 'utf8').replace('/*CSS*/', () => fs.readFileSync(r + '/src/page.css', 'utf8'));
// 화면에 쓰는 글자만 골라 글꼴을 넣는다
const used = [...new Set(page + ['app.js', 'hud.js', 'home.js', 'moves.js', 'game.js', 'boss.js', 'rival.js', 'commands.js', 'net.js', 'remote.js', 'items.js', 'delve.js', 'bet.js', 'link.js', 'lords.js', 'world.js', 'jobs.js', 'notes.js', 'guide.js', 'smith.js', 'den.js', 'perks.js', 'daily.js', 'kin.js', 'boss.js', 'rakshasa.js'].map(f => fs.readFileSync(r + '/src/' + f, 'utf8')).join(''))].filter(c => c > ' ').join('') + ' ';
// 사람 이름은 미리 알 수 없으니 흔히 쓰는 한글 2350자를 모두 넣는다
const euc = new TextDecoder('euc-kr'), hangul = Array.from({ length: 25 }, (_, i) => Array.from({ length: 94 }, (_, j) => euc.decode(new Uint8Array([0xb0 + i, 0xa1 + j]))).join('')).join(''), all = used + hangul + 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const font = async f => (await subset(fs.readFileSync(r + '/src/ui/' + f), all, { targetFormat: 'woff2' })).toString('base64');
page = page.replace('/*FONT14*/', await font('Galmuri14.woff2')).replace('/*FONT11B*/', await font('Galmuri11-Bold.woff2')).replace(/url\(ui\/([\w.]+)\)/g, (_, f) => `url(data:image/png;base64,${fs.readFileSync(r + '/src/ui/' + f).toString('base64')})`);
const ver = createHash('md5').update(page + js).digest('hex').slice(0, 10), out = process.env.OUT || r + '/index.html'; fs.writeFileSync(out, page.replace('/*APP*/', () => js.replace('__VER__', ver))); if (!process.env.OUT) fs.writeFileSync(r + '/version.json', `{"v":"${ver}"}\n`); // 열어 둔 게임이 이것을 보고 새 버전을 안다
 console.log((fs.statSync(out).size / 1e6).toFixed(2), 'MB');
