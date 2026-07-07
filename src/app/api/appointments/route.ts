import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function POST(request: Request) {
  try {
    const supabase = getServiceClient();
    const body = await request.json();
    let { customer_id, service_id, staff_id, date, time_start, time_end, status, notes, customer_name, customer_phone, payment_proof_url } = body;

    // Resolve service slug to UUID if service_id is not a UUID
    if (service_id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(service_id)) {
      const { data: services } = await supabase
        .from("services")
        .select("id")
        .eq("category", service_id)
        .eq("active", true)
        .limit(1);

      if (services && services.length > 0) {
        service_id = services[0].id;
      } else {
        return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 400 });
      }
    }

    // Auto-create customer if name provided but no customer_id
    if (!customer_id && customer_name) {
      const { data: newCustomer, error: custError } = await supabase
        .from("customers")
        .insert({ name: customer_name, phone: customer_phone || "-" })
        .select()
        .single();
      if (!custError && newCustomer) {
        customer_id = newCustomer.id;
      } else if (custError) {
        return NextResponse.json({ error: `Gagal membuat data pelanggan: ${custError.message}` }, { status: 400 });
      }
    }

    if (!customer_id || !service_id || !date || !time_start) {
      return NextResponse.json({ error: "customer, service, date, dan time_start wajib diisi." }, { status: 400 });
    }

    // Validate status against allowed values
    const allowedStatuses = ['pending_payment', 'awaiting_verification', 'pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'];
    const finalStatus = allowedStatuses.includes(status) ? status : 'pending';

    const { data, error } = await supabase.from("appointments").insert({
      customer_id,
      service_id,
      staff_id: staff_id || null,
      date,
      time_start,
      time_end: time_end || time_start,
      status: finalStatus,
      notes: notes || null,
      payment_proof_url: payment_proof_url || null,
    }).select().single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Generate booking number
    try {
      const { data: bookingData, error: bookingError } = await supabase
        .rpc("next_booking_number", { appt_date: date });

      if (!bookingError && bookingData) {
        const { error: updateError } = await supabase
          .from("appointments")
          .update({ booking_number: bookingData })
          .eq("id", data.id);

        if (!updateError) {
          data.booking_number = bookingData;
        }
      }
    } catch {
      // Fallback: generate locally
      const localBn = `BOK-${date.replace(/-/g, "")}-${data.id.slice(0, 3).toUpperCase()}`;
      await supabase.from("appointments").update({ booking_number: localBn }).eq("id", data.id);
      data.booking_number = localBn;
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = getServiceClient();
    const { data: appointments, error } = await supabase
      .from("appointments")
      .select("*")
      .order("date", { ascending: true })
      .order("time_start", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Fetch customer & service names for display
    if (appointments && appointments.length > 0) {
      const customerIds = [...new Set(appointments.map((a) => a.customer_id))];
      const serviceIds = [...new Set(appointments.map((a) => a.service_id))];

      const [{ data: customers }, { data: services }] = await Promise.all([
        supabase.from("customers").select("id, name, phone").in("id", customerIds),
        supabase.from("services").select("id, name").in("id", serviceIds),
      ]);

      const customerMap = Object.fromEntries((customers || []).map((c) => [c.id, c]));
      const serviceMap = Object.fromEntries((services || []).map((s) => [s.id, s]));

      const enriched = appointments.map((a) => ({
        ...a,
        customer_name: customerMap[a.customer_id]?.name || null,
        customer_phone: customerMap[a.customer_id]?.phone || null,
        service_name: serviceMap[a.service_id]?.name || null,
      }));

      return NextResponse.json({ data: enriched });
    }

    return NextResponse.json({ data: appointments || [] });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Internal server error" }, { status: 500 });
  }
}
