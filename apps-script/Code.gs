/**
 * Kasir Laundry — Apps Script receiver.
 *
 * SETUP:
 * 1. Buka Google Sheet tujuan -> Extensions > Apps Script.
 * 2. Hapus isi Code.gs default, tempel seluruh file ini.
 * 3. Pastikan nama sheet di bawah (SHEET_NAME) sesuai dengan tab di
 *    spreadsheet kamu (buat tab baru kalau belum ada), lalu isi baris
 *    pertama dengan header sesuai HEADERS di bawah (opsional, script
 *    akan menulis header otomatis kalau sheet kosong).
 * 4. Klik Deploy > New deployment > pilih tipe "Web app".
 *    - Execute as: Me
 *    - Who has access: Anyone
 *    (Ini WAJIB "Anyone", bukan "Anyone with Google account" — kalau
 *    tidak, fetch dari POS akan ditolak karena butuh login Google.)
 * 5. Copy URL "Web app" yang dihasilkan, tempel ke NEXT_PUBLIC_APPS_SCRIPT_URL
 *    di .env.local pada project Next.js.
 * 6. Setiap kali kamu MENGUBAH kode ini, kamu harus buat deployment BARU
 *    (Deploy > Manage deployments > Edit > New version) — URL lama tidak
 *    otomatis memakai kode terbaru.
 *
 * CATATAN KEAMANAN: endpoint ini publik (siapa saja yang tahu URL-nya
 * bisa POST data). Untuk POS internal biasanya cukup, tapi kalau perlu
 * proteksi tambahan, tambahkan secret token yang dicek di doPost dan
 * dikirim dari client (lihat komentar SHARED_SECRET di bawah).
 */

const SHEET_NAME = "Orders";
const HEADERS = [
  "Order ID",
  "Waktu Masuk",
  "Nama Pelanggan",
  "No. HP",
  "Item",
  "Total",
  "Catatan",
];

// Opsional: isi string rahasia di sini dan kirim dari client sebagai
// bagian body ({ secret: "..." }) kalau kamu mau endpoint ini tidak
// benar-benar terbuka untuk siapa saja yang menebak URL-nya.
const SHARED_SECRET = "";

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);

    if (SHARED_SECRET && body.secret !== SHARED_SECRET) {
      return jsonResponse({ ok: false, error: "Unauthorized" });
    }

    const sheet = getOrCreateSheet();
    sheet.appendRow([
      body.id || "",
      body.createdAt || new Date().toISOString(),
      body.customerName || "",
      body.customerPhone || "",
      body.items || "",
      body.total || 0,
      body.notes || "",
    ]);

    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doGet() {
  // Simple health check — buka URL Web App di browser untuk memastikan
  // deployment aktif.
  return jsonResponse({ ok: true, message: "Kasir Laundry receiver aktif" });
}

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
