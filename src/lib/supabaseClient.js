import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  // The app can still load, but Supabase operations will fail until env vars are set.
  console.warn("Missing Supabase environment variables. Check .env.local.");
}

export const supabase = createClient(supabaseUrl || "", supabasePublishableKey || "");
