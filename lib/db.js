const sqlite3 = require('sqlite3').verbose()
const fs = require('fs')
const path = require('path')

const dataDir = path.join(process.cwd(), 'data')
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

const dbFile = path.join(dataDir, 'db.sqlite')
const db = new sqlite3.Database(dbFile)

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err)
      resolve({ lastID: this.lastID, changes: this.changes })
    })
  })
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err)
      resolve(row)
    })
  })
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err)
      resolve(rows)
    })
  })
}

async function init() {
  await run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT
  )`)

  await run(`CREATE TABLE IF NOT EXISTS usulan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama TEXT,
    nik TEXT,
    kk TEXT,
    jenis_kelamin TEXT,
    alamat TEXT,
    file_ktp TEXT,
    file_kk_pdf TEXT,
    file_rumah_front TEXT,
    file_rumah_side TEXT,
    file_rumah_inside TEXT,
    status TEXT,
    desa TEXT,
    kecamatan TEXT,
    kabupaten TEXT,
    propinsi TEXT,
    pembuat TEXT,
    slogan TEXT,
    created_at TEXT
  )`)

  // migration: ensure columns exist
  try {
    const info = await all("PRAGMA table_info('usulan')")
    const cols = info.map(c => c.name)
    const additions = [
      ['desa','TEXT'], ['kecamatan','TEXT'], ['kabupaten','TEXT'], ['propinsi','TEXT'], ['pembuat','TEXT'], ['slogan','TEXT']
    ]
    for (const [name,type] of additions) {
      if (!cols.includes(name)) {
        await run(`ALTER TABLE usulan ADD COLUMN ${name} ${type}`)
      }
    }
  } catch (e) {
    // ignore
  }
}

init().catch(err => console.error('DB init error', err))

module.exports = { run, get, all }
