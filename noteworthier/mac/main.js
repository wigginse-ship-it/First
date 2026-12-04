const { app, BrowserWindow, Menu, protocol, net, shell, session } = require('electron');
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, 'app');
const EXT = /\.(nwc|nwctxt|mid|midi|zip|txt)$/i;

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

let win = null, ready = false; const queue = [];
function sendFile(p) {
  try { const data = fs.readFileSync(p); const f = { name: path.basename(p), data: new Uint8Array(data) }; if (win && ready) win.webContents.send('open-file', f); else queue.push(f); } catch (e) { /* unreadable: ignore */ }
}
function createWindow() {
  win = new BrowserWindow({ width: 1440, height: 920, minWidth: 720, minHeight: 520, backgroundColor: '#e8eaee', title: 'Noteworthier', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false } });
  win.once('ready-to-show', () => win.show());
  win.loadURL('app://noteworthier/index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  win.on('closed', () => { win = null; ready = false; });
}
require('electron').ipcMain.on('renderer-ready', () => { ready = true; while (queue.length) win.webContents.send('open-file', queue.shift()); });

const pendingPaths = [];
app.on('open-file', (e, p) => { e.preventDefault(); if (app.isReady()) { if (!win) createWindow(); sendFile(p); } else pendingPaths.push(p); });

app.whenReady().then(() => {
  protocol.handle('app', req => {
    let rel = decodeURIComponent(new URL(req.url).pathname); if (rel === '/' || rel === '') rel = '/index.html';
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  const ok = new Set(['midi', 'midiSysex', 'fullscreen', 'clipboard-sanitized-write', 'clipboard-read', 'media']);
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(ok.has(perm)));
  session.defaultSession.setPermissionCheckHandler((_wc, perm) => ok.has(perm));
  // Edit items show their shortcuts but do not grab them, so the score still receives Cmd+C / X / V / Z itself
  const ed = role => ({ role, registerAccelerator: false });
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu' },
    { label: 'File', submenu: [
      { label: 'New', click: () => win && win.webContents.executeJavaScript("document.getElementById('bNew').click()") },
      { label: 'Open…', accelerator: 'CmdOrCtrl+O', registerAccelerator: false, click: () => win && win.webContents.executeJavaScript("document.getElementById('bOpen').click()") },
      { label: 'Save to library', click: () => win && win.webContents.executeJavaScript("document.getElementById('bSave').click()") },
      { label: 'Download .nwctxt…', click: () => win && win.webContents.executeJavaScript("document.getElementById('bDownload').click()") },
      { label: 'Export MIDI…', click: () => win && win.webContents.executeJavaScript("document.getElementById('bMidi').click()") },
      { label: 'Print parts…', click: () => win && win.webContents.executeJavaScript("document.getElementById('bPrint').click()") },
      { type: 'separator' }, { role: 'close' } ] },
    { label: 'Edit', submenu: [ed('undo'), ed('redo'), { type: 'separator' }, ed('cut'), ed('copy'), ed('paste'), ed('selectAll')] },
    { role: 'viewMenu' },
    { role: 'windowMenu' },
  ]));
  createWindow();
  pendingPaths.splice(0).forEach(sendFile);
  const argv = process.argv.slice(app.isPackaged ? 1 : 2).filter(a => EXT.test(a) && fs.existsSync(a)); argv.forEach(sendFile);
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
