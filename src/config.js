import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env.js";

export const APP_CONFIG = {
  currency: "DZD",
  appName: "Tajer OS",
};

export const SUPABASE_CONFIG = {
  url: SUPABASE_URL,
  anonKey: SUPABASE_ANON_KEY,
};

export const isSupabaseConfigured = () =>
  Boolean(SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey && !SUPABASE_CONFIG.url.includes("YOUR_"));

export const ORDER_STATUSES = [
  "pending",
  "shipped",
  "delivered",
  "returned",
];
