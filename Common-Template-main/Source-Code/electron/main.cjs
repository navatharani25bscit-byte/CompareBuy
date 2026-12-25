const { app, BrowserWindow, shell } = require('electron');
const path = require('node:path');
const { createServer } = require('./server.cjs');

let mainWindow;
let server;
let serverPort;

function getDistDir() {
  return path.join(app.getAppPath(), 'dist');
}

function getApkDir() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'apk')
    : path.join(app.getAppPath(), '..', 'apk');
}

function startServer() {
  return new Promise((resolve, reject) => {
    server = createServer({ distDir: getDistDir(), apkDir: getApkDir() });
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server.address().port));
  });
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: 'CompareBuy - Legal Awareness',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  await mainWindow.loadURL(`http://127.0.0.1:${serverPort}/`);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(async () => {
  serverPort = await startServer();
  await createWindow();

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (server) server.close();
  if (process.platform !== 'darwin') app.quit();
});
