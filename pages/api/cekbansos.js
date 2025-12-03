// Placeholder API for cekbansos.
// NOTE: Bypassing captcha/automation is not supported here.
// This endpoint can be extended to call an official API if available.

export default async function handler(req, res) {
  res.status(400).json({
    error: 'Direct captcha bypass is not permitted. Integrate via official APIs or require manual captcha completion.'
  })
}
