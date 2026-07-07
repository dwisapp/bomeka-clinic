import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Helper: create Supabase client with service role for admin operations
function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// GET /api/admin/users — List all admin users
export async function GET() {
  try {
    const supabase = getServiceClient();
    const { data, error } = await supabase
      .from("user_roles")
      .select("id, user_id, role, display_name, created_at, updated_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Enrich with email from auth.users
    const enriched = await Promise.all(
      (data || []).map(async (ur) => {
        const { data: authUser } = await supabase.auth.admin.getUserById(ur.user_id);
        return {
          ...ur,
          email: authUser?.user?.email || "unknown",
        };
      })
    );

    return NextResponse.json({ data: enriched });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

// POST /api/admin/users — Create new admin user
export async function POST(request: Request) {
  try {
    const supabase = getServiceClient();
    const { email, password, role, display_name } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email dan password wajib diisi." }, { status: 400 });
    }

    // Create user in auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    const userId = authData.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Gagal membuat user." }, { status: 500 });
    }

    // Insert role
    const { error: roleError } = await supabase
      .from("user_roles")
      .insert({
        user_id: userId,
        role: role || "staff",
        display_name: display_name || "",
      });

    if (roleError) {
      // Rollback: delete the auth user if role insert fails
      await supabase.auth.admin.deleteUser(userId);
      return NextResponse.json({ error: roleError.message }, { status: 400 });
    }

    return NextResponse.json({ data: { id: userId, email, role } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

// PATCH /api/admin/users — Update user role
export async function PATCH(request: Request) {
  try {
    const supabase = getServiceClient();
    const { user_id, role } = await request.json();

    if (!user_id || !role) {
      return NextResponse.json({ error: "user_id dan role wajib diisi." }, { status: 400 });
    }

    const validRoles = ["superadmin", "admin", "staff", "viewer"];
    if (!validRoles.includes(role)) {
      return NextResponse.json({ error: "Role tidak valid." }, { status: 400 });
    }

    const { error } = await supabase
      .from("user_roles")
      .update({ role, updated_at: new Date().toISOString() })
      .eq("user_id", user_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data: { user_id, role } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/admin/users — Remove admin user
export async function DELETE(request: Request) {
  try {
    const supabase = getServiceClient();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("user_id");

    if (!userId) {
      return NextResponse.json({ error: "user_id wajib diisi." }, { status: 400 });
    }

    // Delete from auth
    const { error: authError } = await supabase.auth.admin.deleteUser(userId);
    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    // user_roles will cascade delete (ON DELETE CASCADE)

    return NextResponse.json({ data: { user_id: userId } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
