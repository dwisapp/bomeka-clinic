import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getService() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY not set");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

function getErrorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Terjadi kesalahan.";
}

export async function GET() {
  try {
    const supabase = getService();
    const { data, error } = await supabase
      .from("hero_slides")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ data }, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: getErrorMessage(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = getService();
    const { title, description, image_url, active, sort_order } = await request.json();
    if (!title || !description || !image_url) {
      return NextResponse.json({ error: "title, description, dan image_url wajib." }, { status: 400 });
    }
    const { data, error } = await supabase.from("hero_slides").insert({
      title,
      description,
      image_url,
      active: active ?? true,
      sort_order: sort_order || 0,
    }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch (err: unknown) {
    return NextResponse.json({ error: getErrorMessage(err) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = getService();
    const { id, ...updates } = await request.json();
    if (!id) return NextResponse.json({ error: "id wajib." }, { status: 400 });
    const allowed = ["title", "description", "image_url", "active", "sort_order"];
    const filtered: Record<string, string | number | boolean | null> = { updated_at: new Date().toISOString() };
    for (const k of allowed) if (updates[k] !== undefined) filtered[k] = updates[k];
    const { error } = await supabase.from("hero_slides").update(filtered).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data: { id, ...filtered } });
  } catch (err: unknown) {
    return NextResponse.json({ error: getErrorMessage(err) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = getService();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id wajib." }, { status: 400 });
    await supabase.from("hero_slides").delete().eq("id", id);
    return NextResponse.json({ data: { id } });
  } catch (err: unknown) {
    return NextResponse.json({ error: getErrorMessage(err) }, { status: 500 });
  }
}
