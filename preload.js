const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  setOpacity: (val) => ipcRenderer.send('set-opacity', val),
  setAlwaysOnTop: (val) => ipcRenderer.send('set-always-on-top', val),
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
  closeWindow: () => ipcRenderer.send('close-window')
});
