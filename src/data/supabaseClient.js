import { SUPABASE_CONFIG, isSupabaseConfigured } from "../config.js";

let client;

export const getSupabaseClient = () => {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  if (!window.supabase?.createClient) {
    throw new Error("Supabase client library is not loaded.");
  }

  if (!client) {
    client = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
  }

  return client;
};
