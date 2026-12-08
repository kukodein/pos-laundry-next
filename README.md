# Kasir Laundry — Next.js PWA

POS untuk laundry: pilih layanan dari katalog, catat pesanan, simpan offline-first,
lalu sinkron otomatis ke Google Sheets saat online. Dibangun sebagai static export
Next.js supaya bisa langsung di-wrap Cordova jadi APK/IPA.

## Menjalankan secara lokal

```bash
cp .env.example .env.local     # isi NEXT_PUBLIC_APPS_SCRIPT_URL setelah deploy Apps Script
npm install
npm run dev                    # dev server, http://localhost:3000
npm run build                  # static export -> folder out/
```

`npm run build` menghasilkan folder `out/` berisi HTML/CSS/JS statis murni —
folder inilah yang nanti diserahkan ke tim Cordova sebagai `www/`.

## Arsitektur

```
src/
  app/                    # route: / (kasir), /riwayat (status antrian sync)
  components/ui/          # shadcn/ui components (manual setup, lihat catatan di bawah)
  components/             # ServiceCatalog, CartPanel, SyncStatus, dst.
  lib/data/
    types.ts              # kontrak data (Service, Order, dst.)
    catalog-source.ts     # interface CatalogSource
    sources/json-source.ts   # implementasi baca src/data/services.json
    sources/api-source.ts    # implementasi fetch API (stub, aktifkan nanti)
    index.ts               # satu-satunya titik masuk: `import { catalog } from "@/lib/data"`
  lib/queue/
    order-queue.ts        # penyimpanan pesanan di IndexedDB
    sync-engine.ts         # loop yang flush antrian ke Apps Script saat online
  lib/sheets/send-order.ts # fetch ke Google Apps Script Web App
  store/cart-store.ts      # Zustand — state keranjang aktif
  data/services.json       # sumber data layanan (sementara)
apps-script/Code.gs         # kode yang di-deploy ke Google Apps Script
public/manifest.webmanifest, public/sw.js  # PWA app-shell caching
```

### Kenapa arsitekturnya begini

- **Data layer diabstraksi** (`lib/data/index.ts`) supaya migrasi dari JSON ke API
  nanti tidak menyentuh komponen sama sekali — cukup ganti
  `NEXT_PUBLIC_CATALOG_SOURCE=api` dan isi `NEXT_PUBLIC_API_BASE_URL` di `.env.local`,
  lalu isi endpoint asli di `lib/data/sources/api-source.ts`. Kontrak (`CatalogSource`,
  `Service`, `ServiceCategory`) sudah didesain supaya response API cukup match shape ini.
- **Offline queue pakai IndexedDB, bukan Background Sync API browser** — Background
  Sync tidak didukung WebKit/Safari, dan WebView Cordova di iOS pakai WKWebView
  (berbasis WebKit). IndexedDB + retry manual (`sync-engine.ts`) jalan di semua
  platform yang jadi target Cordova.
- **Kirim ke Apps Script pakai `Content-Type: text/plain`**, bukan `application/json`
  — supaya request masuk kategori "simple request" dan browser tidak kirim CORS
  preflight (OPTIONS) lebih dulu, karena Apps Script Web App tidak selalu merespons
  OPTIONS dengan benar. Body tetap JSON string, di-parse manual di `doPost`.
- **Service worker (`public/sw.js`) cuma cache app-shell**, bukan cache API/data.
  Untuk build Cordova nanti, service worker ini jadi agak redundan (karena asetnya
  sudah dibundel lokal di APK), tapi tetap berguna kalau versi web (PWA installable)
  dipakai juga di luar Cordova.

## Setup Google Apps Script

Ikuti komentar setup lengkap di `apps-script/Code.gs`. Ringkas:

1. Buat/ buka Google Sheet tujuan → **Extensions → Apps Script**.
2. Tempel isi `apps-script/Code.gs`.
3. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**
   (wajib "Anyone", bukan "Anyone with Google account", supaya bisa dipanggil tanpa login).
4. Copy URL deployment, isi ke `NEXT_PUBLIC_APPS_SCRIPT_URL` di `.env.local`.
5. **Tes manual dulu** dengan `curl` atau Postman sebelum dicoba dari app — CORS behavior
   Apps Script pernah berubah beberapa kali antar update Google, jadi ini poin yang
   paling perlu diverifikasi di lingkunganmu, bukan diasumsikan jalan.
6. Setiap kali `Code.gs` diubah, buat **versi deployment baru** (Manage deployments →
   Edit → New version) — URL lama tidak otomatis pakai kode terbaru.

## Belum dikerjakan / perlu keputusan lanjutan

- **Autentikasi kasir** (siapa yang login sebagai kasir) belum ada — saat ini semua
  orang yang buka app bisa transaksi. Perlu diputuskan sebelum dipakai produksi nyata.
- **Cetak struk** belum ada. Kalau nanti perlu print ke thermal printer via Cordova,
  itu plugin terpisah (`cordova-plugin-printer` atau plugin ESC/POS Bluetooth), di luar
  scope PWA ini.
- **Riwayat pesanan cuma tersimpan lokal di device** (IndexedDB per-device), belum ada
  cara lihat riwayat lintas device selain buka Google Sheet-nya langsung.
- **API source** (`lib/data/sources/api-source.ts`) masih stub — endpoint asli belum ada.
- Ikon PWA di `public/icons/` adalah placeholder yang di-generate otomatis, ganti dengan
  logo asli sebelum rilis.

## Serah terima ke tim Cordova

- Build: `npm run build` → pakai isi folder `out/` sebagai `www/` di project Cordova.
- App ini murni client-side (tidak ada API routes Next.js), jadi aman di-load dari
  `file://` atau custom scheme Cordova/Capacitor.
- Kalau nanti pindah ke Capacitor (disarankan — Cordova sudah masuk mode
  maintenance-only), `out/` bisa langsung dipakai juga sebagai `webDir` di
  `capacitor.config.ts` tanpa perubahan pada project Next.js ini.
