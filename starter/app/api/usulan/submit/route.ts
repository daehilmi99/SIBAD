import { NextResponse } from 'next/server'
import formidable from 'formidable'
import fs from 'fs'
import path from 'path'
import { supabase } from '../../../../lib/supabaseServer'

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

function parseForm(req: any) {
  const form = new formidable.IncomingForm()
  form.keepExtensions = true
  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err)
      resolve({ fields, files })
    })
  })
}

export async function POST(req: any) {
  try {
    // parse
    const { fields, files } = (await parseForm(req)) as any
    // files: ktp_pdf, kk_pdf, rumah_front, rumah_side, rumah_inside
    // upload each to Supabase Storage (service role client)
    const uploaded: any = {}
    const bucket = 'usulan'
    for (const key of Object.keys(files || {})) {
      const f = files[key]
      const buffer = fs.readFileSync(f.path)
      const filename = `${fields.nama}_${fields.nik}_${fields.no_kk}_${key}${path.extname(f.name)}`.replace(/\s+/g,'_')
      const { data, error } = await supabase.storage.from(bucket).upload(filename, buffer, { upsert: false })
      if (error) console.error('upload error', error)
      uploaded[key] = data?.path || null
      // remove temp file
      try { fs.unlinkSync(f.path) } catch (e) {}
    }
    // insert record
    const obj = {
      nama: fields.nama,
      nik: fields.nik,
      no_kk: fields.no_kk,
      jenis_kelamin: fields.jenis_kelamin,
      alamat: fields.alamat,
      desa: fields.desa || '',
      kecamatan: fields.kecamatan || '',
      kabupaten: fields.kabupaten || '',
      propinsi: fields.propinsi || '',
      ktp_url: uploaded.ktp_pdf || null,
      kk_pdf_url: uploaded.kk_pdf || null,
      rumah_front_url: uploaded.rumah_front || null,
      rumah_side_url: uploaded.rumah_side || null,
      rumah_inside_url: uploaded.rumah_inside || null
    }
    const { data, error } = await supabase.from('usulan_bansos').insert([obj]).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true, id: data.id })
  } catch (e: any) {
    console.error(e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
