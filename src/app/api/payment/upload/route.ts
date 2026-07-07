import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");

    const supabase = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const formData = await request.formData();
    const file = formData.get("file") as File;
    if (!file) return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = `proof-${Date.now()}-${file.name.replace(/\s+/g, "-")}`;

    const { data, error } = await supabase.storage
      .from("payment-proofs")
      .upload(fileName, buffer, { contentType: file.type, upsert: false });

    if (error) {
      // Fallback ke base64 kalau storage gagal
      const b64 = buffer.toString("base64");
      return NextResponse.json({ url: `data:${file.type};base64,${b64}`, name: fileName });
    }

    const publicUrl = supabase.storage.from("payment-proofs").getPublicUrl(data.path);
    return NextResponse.json({ url: publicUrl.data.publicUrl, name: fileName });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
