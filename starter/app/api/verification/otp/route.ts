import { NextResponse } from 'next/server'
import { supabase } from '../../../../lib/supabaseServer'

export async function POST(req: Request) {
  const { phone, otp } = await req.json()
  const { data } = await supabase.from('logs').select().eq('type','otp').order('created_at',{ascending:false}).limit(1).maybeSingle()
  if (!data) return NextResponse.json({ error: 'not found' }, { status: 400 })
  if (data.meta?.otp === otp && data.meta?.phone === phone) return NextResponse.json({ ok: true })
  return NextResponse.json({ ok: false }, { status: 400 })
}
