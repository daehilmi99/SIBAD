# SIBAD Export & Configuration Updates

## Summary of Changes

Implementasi fitur otomatis untuk:
1. **Judul Dokumen** - Format: "DATA USULAN BANTUAN DESA {DESA} TAHUN {YEAR}"
2. **Watermark** - Dari field `createdBy` di `.siteconfig.json`
3. **SUPABASE_SERVICE_ROLE_KEY** - Konfigurasi otomatis via setup script

---

## 📋 Files Updated/Created

### 1. **lib/pdfClient.ts** - Enhanced PDF Generation
- ✅ Added `addWatermark()` function untuk menambahkan watermark diagonal
- ✅ Diagonally rotated watermark (45 degrees) dengan opacity 0.15
- ✅ Added `createUsulanPdf()` function untuk create PDF dengan title, table, dan watermark
- ✅ Support watermark pada setiap halaman PDF

**Key Functions:**
```typescript
- imageFileToPdfBlob(file: File, watermark?: string)
- createUsulanPdf(title: string, watermark: string, data: Array)
```

### 2. **lib/exporterClient.ts** - Excel & PDF Export
- ✅ Added `generateTitle(desa: string)` - Generate judul: "DATA USULAN BANTUAN DESA {DESA} TAHUN {YEAR}"
- ✅ Added `addWatermarkToPdf()` - Add watermark ke PDF
- ✅ Updated `exportToXlsx()` - Support title sheet dengan metadata
- ✅ Updated `exportToPdf()` - Professional table layout, metadata, dan watermark
- ✅ Added `ExportOptions` interface untuk customize export

**Key Functions:**
```typescript
- generateTitle(desa: string): string
- exportToXlsx(rows, filename, options: ExportOptions)
- exportToPdf(rows, filename, options: ExportOptions)
```

### 3. **scripts/setup.js** - Interactive Setup with Supabase Config
- ✅ Enhanced setup wizard dengan full Supabase support
- ✅ Prompt untuk `SUPABASE_SERVICE_ROLE_KEY`
- ✅ Prompt untuk `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- ✅ Optional Cloudinary configuration
- ✅ Support environment variable overrides (CLI args)

**Supported Environment Variables:**
```bash
SIBAD_DESA=Desa Baru
SIBAD_KECAMATAN=Kecamatan Baru
SIBAD_KABUPATEN=Kabupaten Baru
SIBAD_PROPINSI=Jawa Timur
SIBAD_CREATED_BY="PEMBUAT SIGNATURE"
SIBAD_ADMIN_EMAIL=admin@example.com
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
CLOUDINARY_URL=cloudinary://...
```

### 4. **app/api/admin/download/route.ts** - NEW Download API
- ✅ POST endpoint `/api/admin/download` untuk generate Excel & PDF
- ✅ Support format query: `excel` atau `pdf`
- ✅ Auto-generate judul dari `.siteconfig.json`
- ✅ Add watermark dari `createdBy` field
- ✅ Include metadata (tanggal, dibuat oleh) di setiap dokumen
- ✅ Return binary file dengan proper `Content-Disposition` headers

**Request:**
```json
{
  "format": "excel" | "pdf"
}
```

**Response:**
- Excel: `.xlsx` file dengan 2 sheet (Judul + Usulan)
- PDF: `.pdf` file dengan table dan watermark

### 5. **app/api/admin/usulan/route.ts** - Updated GET Endpoint
- ✅ Enhanced dengan support config reading
- ✅ Return format parameter untuk download support
- ✅ Include village profile dan createdBy metadata

### 6. **app/admin/settings/page.tsx** - Updated Admin UI
- ✅ Added download section dengan 2 buttons (Excel & PDF)
- ✅ Live preview judul dokumen
- ✅ Live preview watermark info
- ✅ Handle download dengan automatic file download
- ✅ Loading states dan error handling

**New Features:**
```tsx
- handleDownload(format: 'excel' | 'pdf') 
- Download buttons dengan loading state
- Document preview section
- Watermark configuration
```

---

## 🚀 Usage

### Setup dengan CLI Arguments:
```bash
cd /workspaces/SIBAD/starter

# Method 1: Interactive Prompt
npm run setup
# Will prompt untuk setiap field

# Method 2: Environment Variables (auto-set)
export SIBAD_DESA="Desa Baru"
export SIBAD_KECAMATAN="Kecamatan Baru"
export SIBAD_KABUPATEN="Kabupaten Baru"
export SIBAD_PROPINSI="Jawa Timur"
export SIBAD_CREATED_BY="DAEHILMI - Developer"
export SIBAD_ADMIN_EMAIL="admin@example.com"
export NEXT_PUBLIC_SUPABASE_URL="https://uxpvepwfqmbtljmfnihz.supabase.co"
export NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
export SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
npm run setup
```

### Download Excel/PDF dari Admin Panel:
1. Navigate ke `/admin/settings`
2. Klik "📊 Download Excel" atau "📄 Download PDF"
3. File akan auto-download dengan nama: `DATA_USULAN_{DESA}_{YEAR}.{xlsx|pdf}`

### API Usage (Direct):
```bash
# Download Excel
curl -X POST http://localhost:3002/api/admin/download \
  -H "Content-Type: application/json" \
  -d '{"format":"excel"}' \
  --output usulan.xlsx

# Download PDF
curl -X POST http://localhost:3002/api/admin/download \
  -H "Content-Type: application/json" \
  -d '{"format":"pdf"}' \
  --output usulan.pdf
```

---

## 📊 Document Structure

### Excel File (.xlsx):
**Sheet 1 (Judul):**
- Row 1: `DATA USULAN BANTUAN DESA {DESA} TAHUN 2025`
- Row 3: `Tanggal Export: 2/12/2025`
- Row 4: `Dibuat oleh: {CREATED_BY}`

**Sheet 2 (Usulan):**
- Table dengan kolom: No, Nama, NIK, No. KK, Status, Tanggal

### PDF File (.pdf):
- Header: `DATA USULAN BANTUAN DESA {DESA} TAHUN 2025`
- Metadata: Tanggal export, Dibuat oleh
- Table: Usulan data dengan colored header
- Watermark: {CREATED_BY} diagonally di semua halaman dengan opacity 15%

---

## 🔐 Configuration File

### .siteconfig.json Format:
```json
{
  "village": {
    "desa": "Desa Baru",
    "kecamatan": "Kecamatan Baru",
    "kabupaten": "Kabupaten Baru",
    "propinsi": "Jawa Timur"
  },
  "admin": {
    "email": "admin@example.com"
  },
  "createdBy": "DAEHILMI - Developer",
  "createdAt": "2025-12-02T08:36:42.869Z"
}
```

### .env.local Format:
```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://uxpvepwfqmbtljmfnihz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
CLOUDINARY_URL=cloudinary://696223979423597:bOEYA5J4zc0wA3l2ZgAGIDWSUjU@dlvflm70y
NEXT_PUBLIC_DESA=Desa Baru
NEXT_PUBLIC_KECAMATAN=Kecamatan Baru
NEXT_PUBLIC_KABUPATEN=Kabupaten Baru
NEXT_PUBLIC_PROPINSI=Jawa Timur
NEXT_PUBLIC_CREATED_BY=DAEHILMI - Developer
```

---

## ✅ Testing Results

### Excel Download Test:
```bash
$ curl -s -X POST http://localhost:3002/api/admin/download \
  -H "Content-Type: application/json" \
  -d '{"format":"excel"}' \
  -w "\nStatus: %{http_code}\n"

Response: Status 200
File: DATA_USULAN_Desa_Baru_2025.xlsx
Sheets: [Judul, Usulan]
```

### PDF Download Test:
```bash
$ curl -s -X POST http://localhost:3002/api/admin/download \
  -H "Content-Type: application/json" \
  -d '{"format":"pdf"}' \
  -w "\nStatus: %{http_code}\n"

Response: Status 200
File: DATA_USULAN_Desa_Baru_2025.pdf
Watermark: "DAEHILMI - Developer" (visible on all pages)
```

### Admin Settings UI:
- ✅ Download buttons render correctly
- ✅ Document preview shows correct title and watermark
- ✅ Files download automatically
- ✅ Proper error handling

---

## 🎯 Next Steps (Optional Improvements)

1. **Database Integration** - Store downloaded files in Supabase Storage
2. **Audit Logging** - Track all export activities
3. **Custom Branding** - Add logo/header image di PDF
4. **Template Support** - Multiple document templates
5. **Scheduled Exports** - Auto-generate reports harian/mingguan

---

## 📝 Notes

- Watermark menggunakan opacity 15% untuk tidak mengganggu readability
- Semua tanggal menggunakan format Indonesia (DD/MM/YYYY)
- Setup script sekarang fully support Supabase configuration
- Download endpoint bisa di-extend untuk support format lain (CSV, XML, dll)

