# SIBAD Starter (CMS pendataan bantuan sosial)

Starter fullstack Next.js + API template untuk pendataan usulan bantuan sosial.

Fitur yang disertakan (template):

- Form usulan (upload KTP, KK -> konversi ke PDF, foto rumah 3 sudut)
- Kompresi gambar server-side (`sharp`)
- Konversi KK ke PDF (`pdfkit`)
- Penyimpanan file dengan auto-naming `namaLengkap_nik_kk`
- Role: `user`, `operator`, `admin` (JWT sederhana)
- Daftar antri usulan (tabel)
- Endpoint download untuk admin (Excel / PDF)
- Template API `cekbansos` sebagai placeholder (tidak mem-bypass captcha)

Catatan penting tentang captcha:

Permintaan untuk otomatis "cekbansos.kemensos tanpa mengisi captcha" adalah permintaan untuk melewati mekanisme keamanan (captcha). Saya tidak dapat membantu membuat atau menyediakan mekanisme yang berusaha mengakali atau melewati captcha. Template ini menyediakan placeholder API untuk integrasi resmi.

Cara pakai (lokal):

1. Install dependencies

```bash
npm install
```

2. Run development server

```bash
npm run dev
```

3. Akses: `http://localhost:3000`

File upload disimpan di `public/uploads`.

Deploy: project ini menggunakan Next.js sehingga mudah dideploy ke Vercel. Pastikan `node_modules` ter-install pada server dan `public/uploads` dapat ditulis oleh runtime (serverless storage dapat menggunakan Supabase Storage atau Cloudinary).

Setup awal & admin seeding:

- Untuk membuat admin default jalankan:

```bash
node scripts/seedAdmin.js
# optional: SEED_ADMIN_USER=username SEED_ADMIN_PASS=yourpass node scripts/seedAdmin.js
```

Quick installer:

There is a small interactive setup helper that writes a site config and a `.env.local` placeholder for the `starter` app.

Run this from repository root:

```bash
node scripts/setup.js
```

It will create `starter/.siteconfig.json` with the village profile (desa, kecamatan, kabupaten, propinsi) and add a `createdBy` value. The starter's footer will read this file and display the village info and the signature `created with love by :H.DAERUBI HILMI,S.Kom` on every page.

Endpoint `POST /api/auth/register` tersedia untuk membuat user baru (username, password, role). Gunakan hanya saat development atau lindungi endpoint saat produksi.

Captcha & `cekbansos`:

- Saya tidak membuat mekanisme bypass captcha. Untuk fitur `cekbansos`, Anda harus menggunakan API resmi atau alur manual captcha (user men-solve captcha di front-end). Endpoint placeholder `pages/api/cekbansos.js` memberi penjelasan.

Storage di Vercel:

- Vercel adalah environment serverless; menyimpan file ke `public/uploads` tidak tahan lama. Untuk deployment production, gunakan Supabase Storage atau Cloudinary. Kedua layanan memiliki tier gratis dan dapat diintegrasikan mudah ke Next.js.

Google Drive Integration (optional):

Untuk menyimpan salinan laporan otomatis ke Google Drive, siapkan Service Account JSON dan simpan isinya ke environment variable `GDRIVE_SERVICE_ACCOUNT_JSON` (isi file JSON). Selain itu buat folder di Drive dan isi `GDRIVE_FOLDER_ID` dengan ID folder tersebut.

Env example:

```
GDRIVE_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'
GDRIVE_FOLDER_ID=0Bxxxyourfolderid
```

Jika `GDRIVE_SERVICE_ACCOUNT_JSON` dan `GDRIVE_FOLDER_ID` diset, endpoint download akan meng-upload salinan laporan (Excel/PDF) ke folder tersebut setelah pembuatan.

Catatan tentang TeraBox:

- TeraBox tidak memiliki dokumentasi publik yang konsisten untuk integrasi server-side di semua wilayah. Jika Anda ingin integrasi TeraBox, berikan detail API/credential dan saya akan bantu menambahkan integrasi serupa.

# SIBAD
Sistem informasi Bantuan Desa 

## Enabling Scraping and Google Drive (optional, opt-in)

- Scraping with headless Chromium: the project includes a `cek-bansos` route that can perform scraping using `puppeteer-core` + `chrome-aws-lambda`.
	- This is intentionally OFF by default to avoid bundling large native dependencies. To enable runtime scraping, set the environment variable `ENABLE_SCRAPE=true` on the server and provide a Chromium executable path if necessary:

```bash
ENABLE_SCRAPE=true
PUPPETEER_EXECUTABLE_PATH=/path/to/chrome-or-chromium
```

	- Note: Puppeteer and chrome launchers require a compatible Chrome/Chromium binary on the host (or the chrome-aws-lambda runtime). For serverless platforms, follow the platform's guidance for shipping a browser binary, or run scraping from a separate service.
	- Security & legality: only enable scraping for sites you are permitted to scrape and respect robots/captcha and the site's terms of service. This template provides a simulated fallback when scraping is disabled.

- Google Drive: there are two ways to provide Drive credentials to the app:
	- `GDRIVE_SERVICE_ACCOUNT_JSON`: set this env var to the full service-account JSON string (useful for Vercel/hosted envs).
	- `GDRIVE_CREDENTIALS_PATH`: an alternative path to a JSON file on disk that contains the service account credentials (useful for local/dev).

Example env (sensitive values should not be committed):

```bash
# Option A: inline JSON (recommended for server env variables)
GDRIVE_SERVICE_ACCOUNT_JSON='{"type":"service_account", ... }'
GDRIVE_FOLDER_ID=your_drive_folder_id_here

# Option B: credentials path (local dev)
GDRIVE_CREDENTIALS_PATH=/home/user/keys/gdrive-sa.json
GDRIVE_FOLDER_ID=your_drive_folder_id_here
```

After configuring these vars, Drive uploads from server routes will work. If not present, the app will fall back to storing files using the configured storage provider (e.g., Supabase, Cloudinary) or local uploads during development.
