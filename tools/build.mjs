import { build } from 'esbuild'; import subset from 'subset-font'; import fs from 'fs'; import path from 'path'; const r = path.resolve(import.meta.dirname, '..');
const js = (await build({ entryPoints: [r + '/src/app.js'], bundle: true, minify: true, write: false, format: 'iife', charset: 'utf8', loader: { '.png': 'dataurl' } })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
let page = fs.readFileSync(r + '/src/page.html', 'utf8').replace('/*CSS*/', () => fs.readFileSync(r + '/src/page.css', 'utf8'));
// 화면에 쓰는 글자만 골라 글꼴을 넣는다
const used = [...new Set(page + ['app.js', 'hud.js', 'home.js', 'moves.js', 'game.js', 'boss.js', 'rival.js', 'commands.js'].map(f => fs.readFileSync(r + '/src/' + f, 'utf8')).join(''))].filter(c => c > ' ').join('') + ' ';
const font = async f => (await subset(fs.readFileSync(r + '/src/ui/' + f), used, { targetFormat: 'woff2' })).toString('base64');
page = page.replace('/*FONT14*/', await font('Galmuri14.woff2')).replace('/*FONT11B*/', await font('Galmuri11-Bold.woff2')).replace(/url\(ui\/([\w.]+)\)/g, (_, f) => `url(data:image/png;base64,${fs.readFileSync(r + '/src/ui/' + f).toString('base64')})`);
fs.writeFileSync(r + '/index.html', page.replace('/*APP*/', () => js)); console.log((fs.statSync(r + '/index.html').size / 1e6).toFixed(2), 'MB');
