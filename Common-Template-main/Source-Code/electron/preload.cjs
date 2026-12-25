const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('comparebuyDesktop', {
  isElectron: true,
});
