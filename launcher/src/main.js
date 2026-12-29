const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');

let mainWindow;
let currentAccount = null;
let launching = false;

function send(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, payload);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 720,
    minWidth: 900,
    minHeight: 620,
    backgroundColor: '#090b10',
    title: 'TuuuxVisuals Launcher',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

ipcMain.handle('auth:login', async () => {
  try {
    const EMLLib = await import('eml-lib');
    const auth = new EMLLib.MicrosoftAuth(mainWindow);
    currentAccount = await auth.auth();
    const name = currentAccount?.profile?.name || currentAccount?.name || 'Minecraft Player';
    send('launcher:status', { kind: 'success', text: 'Вход выполнен: ' + name });
    return { ok: true, name };
  } catch (error) {
    return { ok: false, error: error.message || 'Не удалось войти через Microsoft.' };
  }
});

ipcMain.handle('game:launch', async (_event, settings) => {
  if (launching) return { ok: false, error: 'Minecraft уже запускается.' };
  if (!currentAccount) return { ok: false, error: 'Сначала войдите через Microsoft.' };

  const ram = Math.max(2048, Math.min(16384, Number(settings?.ram) || 4096));
  launching = true;
  send('launcher:status', { kind: 'info', text: 'Подготовка Minecraft 1.21.1 + Fabric…' });

  try {
    const response = await fetch('https://meta.fabricmc.net/v2/versions/loader/1.21.1');
    if (!response.ok) throw new Error('Не удалось получить список версий Fabric.');
    const loaders = await response.json();
    if (!Array.isArray(loaders) || !loaders[0]?.loader?.version) throw new Error('Список Fabric пуст.');
    const fabricVersion = loaders[0].loader.version;

    const EMLLib = await import('eml-lib');
    const launcher = new EMLLib.Launcher({
      root: 'TuuuxVisuals',
      account: currentAccount,
      profile: {
        slug: 'tuuuxvisuals-1-21-1',
        name: 'TuuuxVisuals 1.21.1',
        minecraft: {
          version: '1.21.1',
          loader: { loader: 'fabric', version: fabricVersion }
        }
      },
      storage: 'isolated',
      cleaning: { enabled: false },
      java: { install: 'auto' },
      memory: { min: 1024, max: ram },
      window: { width: 1280, height: 720, fullscreen: false }
    });

    const events = [
      'launch_compute_download', 'launch_install_loader', 'launch_copy_assets',
      'launch_extract_natives', 'launch_patch_loader', 'launch_check_java',
      'launch_clean', 'launch_launch'
    ];
    for (const eventName of events) launcher.on(eventName, data => send('launcher:progress', { step: eventName, data }));
    launcher.on('launch_download', data => {
      const total = data?.total?.amount || 0;
      const done = data?.downloaded?.amount || 0;
      send('launcher:progress', { step: 'download', percent: total ? Math.round(done / total * 100) : 0 });
    });
    launcher.on('download_progress', data => send('launcher:download', {
      filename: data?.filename || data?.type || 'Файлы Minecraft',
      percent: data?.total?.amount ? Math.round(data.downloaded.amount / data.total.amount * 100) : 0
    }));
    launcher.on('launch_data', line => send('launcher:log', String(line).slice(0, 500)));
    launcher.on('launch_crash', data => send('launcher:status', { kind: 'error', text: 'Minecraft завершился с ошибкой.' }));
    launcher.on('launch_close', code => send('launcher:status', { kind: code === 0 ? 'success' : 'warning', text: 'Minecraft закрыт (код ' + code + ').' }));

    await launcher.launch();
    send('launcher:status', { kind: 'success', text: 'Minecraft запущен. Приятной игры!' });
    return { ok: true };
  } catch (error) {
    const message = error?.message || String(error);
    send('launcher:status', { kind: 'error', text: message });
    return { ok: false, error: message };
  } finally {
    launching = false;
  }
});
