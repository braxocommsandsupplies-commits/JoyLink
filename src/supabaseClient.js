import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log("Supabase URL:", supabaseUrl);

console.log(
  "Supabase key type:",
  supabaseKey?.startsWith("eyJ")
    ? "Legacy anon"
    : supabaseKey?.startsWith("sb_publishable_")
    ? "Publishable"
    : "Other or missing"
);

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);