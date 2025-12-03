import { NextResponse } from 'next/server'
import { generateCaptcha } from '../../../lib/captcha'

export async function GET() {
  try {
    const captcha = generateCaptcha()
    return NextResponse.json(captcha)
  } catch (error) {
    console.error('Captcha generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate captcha' },
      { status: 500 }
    )
  }
}
