# SIBAD - Production Deployment Guide

## 📋 Overview
SIBAD (Sistem Informasi Bantuan Desa) is a comprehensive CMS for managing social aid distribution data at the village level. This guide covers deployment and production readiness.

---

## 🚀 Quick Start

### 1. Environment Setup
Copy the example environment file and configure:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your actual values:
- Supabase credentials (URL, anon key, service role key)
- Cloudinary cloud name and API keys
- Admin credentials
- Other configuration

### 2. Default Configuration
The system comes with production-ready defaults:

**Default Admin Credentials:**
- Username: `Admin`
- Password: `Admin*7788`

**Default Village Profile:**
- Desa: `Desa Kronjo`
- Kecamatan: `Kronjo`
- Kabupaten: `Kab.Tangerang`
- Propinsi: `Banten`

**Developer Signature:**
- Name: `H.DAERUBI HILMI,S.Kom`

These can be modified via the `.siteconfig.json` file or through the admin settings page.

### 3. Installation

```bash
# Install dependencies
npm install

# Run setup wizard (optional)
npm run setup

# Start development server
npm run dev

# Build for production
npm run build
npm start
```

---

## 🔐 Authentication & Security

### Admin Authentication
- Uses bcryptjs for password hashing
- HTTP-only secure cookies for session management
- 7-day session expiry
- Protected routes via middleware

### Accessing Admin Panel
1. Navigate to `http://localhost:3000/admin/login` (or `/admin/login` on production)
2. Use default credentials or configured credentials
3. Upon successful login, redirected to admin dashboard
4. Authentication verified on every admin route access

### Changing Admin Credentials
**Important:** Before production deployment, change default credentials:

1. Login to admin panel
2. Update credentials via settings page (future feature)
3. Or manually update in code and redeploy

---

## 📁 System Architecture

### Key Directories
```
starter/
├── app/
│   ├── admin/              # Admin dashboard & settings
│   ├── api/
│   │   ├── auth/          # Authentication endpoints
│   │   ├── admin/         # Admin-specific APIs
│   │   └── usulan/        # Photo upload/management
│   ├── cek-bansos/        # Social aid verification
│   ├── register/          # User registration
│   └── usulan/            # Photo upload workflow
├── components/            # React components
├── lib/                   # Utility libraries
├── scripts/               # Setup & maintenance scripts
└── public/
    └── uploads/          # Uploaded files storage
```

### API Endpoints

#### Authentication
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/admin/logout` - Admin logout
- `POST /api/auth/register` - User registration

#### Admin Operations
- `GET /api/admin/config` - Get configuration
- `GET/POST /api/admin/usulan` - Manage applications
- `GET/POST /api/admin/download` - Export data
- `POST /api/admin/settings` - Update settings

#### Photo Management
- `POST /api/usulan/upload` - Upload photos
- `GET /api/usulan/files` - List files
- `DELETE /api/usulan/files` - Delete files
- `GET /api/usulan/document` - Generate inventory document

#### Verification
- `GET /api/cek-bansos` - Check social aid eligibility

---

## 📊 Features

### 1. Export & Configuration System
- **Auto-titled Documents:** "DATA USULAN BANTUAN DESA {DESA} TAHUN {YEAR}"
- **Watermark Support:** Diagonal watermark with customizable creator name
- **Multiple Formats:** Excel (XLSX) and PDF export
- **Structured Data:** 2 sheets in Excel (Title + Data)

### 2. Photo Management
- **Auto-naming:** Automatic file naming based on photo type
  - `ktp_{nama}.jpg` - ID Card photo
  - `kk_{nama}.jpg` - Family Card photo
  - `ft_depan_{nik}.jpg` - Front face photo
  - `ft_samping_{nik}.jpg` - Side face photo
  - `ft_dalam_{nik}.jpg` - Inside photo
- **Organized Storage:** Public folder structure: `public/uploads/usulan/{usulanId}/`
- **Inventory Generation:** Excel and PDF document generation
- **File Validation:** Type (JPEG/PNG/WebP) and size (≤5MB) checks

### 3. Admin Dashboard
- Village profile display
- Quick access to key features
- Download data section
- Photo management
- Settings and configuration
- Logout functionality

### 4. Social Aid Verification
- Recipient data checking
- Duplicate detection
- Status verification

---

## 🔧 Configuration Files

### `.siteconfig.json`
Village profile and system configuration:
```json
{
  "village": {
    "desa": "Desa Kronjo",
    "kecamatan": "Kronjo",
    "kabupaten": "Kab.Tangerang",
    "propinsi": "Banten"
  },
  "admin": {
    "email": "admin@sibad.local",
    "username": "Admin"
  },
  "createdBy": "H.DAERUBI HILMI,S.Kom",
  "createdAt": "2025-12-02T00:00:00.000Z"
}
```

### `.env.local`
Environment variables (see `.env.example` for template)

---

## 📦 Deployment

### Prerequisites
- Node.js 18+ or 20+
- npm or yarn
- Supabase account
- Cloudinary account (for photo uploads)

### Deployment Steps

#### Option 1: Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts to configure
```

#### Option 2: Self-Hosted (Docker)
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

Deploy with:
```bash
docker build -t sibad .
docker run -p 3000:3000 --env-file .env.local sibad
```

#### Option 3: Traditional Server
```bash
# On your server
git clone <repository>
cd sibad/starter
npm install
npm run build

# Use PM2 for process management
npm i -g pm2
pm2 start npm --name sibad -- start
pm2 save
```

---

## ✅ Production Checklist

- [ ] Environment variables configured (`.env.local`)
- [ ] Database credentials verified
- [ ] Admin credentials changed from defaults
- [ ] Cloudinary (or alternative) storage configured
- [ ] SSL/HTTPS enabled
- [ ] CORS properly configured
- [ ] File upload limits set appropriately
- [ ] Backup strategy implemented
- [ ] Logging and monitoring configured
- [ ] Regular backups scheduled

---

## 🐛 Troubleshooting

### Issue: Admin login fails
**Solution:**
1. Check credentials in `.env.local`
2. Verify `admin_token` cookie setting
3. Check browser console for errors
4. Clear cookies and try again

### Issue: Photo upload fails
**Solution:**
1. Check Cloudinary configuration
2. Verify file size < 5MB
3. Confirm file format (JPEG, PNG, WebP)
4. Check API response in console

### Issue: Export generates empty file
**Solution:**
1. Verify data exists in database
2. Check Supabase connection
3. Review API logs for errors

---

## 📞 Support & Documentation

- **Setup Guide:** See `PHOTO_MANAGEMENT_GUIDE.md`
- **Export Configuration:** See `EXPORT_CONFIG_GUIDE.md`
- **Updates Log:** See `UPDATES_EXPORT_CONFIG.md`

---

## 📝 License

This project is ready for production deployment. Ensure compliance with local regulations for data management and social aid distribution.

---

**Version:** 1.0.0  
**Last Updated:** December 2, 2025  
**Developer:** H.DAERUBI HILMI,S.Kom
