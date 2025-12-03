import { useState } from 'react'

function compressImageClient(file, maxWidth = 1600, quality = 0.7) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = function (ev) {
      const img = new Image()
      img.onload = function () {
        const canvas = document.createElement('canvas')
        const ratio = Math.min(1, maxWidth / img.width)
        canvas.width = Math.round(img.width * ratio)
        canvas.height = Math.round(img.height * ratio)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob((blob) => {
          // preserve original filename if possible
          const newFile = new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' })
          resolve(newFile)
        }, 'image/jpeg', quality)
      }
      img.src = ev.target.result
    }
    reader.readAsDataURL(file)
  })
}

export default function Usulan() {
  const [msg, setMsg] = useState('')

  async function submit(e) {
    e.preventDefault()
    setMsg('Mengompres gambar...')
    const formEl = e.target
    const ktpFile = formEl.ktp.files[0]
    const kkFile = formEl.kk_img.files[0]
    const frontFile = formEl.rumah_front.files[0]
    const sideFile = formEl.rumah_side.files[0]
    const insideFile = formEl.rumah_inside.files[0]

    // compress client-side
    const ktpC = await compressImageClient(ktpFile)
    const kkC = await compressImageClient(kkFile)
    const fC = await compressImageClient(frontFile)
    const sC = await compressImageClient(sideFile)
    const iC = await compressImageClient(insideFile)

    const form = new FormData()
    form.append('nama', formEl.nama.value)
    form.append('nik', formEl.nik.value)
    form.append('kk', formEl.kk.value)
    form.append('desa', formEl.desa.value)
    form.append('kecamatan', formEl.kecamatan.value)
    form.append('kabupaten', formEl.kabupaten.value)
    form.append('propinsi', formEl.propinsi.value)
    form.append('jenis_kelamin', formEl.jenis_kelamin.value)
    form.append('alamat', formEl.alamat.value)
    form.append('ktp', ktpC, ktpC.name)
    form.append('kk_img', kkC, kkC.name)
    form.append('rumah_front', fC, fC.name)
    form.append('rumah_side', sC, sC.name)
    form.append('rumah_inside', iC, iC.name)

    setMsg('Mengirim...')
    const res = await fetch('/api/usulan', { method: 'POST', body: form })
    const data = await res.json()
    if (res.ok) setMsg('Sukses: ' + data.message)
    else setMsg('Error: ' + data.error)
  }

  return (
    <div>
      <h2 style={{marginTop:0}}>Form Usulan Bantuan Sosial</h2>
      <form onSubmit={submit} encType="multipart/form-data">
        <label>Nama Lengkap<input name="nama" required /></label>
        <label>No NIK<input name="nik" required /></label>
        <label>No KK<input name="kk" required /></label>
        <label>Desa<input name="desa" required /></label>
        <label>Kecamatan<input name="kecamatan" required /></label>
        <label>Kabupaten<input name="kabupaten" required /></label>
        <label>Propinsi<input name="propinsi" required /></label>
        <label>Jenis Kelamin<select name="jenis_kelamin"><option>Pria</option><option>Wanita</option></select></label>
        <label>Alamat<textarea name="alamat" required /></label>

        <label>Foto KTP<input type="file" name="ktp" accept="image/*" required /></label>
        <label>Foto KK (akan dikonversi ke PDF)<input type="file" name="kk_img" accept="image/*" required /></label>

        <label>Foto Rumah - Tampak Depan<input type="file" name="rumah_front" accept="image/*" required /></label>
        <label>Foto Rumah - Tampak Samping<input type="file" name="rumah_side" accept="image/*" required /></label>
        <label>Foto Rumah - Tampak Dalam<input type="file" name="rumah_inside" accept="image/*" required /></label>

        <button type="submit">Kirim Usulan</button>
      </form>
      <p className="muted">{msg}</p>
    </div>
  )
}
