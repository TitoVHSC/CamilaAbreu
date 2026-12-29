import { createClient } from "npm:@supabase/supabase-js@2";
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from "npm:@simplewebauthn/server@13.2.2";

const env = (k: string) => Deno.env.get(k) ?? "";
const secret = (() => { try { return JSON.parse(env("SUPABASE_SECRET_KEYS")).default || env("SUPABASE_SERVICE_ROLE_KEY"); } catch { return env("SUPABASE_SERVICE_ROLE_KEY"); } })();
const db = createClient(env("SUPABASE_URL"), secret, { auth: { persistSession: false, autoRefreshToken: false } });

// quem decide o que cada permissão libera é o banco; aqui só se confere o formato
const permsDe = (v: unknown) => Array.isArray(v) ? [...new Set(v.filter((p): p is string => typeof p === "string" && /^[a-z]{2,12}(-[a-z]{2,8}){0,2}$/.test(p)))].slice(0, 40) : [];
const HORAS = 72;
class Erro extends Error { constructor(m: string, public status = 400) { super(m); } }
const b64u = (a: Uint8Array) => btoa(String.fromCharCode(...a)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const sha = async (s: string) => b64u(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))));
// deno-lint-ignore no-explicit-any
const ok = <T,>(r: { data: T; error: any }): T => { if (r.error) { console.error(r.error); throw new Erro("Não foi possível concluir. Tente de novo.", 500); } return r.data; };

async function eu(req: Request) {
  const t = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
  if (!t) throw new Erro("Entre novamente.", 401);
  const { data, error } = await db.auth.getUser(t);
  if (error || !data.user) throw new Erro("Entre novamente.", 401);
  const m = ok(await db.from("membros").select("*").eq("uid", data.user.id).eq("ativo", true).maybeSingle());
  if (!m) throw new Erro("Acesso bloqueado.", 403);
  return m;
}
async function admin(req: Request) { const m = await eu(req); if (m.papel !== "admin") throw new Erro("Somente o administrador pode fazer isso.", 403); return m; }
// deno-lint-ignore no-explicit-any
const registra = async (q: any, acao: string, alvo: string, det: unknown = {}) => { ok(await db.from("auditoria").insert({ uid: q.uid, nome: q.nome, email: q.email, acao, area: "acessos", alvo, det })); };
async function convite(token: unknown) {
  if (typeof token !== "string" || token.length < 30 || token.length > 100) throw new Erro("Link inválido.");
  const c = ok(await db.from("convites").select("hash,expira_em,usado_em,membros(id,uid,nome,email,ativo)").eq("hash", await sha(token)).maybeSingle());
  // deno-lint-ignore no-explicit-any
  const m = c?.membros as any;
  if (!c || c.usado_em || new Date(c.expira_em) < new Date() || !m?.ativo || !m.email) throw new Erro("Este link já foi usado ou venceu. Peça um novo ao administrador.");
  return { c, m };
}
function rp(req: Request) {
  const o = req.headers.get("origin") ?? "";
  let u: URL; try { u = new URL(o); } catch { throw new Erro("Origem inválida."); }
  if (u.protocol !== "https:" && u.hostname !== "localhost") throw new Erro("Origem inválida.");
  return { origin: u.origin, id: u.hostname };
}
async function desafio(challenge: string, uid: string | null) {
  await db.from("desafios").delete().lt("expira_em", new Date().toISOString());
  return ok(await db.from("desafios").insert({ challenge, uid }).select("id").single())!.id;
}
async function usaDesafio(id: unknown, uid: string | null) {
  const d = ok(await db.from("desafios").delete().eq("id", String(id)).select("*").maybeSingle());
  if (!d || new Date(d.expira_em) < new Date() || d.uid !== uid) throw new Erro("Tempo esgotado. Tente de novo.");
  return d.challenge as string;
}

// deno-lint-ignore no-explicit-any
const acoes: Record<string, (req: Request, b: any) => Promise<unknown>> = {
  convite_info: async (_r, b) => { const { m } = await convite(b.token); return { nome: m.nome, email: m.email }; },
  convite_aceitar: async (_r, b) => {
    const { c, m } = await convite(b.token);
    if (typeof b.senha !== "string" || b.senha.length < 8 || b.senha.length > 72) throw new Erro("A senha precisa ter pelo menos 8 caracteres.");
    const u = ok(await db.from("convites").update({ usado_em: new Date().toISOString() }).eq("hash", c.hash).is("usado_em", null).select("hash"));
    if (!u?.length) throw new Erro("Este link já foi usado.");
    try {
      let uid = m.uid;
      if (!uid) {
        const r = await db.auth.admin.createUser({ email: m.email, password: b.senha, email_confirm: true });
        if (r.data?.user) uid = r.data.user.id;
        else { // já existe um login com este e-mail: aproveita
          const g = await db.auth.admin.generateLink({ type: "recovery", email: m.email });
          if (g.error || !g.data.user) throw r.error ?? g.error;
          uid = g.data.user.id;
          const p = await db.auth.admin.updateUserById(uid, { password: b.senha, email_confirm: true }); if (p.error) throw p.error;
        }
        ok(await db.from("membros").update({ uid }).eq("id", m.id));
      } else { const p = await db.auth.admin.updateUserById(uid, { password: b.senha }); if (p.error) throw p.error; }
      await registra({ uid, nome: m.nome, email: m.email }, "Cadastrou a senha de acesso", m.nome);
      return { email: m.email };
    } catch (e) {
      await db.from("convites").update({ usado_em: null }).eq("hash", c.hash);
      // deno-lint-ignore no-explicit-any
      const cd = (e as any)?.code; if (cd === "weak_password") throw new Erro("Senha muito fraca. Use letras e números e evite senhas comuns.");
      throw e;
    }
  },
  convidar: async (req, b) => {
    const q = await admin(req), m = ok(await db.from("membros").select("*").eq("id", b.id).maybeSingle());
    if (!m) throw new Erro("Pessoa não encontrada."); if (!m.email) throw new Erro("Cadastre o e-mail desta pessoa primeiro."); if (!m.ativo) throw new Erro("Libere o acesso desta pessoa antes de gerar o link.");
    const token = b64u(crypto.getRandomValues(new Uint8Array(32))), expira_em = new Date(Date.now() + HORAS * 36e5).toISOString();
    ok(await db.from("convites").delete().eq("membro_id", m.id));
    ok(await db.from("convites").insert({ hash: await sha(token), membro_id: m.id, expira_em }));
    await registra(q, m.uid ? "Gerou link de nova senha" : "Gerou link de acesso", m.nome);
    return { token, expira_em };
  },
  convites: async (req) => { await admin(req); return ok(await db.from("convites").select("membro_id,expira_em").is("usado_em", null)); },
  membro_salvar: async (req, b) => {
    const q = await admin(req), s = (v: unknown, n: number) => String(v ?? "").replace(/[<>]/g, "").trim().slice(0, n);
    const d = { nome: s(b.nome, 80), tratamento: s(b.tratamento, 60) || null, email: s(b.email, 120).toLowerCase() || null, com_nome: s(b.com_nome, 60) || null, perms: permsDe(b.perms) };
    if (!d.nome) throw new Erro("Informe o nome."); if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) throw new Erro("E-mail inválido.");
    if (d.email) { const x = ok(await db.from("membros").select("id").eq("email", d.email).maybeSingle()); if (x && x.id !== b.id) throw new Erro("Já existe uma pessoa com este e-mail."); }
    if (b.id) {
      const m = ok(await db.from("membros").select("*").eq("id", b.id).maybeSingle()); if (!m) throw new Erro("Pessoa não encontrada.");
      if (m.uid && !d.email) throw new Erro("O e-mail é obrigatório para quem já tem acesso.");
      if (m.uid && d.email !== m.email) { const r = await db.auth.admin.updateUserById(m.uid, { email: d.email!, email_confirm: true }); if (r.error) throw new Erro("Não foi possível trocar o e-mail."); }
      if (!m.uid && d.email !== m.email) ok(await db.from("convites").delete().eq("membro_id", m.id));
      ok(await db.from("membros").update(d).eq("id", m.id));
      // deno-lint-ignore no-explicit-any
      const det: any = {}; for (const k of Object.keys(d)) { const a = String((m as any)[k] ?? ""), z = String((d as any)[k] ?? ""); if (a !== z) det[k] = [a, z]; }
      if (Object.keys(det).length) await registra(q, "Alterou cadastro de acesso", d.nome, det);
      return { id: m.id };
    }
    const n = ok(await db.from("membros").insert(d).select("id").single())!; await registra(q, "Cadastrou pessoa", d.nome, { perms: ["", d.perms.join(",")] }); return n;
  },
  membro_ativo: async (req, b) => {
    const q = await admin(req), m = ok(await db.from("membros").select("*").eq("id", b.id).maybeSingle());
    if (!m) throw new Erro("Pessoa não encontrada."); if (m.id === q.id) throw new Erro("Você não pode bloquear o próprio acesso.");
    ok(await db.from("membros").update({ ativo: !!b.ativo }).eq("id", m.id));
    if (!b.ativo) ok(await db.from("convites").delete().eq("membro_id", m.id));
    if (m.uid) { const r = await db.auth.admin.updateUserById(m.uid, { ban_duration: b.ativo ? "none" : "876000h" }); if (r.error) console.error(r.error); }
    await registra(q, b.ativo ? "Liberou acesso" : "Bloqueou acesso", m.nome); return {};
  },
  bio_cadastro: async (req) => {
    const m = await eu(req), r = rp(req), ks = ok(await db.from("passkeys").select("id,transportes").eq("uid", m.uid).eq("rp_id", r.id)) ?? [];
    const o = await generateRegistrationOptions({ rpName: "Abreu Odonto", rpID: r.id, userID: new TextEncoder().encode(m.uid), userName: m.email ?? m.nome, userDisplayName: m.nome, attestationType: "none", excludeCredentials: ks.map((k) => ({ id: k.id, transports: k.transportes ?? undefined })), authenticatorSelection: { authenticatorAttachment: "platform", residentKey: "required", userVerification: "required" } });
    return { id: await desafio(o.challenge, m.uid), o };
  },
  bio_salvar: async (req, b) => {
    const m = await eu(req), r = rp(req), ch = await usaDesafio(b.id, m.uid);
    const v = await verifyRegistrationResponse({ response: b.r, expectedChallenge: ch, expectedOrigin: r.origin, expectedRPID: r.id, requireUserVerification: true }).catch((e) => { console.error(e); return null; });
    if (!v?.verified || !v.registrationInfo) throw new Erro("Não foi possível confirmar a biometria.");
    const c = v.registrationInfo.credential;
    ok(await db.from("passkeys").insert({ id: c.id, uid: m.uid, chave: b64u(c.publicKey), contador: c.counter, transportes: c.transports ?? null, rp_id: r.id }));
    await registra(m, "Ativou entrada por biometria", m.nome); return {};
  },
  bio_entrar: async (req) => { const r = rp(req), o = await generateAuthenticationOptions({ rpID: r.id, userVerification: "required" }); return { id: await desafio(o.challenge, null), o }; },
  bio_confirmar: async (req, b) => {
    const r = rp(req), ch = await usaDesafio(b.id, null);
    const k = ok(await db.from("passkeys").select("*").eq("id", String(b.r?.id)).eq("rp_id", r.id).maybeSingle());
    if (!k) throw new Erro("Biometria não cadastrada. Entre com a senha e ative de novo.");
    const m = ok(await db.from("membros").select("email,ativo").eq("uid", k.uid).maybeSingle()); if (!m?.ativo) throw new Erro("Acesso bloqueado.", 403);
    const v = await verifyAuthenticationResponse({ response: b.r, expectedChallenge: ch, expectedOrigin: r.origin, expectedRPID: r.id, requireUserVerification: true, credential: { id: k.id, publicKey: unb64u(k.chave), counter: Number(k.contador), transports: k.transportes ?? undefined } }).catch((e) => { console.error(e); return null; });
    if (!v?.verified) throw new Erro("Não foi possível confirmar a biometria.");
    ok(await db.from("passkeys").update({ contador: v.authenticationInfo.newCounter }).eq("id", k.id));
    const g = await db.auth.admin.generateLink({ type: "magiclink", email: m.email! }); if (g.error || g.data.user?.id !== k.uid) throw new Erro("Não foi possível entrar.", 500);
    return { token_hash: g.data.properties.hashed_token };
  },
};

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const out = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    const b = await req.json().catch(() => ({})), f = Object.hasOwn(acoes, b.acao) ? acoes[b.acao] : null;
    if (!f) return out({ erro: "Ação desconhecida." }, 400);
    return out(await f(req, b));
  } catch (e) { if (e instanceof Erro) return out({ erro: e.message }, e.status); console.error(e); return out({ erro: "Não foi possível concluir. Tente de novo." }, 500); }
});
