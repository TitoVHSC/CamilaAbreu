-- Equipe, permissões, convites, biometria e registro de alterações.
-- Pode rodar mais de uma vez.  Não contém dados de pessoas (o cadastro é feito na aba Acessos).

create table if not exists public.membros (
  id          uuid primary key default gen_random_uuid(),
  uid         uuid unique references auth.users(id) on delete set null,
  nome        text not null,
  tratamento  text,                                   -- como aparece no Home
  email       text unique,
  papel       text not null default 'equipe' check (papel in ('admin','dona','equipe')),
  perms       text[] not null default '{}',
  com_nome    text,                                   -- nome usado nas comissões
  ativo       boolean not null default true,
  foto        text,
  criado_em   timestamptz not null default now()
);
create table if not exists public.convites (
  hash text primary key, membro_id uuid not null references public.membros(id) on delete cascade,
  criado_em timestamptz not null default now(), expira_em timestamptz not null, usado_em timestamptz
);
create table if not exists public.passkeys (
  id text primary key, uid uuid not null references auth.users(id) on delete cascade,
  chave text not null, contador bigint not null default 0, transportes text[], rp_id text not null,
  criado_em timestamptz not null default now()
);
create table if not exists public.desafios (
  id uuid primary key default gen_random_uuid(), challenge text not null, uid uuid, expira_em timestamptz not null default now()+interval '5 minutes'
);
create table if not exists public.ajustes (k text primary key, em timestamptz not null default now());
create table if not exists public.auditoria (
  id bigint generated always as identity primary key, at timestamptz not null default now(),
  uid uuid, nome text not null, email text, acao text not null, area text not null, doc_id text, alvo text, det jsonb not null default '{}'
);
alter table public.auditoria add column if not exists como text;
create index if not exists auditoria_at on public.auditoria(at desc);
create index if not exists auditoria_uid on public.auditoria(uid, at desc);

alter table public.membros   enable row level security;
alter table public.convites  enable row level security;
alter table public.passkeys  enable row level security;
alter table public.desafios  enable row level security;
alter table public.ajustes   enable row level security;
alter table public.auditoria enable row level security;

revoke all on public.membros, public.convites, public.passkeys, public.desafios, public.ajustes, public.auditoria from anon, authenticated;
grant usage on schema public to authenticated, service_role;
grant select on public.membros, public.auditoria to authenticated;
grant select, insert, update, delete on public.membros, public.convites, public.passkeys, public.desafios to service_role;
grant select, insert on public.auditoria to service_role;
revoke truncate, references, trigger on public.docs from anon, authenticated;

create schema if not exists privado;
grant usage on schema privado to authenticated;

create or replace function privado.papel() returns text language sql stable security definer set search_path='' as
$$ select papel from public.membros where uid=(select auth.uid()) and ativo $$;

-- A pessoa logada pode alguma destas áreas? admin e dona podem tudo (exceto "acessos", só do admin).
create or replace function privado.pode(variadic areas text[]) returns boolean language sql stable security definer set search_path='' as
$$ select coalesce((select case when papel='admin' then true when papel='dona' then not ('acessos'=any(areas)) else perms && areas end
   from public.membros where uid=(select auth.uid()) and ativo),false) $$;

-- perfil só da dentista de ortodontia: não lê nenhum registro do sistema, só o resumo de agenda_orto()
create or replace function privado.so_agenda() returns boolean language sql stable security definer set search_path='' as
$$ select coalesce((select papel='equipe' and cardinality(perms)>0 and perms <@ array['orto-resp'] from public.membros where uid=(select auth.uid()) and ativo),false) $$;
revoke all on function privado.so_agenda() from public;
grant execute on function privado.so_agenda() to authenticated;
create or replace function privado.le(c text) returns boolean language sql stable security definer set search_path='' as
$$ select case c when 'app' then privado.papel() is not null and not privado.so_agenda()
  when 'atend' then privado.pode('calc','hist','rel-com','rel-com-all','rel-ven','rel-nf','orto')
  when 'pend' then privado.pode('calc','pend') when 'rep' then privado.pode('pend','reprov')
  when 'lead' then privado.pode('leads') when 'rel' then privado.pode('rel-com-all')
  when 'orto' then privado.pode('orto','calc','rel-com','rel-com-all','fluxo')
  when 'evol' then privado.pode('orto','orto-resp')
  when 'fluxo' then privado.pode('fluxo') else false end $$;
create or replace function privado.grava(c text) returns boolean language sql stable security definer set search_path='' as
$$ select case c when 'app' then privado.pode('cus','indic') when 'atend' then privado.pode('calc','hist','rel-nf','orto') when 'orto' then privado.pode('orto','calc') else privado.le(c) end $$;
revoke all on all functions in schema privado from public;
grant execute on function privado.papel(), privado.pode(text[]), privado.le(text), privado.grava(text) to authenticated;

-- quem já tinha login vira administrador provisório, para ninguém perder o acesso (só na primeira vez)
insert into public.membros(uid,nome,email,papel)
  select id,email,email,'admin' from auth.users where not exists(select 1 from public.membros) on conflict do nothing;

drop policy if exists "equipe le"      on public.docs;
drop policy if exists "equipe insere"  on public.docs;
drop policy if exists "equipe altera"  on public.docs;
drop policy if exists "equipe apaga"   on public.docs;
create policy "equipe le"     on public.docs for select to authenticated using (privado.le(col));
create policy "equipe insere" on public.docs for insert to authenticated with check (privado.grava(col));
create policy "equipe altera" on public.docs for update to authenticated using (privado.grava(col)) with check (privado.grava(col));
create policy "equipe apaga"  on public.docs for delete to authenticated using (privado.grava(col));

drop policy if exists "membro ve o proprio" on public.membros;
create policy "membro ve o proprio" on public.membros for select to authenticated using (uid=(select auth.uid()) or (select privado.papel()) in ('admin','dona'));
drop policy if exists "admin ve registro" on public.auditoria;
create policy "admin ve registro" on public.auditoria for select to authenticated using ((select privado.pode('acessos')));

create or replace function public.salvar_minha_foto(f text) returns void language plpgsql security definer set search_path='' as $$
begin
  if f is null or length(f)>300000 or f !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then raise exception 'Foto inválida'; end if;
  update public.membros set foto=f where uid=auth.uid() and ativo;
end $$;
revoke all on function public.salvar_minha_foto(text) from public, anon;
grant execute on function public.salvar_minha_foto(text) to authenticated;

-- ---------- registro de alterações (feito pelo banco, a partir do login) ----------
create or replace function privado.arv(v jsonb) returns jsonb language sql immutable set search_path='' as
$$ select case when jsonb_typeof(v)='array' and jsonb_array_length(v)>0 and not exists(select 1 from jsonb_array_elements(v) e where jsonb_typeof(e)<>'object' or not e ? 'id')
   then (select jsonb_object_agg(e->>'id',e) from jsonb_array_elements(v) e) else v end $$;

create or replace function privado.dif(a jsonb, b jsonb, pre text default '', prof int default 0) returns jsonb language plpgsql immutable set search_path='' as $$
declare r jsonb:='{}'; k text; x jsonb; y jsonb; n int:=0;
begin
  a:=coalesce(privado.arv(a),'{}'); b:=coalesce(privado.arv(b),'{}');
  for k in select jsonb_object_keys(a) union select jsonb_object_keys(b) loop
    x:=a->k; y:=b->k;
    if pre='' and k in ('savedAt','ts') then continue; end if;
    if x is distinct from y then
      n:=n+1; exit when n>40;
      if prof<3 and jsonb_typeof(privado.arv(x))='object' and jsonb_typeof(privado.arv(y))='object' then
        r:=r||privado.dif(x,y,pre||k||'›',prof+1);
      else r:=r||jsonb_build_object(pre||k,jsonb_build_array(left(x#>>'{}',300),left(y#>>'{}',300))); end if;
    end if;
  end loop;
  return r;
end $$;

-- "Entrar como": o login continua sendo o da pessoa real; o navegador só informa quem está sendo visto.
create or replace function privado.como(p text) returns text language sql stable security definer set search_path='' as
$$ select a.nome from public.membros a where p in ('admin','dona') and (p='admin' or a.papel='equipe')
   and a.id::text=substring(nullif(current_setting('request.headers',true),'')::jsonb->>'x-client-info' from 'como=([0-9a-f-]{36})') $$;
create or replace function public.entrar_como(alvo uuid) returns void language plpgsql security definer set search_path='' as $$
declare m public.membros; a public.membros;
begin
  select * into m from public.membros where uid=auth.uid() and ativo; select * into a from public.membros where id=alvo and ativo;
  if m.id is null or a.id is null or m.id=a.id or m.papel='equipe' or (m.papel='dona' and a.papel<>'equipe') then raise exception 'Sem permissão'; end if;
  insert into public.auditoria(uid,nome,email,acao,area,alvo) values(m.uid,m.nome,m.email,'Entrou como outra pessoa','acessos',a.nome);
end $$;
revoke all on function privado.como(text) from public;
revoke all on function public.entrar_como(uuid) from public, anon;
grant execute on function public.entrar_como(uuid) to authenticated;

create or replace function privado.registra() returns trigger language plpgsql security definer set search_path='' as $$
declare v_uid uuid:=auth.uid(); m public.membros; c text; i text; d jsonb; ac text; alv text; dt jsonb:='{}'; ult public.auditoria; v_como text;
begin
  if current_setting('app.sem_registro',true)='1' then return null; end if;
  if tg_op='DELETE' then c:=old.col;i:=old.id;d:=old.data; else c:=new.col;i:=new.id;d:=new.data; end if;
  select * into m from public.membros where uid=v_uid;
  v_como:=privado.como(m.papel);
  alv:=coalesce(nullif(d->>'pac',''),nullif(d->>'n',''),case when c in('rel','fluxo') then i end);
  if tg_op='UPDATE' then dt:=privado.dif(old.data,new.data); if dt='{}'::jsonb then return null; end if;
  else dt:=jsonb_strip_nulls(jsonb_build_object('procs',d->'procs','rec',d->'rec','pay',d->'pay','data',coalesce(d->'dv',d->'d'),'obs',nullif(d->'obs','""'::jsonb))); end if;
  if c='atend' and d ? 'orto' then ac:=case tg_op when 'INSERT' then 'Recebeu pagamento de ortodontia' when 'UPDATE' then 'Alterou pagamento de ortodontia' else 'Desfez pagamento de ortodontia' end;
  elsif c='atend' then ac:=case tg_op when 'INSERT' then 'Registrou venda' when 'UPDATE' then 'Alterou venda' else 'Removeu venda do histórico' end;
  elsif c='pend' then
    if tg_op='INSERT' then ac:=case when exists(select 1 from public.docs where col='rep' and id=i) then 'Reabriu orçamento' else 'Criou planejamento' end;
    elsif tg_op='UPDATE' then ac:='Alterou planejamento';
    elsif exists(select 1 from public.docs where col='rep' and id=i) then return null;
    elsif exists(select 1 from public.auditoria where uid=v_uid and area='atend' and acao='Registrou venda' and alvo is not distinct from alv and at>now()-interval '30 seconds') then ac:='Fechou planejamento como pago';
    else ac:='Excluiu planejamento'; end if;
  elsif c='rep' then
    if tg_op='INSERT' then ac:='Reprovou orçamento'; elsif tg_op='UPDATE' then ac:='Alterou orçamento reprovado';
    elsif exists(select 1 from public.docs where col='pend' and id=i) then return null; else ac:='Excluiu orçamento reprovado'; end if;
  elsif c='lead' then ac:=case when tg_op='INSERT' then 'Cadastrou lead' when tg_op='DELETE' then 'Excluiu lead' when coalesce((new.data->'wm'->>'ts')::numeric,0)>coalesce((old.data->'wm'->>'ts')::numeric,0) then 'Enviou WhatsApp' when dt ? 'et' then 'Moveu lead no funil' else 'Alterou lead' end;
  elsif c='orto' then ac:=case when tg_op='DELETE' then 'Excluiu ortodontia' when d->>'st'='ativo' and (tg_op='INSERT' or old.data->>'st'='proposta') then 'Fechou contrato de ortodontia' when tg_op='INSERT' then 'Criou proposta de ortodontia' when dt ? 'st' and d->>'st'='cancelado' then 'Cancelou ortodontia' when dt ? 'st' and d->>'st'='reprovada' then 'Reprovou proposta de ortodontia' else 'Alterou ortodontia' end;
  elsif c='evol' and d->>'tp'='arq' then ac:=case tg_op when 'INSERT' then 'Anexou arquivo na ficha' when 'UPDATE' then 'Alterou arquivo da ficha' else 'Excluiu arquivo da ficha' end; dt:=jsonb_build_object('rot',coalesce(d->>'rot',''));
  elsif c='evol' then ac:=case tg_op when 'INSERT' then 'Registrou evolução clínica' when 'UPDATE' then 'Alterou evolução clínica' else 'Excluiu evolução clínica' end; dt:=jsonb_build_object('rot',coalesce(d->>'rot','')); -- sem o conteúdo clínico
  elsif c='rel' then ac:=case tg_op when 'DELETE' then 'Excluiu relatório arquivado' else 'Arquivou relatório de comissões' end; if tg_op='UPDATE' then dt:='{}'; end if;
  elsif c='fluxo' then ac:=case tg_op when 'DELETE' then 'Excluiu fluxo do mês' else 'Alterou fluxo do mês' end;
  else ac:='Alterou configurações'; end if;
  -- digitação contínua no mesmo item vira um registro só
  if tg_op='UPDATE' then
    select * into ult from public.auditoria where uid=v_uid order by id desc limit 1;
    if ult.id is not null and ult.acao=ac and ult.doc_id=i and ult.como is not distinct from v_como and ult.at>now()-interval '2 minutes' then
      update public.auditoria set at=now(), alvo=alv, det=(select coalesce(jsonb_object_agg(k,case when ult.det ? k and dt ? k then jsonb_build_array(ult.det->k->0,dt->k->1) else coalesce(dt->k,ult.det->k) end),'{}')
        from (select jsonb_object_keys(ult.det) k union select jsonb_object_keys(dt)) q) where id=ult.id;
      return null;
    end if;
  end if;
  insert into public.auditoria(uid,nome,email,acao,area,doc_id,alvo,det,como) values(v_uid,coalesce(m.nome,'Sistema'),m.email,ac,c,i,alv,dt,v_como);
  return null;
end $$;
drop trigger if exists docs_registro on public.docs;
create trigger docs_registro after insert or update or delete on public.docs for each row execute function privado.registra();

-- ---------- planejamentos, reprovados e leads passam a ser um registro cada ----------
create or replace function privado.limpa_config() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.col='app' and new.id='config' and exists(select 1 from public.ajustes where k='separado') then new.data:=new.data-'pend'-'rep'-'leads'-'hist'; end if;
  return new;
end $$;
drop trigger if exists docs_limpa on public.docs;
create trigger docs_limpa before insert or update on public.docs for each row execute function privado.limpa_config();

create or replace function public.separar_config() returns void language plpgsql security definer set search_path='' as $$
declare d jsonb;
begin
  if privado.papel() is null then raise exception 'Sem acesso'; end if;
  select data into d from public.docs where col='app' and id='config' for update;
  if exists(select 1 from public.ajustes where k='separado') then return; end if;
  perform set_config('app.sem_registro','1',true);
  insert into public.docs(col,id,data)
    select t.c, coalesce(e->>'id',t.c||md5(e::text)), case when e ? 'id' then e else e||jsonb_build_object('id',t.c||md5(e::text)) end
    from (values('pend','pend'),('rep','rep'),('lead','leads')) t(c,k), jsonb_array_elements(case when jsonb_typeof(d->t.k)='array' then d->t.k else '[]' end) e
    on conflict do nothing;
  insert into public.ajustes(k) values('separado');
  update public.docs set data=data where col='app' and id='config';
  perform set_config('app.sem_registro','0',true);
end $$;
revoke all on function public.separar_config() from public, anon;
grant execute on function public.separar_config() to authenticated;
revoke all on function privado.registra(), privado.limpa_config(), privado.dif(jsonb,jsonb,text,int), privado.arv(jsonb) from public;

-- quando a pessoa cria o login, o histórico antigo dela (mesmo e-mail) passa a apontar para ele
create or replace function privado.liga_historico() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.uid is not null and new.uid is distinct from old.uid and new.email is not null then update public.auditoria set uid=new.uid where email=new.email; end if;
  return null;
end $$;
revoke all on function privado.liga_historico() from public;
drop trigger if exists membros_historico on public.membros;
create trigger membros_historico after update of uid on public.membros for each row execute function privado.liga_historico();

-- agenda e base das comissões da dentista: sem valores do tratamento, CPF, telefone, vendedor ou observações
create or replace function public.agenda_orto() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare g jsonb;
begin
  if not privado.pode('orto-resp','orto') then raise exception 'Sem permissão'; end if;
  select coalesce(data->'orto','{}') into g from public.docs where col='app' and id='config';
  return jsonb_build_object(
    'regras',jsonb_strip_nulls(jsonb_build_object('ri',g->'ri','da',g->'da','ab',g->'ab','fe',g->'fe','hi',g->'hi','hm',g->'hm')),
    'lista',coalesce((select jsonb_agg(jsonb_build_object(
        'id',d.data->'id','pac',d.data->'pac','st',d.data->'st','prog',d.data->>'pm'='Programada','ci',d.data->'ci','cm',d.data->'cm',
        'ses',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',s->'id','t',s->'t','k',s->'k','m',s->'m','ag',s->'ag','ok',s->'ok'))) from jsonb_array_elements(case when jsonb_typeof(d.data->'ses')='array' then d.data->'ses' else '[]' end) s),'[]'),
        'par',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',p->'id','t',p->'t','k',p->'k','venc',p->'venc','pg',p->'pg'))) from jsonb_array_elements(case when jsonb_typeof(d.data->'par')='array' then d.data->'par' else '[]' end) p),'[]')))
      from public.docs d where d.col='orto' and d.data->>'st' in ('ativo','concluido','cancelado')),'[]'));
end $$;
revoke all on function public.agenda_orto() from public, anon;
grant execute on function public.agenda_orto() to authenticated;

-- raio-X, fotos e documentos da ficha de ortodontia: armazenamento privado, até 20 MB por arquivo
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('orto','orto',false,20971520,array['application/pdf','image/png','image/jpeg','image/webp']) on conflict (id) do nothing;
drop policy if exists "orto le arquivos" on storage.objects; drop policy if exists "orto envia arquivos" on storage.objects; drop policy if exists "orto apaga arquivos" on storage.objects;
create policy "orto le arquivos" on storage.objects for select to authenticated using (bucket_id='orto' and (select privado.pode('orto','orto-resp')));
create policy "orto envia arquivos" on storage.objects for insert to authenticated with check (bucket_id='orto' and (select privado.pode('orto','orto-resp')));
create policy "orto apaga arquivos" on storage.objects for delete to authenticated using (bucket_id='orto' and (select privado.pode('orto','orto-resp')));

-- conclui um atendimento de ortodontia: grava a evolução e marca a consulta como realizada, na mesma operação
create or replace function public.executar_orto(p_cid text, p_sid text, p_dia date, p_ev jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jsonb; s jsonb; i int; q text; r jsonb;
begin
  if not privado.pode('orto-resp','orto') then raise exception 'Sem permissão'; end if;
  if p_dia is null or p_dia>(now() at time zone 'America/Sao_Paulo')::date then raise exception 'Informe uma data até hoje.'; end if;
  select data into c from public.docs where col='orto' and id=p_cid for update;
  if c is null or c->>'st'<>'ativo' then raise exception 'Este tratamento não está ativo.'; end if;
  select x.v,(x.n-1)::int into s,i from jsonb_array_elements(c->'ses') with ordinality x(v,n) where x.v->>'id'=p_sid;
  if s is null then raise exception 'Atendimento não encontrado.'; end if;
  if s ? 'ok' then raise exception 'Este atendimento já foi executado.'; end if;
  if s->'ag' is null then raise exception 'Este atendimento não está agendado.'; end if;
  if s->>'t'='i' and exists(select 1 from jsonb_array_elements(c->'par') p where p->>'t'='i' and p->>'pg' is null) then raise exception 'A instalação ainda não foi liberada.'; end if;
  if jsonb_typeof(p_ev)<>'object' or coalesce(p_ev->>'id','') !~ '^e[0-9a-z]{8,40}$' or length(p_ev::text)>20000 then raise exception 'Evolução inválida.'; end if;
  select nome into q from public.membros where uid=auth.uid() and ativo;
  r:=p_ev||jsonb_build_object('cid',p_cid,'sid',p_sid,'pac',c->'pac','dt',p_dia::text,'by',q);
  insert into public.docs(col,id,data) values('evol',r->>'id',r);
  update public.docs set data=jsonb_set(c,array['ses',i::text,'ok'],to_jsonb(p_dia::text)),updated_at=now() where col='orto' and id=p_cid;
  return r;
end $$;
revoke all on function public.executar_orto(text,text,date,jsonb) from public, anon;
grant execute on function public.executar_orto(text,text,date,jsonb) to authenticated;

-- comemoração da meta no acesso da dentista de ortodontia: só diz se bateu, sem nenhum valor
create or replace function public.meta_batida() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare d date:=(now() at time zone 'America/Sao_Paulo')::date; m text:=to_char(d,'YYYY-MM'); c jsonb; meta numeric; u int; vd numeric; vm numeric;
begin
  if not exists(select 1 from public.membros where uid=(select auth.uid()) and ativo) then raise exception 'Sem permissão'; end if;
  select data into c from public.docs where col='app' and id='config';
  meta:=coalesce(nullif(c->'metas'->>m,'')::numeric,0);
  if meta<=0 then select coalesce(sum(coalesce(nullif(c->'hc'->(x->>'id')->>'meta','')::numeric,0)),0) into meta from jsonb_array_elements(case when jsonb_typeof(c->'chairs')='array' then c->'chairs' else '[{"id":"c1"},{"id":"c2"}]' end) x; end if;
  if meta<=0 then return jsonb_build_object('dia',false,'mes',false); end if;
  select count(*) into u from generate_series(date_trunc('month',d),date_trunc('month',d)+interval '1 month -1 day',interval '1 day') g where extract(isodow from g)<6;
  select coalesce(sum((data->>'rec')::numeric) filter (where data->>'dv'=d::text),0),coalesce(sum((data->>'rec')::numeric),0) into vd,vm from public.docs where col='atend' and left(data->>'dv',7)=m;
  return jsonb_build_object('dia',vd>=ceil(round(meta/u,2)/100)*100,'mes',vm>=meta);
end $$;
revoke all on function public.meta_batida() from public, anon;
grant execute on function public.meta_batida() to authenticated;
