import { NextResponse } from 'next/server';
import { seed } from '@/payload/seed';

export async function POST(request: Request) {
  const secret = process.env.PAYLOAD_SECRET;
  const authHeader = request.headers.get('authorization');

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await seed();
    return NextResponse.json({ ok: true, message: 'Seed completed successfully.' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Seed failed';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
