#!/usr/bin/env node
const fs = require('fs')
const path = require('path')
const readline = require('readline')

const starterDir = path.join(__dirname, '..', 'starter')
const outConfig = path.join(starterDir, '.siteconfig.json')
const outEnv = path.join(starterDir, '.env.local')

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => rl.question(question, (ans) => { rl.close(); resolve(ans) }))
}

async function main() {
  console.log('\nSIBAD - Setup Wizard')
  console.log('This will create a basic site config file at starter/.siteconfig.json')

  // Support environment variables for non-interactive usage
  const env = process.env
  const args = process.argv.slice(2)
  const yes = args.includes('--yes') || args.includes('-y')

  const defaultVillage = {
    desa: env.SIBAD_DESA || 'Nama Desa',
    kecamatan: env.SIBAD_KECAMATAN || 'Kecamatan',
    kabupaten: env.SIBAD_KABUPATEN || 'Kabupaten',
    propinsi: env.SIBAD_PROPINSI || env.SIBAD_PROPINSI || 'Propinsi'
  }

  let desa = env.SIBAD_DESA || ''
  let kecamatan = env.SIBAD_KECAMATAN || ''
  let kabupaten = env.SIBAD_KABUPATEN || ''
  let propinsi = env.SIBAD_PROPINSI || ''
  let adminEmail = env.SIBAD_ADMIN_EMAIL || ''

  if (yes) {
    desa = desa || defaultVillage.desa
    kecamatan = kecamatan || defaultVillage.kecamatan
    kabupaten = kabupaten || defaultVillage.kabupaten
    propinsi = propinsi || defaultVillage.propinsi
    adminEmail = adminEmail || ''
  } else {
    // prompt for any missing values
    if (!desa) desa = (await ask('Nama Desa: ')).trim()
    if (!kecamatan) kecamatan = (await ask('Kecamatan: ')).trim()
    if (!kabupaten) kabupaten = (await ask('Kabupaten: ')).trim()
    if (!propinsi) propinsi = (await ask('Propinsi/Provinsi: ')).trim()
    if (!adminEmail) adminEmail = (await ask('Admin email (for reference): ')).trim()
  }

  const config = {
    village: {
      desa: desa || defaultVillage.desa,
      kecamatan: kecamatan || defaultVillage.kecamatan,
      kabupaten: kabupaten || defaultVillage.kabupaten,
      propinsi: propinsi || defaultVillage.propinsi
    },
    admin: {
      email: adminEmail || ''
    },
    createdBy: 'H.DAERUBI HILMI,S.Kom',
    createdAt: new Date().toISOString()
  }

  try {
    if (!fs.existsSync(starterDir)) fs.mkdirSync(starterDir, { recursive: true })
    fs.writeFileSync(outConfig, JSON.stringify(config, null, 2), { encoding: 'utf8' })
    console.log('Wrote', outConfig)

    if (!fs.existsSync(outEnv)) {
      const envContents = `# Copy any necessary values here
# For Supabase (example):
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Cloudinary (optional)
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
`
      fs.writeFileSync(outEnv, envContents, { encoding: 'utf8' })
      console.log('Created starter/.env.local with placeholders (edit with real values)')
    } else {
      console.log('starter/.env.local already exists — leaving it untouched')
    }

    console.log('\nSetup complete. Next steps:')
    console.log(`- Review and edit ${path.relative(process.cwd(), outEnv)} with your Supabase/Cloudinary keys.`)
    console.log(`- If you use Supabase, apply DB schema and RLS policies.`)
    console.log(`- Start dev server: cd starter && npm install && npm run dev`)
  } catch (err) {
    console.error('Failed to write config:', err)
    process.exit(1)
  }
}

main()
