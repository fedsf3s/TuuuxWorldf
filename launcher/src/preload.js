const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tuuux', {
  login: () => ipcRenderer.invoke('auth:login'),
  launch: settings => ipcRenderer.invoke('game:launch', settings),
  onStatus: callback => ipcRenderer.on('launcher:status', (_event, data) => callback(data)),
  onProgress: callback => ipcRenderer.on('launcher:progress', (_event, data) => callback(data)),
  onDownload: callback => ipcRenderer.on('launcher:download', (_event, data) => callback(data)),
  onLog: callback => ipcRenderer.on('launcher:log', (_event, line) => callback(line))
});
