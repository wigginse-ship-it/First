// Builds dist/NoteWorthy-Composer-preview.html (one self-contained file) from web/
const fs = require('fs'), path = require('path'); const W = path.join(__dirname, 'web');
let html = fs.readFileSync(path.join(W, 'index.html'), 'utf8');
const font = fs.readFileSync(path.join(W, 'fonts/NWC2STDA.ttf')).toString('base64');
html = html.replace("url('fonts/NWC2STDA.ttf')", `url(data:font/ttf;base64,${font})`);
const icons = {}; for (const f of fs.readdirSync(path.join(W, 'icons'))) icons[f] = 'data:image/png;base64,' + fs.readFileSync(path.join(W, 'icons', f)).toString('base64');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => { let js = fs.readFileSync(path.join(W, src), 'utf8'); if (src === 'menus.js') js = js.replace('src="icons/${id}.png"', 'src="${(window.__ICONS||{})[id+\'.png\']||\'icons/\'+id+\'.png\'}"'); return '<script>' + (src === 'menudata.js' ? 'window.__ICONS=' + JSON.stringify(icons) + ';\n' : '') + js.replace(/<\/script>/g, '<\\/script>') + '</script>'; });
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist/NoteWorthy-Composer-preview.html'), html);
console.log('dist html', (html.length / 1e6).toFixed(2), 'MB');
