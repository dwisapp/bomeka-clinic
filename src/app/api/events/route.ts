import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET — List all upcoming active events (public)
export async function GET() {
  try {
    const today = new Date().toISOString().split("T")[0];

    const { data, error } = await supabase
      .from("events")
      .select("id, slug, title, excerpt, image_url, event_date, event_time, location, published_at")
      .eq("active", true)
      .gte("event_date", today)
      .order("event_date", { ascending: true });

    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
