const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getKey: () => ipcRenderer.invoke('token:get'),
  saveKey: (key) => ipcRenderer.invoke('token:save', key),
  checkBalance: () => ipcRenderer.invoke('token:check'),
  getPrices: () => ipcRenderer.invoke('token:prices'),
  openLink: (url) => ipcRenderer.invoke('app:open-link', url),
  getLang: () => ipcRenderer.invoke('app:lang-get'),
  setLang: (lang) => ipcRenderer.invoke('app:lang-set', lang)
});
