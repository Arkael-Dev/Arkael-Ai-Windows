const { app, BrowserWindow, shell, session, Menu, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');

const SITE_URL = 'https://arkaelai.us.ci/';
const BOT_URL = 'https://t.me/arkaelcliper_bot';
const API_ME = 'https://arkaelcliper.us.ci/api/me/pro-key';

// Jalur router yang dipakai Arkael AI (ditampilkan di menu Token & Harga).
const ROUTER_CHAIN = 'AtmoRouter → Gemini → OpenRouter (gratis) → Pollinations → OpenAI';
const DEFAULT_MODEL = 'arkael-ai';

const PACKAGES = [
  ['Spesial Hemat', '10jt token', 'Rp3.000', '30 hari, khusus 3 model Hemat'],
  ['10jt token', '10jt token', 'Rp5.000', 'Paling laris, tidak hangus'],
  ['20jt token', '20jt token', 'Rp10.000', 'Tidak hangus'],
  ['50jt token', '50jt token', 'Rp18.000', 'Tidak hangus'],
  ['100jt token', '100jt token', 'Rp25.000', 'Tidak hangus'],
  ['200jt token', '200jt token', 'Rp45.000', 'Tidak hangus'],
  ['500jt token', '500jt token', 'Rp105.000', 'Tidak hangus'],
  ['1M token', '1M token', 'Rp200.000', 'Tidak hangus'],
  ['2M token', '2M token', 'Rp400.000', 'Tidak hangus']
];

// ---- Penyimpanan API key Pro (lokal di PC ini saja, tidak dikirim ke mana-mana) ----
function tokenFile() {
  return path.join(app.getPath('userData'), 'token.json');
}

function loadKey() {
  try {
    const raw = fs.readFileSync(tokenFile(), 'utf8');
    const data = JSON.parse(raw);
    return typeof data.key === 'string' ? data.key.trim() : '';
  } catch (e) {
    return '';
  }
}

function saveKey(key) {
  try {
    fs.mkdirSync(path.dirname(tokenFile()), { recursive: true });
    fs.writeFileSync(tokenFile(), JSON.stringify({ key: (key || '').trim() }), 'utf8');
    return true;
  } catch (e) {
    return false;
  }
}

// ---- Cek sisa token: GET /api/me/pro-key?key=... ----
function fetchProKey(key) {
  return new Promise((resolve) => {
    const url = API_ME + '?key=' + encodeURIComponent(key);
    https.get(url, { headers: { 'User-Agent': 'ArkaelAI-Windows/1.0.0' } }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => {
        let data = null;
        try { data = JSON.parse(body); } catch (e) { data = null; }
        resolve({ status: res.statusCode, data });
      });
    }).on('error', (err) => resolve({ status: 0, data: null, error: String(err) }));
  });
}

function fmtNum(n) {
  if (typeof n !== 'number') return String(n == null ? '-' : n);
  return n.toLocaleString('id-ID');
}

let mainWin = null;
let tokenWin = null;

function injectKeyIntoWeb() {
  const key = loadKey();
  if (!mainWin || !key) return;
  const js =
    'try{' +
    'localStorage.setItem("arkaelai.key",' + JSON.stringify(key) + ');' +
    'var i=document.getElementById("apiKey");' +
    'if(i){i.value=' + JSON.stringify(key) + ';i.dispatchEvent(new Event("input",{bubbles:true}));}' +
    '}catch(e){}';
  mainWin.webContents.executeJavaScript(js).catch(() => {});
}

function openTokenWindow() {
  if (tokenWin) {
    tokenWin.focus();
    return;
  }
  tokenWin = new BrowserWindow({
    width: 560,
    height: 720,
    title: 'Token & Harga — Arkael AI',
    icon: path.join(__dirname, 'icon.ico'),
    parent: mainWin,
    modal: false,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js')
    }
  });
  tokenWin.loadFile(path.join(__dirname, 'token.html'));
  tokenWin.on('closed', () => { tokenWin = null; });
}

async function checkBalance() {
  const key = loadKey();
  if (!key) {
    const r = await dialog.showMessageBox(mainWin, {
      type: 'warning',
      title: 'Belum ada API key',
      message: 'Kamu belum mengisi API key Pro.',
      detail: 'Gratis 100rb token masih bisa dipakai tanpa key. Kalau mau cek sisa token paket Pro, isi dulu API key kamu di menu Token & Harga → Isi API Key Pro.',
      buttons: ['Isi API Key', 'Beli Token', 'Tutup'],
      defaultId: 0
    });
    if (r.response === 0) openTokenWindow();
    else if (r.response === 1) shell.openExternal(BOT_URL);
    return;
  }
  const res = await fetchProKey(key);
  if (res.status === 200 && res.data) {
    const d = res.data;
    const left = d.tokensLeft != null ? d.tokensLeft : d.left;
    const total = d.tokensTotal != null ? d.tokensTotal : d.total;
    const detail =
      'Paket: ' + (d.package || d.paket || '-') + '\n' +
      'Sisa token: ' + fmtNum(left) + ' dari ' + fmtNum(total) + '\n' +
      (d.hemat ? 'Spesial Hemat (khusus model Hemat)\n' : '') +
      'Berlaku sampai: ' + (d.exp || d.expiry || 'tidak hangus') + '\n\n' +
      'Model default: ' + DEFAULT_MODEL + '\n' +
      'Jalur router: ' + ROUTER_CHAIN;
    if (typeof left === 'number' && left <= 0) {
      const r = await dialog.showMessageBox(mainWin, {
        type: 'warning',
        title: 'Token kamu sudah habis',
        message: 'Token Pro kamu sudah habis (' + fmtNum(left) + ' tersisa).',
        detail: 'Beli paket token baru supaya bisa lanjut chat. Pembayaran QRIS via bot Telegram, token dikirim lewat DM.\n\n' + detail,
        buttons: ['Beli Token', 'Buka Web', 'Tutup'],
        defaultId: 0
      });
      if (r.response === 0) shell.openExternal(BOT_URL);
      else if (r.response === 1) shell.openExternal(SITE_URL);
    } else {
      await dialog.showMessageBox(mainWin, {
        type: 'info',
        title: 'Sisa Token Pro',
        message: 'Sisa token kamu: ' + fmtNum(left) + ' token.',
        detail: detail,
        buttons: ['OK']
      });
    }
  } else if (res.status === 402) {
    const r = await dialog.showMessageBox(mainWin, {
      type: 'warning',
      title: 'Token kamu sudah habis',
      message: 'Token Pro kamu sudah habis.',
      detail: 'Server menjawab kuota habis (402). Beli paket token baru supaya bisa lanjut chat. Pembayaran QRIS via bot Telegram, token dikirim lewat DM.',
      buttons: ['Beli Token', 'Buka Web', 'Tutup'],
      defaultId: 0
    });
    if (r.response === 0) shell.openExternal(BOT_URL);
    else if (r.response === 1) shell.openExternal(SITE_URL);
  } else if (res.status === 401 || res.status === 403) {
    await dialog.showMessageBox(mainWin, {
      type: 'error',
      title: 'API key tidak dikenal',
      message: 'API key yang tersimpan tidak dikenal server.',
      detail: 'Periksa lagi key-nya di menu Token & Harga → Isi API Key Pro. Key Pro diawali "arkael-".',
      buttons: ['OK']
    });
  } else {
    await dialog.showMessageBox(mainWin, {
      type: 'error',
      title: 'Tidak bisa mengecek token',
      message: 'Server tidak bisa dihubungi sekarang.',
      detail: 'Periksa koneksi internet kamu lalu coba lagi. (Status: ' + (res.status || 'tidak ada respons') + ')',
      buttons: ['OK']
    });
  }
}

function showPrices() {
  const lines = PACKAGES.map((p) => '• ' + p[0] + ' — ' + p[2] + ' (' + p[3] + ')').join('\n');
  dialog.showMessageBox(mainWin, {
    type: 'info',
    title: 'Harga Paket Token Arkael AI',
    message: 'Gratis: 100rb token (tanpa daftar, tanpa kartu kredit).',
    detail:
      lines + '\n\n' +
      'Sekali bayar, token tidak hangus (kecuali Spesial Hemat 30 hari), tanpa langganan.\n' +
      'Bayar QRIS (GoPay / ShopeePay) via bot Telegram @arkaelcliper_bot — key Pro dikirim lewat DM.\n\n' +
      'Model default: ' + DEFAULT_MODEL + '\n' +
      'Jalur router: ' + ROUTER_CHAIN,
    buttons: ['Beli Token', 'Tutup'],
    defaultId: 0
  }).then((r) => {
    if (r.response === 0) shell.openExternal(BOT_URL);
  });
}

// Origin yang boleh dibuka sebagai jendela baru di dalam app:
// - situs Arkael AI sendiri
// - Google (login Google bila ada)
function isInternalUrl(url) {
  try {
    const u = new URL(url);
    if (u.origin === 'https://arkaelai.us.ci') return true;
    if (u.hostname === 'accounts.google.com') return true;
    if (u.hostname.endsWith('.google.com')) return true;
    if (u.hostname.endsWith('.googleapis.com')) return true;
    return false;
  } catch (e) {
    return false;
  }
}

function buildMenu() {
  const template = [
    {
      label: 'Token & Harga',
      submenu: [
        { label: 'Isi / Ubah API Key Pro...', click: () => openTokenWindow() },
        { label: 'Cek Sisa Token', click: () => checkBalance() },
        { type: 'separator' },
        { label: 'Daftar Harga Token', click: () => showPrices() },
        { label: 'Beli Token (Bot Telegram)', click: () => shell.openExternal(BOT_URL) },
        { type: 'separator' },
        { label: 'Buka Web Arkael AI', click: () => shell.openExternal(SITE_URL) }
      ]
    },
    {
      label: 'Bantuan',
      submenu: [
        {
          label: 'Tentang Arkael AI',
          click: () => dialog.showMessageBox(mainWin, {
            type: 'info',
            title: 'Tentang Arkael AI',
            message: 'Arkael AI v1.0.0 — Chat AI & API AI',
            detail: 'Chat AI dengan 5 agen: Chat Biasa, Agen Trading, Agen Coding, Agen Makalah, dan Agen Agama.\n\nGratis 100rb token. Paket token mulai Rp3.000.\nModel default: ' + DEFAULT_MODEL + '\nJalur router: ' + ROUTER_CHAIN + '\n\nChat jalan di server (VPS), aplikasi ini butuh internet.',
            buttons: ['OK']
          })
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'Arkael AI',
    icon: path.join(__dirname, 'icon.ico'),
    autoHideMenuBar: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWin.loadURL(SITE_URL);
  mainWin.webContents.on('did-finish-load', () => injectKeyIntoWeb());

  // Popup / tautan baru:
  // - internal (Arkael AI / Google) -> buka sebagai jendela baru di dalam app
  // - eksternal (Telegram, dll.) -> buka di browser sistem
  mainWin.webContents.setWindowOpenHandler(({ url }) => {
    if (isInternalUrl(url)) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Download: simpan otomatis ke folder Downloads sistem dengan nama file asli.
  session.defaultSession.on('will-download', (event, item) => {
    const fileName = item.getFilename();
    const downloadsPath = app.getPath('downloads');
    item.setSavePath(path.join(downloadsPath, fileName));
  });

  return mainWin;
}

// IPC dari jendela Token & Harga (token.html via preload.js)
ipcMain.handle('token:get', () => loadKey());
ipcMain.handle('token:save', (event, key) => {
  const ok = saveKey(key);
  if (ok) injectKeyIntoWeb();
  return ok;
});
ipcMain.handle('token:check', async () => {
  const key = loadKey();
  if (!key) return { status: 0, error: 'no-key' };
  return fetchProKey(key);
});
ipcMain.handle('token:prices', () => ({ packages: PACKAGES, router: ROUTER_CHAIN, model: DEFAULT_MODEL }));
ipcMain.handle('app:open-link', (event, url) => { shell.openExternal(url); return true; });

app.whenReady().then(() => {
  buildMenu();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
