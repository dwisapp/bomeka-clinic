import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET — List all active news (public)
export async function GET() {
  try {
    const { data, error } = await supabase
      .from("news")
      .select("id, slug, title, excerpt, image_url, published_at")
      .eq("active", true)
      .order("published_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
