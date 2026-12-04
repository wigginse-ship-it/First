const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nwNative', {
  onOpen: cb => ipcRenderer.on('open-file', (_e, f) => cb(f)),
  ready: () => ipcRenderer.send('renderer-ready'),
});
