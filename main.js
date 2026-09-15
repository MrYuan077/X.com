const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

const HOME_URL = 'https://x.com/home';
const PARTITION = 'persist:x-desktop-local';
const ICON_PATH = path.join(__dirname, 'assets', 'icon.ico');

let mainWindow = null;

function isXDomain(urlString) {
  try {
    const { hostname } = new URL(urlString);
    return (
      hostname === 'x.com' ||
      hostname.endsWith('.x.com') ||
      hostname === 'twitter.com' ||
      hostname.endsWith('.twitter.com')
    );
  } catch {
    return false;
  }
}

function isAuthDomain(urlString) {
  try {
    const { hostname } = new URL(urlString);
    return (
      hostname === 'accounts.google.com' ||
      hostname.endsWith('.google.com') ||
      hostname === 'appleid.apple.com'
    );
  } catch {
    return false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#000000',
    title: 'X Desktop',
    icon: ICON_PATH,
    webPreferences: {
      partition: PARTITION,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // X 内部链接继续在客户端打开；第三方链接交给系统默认浏览器。
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isXDomain(url)) {
      mainWindow.loadURL(url);
      return { action: 'deny' };
    }

    // Google / Apple 登录可能使用弹窗，允许 Electron 创建受限登录窗口。
    if (isAuthDomain(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 560,
          height: 720,
          parent: mainWindow,
          autoHideMenuBar: true,
          icon: ICON_PATH,
          webPreferences: {
            partition: PARTITION,
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true
          }
        }
      };
    }

    shell.openExternal(url);
    return { action: 'deny' };
  });

  // 防止普通第三方网站把 X 主窗口“带走”。
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (isXDomain(url) || isAuthDomain(url)) return;

    event.preventDefault();
    shell.openExternal(url);
  });

  // 常用浏览快捷键。
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;

    if (input.alt && input.key === 'Left') {
      if (mainWindow.webContents.navigationHistory.canGoBack()) {
        mainWindow.webContents.navigationHistory.goBack();
      }
      event.preventDefault();
    }

    if (input.alt && input.key === 'Right') {
      if (mainWindow.webContents.navigationHistory.canGoForward()) {
        mainWindow.webContents.navigationHistory.goForward();
      }
      event.preventDefault();
    }

    if (input.control && input.key.toLowerCase() === 'r') {
      mainWindow.webContents.reload();
      event.preventDefault();
    }

    if (input.control && input.shift && input.key.toLowerCase() === 'r') {
      mainWindow.webContents.reloadIgnoringCache();
      event.preventDefault();
    }
  });

  mainWindow.loadURL(HOME_URL);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.setName('X Desktop');
app.setAppUserModelId('com.local.xdesktop');

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
