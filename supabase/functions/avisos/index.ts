// Avisos no celular e no computador (Web Push) para mensagens do chat interno.
// O aviso leva só o nome de quem enviou, nunca o texto. As chaves são criadas aqui e ficam no banco, sem acesso pelo navegador.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const env = (k: string) => Deno.env.get(k) ?? "";
const secret = (() => { try { return JSON.parse(env("SUPABASE_SECRET_KEYS")).default || env("SUPABASE_SERVICE_ROLE_KEY"); } catch { return env("SUPABASE_SERVICE_ROLE_KEY"); } })();
const db = createClient(env("SUPABASE_URL"), secret, { auth: { persistSession: false, autoRefreshToken: false } });
const SITE = "https://clinicacamilaabreu.vercel.app";
class Erro extends Error { constructor(m: string, public status = 400) { super(m); } }
// deno-lint-ignore no-explicit-any
const ok = <T,>(r: { data: T; error: any }): T => { if (r.error) { console.error(r.error); throw new Erro("Não foi possível concluir.", 500); } return r.data; };
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function eu(req: Request) {
  const t = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
  if (!t) throw new Erro("Entre novamente.", 401);
  const { data, error } = await db.auth.getUser(t);
  if (error || !data.user) throw new Erro("Entre novamente.", 401);
  const m = ok(await db.from("membros").select("id,nome,tratamento").eq("uid", data.user.id).eq("ativo", true).maybeSingle());
  if (!m) throw new Erro("Acesso bloqueado.", 403);
  return m;
}
async function chaves() {
  const le = async () => ok(await db.from("push_chave").select("pub,priv").eq("id", 1).maybeSingle());
  let c = await le();
  if (!c) {
    const n = webpush.generateVAPIDKeys();
    ok(await db.from("push_chave").upsert({ id: 1, pub: n.publicKey, priv: n.privateKey }, { onConflict: "id", ignoreDuplicates: true }));
    c = await le();
  }
  if (!c) throw new Erro("Não foi possível concluir.", 500);
  return c;
}
async function avisa(m: { id: string; nome: string; tratamento: string | null }, id: unknown) {
  if (!Number.isSafeInteger(id)) throw new Erro("Mensagem inválida.");
  // cada mensagem avisa uma vez só, e apenas quem a escreveu pode disparar o aviso
  const msg = ok(await db.from("chat").update({ avisada: new Date().toISOString() }).eq("id", id as number).eq("de", m.id).is("avisada", null).is("lida", null).select("para").maybeSingle());
  if (!msg) return { n: 0 };
  const dest = ok(await db.from("membros").select("id").eq("id", msg.para).eq("ativo", true).maybeSingle());
  if (!dest) return { n: 0 };
  const ins = ok(await db.from("push_ins").select("endpoint,p256dh,auth").eq("membro_id", msg.para)) ?? [];
  if (!ins.length) return { n: 0 };
  const c = await chaves();
  const { count } = await db.from("chat").select("id", { count: "exact", head: true }).eq("para", msg.para).is("lida", null);
  const corpo = JSON.stringify({ t: m.tratamento || m.nome, b: "Enviou uma mensagem para você", de: m.id, n: count ?? 1 });
  const r = await Promise.allSettled(ins.map(async (i) => {
    const d = webpush.generateRequestDetails({ endpoint: i.endpoint, keys: { p256dh: i.p256dh, auth: i.auth } }, corpo, { vapidDetails: { subject: SITE, publicKey: c.pub, privateKey: c.priv }, TTL: 86400, urgency: "high" });
    const h = Object.fromEntries(Object.entries(d.headers).filter(([k]) => k.toLowerCase() !== "content-length").map(([k, v]) => [k, String(v)]));
    const x = await fetch(d.endpoint, { method: "POST", headers: h, body: new Uint8Array(d.body as Uint8Array), signal: AbortSignal.timeout(8000), redirect: "error" });
    await x.body?.cancel();
    if (x.status === 404 || x.status === 410) await db.from("push_ins").delete().eq("endpoint", i.endpoint);
    if (!x.ok) { console.error("aviso recusado", new URL(i.endpoint).hostname, x.status); throw new Error(String(x.status)); }
  }));
  return { n: r.filter((x) => x.status === "fulfilled").length };
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return out({ erro: "Método inválido." }, 405);
  try {
    const b = await req.json().catch(() => ({})), m = await eu(req);
    if (b.acao === "chave") return out({ pub: (await chaves()).pub });
    if (b.acao === "chat") return out(await avisa(m, b.id));
    return out({ erro: "Ação desconhecida." }, 400);
  } catch (e) { if (e instanceof Erro) return out({ erro: e.message }, e.status); console.error(e); return out({ erro: "Não foi possível concluir." }, 500); }
});
