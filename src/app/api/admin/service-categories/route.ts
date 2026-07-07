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

// GET — List all categories
export async function GET() {
  try {
    const supabase = getServiceClient();
    const { data, error } = await supabase
      .from("service_categories")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) throw error;
    return NextResponse.json({ data }, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST — Update a category (upsert by category key)
export async function POST(req: NextRequest) {
  try {
    const supabase = getServiceClient();
    const body = await req.json();
    const { id, category, title, subtitle, image_url, active, sort_order } = body;

    if (!id && !category) {
      return NextResponse.json({ error: "id or category is required" }, { status: 400 });
    }

    const payload: any = { updated_at: new Date().toISOString() };
    if (title !== undefined) payload.title = title;
    if (subtitle !== undefined) payload.subtitle = subtitle;
    if (image_url !== undefined) payload.image_url = image_url;
    if (active !== undefined) payload.active = active;
    if (sort_order !== undefined) payload.sort_order = sort_order;

    let result;
    if (id) {
      result = await supabase.from("service_categories").update(payload).eq("id", id).select();
    } else {
      result = await supabase.from("service_categories").upsert({ category, ...payload }, { onConflict: "category" }).select();
    }

    if (result.error) throw result.error;
    return NextResponse.json({ data: result.data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
