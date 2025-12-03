#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const envPath = path.join(__dirname, '../.env.local');
const configPath = path.join(__dirname, '../.siteconfig.json');

/**
 * Prompt user for input
 */
function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

/**
 * Get environment variable from process.env or prompt user
 */
async function getEnvValue(key, defaultValue = '') {
  if (process.env[key]) {
    return process.env[key];
  }
  const answer = await prompt(`${key} (default: ${defaultValue}): `);
  return answer || defaultValue;
}

/**
 * Setup function
 */
async function setup() {
  console.log('\n🚀 SIBAD Setup Wizard\n');
  console.log('This will configure your SIBAD instance.\n');

  // Village Profile
  console.log('📍 VILLAGE PROFILE');
  const desa = await getEnvValue('SIBAD_DESA', 'Desa Kronjo');
  const kecamatan = await getEnvValue('SIBAD_KECAMATAN', 'Kronjo');
  const kabupaten = await getEnvValue('SIBAD_KABUPATEN', 'Kab.Tangerang');
  const propinsi = await getEnvValue('SIBAD_PROPINSI', 'Banten');
  const createdBy = await getEnvValue('SIBAD_CREATED_BY', 'H.DAERUBI HILMI,S.Kom');

  // Admin Email
  console.log('\n👤 ADMIN ACCOUNT');
  const email = await getEnvValue('SIBAD_ADMIN_EMAIL', 'admin@sibad.local');

  // Supabase Configuration
  console.log('\n🔐 SUPABASE CONFIGURATION');
  const supabaseUrl = await getEnvValue('NEXT_PUBLIC_SUPABASE_URL', '');
  const supabaseAnonKey = await getEnvValue('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
  const supabaseServiceRoleKey = await getEnvValue('SUPABASE_SERVICE_ROLE_KEY', '');

  // Cloudinary Configuration
  console.log('\n☁️  CLOUDINARY (OPTIONAL)');
  const cloudinaryUrl = await getEnvValue('CLOUDINARY_URL', '');

  // Create config
  const siteConfig = {
    village: {
      desa,
      kecamatan,
      kabupaten,
      propinsi,
    },
    admin: {
      email,
    },
    createdBy,
    createdAt: new Date().toISOString(),
  };

  // Create .env.local
  const envContent = `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${supabaseAnonKey}
SUPABASE_SERVICE_ROLE_KEY=${supabaseServiceRoleKey}

# Cloudinary (optional)
CLOUDINARY_URL=${cloudinaryUrl}

# Site Configuration (overridden by .siteconfig.json if present)
NEXT_PUBLIC_DESA=${desa}
NEXT_PUBLIC_KECAMATAN=${kecamatan}
NEXT_PUBLIC_KABUPATEN=${kabupaten}
NEXT_PUBLIC_PROPINSI=${propinsi}
NEXT_PUBLIC_CREATED_BY=${createdBy}
`;

  // Write files
  try {
    fs.writeFileSync(configPath, JSON.stringify(siteConfig, null, 2));
    console.log(`✅ Created: ${configPath}`);

    fs.writeFileSync(envPath, envContent);
    console.log(`✅ Created: ${envPath}`);

    console.log('\n✨ Setup complete! Configuration saved.\n');
    console.log(`📍 Village: ${desa}, ${kecamatan}, ${kabupaten}, ${propinsi}`);
    console.log(`👤 Admin Email: ${email}`);
    console.log(`💼 Created By: ${createdBy}`);
    if (supabaseUrl) {
      console.log(`🔐 Supabase URL: ${supabaseUrl}`);
    }
  } catch (error) {
    console.error(`❌ Error writing files:`, error);
    process.exit(1);
  }

  rl.close();
}

setup().catch((error) => {
  console.error('❌ Setup failed:', error);
  process.exit(1);
});
