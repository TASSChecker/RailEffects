const { contextBridge, app } = require('electron');

contextBridge.exposeInMainWorld('railEffectsDesktop', Object.freeze({
  isDesktop: true,
  platform: process.platform,
  version: process.env.npm_package_version || '0.2.0'
}));
