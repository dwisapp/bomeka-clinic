import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET — Get single event by ID or slug
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    const query = supabase.from("events").select("*").eq("active", true);
    const finalQuery = isUuid ? query.eq("id", id) : query.eq("slug", id);

    const { data, error } = await finalQuery.single();

    if (error || !data) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
