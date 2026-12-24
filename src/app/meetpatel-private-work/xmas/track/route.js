import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    '';
  if (!url || !key || url.includes('placeholder')) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function GET() {
  const client = getSupabaseClient();
  if (!client) {
    return NextResponse.json({ configured: false, visitors: [] });
  }

  const { data, error } = await client
    .from('xmas_visitors')
    .select('*')
    .order('entered_at', { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json(
      { configured: true, visitors: [], error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ configured: true, visitors: data || [] });
}

export async function POST(request) {
  const client = getSupabaseClient();
  if (!client) {
    return NextResponse.json({ ok: false, configured: false });
  }

  try {
    const body = await request.json();
    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.slice(0, 120) : '';
    const event = typeof body.event === 'string' ? body.event : '';
    if (!sessionId || !event) {
      return NextResponse.json({ ok: false, error: 'Missing sessionId or event' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const userAgent = (request.headers.get('user-agent') || '').slice(0, 260);
    const deviceType = body.deviceType === 'Mobile' ? 'Mobile' : 'Desktop';

    const row = {
      session_id: sessionId,
      device_type: deviceType,
      user_agent: userAgent,
      last_seen_at: now,
    };

    if (event === 'name_submitted') {
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
      const choice = typeof body.choice === 'string' ? body.choice.trim().slice(0, 60) : '';
      if (name) row.visitor_name = name;
      if (choice) row.friend_choice = choice;
      row.name_submitted_at = now;
    } else if (event === 'indoor_letter_opened') {
      row.indoor_letter_opened = true;
      row.indoor_letter_opened_at = now;
    } else if (event === 'outdoor_letter_opened') {
      row.outdoor_letter_opened = true;
      row.outdoor_letter_opened_at = now;
    } else if (event === 'time_update') {
      if (typeof body.indoorSeconds === 'number' && body.indoorSeconds >= 0) {
        row.indoor_seconds = Math.floor(body.indoorSeconds);
      }
      if (typeof body.outdoorSeconds === 'number' && body.outdoorSeconds >= 0) {
        row.outdoor_seconds = Math.floor(body.outdoorSeconds);
      }
    } else if (event !== 'entered') {
      return NextResponse.json({ ok: false, error: 'Unknown event' }, { status: 400 });
    }

    const { error } = await client
      .from('xmas_visitors')
      .upsert(row, { onConflict: 'session_id' });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Invalid request' },
      { status: 400 }
    );
  }
}

export async function DELETE(request) {
  const client = getSupabaseClient();
  if (!client) {
    return NextResponse.json({ ok: false, configured: false }, { status: 400 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const sessionId = searchParams.get('sessionId');
    if (!id && !sessionId) {
      return NextResponse.json({ ok: false, error: 'Missing id or sessionId' }, { status: 400 });
    }

    const query = client.from('xmas_visitors').delete();
    const { error } = id ? await query.eq('id', id) : await query.eq('session_id', sessionId);

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Failed to delete record' },
      { status: 400 }
    );
  }
}
