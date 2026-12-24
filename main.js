const { app, BrowserWindow, ipcMain, screen, globalShortcut } = require('electron');
const path = require('path');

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
