// Minimal starter logic. Cloud mode auto-activates when config.js has keys.
const cfg = window.NEO_CONFIG ?? {};
const hasCloud = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);

// Lazy Supabase client (only loaded in cloud mode) — ready when you need it.
export async function db() {
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
  return createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
}

const badge = document.getElementById("mode");
badge.textContent = hasCloud ? "cloud" : "local";

// --- demo interaction: a tap counter persisted to localStorage ---
const n = document.getElementById("n");
let count = Number(localStorage.getItem("taps") ?? 0);
n.textContent = String(count);
document.getElementById("tap").addEventListener("click", () => {
  count += 1;
  n.textContent = String(count);
  localStorage.setItem("taps", String(count));
});
