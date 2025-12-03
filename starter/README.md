# SIBAD Starter (Next.js + TypeScript + Supabase)

This is a starter project scaffold for a CMS Pendataan Bantuan Sosial (SIBAD) built with Next.js (App Router), TypeScript, Tailwind, and Supabase.

Quick start:

1. Copy `.env.example` to `.env.local` and fill in your Supabase keys.
2. cd `starter` && `npm install`
3. `npm run dev` and open `http://localhost:3000`

Setup helper:

If you want to quickly set the village profile and create a starter `.env.local` placeholder file, run the setup script from the repository root:

```bash
# from repo root
node scripts/setup.js

# then start the app
cd starter
npm install
npm run dev
```

The script writes `starter/.siteconfig.json` containing the village profile and a `createdBy` field. The footer on every page will display `created with love by :H.DAERUBI HILMI,S.Kom` and the village profile when available.

Env variables (example):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_PEMBUAT="H.DAERUBI HILMI,S.Kom"
NEXT_PUBLIC_APP_SLOGAN="Tenang Bae,Aja Risi."
```

Notes:
- This starter includes client-side image compression and PDF conversion flows. Server routes upload to Supabase Storage using the service role key (server-side only).
- OTP sending is mocked and stored in `logs` table in Supabase.
