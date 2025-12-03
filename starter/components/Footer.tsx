import fs from 'fs'
import path from 'path'

let config: { createdBy?: string; village?: any } | null = null
try {
  // Try to load site config written by setup script
  const cfgPath = path.join(process.cwd(), '.siteconfig.json')
  if (fs.existsSync(cfgPath)) {
    const raw = fs.readFileSync(cfgPath, 'utf8')
    config = JSON.parse(raw)
  } else {
    // fallback to starter-level config
    const alt = path.join(process.cwd(), 'starter', '.siteconfig.json')
    if (fs.existsSync(alt)) {
      const raw = fs.readFileSync(alt, 'utf8')
      config = JSON.parse(raw)
    }
  }
} catch (e) {
  config = null
}

// Server-side validation: ensure createdBy is always present
const createdBy = config?.createdBy?.trim() || 'H.DAERUBI HILMI,S.Kom'
const village = config?.village

export default function Footer() {
  return (
    <footer>
      <div className="space-y-2">
        <div className="text-lg font-semibold">✨ created with love by: <span className="text-blue-300">{createdBy}</span></div>
        {village && (
          <div className="text-sm opacity-90">
            📍 {[village.desa, village.kecamatan, village.kabupaten, village.propinsi]
              .filter((v: string) => v)
              .join(', ')}
          </div>
        )}
      </div>
      <div className="mt-4 pt-4 border-t border-gray-600/50 text-xs opacity-75">
        © 2025 SIBAD - Sistem Informasi Bantuan Desa
      </div>
    </footer>
  )
}
