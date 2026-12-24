const { app, BrowserWindow, ipcMain, screen, globalShortcut, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const https = require('https');
const { execFile, spawn } = require('child_process');

let mainWindow;
let isBubbleMode = false;
let savedBounds = null;
let bubblePos = null;

const BUBBLE_SIZE = 72;

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  const windowWidth = 460;
  const windowHeight = 820;

  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: Math.max(20, screenWidth - windowWidth - 28),
    y: Math.max(10, Math.floor((screenHeight - windowHeight) / 2)),
    minWidth: 64,
    minHeight: 64,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    hasShadow: false,
    resizable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  mainWindow.setVisibleOnAllWorkspaces(true);

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  mainWindow.setMenu(null);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function setBubbleMode(enable) {
  if (!mainWindow || isBubbleMode === enable) return;
  isBubbleMode = enable;

  const display = screen.getDisplayMatching(mainWindow.getBounds());
  const workArea = display.workArea;

  if (enable) {
    savedBounds = mainWindow.getBounds();
    const targetX = bubblePos ? bubblePos.x : Math.min(workArea.x + workArea.width - BUBBLE_SIZE - 18, savedBounds.x + savedBounds.width - BUBBLE_SIZE);
    const targetY = bubblePos ? bubblePos.y : Math.max(workArea.y + 24, savedBounds.y + 12);

    mainWindow.setMinimumSize(BUBBLE_SIZE, BUBBLE_SIZE);
    mainWindow.setResizable(false);
    mainWindow.setBounds({
      x: Math.round(targetX),
      y: Math.round(targetY),
      width: BUBBLE_SIZE,
      height: BUBBLE_SIZE
    });
    mainWindow.setOpacity(1.0);
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
  } else {
    const cur = mainWindow.getBounds();
    bubblePos = { x: cur.x, y: cur.y };

    const targetW = (savedBounds && savedBounds.width >= 390) ? savedBounds.width : 460;
    const targetH = (savedBounds && savedBounds.height >= 600) ? savedBounds.height : 820;
    let targetX = savedBounds ? savedBounds.x : workArea.x + workArea.width - targetW - 28;
    let targetY = savedBounds ? savedBounds.y : workArea.y + Math.floor((workArea.height - targetH) / 2);

    // Keep restored window inside visible workArea
    targetX = Math.max(workArea.x, Math.min(targetX, workArea.x + workArea.width - targetW));
    targetY = Math.max(workArea.y, Math.min(targetY, workArea.y + workArea.height - targetH));

    mainWindow.setResizable(true);
    mainWindow.setMinimumSize(390, 600);
    mainWindow.setBounds({
      x: Math.round(targetX),
      y: Math.round(targetY),
      width: Math.round(targetW),
      height: Math.round(targetH)
    });
  }

  mainWindow.webContents.send('bubble-mode-changed', isBubbleMode);
}

app.whenReady().then(() => {
  createWindow();

  // Global shortcut Alt+J toggles between Floating Bubble and Full Overlay
  globalShortcut.register('Alt+J', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    setBubbleMode(!isBubbleMode);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.on('set-opacity', (event, opacity) => {
  if (mainWindow && !isBubbleMode) {
    const val = Math.max(0.2, Math.min(1.0, parseFloat(opacity)));
    mainWindow.setOpacity(val);
  }
});

ipcMain.on('set-always-on-top', (event, isAlwaysOnTop) => {
  if (mainWindow) {
    mainWindow.setAlwaysOnTop(Boolean(isAlwaysOnTop), 'screen-saver');
  }
});

ipcMain.on('toggle-bubble-mode', (event, enable) => {
  setBubbleMode(typeof enable === 'boolean' ? enable : !isBubbleMode);
});

ipcMain.on('move-bubble', (event, delta) => {
  if (!mainWindow || !isBubbleMode || !delta) return;
  const b = mainWindow.getBounds();
  const nextX = Math.round(b.x + (delta.dx || 0));
  const nextY = Math.round(b.y + (delta.dy || 0));
  mainWindow.setPosition(nextX, nextY);
  bubblePos = { x: nextX, y: nextY };
});

ipcMain.on('minimize-window', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('close-window', () => {
  if (mainWindow) mainWindow.close();
});

function downloadFileWithProgress(url, destPath, onProgress) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'JDEX-Updater' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(downloadFileWithProgress(res.headers.location, destPath, onProgress));
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      const total = parseInt(res.headers['content-length'] || '0', 10);
      let downloaded = 0;
      const file = fs.createWriteStream(destPath);
      res.on('data', (chunk) => {
        downloaded += chunk.length;
        if (total > 0 && onProgress) {
          onProgress(Math.round((downloaded / total) * 100));
        }
      });
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
      file.on('error', reject);
    });
    req.on('error', reject);
  });
}

ipcMain.on('open-external', (_event, url) => {
  if (typeof url === 'string' && /^https:\/\//i.test(url)) {
    shell.openExternal(url);
  }
});

ipcMain.handle('install-windows-update', async (_event, zipUrl, fallbackUrl) => {
  const exePath = process.execPath;
  const isPackagedExe = path.basename(exePath).toLowerCase() === 'jdex.exe';

  if (!isPackagedExe || !zipUrl) {
    if (fallbackUrl) shell.openExternal(fallbackUrl);
    return { mode: 'external' };
  }

  try {
    const tmpDir = path.join(os.tmpdir(), `jdex-update-${Date.now()}`);
    const zipPath = path.join(tmpDir, 'update.zip');
    const extractDir = path.join(tmpDir, 'extracted');
    fs.mkdirSync(extractDir, { recursive: true });

    await downloadFileWithProgress(zipUrl, zipPath, (pct) => {
      if (mainWindow) mainWindow.webContents.send('update-progress', pct);
    });

    if (mainWindow) mainWindow.webContents.send('update-progress', 100);

    await new Promise((resolve, reject) => {
      execFile('tar', ['-xf', zipPath, '-C', extractDir], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    const installDir = path.dirname(exePath);
    const extractedRoot = path.join(extractDir, 'JDEX-win32-x64');
    const sourceAppDir = fs.existsSync(path.join(extractedRoot, 'resources', 'app'))
      ? path.join(extractedRoot, 'resources', 'app')
      : path.join(extractDir, 'resources', 'app');

    if (!fs.existsSync(sourceAppDir)) {
      throw new Error('Pacote de atualização inválido');
    }

    const targetAppDir = path.join(installDir, 'resources', 'app');
    const batPath = path.join(tmpDir, 'apply_update.bat');
    const batContent = [
      '@echo off',
      'timeout /t 2 /nobreak > nul',
      `xcopy /E /Y /I /Q "${sourceAppDir}\\*" "${targetAppDir}\\" > nul`,
      `start "" "${exePath}"`,
      `rmdir /S /Q "${tmpDir}"`
    ].join('\r\n');

    fs.writeFileSync(batPath, batContent, 'utf8');

    const child = spawn('cmd.exe', ['/c', batPath], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true
    });
    child.unref();

    app.quit();
    return { mode: 'auto' };
  } catch (err) {
    if (fallbackUrl) shell.openExternal(fallbackUrl);
    return { mode: 'fallback', error: err.message };
  }
});
