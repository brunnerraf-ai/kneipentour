// Edge Function „kneipe“. Lädt die Regeln vom GitHub-Projekt über jsDelivr. COMMIT bei jeder Regeländerung erhöhen und neu hochladen.
import { createClient } from "jsr:@supabase/supabase-js@2";
const COMMIT = "__COMMIT__" /* live: 868a104 */, G = globalThis as any;
for (const f of ["regeln.js", "server.js"]) {
  const r = await fetch(`https://cdn.jsdelivr.net/gh/brunnerraf-ai/kneipentour@${COMMIT}/${f}`);
  if (!r.ok) throw new Error(f + " " + r.status);
  (0, eval)(await r.text());
}
const URL0 = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const t = () => createClient(URL0, KEY, { auth: { persistSession: false } }).from("raeume");
const gut = (x: any) => { if (x.error) throw x.error; return x; };
const db = {
  laden: async (c: string) => gut(await t().select("version,state").eq("code", c).maybeSingle()).data,
  anzahl: async () => gut(await t().select("code", { count: "exact", head: true })).count ?? 0,
  aufraeumen: async (vor: number) => gut(await t().delete().lt("updated_at", new Date(vor).toISOString()).select("code")).data.length,
  speichern: async (code: string, v: number, state: any) => {
    const updated_at = new Date().toISOString();
    if (!v) { const x = await t().insert({ code, version: 1, state, updated_at }); if (x.error?.code === "23505") return false; gut(x); return true; }
    if (!gut(await t().update({ version: v + 1, state, updated_at }).eq("code", code).eq("version", v).select("code")).data.length) return false;
    // Allen Bescheid geben: nur die neue Nummer, nie den Inhalt
    await fetch(URL0 + "/realtime/v1/api/broadcast", { method: "POST", headers: { apikey: KEY, authorization: "Bearer " + KEY, "content-type": "application/json" }, body: JSON.stringify({ messages: [{ topic: "raum:" + code, event: "neu", payload: { v: v + 1 }, private: false }] }) }).catch(() => {});
    return true;
  },
};
const H = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type, apikey, authorization", "content-type": "application/json" };
Deno.serve(async (q) => {
  if (q.method === "OPTIONS") return new Response("ok", { headers: H });
  try { const s = q.method === "GET" ? '{"op":"ping"}' : await q.text(); if (s.length > 4000) throw Object.assign(new Error("Zu lang"), { user: true }); return new Response(JSON.stringify(await G.Server.anfrage(db, JSON.parse(s), Date.now())), { headers: H }); }
  catch (e: any) { if (!e.user) console.error(e); return new Response(JSON.stringify({ fehler: e.user ? e.message : undefined }), { status: e.user ? 200 : 500, headers: H }); }
});
