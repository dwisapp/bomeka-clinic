import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

// GET — List all events
export async function GET() {
  try {
    const supabase = getServiceClient();
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: true });

    if (error) throw error;
    return NextResponse.json({ data }, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST — Create or update event
export async function POST(req: NextRequest) {
  try {
    const supabase = getServiceClient();
    const body = await req.json();
    const { id, title, excerpt, content, image_url, event_date, event_time, location, active } = body;

    if (!title) return NextResponse.json({ error: "title is required" }, { status: 400 });

    const slug = body.slug || slugify(title);
    const payload: any = { title, slug, updated_at: new Date().toISOString() };
    if (excerpt !== undefined) payload.excerpt = excerpt;
    if (content !== undefined) payload.content = content;
    if (image_url !== undefined) payload.image_url = image_url;
    if (event_date !== undefined) payload.event_date = event_date;
    if (event_time !== undefined) payload.event_time = event_time;
    if (location !== undefined) payload.location = location;
    if (active !== undefined) payload.active = active;

    let result;
    if (id) {
      result = await supabase.from("events").update(payload).eq("id", id).select();
    } else {
      result = await supabase.from("events").insert(payload).select();
    }

    if (result.error) throw result.error;
    return NextResponse.json({ data: result.data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE — Delete event
export async function DELETE(req: NextRequest) {
  try {
    const supabase = getServiceClient();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
