# 📸 SIBAD Photo Management System

## Overview
Sistem manajemen foto terintegrasi untuk aplikasi SIBAD dengan auto-naming dan folder organization berbasis usulan ID.

## Struktur Folder
```
public/
├── uploads/
│   └── usulan/
│       ├── USL-2025-001/
│       │   ├── ktp_John_Doe.jpg
│       │   ├── kk_John_Doe.jpg
│       │   ├── ft_depan_1234567890123456.jpg
│       │   ├── ft_samping_1234567890123456.jpg
│       │   └── ft_dalam_1234567890123456.jpg
│       ├── USL-2025-002/
│       └── ...
```

## Jenis Foto & Auto-naming

| Jenis | Kode | Format Nama | Contoh |
|-------|------|------------|--------|
| Kartu Tanda Penduduk | `ktp` | `ktp_{nama}` | `ktp_John_Doe.jpg` |
| Kartu Keluarga | `kk` | `kk_{nama}` | `kk_John_Doe.jpg` |
| Foto Depan Rumah | `ft_depan` | `ft_depan_{nik}` | `ft_depan_1234567890123456.jpg` |
| Foto Samping Rumah | `ft_samping` | `ft_samping_{nik}` | `ft_samping_1234567890123456.jpg` |
| Foto Dalam Rumah | `ft_dalam` | `ft_dalam_{nik}` | `ft_dalam_1234567890123456.jpg` |

## API Endpoints

### 1. Upload Foto
**Endpoint:** `POST /api/usulan/upload`

**Content-Type:** `multipart/form-data`

**Parameters:**
- `usulanId` (string, required) - ID usulan, contoh: "USL-2025-001"
- `photoType` (string, required) - Jenis foto: ktp, kk, ft_depan, ft_samping, ft_dalam
- `metadata` (string, required) - Nama (untuk ktp/kk) atau NIK (untuk foto rumah)
- `file` (File, required) - File gambar

**Example Request:**
```javascript
const formData = new FormData();
formData.append('usulanId', 'USL-2025-001');
formData.append('photoType', 'ktp');
formData.append('metadata', 'John Doe');
formData.append('file', ktpFile);

fetch('/api/usulan/upload', {
  method: 'POST',
  body: formData
})
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "file": {
    "filename": "ktp_John_Doe.jpg",
    "size": 2048576,
    "url": "/uploads/usulan/USL-2025-001/ktp_John_Doe.jpg",
    "usulanId": "USL-2025-001",
    "photoType": "ktp",
    "uploadedAt": "2025-12-02T10:30:00.000Z"
  }
}
```

### 2. List Foto
**Endpoint:** `GET /api/usulan/files?usulanId=USL-2025-001`

**Response:**
```json
{
  "usulanId": "USL-2025-001",
  "files": [
    {
      "filename": "ktp_John_Doe.jpg",
      "photoType": "ktp",
      "metadata": "John Doe",
      "size": 2048576,
      "sizeKB": "2000.00",
      "url": "/uploads/usulan/USL-2025-001/ktp_John_Doe.jpg",
      "createdAt": "2025-12-02T10:30:00.000Z",
      "modifiedAt": "2025-12-02T10:30:00.000Z"
    }
  ],
  "totalFiles": 5,
  "totalSize": 10485760,
  "totalSizeMB": "10.00"
}
```

### 3. Delete Foto
**Endpoint:** `DELETE /api/usulan/files?usulanId=USL-2025-001&filename=ktp_John_Doe.jpg`

**Response:**
```json
{
  "success": true,
  "message": "File deleted successfully",
  "filename": "ktp_John_Doe.jpg"
}
```

### 4. Download Inventory Document
**Endpoint:** `POST /api/usulan/document`

**Request Body:**
```json
{
  "usulanId": "USL-2025-001",
  "format": "excel" // atau "pdf"
}
```

**Response:** Binary file (Excel or PDF)

**Format Excel:**
- Sheet 1: Info (Judul, Usulan ID, Total File, Total Ukuran, Tanggal, Dibuat oleh)
- Sheet 2: Detail (Tabel daftar foto)

**Format PDF:**
- Header dengan judul dan informasi
- Tabel daftar foto dengan watermark pembuat
- Informasi: No, Jenis Foto, Nama File, Ukuran, Keterangan

## UI Components

### PhotoUploadForm
Komponen form untuk upload 5 jenis foto

**Location:** `/components/PhotoUploadForm.tsx`

**Props:**
```typescript
interface UploadFormProps {
  usulanId: string
  onUploadComplete?: () => void
}
```

**Features:**
- 5 input fields untuk setiap jenis foto
- Preview image untuk setiap foto
- Metadata input (nama atau NIK)
- File validation (type, size)
- Batch upload
- Error handling

**Usage:**
```tsx
<PhotoUploadForm 
  usulanId="USL-2025-001"
  onUploadComplete={() => console.log('Done')}
/>
```

### FileBrowser
Komponen untuk browse, view, download, dan delete foto

**Location:** `/components/FileBrowser.tsx`

**Props:**
```typescript
interface FileBrowserProps {
  usulanId: string
}
```

**Features:**
- List semua foto dalam folder
- View foto di browser
- Download individual photo
- Delete photo
- Download inventory document (Excel/PDF)
- Refresh file list

**Usage:**
```tsx
<FileBrowser usulanId="USL-2025-001" />
```

## Pages

### /usulan Page
**Location:** `/app/usulan/page.tsx`

**Workflow:**
1. User input Usulan ID (diperlukan dari flow cek-bansos sebelumnya)
2. Upload 5 jenis foto dengan form
3. View, manage, dan download inventory dari foto yang sudah diupload

**Components:**
- `PhotoUploadForm` - Upload interface
- `FileBrowser` - File management interface

## File Size & Format Restrictions

| Kriteria | Nilai |
|----------|-------|
| Max File Size | 5 MB |
| Allowed Formats | JPEG, PNG, WebP |
| MIME Types | image/jpeg, image/png, image/webp |

## Storage Location

Files tersimpan di:
```
{PROJECT_ROOT}/public/uploads/usulan/{usulanId}/{filename}
```

URLs dapat diakses via:
```
/uploads/usulan/{usulanId}/{filename}
```

## Usage Examples

### Complete Upload Flow

```javascript
// 1. Upload semua foto untuk usulan
const usulanId = 'USL-2025-001';
const photos = [
  { type: 'ktp', metadata: 'John Doe', file: ktpFile },
  { type: 'kk', metadata: 'John Doe', file: kkFile },
  { type: 'ft_depan', metadata: '1234567890123456', file: depanFile },
  { type: 'ft_samping', metadata: '1234567890123456', file: sampingFile },
  { type: 'ft_dalam', metadata: '1234567890123456', file: dalamFile }
];

for (const photo of photos) {
  const formData = new FormData();
  formData.append('usulanId', usulanId);
  formData.append('photoType', photo.type);
  formData.append('metadata', photo.metadata);
  formData.append('file', photo.file);
  
  const res = await fetch('/api/usulan/upload', { method: 'POST', body: formData });
  console.log(await res.json());
}

// 2. List semua foto
const listRes = await fetch(`/api/usulan/files?usulanId=${usulanId}`);
const files = await listRes.json();
console.log(files.files);

// 3. Download inventory Excel
const docRes = await fetch('/api/usulan/document', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ usulanId, format: 'excel' })
});
const blob = await docRes.blob();
// Download...

// 4. Delete specific photo
const delRes = await fetch(
  `/api/usulan/files?usulanId=${usulanId}&filename=ktp_John_Doe.jpg`,
  { method: 'DELETE' }
);
console.log(await delRes.json());
```

## Admin Features

Admin dapat:
1. Browse semua foto per usulan
2. Download inventory document (Excel/PDF)
3. View foto dalam browser
4. Delete foto jika diperlukan
5. Track total ukuran storage per usulan

Akses admin file browser via:
- Admin Settings page (akan ditambahkan)
- Direct API calls

## Integration Points

### With Cek Bansos
- User dapatkan Usulan ID setelah check bansos
- Use ID tersebut untuk upload foto di form usulan

### With Admin Dashboard
- Admin dapat view folder per usulan
- Download document untuk reporting

### With Database
- Store foto references di database (future enhancement)
- Dapat link ke database table `usulan_bansos`

## Future Enhancements

1. **Database Integration**
   - Store photo metadata di Supabase
   - Track upload timestamps
   - User audit trail

2. **Advanced Features**
   - Batch upload dengan progress bar
   - Duplicate detection
   - Image optimization
   - Thumbnail generation
   - Archive/ZIP download

3. **Security**
   - User authentication untuk folder
   - Role-based access control
   - Virus scanning
   - Encryption storage

4. **Performance**
   - CDN integration
   - Image caching
   - Lazy loading
   - Background processing

## Troubleshooting

| Issue | Solution |
|-------|----------|
| File gagal upload | Check file size < 5MB, format JPEG/PNG/WebP |
| File tidak terlihat setelah upload | Refresh page atau check API response |
| Folder tidak ada | Folder dibuat otomatis saat upload pertama |
| Permission denied | Pastikan public folder writable |
| Storage penuh | Delete foto lama atau upgrade storage |

## Security Considerations

1. **Path Traversal Protection**
   - Validate usulanId format
   - Normalize file paths
   - Check path boundaries

2. **File Validation**
   - MIME type checking
   - File size limits
   - Extension whitelist

3. **Access Control**
   - Future: User dapat hanya lihat foto miliknya
   - Admin dapat lihat semua
   - Session-based access

---

**Last Updated:** 2025-12-02
**Version:** 1.0
**Status:** Production Ready ✅
