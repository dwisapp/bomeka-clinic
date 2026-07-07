import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getService() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY not set");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

// GET - Public: list active promos (for homepage)
export async function GET() {
  try {
    const supabase = getService();
    const { data, error } = await supabase
      .from("promo_banners")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ data }, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST - Create promo
export async function POST(request: Request) {
  try {
    const supabase = getService();
    const { title, image_url, link_url, active, sort_order } = await request.json();
    if (!title || !image_url) return NextResponse.json({ error: "title dan image_url wajib." }, { status: 400 });
    const { data, error } = await supabase.from("promo_banners").insert({
      title, image_url, link_url: link_url || null, active: active ?? true, sort_order: sort_order || 0,
    }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PATCH - Update promo
export async function PATCH(request: Request) {
  try {
    const supabase = getService();
    const { id, ...updates } = await request.json();
    if (!id) return NextResponse.json({ error: "id wajib." }, { status: 400 });
    const allowed = ["title", "image_url", "link_url", "active", "sort_order"];
    const filtered: Record<string, any> = { updated_at: new Date().toISOString() };
    for (const k of allowed) if (updates[k] !== undefined) filtered[k] = updates[k];
    const { error } = await supabase.from("promo_banners").update(filtered).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data: { id, ...filtered } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE - Remove promo
export async function DELETE(request: Request) {
  try {
    const supabase = getService();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id wajib." }, { status: 400 });
    await supabase.from("promo_banners").delete().eq("id", id);
    return NextResponse.json({ data: { id } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
