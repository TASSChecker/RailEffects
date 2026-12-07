const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('railEffectsDesktop', Object.freeze({
  isDesktop: true,
  platform: process.platform,
  listCaptureSources: () => ipcRenderer.invoke('capture:list-sources')
}));
