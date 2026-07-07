#!/usr/bin/env node
// Jalankan: node scripts/create-admin.mjs
// Membuat user admin di Supabase Auth
// Ambil ANON_KEY dari .env.local atau masukkan manual

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://rzqhwgumahkzvjdvthng.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.argv[2];

if (!SUPABASE_KEY) {
  console.log("Pakai: node scripts/create-admin.mjs <ANON_KEY>");
  console.log("Atau pastikan NEXT_PUBLIC_SUPABASE_ANON_KEY ada di .env.local");
  process.exit(1);
}

const EMAIL = "admin@bomeka.co.id";
const PASSWORD = "BomekaAdmin123!";

const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
  method: "POST",
  headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});

const data = await res.json();
if (res.ok) {
  console.log("✅ Admin user created!");
  console.log(`   Email: ${EMAIL}`);
  console.log(`   Password: ${PASSWORD}`);
} else {
  if (data.code === "user_already_exists") {
    console.log("ℹ️ User already exists. You can login.");
    console.log(`   Email: ${EMAIL}`);
    console.log(`   Password: ${PASSWORD}`);
  } else {
    console.error("❌ Error:", data);
  }
}
