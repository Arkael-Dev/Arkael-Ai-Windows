# Arkael AI — Windows Portable

Aplikasi desktop Windows portable untuk Arkael AI. Ini adalah pembungkus
website https://arkaelai.us.ci/ — chat AI dengan 5 agen (Chat Biasa,
Agen Trading, Agen Coding, Agen Makalah, Agen Agama), terpisah dari
aplikasi Arkael Clipper.

- Chat tetap jalan di server (VPS), jadi aplikasi ini **butuh internet**.
- Login Google (bila ada) dibuka di dalam aplikasi.
- Tautan eksternal (Telegram, dll.) dibuka di browser sistem.
- Download otomatis tersimpan ke folder **Downloads** Windows.

## Menu Token & Harga

Dari menu bar di atas:

- **Isi / Ubah API Key Pro** — tempel key Pro (`arkael-...`). Key hanya
  tersimpan lokal di PC ini dan otomatis diisi ke kolom API key di web
  setiap aplikasi dibuka.
- **Cek Sisa Token** — menampilkan sisa token paket Pro kamu (paket,
  sisa/total, masa berlaku).
- **Daftar Harga Token** — harga semua paket + jalur router yang dipakai.
- **Beli Token (Bot Telegram)** — buka bot @arkaelcliper_bot untuk beli.

**Kalau token habis**, aplikasi memberi tahu lewat "Cek Sisa Token" dan
mengarahkan ke tombol **Beli Token** (bot Telegram) atau **Buka Web**.

## Harga Paket Token

Gratis 100rb token (tanpa daftar, tanpa kartu kredit).

| Paket | Harga |
|---|---|
| Spesial Hemat — 10jt token, 30 hari, khusus 3 model Hemat | Rp3.000 |
| 10jt token (Paling laris) | Rp5.000 |
| 20jt token | Rp10.000 |
| 50jt token | Rp18.000 |
| 100jt token | Rp25.000 |
| 200jt token | Rp45.000 |
| 500jt token | Rp105.000 |
| 1M token | Rp200.000 |
| 2M token | Rp400.000 |

Sekali bayar, token tidak hangus (kecuali Spesial Hemat 30 hari), tanpa
langganan. Bayar QRIS (GoPay / ShopeePay) via bot Telegram, key Pro
dikirim lewat DM.

## Jalur Router

Model default: `arkael-ai`.
Jalur: AtmoRouter → Gemini → OpenRouter (gratis) → Pollinations → OpenAI.

## Download

Unduh file `ArkaelAI-1.0.0-portable.exe` dari halaman **Releases** repo
ini. Tidak perlu install — klik dua kali, langsung jalan.
Untuk "menghapus", cukup hapus file exe-nya.

## Catatan SmartScreen

File exe ini belum code-signed (tidak ada sertifikat berbayar), jadi
Windows SmartScreen mungkin menampilkan peringatan
"Windows protected your PC". Klik **"More info"** lalu **"Run anyway"**
untuk menjalankan.

## Build lokal

```bash
npm install
npm run dist
```

Hasil build ada di folder `dist/`.
