const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  setOpacity: (val) => ipcRenderer.send('set-opacity', val),
  setAlwaysOnTop: (val) => ipcRenderer.send('set-always-on-top', val),
  toggleBubbleMode: (enable) => ipcRenderer.send('toggle-bubble-mode', enable),
  moveBubble: (dx, dy) => ipcRenderer.send('move-bubble', { dx, dy }),
  onBubbleModeChanged: (cb) => ipcRenderer.on('bubble-mode-changed', (_e, active) => cb(active)),
  installWindowsUpdate: (zipUrl, fallbackUrl) => ipcRenderer.invoke('install-windows-update', zipUrl, fallbackUrl),
  onUpdateProgress: (cb) => ipcRenderer.on('update-progress', (_e, pct) => cb(pct)),
  openExternal: (url) => ipcRenderer.send('open-external', url),
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
  closeWindow: () => ipcRenderer.send('close-window')
});
