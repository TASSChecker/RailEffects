const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('railEffectsDesktop', Object.freeze({
  isDesktop: true,
  platform: process.platform
}));
