const { app, BrowserWindow, shell, session, Menu, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');

const SITE_URL = 'https://arkaelai.us.ci/';
const BOT_URL = 'https://t.me/arkaelcliper_bot';
const API_ME = 'https://arkaelcliper.us.ci/api/me/pro-key';
const APP_VERSION = '1.0.1';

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

// ---- Kamus string antarmuka: Indonesia + English ----
// Harga, nama paket, nama model, dan fakta tidak diterjemahkan.
const STR = {
  id: {
    locale: 'id-ID',
    menuToken: 'Token & Harga',
    menuFillKey: 'Isi / Ubah API Key Pro...',
    menuCheck: 'Cek Sisa Token',
    menuPrices: 'Daftar Harga Token',
    menuBuy: 'Beli Token (Bot Telegram)',
    menuWeb: 'Buka Web Arkael AI',
    menuHelp: 'Bantuan',
    menuAbout: 'Tentang Arkael AI',
    tokenWindowTitle: 'Token & Harga — Arkael AI',
    aboutTitle: 'Tentang Arkael AI',
    aboutMessage: 'Arkael AI v' + APP_VERSION + ' — Chat AI & API AI',
    aboutDetail: 'Chat AI dengan 5 agen: Chat Biasa, Agen Trading, Agen Coding, Agen Makalah, dan Agen Agama.\n\nGratis 100rb token. Paket token mulai Rp3.000.\nModel default: ' + DEFAULT_MODEL + '\nJalur router: ' + ROUTER_CHAIN + '\n\nChat jalan di server (VPS), aplikasi ini butuh internet.',
    noKeyTitle: 'Belum ada API key',
    noKeyMessage: 'Kamu belum mengisi API key Pro.',
    noKeyDetail: 'Gratis 100rb token masih bisa dipakai tanpa key. Kalau mau cek sisa token paket Pro, isi dulu API key kamu di menu Token & Harga → Isi API Key Pro.',
    btnFillKey: 'Isi API Key',
    btnBuy: 'Beli Token',
    btnClose: 'Tutup',
    btnWeb: 'Buka Web',
    btnOk: 'OK',
    balanceTitle: 'Sisa Token Pro',
    balanceMessage: 'Sisa token kamu: {left} token.',
    lblPackage: 'Paket: ',
    lblLeft: 'Sisa token: ',
    lblOf: ' dari ',
    lblHemat: 'Spesial Hemat (khusus model Hemat)',
    lblExpires: 'Berlaku sampai: ',
    expiresNever: 'tidak hangus',
    lblModel: 'Model default: ',
    lblRouter: 'Jalur router: ',
    exhaustedTitle: 'Token kamu sudah habis',
    exhaustedMessage: 'Token Pro kamu sudah habis ({left} tersisa).',
    exhaustedDetail: 'Beli paket token baru supaya bisa lanjut chat. Pembayaran QRIS via bot Telegram, token dikirim lewat DM.',
    exhausted402Message: 'Token Pro kamu sudah habis.',
    exhausted402Detail: 'Server menjawab kuota habis (402). Beli paket token baru supaya bisa lanjut chat. Pembayaran QRIS via bot Telegram, token dikirim lewat DM.',
    unknownTitle: 'API key tidak dikenal',
    unknownMessage: 'API key yang tersimpan tidak dikenal server.',
    unknownDetail: 'Periksa lagi key-nya di menu Token & Harga → Isi API Key Pro. Key Pro diawali "arkael-".',
    serverTitle: 'Tidak bisa mengecek token',
    serverMessage: 'Server tidak bisa dihubungi sekarang.',
    serverDetail: 'Periksa koneksi internet kamu lalu coba lagi. (Status: {status})',
    pricesTitle: 'Harga Paket Token Arkael AI',
    pricesMessage: 'Gratis: 100rb token (tanpa daftar, tanpa kartu kredit).',
    pricesNote: 'Sekali bayar, token tidak hangus (kecuali Spesial Hemat 30 hari), tanpa langganan.\nBayar QRIS (GoPay / ShopeePay) via bot Telegram @arkaelcliper_bot — key Pro dikirim lewat DM.'
  },
  en: {
    locale: 'en-US',
    menuToken: 'Tokens & Pricing',
    menuFillKey: 'Enter / Change Pro API Key...',
    menuCheck: 'Check Token Balance',
    menuPrices: 'Token Price List',
    menuBuy: 'Buy Tokens (Telegram Bot)',
    menuWeb: 'Open Arkael AI Website',
    menuHelp: 'Help',
    menuAbout: 'About Arkael AI',
    tokenWindowTitle: 'Tokens & Pricing — Arkael AI',
    aboutTitle: 'About Arkael AI',
    aboutMessage: 'Arkael AI v' + APP_VERSION + ' — AI Chat & AI API',
    aboutDetail: 'AI chat with 5 agents: Regular Chat, Trading Agent, Coding Agent, Paper Agent, and Religion Agent.\n\nFree 100k tokens. Token packages from Rp3,000.\nDefault model: ' + DEFAULT_MODEL + '\nRouter chain: ' + ROUTER_CHAIN + '\n\nChat runs on the server (VPS); this app needs internet.',
    noKeyTitle: 'No API key yet',
    noKeyMessage: 'You have not entered a Pro API key yet.',
    noKeyDetail: 'The free 100k tokens can still be used without a key. To check the remaining tokens of a Pro package, enter your API key first in Tokens & Pricing → Enter Pro API Key.',
    btnFillKey: 'Enter API Key',
    btnBuy: 'Buy Tokens',
    btnClose: 'Close',
    btnWeb: 'Open Website',
    btnOk: 'OK',
    balanceTitle: 'Pro Token Balance',
    balanceMessage: 'Your remaining tokens: {left} tokens.',
    lblPackage: 'Package: ',
    lblLeft: 'Tokens left: ',
    lblOf: ' of ',
    lblHemat: 'Spesial Hemat (Hemat models only)',
    lblExpires: 'Valid until: ',
    expiresNever: 'never expires',
    lblModel: 'Default model: ',
    lblRouter: 'Router chain: ',
    exhaustedTitle: 'Your tokens have run out',
    exhaustedMessage: 'Your Pro tokens have run out ({left} left).',
    exhaustedDetail: 'Buy a new token package to keep chatting. Pay with QRIS via the Telegram bot; the token is sent via DM.',
    exhausted402Message: 'Your Pro tokens have run out.',
    exhausted402Detail: 'The server answered quota exhausted (402). Buy a new token package to keep chatting. Pay with QRIS via the Telegram bot; the token is sent via DM.',
    unknownTitle: 'Unknown API key',
    unknownMessage: 'The saved API key is not recognized by the server.',
    unknownDetail: 'Check your key again in Tokens & Pricing → Enter Pro API Key. Pro keys start with "arkael-".',
    serverTitle: 'Cannot check tokens',
    serverMessage: 'The server cannot be reached right now.',
    serverDetail: 'Check your internet connection and try again. (Status: {status})',
    pricesTitle: 'Arkael AI Token Package Prices',
    pricesMessage: 'Free: 100k tokens (no sign-up, no credit card).',
    pricesNote: 'One-time payment, tokens never expire (except Spesial Hemat, 30 days), no subscription.\nPay with QRIS (GoPay / ShopeePay) via the Telegram bot @arkaelcliper_bot — the Pro key is sent via DM.'
  }
};

// ---- Penyimpanan lokal: API key Pro + bahasa (file token.json) ----
// Format: { key: "...", lang: "id" | "en" }. File lama yang hanya berisi
// { key } tetap terbaca; bahasa default "id".
function tokenFile() {
  return path.join(app.getPath('userData'), 'token.json');
}

function loadStore() {
  try {
    const raw = fs.readFileSync(tokenFile(), 'utf8');
    const data = JSON.parse(raw);
    return {
      key: typeof data.key === 'string' ? data.key.trim() : '',
      lang: data.lang === 'en' || data.lang === 'id' ? data.lang : 'id'
    };
  } catch (e) {
    return { key: '', lang: 'id' };
  }
}

function saveStore(data) {
  try {
    fs.mkdirSync(path.dirname(tokenFile()), { recursive: true });
    fs.writeFileSync(tokenFile(), JSON.stringify({ key: (data.key || '').trim(), lang: data.lang === 'en' ? 'en' : 'id' }), 'utf8');
    return true;
  } catch (e) {
    return false;
  }
}

function loadKey() {
  return loadStore().key;
}

function saveKey(key) {
  const store = loadStore();
  store.key = (key || '').trim();
  return saveStore(store);
}

function loadLang() {
  return loadStore().lang;
}

let currentLang = loadLang();

function t(key) {
  const dict = STR[currentLang] || STR.id;
  return dict[key] != null ? dict[key] : STR.id[key];
}

// Ganti bahasa aktif, simpan, dan bangun ulang menu + judul jendela token.
function applyLang(lang) {
  if (lang !== 'en' && lang !== 'id') return currentLang;
  const store = loadStore();
  store.lang = lang;
  saveStore(store);
  currentLang = lang;
  buildMenu();
  if (tokenWin) tokenWin.setTitle(t('tokenWindowTitle'));
  return currentLang;
}

function saveLang(lang) {
  return applyLang(lang);
}

// ---- Cek sisa token: GET /api/me/pro-key?key=... ----
function fetchProKey(key) {
  return new Promise((resolve) => {
    const url = API_ME + '?key=' + encodeURIComponent(key);
    https.get(url, { headers: { 'User-Agent': 'ArkaelAI-Windows/' + APP_VERSION } }, (res) => {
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
  return n.toLocaleString(t('locale'));
}

let mainWin = null;
let tokenWin = null;

// Suntik API key tersimpan ke web + ikuti bahasa web (localStorage arkael-ai-lang).
function injectKeyIntoWeb() {
  if (!mainWin) return;
  const key = loadKey();
  if (key) {
    const js =
      'try{' +
      'localStorage.setItem("arkaelai.key",' + JSON.stringify(key) + ');' +
      'var i=document.getElementById("apiKey");' +
      'if(i){i.value=' + JSON.stringify(key) + ';i.dispatchEvent(new Event("input",{bubbles:true}));}' +
      '}catch(e){}';
    mainWin.webContents.executeJavaScript(js).catch(() => {});
  }
  // Baca bahasa web; kalau "id"/"en" dan berbeda dari yang tersimpan,
  // simpan dan bangun ulang menu. Kalau gagal dibaca, pakai yang tersimpan.
  mainWin.webContents.executeJavaScript(
    'try{localStorage.getItem("arkael-ai-lang")||""}catch(e){""}'
  ).then((webLang) => {
    if ((webLang === 'id' || webLang === 'en') && webLang !== currentLang) {
      applyLang(webLang);
    }
  }).catch(() => {});
}

function openTokenWindow() {
  if (tokenWin) {
    tokenWin.focus();
    return;
  }
  tokenWin = new BrowserWindow({
    width: 560,
    height: 720,
    title: t('tokenWindowTitle'),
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
      title: t('noKeyTitle'),
      message: t('noKeyMessage'),
      detail: t('noKeyDetail'),
      buttons: [t('btnFillKey'), t('btnBuy'), t('btnClose')],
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
      t('lblPackage') + (d.package || d.paket || '-') + '\n' +
      t('lblLeft') + fmtNum(left) + t('lblOf') + fmtNum(total) + '\n' +
      (d.hemat ? t('lblHemat') + '\n' : '') +
      t('lblExpires') + (d.exp || d.expiry || t('expiresNever')) + '\n\n' +
      t('lblModel') + DEFAULT_MODEL + '\n' +
      t('lblRouter') + ROUTER_CHAIN;
    if (typeof left === 'number' && left <= 0) {
      const r = await dialog.showMessageBox(mainWin, {
        type: 'warning',
        title: t('exhaustedTitle'),
        message: t('exhaustedMessage').replace('{left}', fmtNum(left)),
        detail: t('exhaustedDetail') + '\n\n' + detail,
        buttons: [t('btnBuy'), t('btnWeb'), t('btnClose')],
        defaultId: 0
      });
      if (r.response === 0) shell.openExternal(BOT_URL);
      else if (r.response === 1) shell.openExternal(SITE_URL);
    } else {
      await dialog.showMessageBox(mainWin, {
        type: 'info',
        title: t('balanceTitle'),
        message: t('balanceMessage').replace('{left}', fmtNum(left)),
        detail: detail,
        buttons: [t('btnOk')]
      });
    }
  } else if (res.status === 402) {
    const r = await dialog.showMessageBox(mainWin, {
      type: 'warning',
      title: t('exhaustedTitle'),
      message: t('exhausted402Message'),
      detail: t('exhausted402Detail'),
      buttons: [t('btnBuy'), t('btnWeb'), t('btnClose')],
      defaultId: 0
    });
    if (r.response === 0) shell.openExternal(BOT_URL);
    else if (r.response === 1) shell.openExternal(SITE_URL);
  } else if (res.status === 401 || res.status === 403) {
    await dialog.showMessageBox(mainWin, {
      type: 'error',
      title: t('unknownTitle'),
      message: t('unknownMessage'),
      detail: t('unknownDetail'),
      buttons: [t('btnOk')]
    });
  } else {
    await dialog.showMessageBox(mainWin, {
      type: 'error',
      title: t('serverTitle'),
      message: t('serverMessage'),
      detail: t('serverDetail').replace('{status}', String(res.status || 'no response')),
      buttons: [t('btnOk')]
    });
  }
}

function showPrices() {
  const lines = PACKAGES.map((p) => '• ' + p[0] + ' — ' + p[2] + ' (' + p[3] + ')').join('\n');
  dialog.showMessageBox(mainWin, {
    type: 'info',
    title: t('pricesTitle'),
    message: t('pricesMessage'),
    detail:
      lines + '\n\n' +
      t('pricesNote') + '\n\n' +
      t('lblModel') + DEFAULT_MODEL + '\n' +
      t('lblRouter') + ROUTER_CHAIN,
    buttons: [t('btnBuy'), t('btnClose')],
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
      label: t('menuToken'),
      submenu: [
        { label: t('menuFillKey'), click: () => openTokenWindow() },
        { label: t('menuCheck'), click: () => checkBalance() },
        { type: 'separator' },
        { label: t('menuPrices'), click: () => showPrices() },
        { label: t('menuBuy'), click: () => shell.openExternal(BOT_URL) },
        { type: 'separator' },
        { label: t('menuWeb'), click: () => shell.openExternal(SITE_URL) }
      ]
    },
    {
      label: t('menuHelp'),
      submenu: [
        {
          label: t('menuAbout'),
          click: () => dialog.showMessageBox(mainWin, {
            type: 'info',
            title: t('aboutTitle'),
            message: t('aboutMessage'),
            detail: t('aboutDetail'),
            buttons: [t('btnOk')]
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
ipcMain.handle('app:lang-get', () => loadLang());
ipcMain.handle('app:lang-set', (event, lang) => {
  if (lang !== 'en' && lang !== 'id') return loadLang();
  return applyLang(lang);
});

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
