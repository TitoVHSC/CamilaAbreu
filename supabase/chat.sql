-- Chat interno: conversas entre duas pessoas da equipe. Depende de equipe.sql. Pode rodar mais de uma vez.
-- Quem lê: as duas pessoas da conversa e a administração (papéis admin e dona). A regra é do banco.
create table if not exists public.chat (
  id bigint generated always as identity primary key,
  de uuid not null references public.membros(id) on delete cascade,
  para uuid not null references public.membros(id) on delete cascade,
  txt text not null check (char_length(txt) between 1 and 2000),
  em timestamptz not null default now(), lida timestamptz, avisada timestamptz,
  check (de<>para)
);
create index if not exists chat_par on public.chat (least(de,para),greatest(de,para),id desc);
create index if not exists chat_nao_lida on public.chat (para,de) where lida is null;
create index if not exists chat_de on public.chat (de);
-- aparelhos que aceitaram receber avisos e o par de chaves dos avisos (criado pela função "avisos"): só o servidor lê
create table if not exists public.push_ins (
  endpoint text primary key, membro_id uuid not null references public.membros(id) on delete cascade,
  p256dh text not null, auth text not null, em timestamptz not null default now()
);
create index if not exists push_ins_membro on public.push_ins(membro_id);
create table if not exists public.push_chave (id int primary key default 1 check (id=1), pub text not null, priv text not null);

alter table public.chat enable row level security;
alter table public.push_ins enable row level security;
alter table public.push_chave enable row level security;
revoke all on public.chat, public.push_ins, public.push_chave from anon, authenticated;
grant select on public.chat to authenticated;
grant select, insert, update, delete on public.chat, public.push_ins, public.push_chave to service_role;

create or replace function privado.eu_id() returns uuid language sql stable security definer set search_path='' as
$$ select id from public.membros where uid=(select auth.uid()) and ativo $$;
revoke all on function privado.eu_id() from public;
grant execute on function privado.eu_id() to authenticated;

drop policy if exists "chat le" on public.chat;
create policy "chat le" on public.chat for select to authenticated using
  (de=(select privado.eu_id()) or para=(select privado.eu_id()) or (select privado.papel()) in ('admin','dona'));

-- anexos do chat: imagens e PDF, em um espaço privado. O caminho é <quem enviou>/<quem recebeu>/<arquivo>
alter table public.chat add column if not exists anexo jsonb;
alter table public.chat drop constraint if exists chat_txt_check;
alter table public.chat add constraint chat_txt_check check (char_length(txt)<=2000 and (char_length(txt)>0 or anexo is not null));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('chat','chat',false,10485760,array['image/jpeg','image/png','image/webp','image/gif','application/pdf'])
  on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "chat anexo le" on storage.objects;
create policy "chat anexo le" on storage.objects for select to authenticated using
  (bucket_id='chat' and ((select privado.eu_id())::text in ((storage.foldername(name))[1],(storage.foldername(name))[2]) or (select privado.papel()) in ('admin','dona')));
drop policy if exists "chat anexo envia" on storage.objects;
create policy "chat anexo envia" on storage.objects for insert to authenticated with check
  (bucket_id='chat' and (storage.foldername(name))[1]=(select privado.eu_id())::text and array_length(storage.foldername(name),1)=2
   and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp|gif|pdf)$');

drop function if exists public.chat_enviar(uuid,text);
create or replace function public.chat_enviar(p_para uuid, p_txt text, p_anexo jsonb default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_eu uuid:=privado.eu_id(); t text:=btrim(coalesce(p_txt,''),E' \n\r\t'); r public.chat; o record; ax jsonb;
begin
  if v_eu is null then raise exception 'Sem permissão'; end if;
  if t='' and p_anexo is null then raise exception 'Escreva uma mensagem.'; end if;
  if char_length(t)>2000 then raise exception 'A mensagem passa de 2.000 caracteres.'; end if;
  if v_eu=p_para or not exists(select 1 from public.membros where id=p_para and ativo) then raise exception 'Esta pessoa não está disponível no chat.'; end if;
  if (select count(*) from public.chat where de=v_eu and em>now()-interval '1 minute')>=40 then raise exception 'Muitas mensagens seguidas. Aguarde um instante.'; end if;
  if p_anexo is not null then
    -- tipo e tamanho vêm do arquivo guardado, não de quem envia
    select s.name,s.metadata->>'mimetype' tipo,(s.metadata->>'size')::bigint tam into o from storage.objects s
      where s.bucket_id='chat' and s.name=p_anexo->>'p' and s.name like v_eu::text||'/'||p_para::text||'/%';
    if not found then raise exception 'Anexo não disponível. Envie de novo.'; end if;
    ax:=jsonb_build_object('p',o.name,'tipo',o.tipo,'tam',o.tam,'nome',left(coalesce(nullif(btrim(p_anexo->>'nome'),''),'arquivo'),120));
    if jsonb_typeof(p_anexo->'w')='number' and jsonb_typeof(p_anexo->'h')='number' then ax:=ax||jsonb_build_object('w',p_anexo->'w','h',p_anexo->'h'); end if;
  end if;
  insert into public.chat(de,para,txt,anexo) values(v_eu,p_para,t,ax) returning * into r;
  return to_jsonb(r)-'avisada';
end $$;
create or replace function public.chat_ler(p_de uuid) returns void language sql security definer set search_path='' as
$$ update public.chat set lida=now() where para=privado.eu_id() and de=p_de and lida is null $$;

-- pessoas para conversar: só nome, foto e se já entrou no sistema
create or replace function public.chat_pessoas() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if privado.eu_id() is null then raise exception 'Sem permissão'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',id,'nome',coalesce(nullif(tratamento,''),nome),'foto',foto,'on',uid is not null,'ativo',ativo) order by nome),'[]') from public.membros m
    where ativo or exists(select 1 from public.chat c where m.id in (c.de,c.para)));
end $$;

-- última mensagem de cada conversa; as regras de leitura da tabela valem aqui
-- p_como: a administração vendo o sistema como outra pessoa
drop function if exists public.chat_resumo(boolean);
create or replace function public.chat_resumo(p_todas boolean default false, p_como uuid default null) returns jsonb language sql stable security invoker set search_path='' as $$
  with e as (select case when p_como is not null and (select privado.papel()) in ('admin','dona') then p_como else privado.eu_id() end id), u as (
    select distinct on (least(c.de,c.para),greatest(c.de,c.para)) c.id,c.de,c.para,c.txt,c.anexo,c.em,c.lida from public.chat c, e
    where (e.id in (c.de,c.para)) is distinct from p_todas order by least(c.de,c.para),greatest(c.de,c.para),c.id desc)
  select coalesce(jsonb_agg(to_jsonb(u)||jsonb_build_object('nl',(select count(*) from public.chat x, e where x.para=e.id and x.de in (u.de,u.para) and x.lida is null)) order by u.id desc),'[]') from u $$;

create or replace function public.chat_msgs(p_a uuid, p_b uuid, p_antes bigint default null) returns jsonb language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(to_jsonb(q) order by q.id),'[]') from (select id,de,para,txt,anexo,em,lida from public.chat
    where least(de,para)=least(p_a,p_b) and greatest(de,para)=greatest(p_a,p_b) and (p_antes is null or id<p_antes) order by id desc limit 50) q $$;

create or replace function public.push_salvar(p_endpoint text, p_p256dh text, p_auth text) returns void language plpgsql security definer set search_path='' as $$
declare v_eu uuid:=privado.eu_id();
begin
  if v_eu is null then raise exception 'Sem permissão'; end if;
  if length(p_endpoint)>1000 or p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/'
    or p_p256dh !~ '^[A-Za-z0-9_-]{80,100}$' or p_auth !~ '^[A-Za-z0-9_-]{16,40}$' then raise exception 'Aparelho não reconhecido'; end if;
  insert into public.push_ins(endpoint,membro_id,p256dh,auth) values(p_endpoint,v_eu,p_p256dh,p_auth)
    on conflict (endpoint) do update set membro_id=v_eu,p256dh=excluded.p256dh,auth=excluded.auth,em=now();
  delete from public.push_ins where endpoint in (select endpoint from public.push_ins where membro_id=v_eu order by em desc offset 8);
end $$;
create or replace function public.push_remover(p_endpoint text) returns void language sql security definer set search_path='' as
$$ delete from public.push_ins where endpoint=p_endpoint and membro_id=privado.eu_id() $$;

revoke all on function public.chat_enviar(uuid,text,jsonb), public.chat_ler(uuid), public.chat_pessoas(), public.chat_resumo(boolean,uuid), public.chat_msgs(uuid,uuid,bigint), public.push_salvar(text,text,text), public.push_remover(text) from public, anon;
grant execute on function public.chat_enviar(uuid,text,jsonb), public.chat_ler(uuid), public.chat_pessoas(), public.chat_resumo(boolean,uuid), public.chat_msgs(uuid,uuid,bigint), public.push_salvar(text,text,text), public.push_remover(text) to authenticated;

do $$ begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='chat') then alter publication supabase_realtime add table public.chat; end if;
end $$;
