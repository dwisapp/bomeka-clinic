import { createClient, SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase environment variables are not set. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }
  client = createClient(url, key);
  return client;
}

export const supabase = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    return (getSupabase() as any)[prop];
  },
});

export type Database = {
  public: {
    Tables: {
      customers: {
        Row: {
          id: string;
          name: string;
          phone: string;
          email: string | null;
          dob: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone: string;
          email?: string | null;
          dob?: string | null;
          notes?: string | null;
        };
      };
      services: {
        Row: {
          id: string;
          category: string;
          name: string;
          duration_min: number;
          price: number;
          description: string;
          image_url: string | null;
          active: boolean;
        };
      };
      appointments: {
        Row: {
          id: string;
          customer_id: string;
          service_id: string;
          staff_id: string | null;
          date: string;
          time_start: string;
          time_end: string;
          status: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          service_id: string;
          staff_id?: string | null;
          date: string;
          time_start: string;
          time_end: string;
          status?: string;
          notes?: string | null;
        };
      };
      staff: {
        Row: {
          id: string;
          name: string;
          role: string;
          active: boolean;
        };
      };
    };
  };
};
