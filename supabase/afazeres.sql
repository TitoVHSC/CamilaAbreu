-- Afazeres diários de cada pessoa. Depende de equipe.sql. Pode rodar mais de uma vez. As listas são cadastradas no próprio sistema.
create table if not exists public.tarefas (
  id bigint generated always as identity primary key, membro_id uuid not null references public.membros(id) on delete cascade,
  txt text not null check (char_length(txt) between 1 and 200), criada date not null, fim date
);
create index if not exists tarefas_membro on public.tarefas(membro_id);
create table if not exists public.tarefas_feitas (
  tarefa_id bigint not null references public.tarefas(id) on delete cascade, dia date not null, em timestamptz not null default now(), primary key(tarefa_id,dia)
);
create table if not exists public.acesso_dia (membro_id uuid not null references public.membros(id) on delete cascade, dia date not null, primary key(membro_id,dia));
alter table public.tarefas enable row level security; alter table public.tarefas_feitas enable row level security; alter table public.acesso_dia enable row level security;
revoke all on public.tarefas, public.tarefas_feitas, public.acesso_dia from anon, authenticated;

create or replace function privado.hoje() returns date language sql stable set search_path='' as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;
create or replace function privado.adm() returns boolean language sql stable security definer set search_path='' as $$ select coalesce(privado.papel() in ('admin','dona'),false) $$;
revoke all on function privado.hoje(), privado.adm() from public;

-- a própria lista; a administração recebe a de todos
create or replace function public.tarefas_lista(p_dia date default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare d date:=least(coalesce(p_dia,privado.hoje()),privado.hoje()); v_eu uuid:=privado.eu_id();
begin
  if v_eu is null then raise exception 'Sem permissão'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'m',t.membro_id,'txt',t.txt,'ok',f.em) order by t.id),'[]')
    from public.tarefas t join public.membros m on m.id=t.membro_id and m.ativo left join public.tarefas_feitas f on f.tarefa_id=t.id and f.dia=d
    where t.criada<=d and (t.fim is null or t.fim>d) and (t.membro_id=v_eu or privado.adm()));
end $$;
create or replace function public.tarefa_marca(p_id bigint, p_ok boolean) returns void language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from public.tarefas where id=p_id and fim is null and (membro_id=privado.eu_id() or privado.adm())) then raise exception 'Sem permissão'; end if;
  if p_ok then insert into public.tarefas_feitas(tarefa_id,dia) values(p_id,privado.hoje()) on conflict do nothing;
  else delete from public.tarefas_feitas where tarefa_id=p_id and dia=privado.hoje(); end if;
end $$;
create or replace function public.tarefa_salvar(p_membro uuid, p_txt text, p_id bigint default null) returns bigint language plpgsql security definer set search_path='' as $$
declare t text:=left(btrim(regexp_replace(coalesce(p_txt,''),'\s+',' ','g')),200); r bigint;
begin
  if not privado.adm() then raise exception 'Sem permissão'; end if;
  if t='' then raise exception 'Escreva a tarefa.'; end if;
  if p_id is not null then update public.tarefas set txt=t where id=p_id returning id into r; return r; end if;
  if (select count(*) from public.tarefas where membro_id=p_membro and fim is null)>=30 then raise exception 'A lista já tem 30 tarefas.'; end if;
  insert into public.tarefas(membro_id,txt,criada) select id,t,privado.hoje() from public.membros where id=p_membro and ativo returning id into r;
  if r is null then raise exception 'Pessoa não encontrada.'; end if; return r;
end $$;
create or replace function public.tarefa_apagar(p_id bigint) returns void language plpgsql security definer set search_path='' as $$
begin
  if not privado.adm() then raise exception 'Sem permissão'; end if;
  delete from public.tarefas where id=p_id and criada=privado.hoje(); update public.tarefas set fim=privado.hoje() where id=p_id;
end $$;
-- verdadeiro só na primeira vez que a pessoa abre o sistema no dia, em qualquer aparelho
drop function if exists public.primeiro_acesso();
create or replace function public.primeiro_acesso(p_como uuid default null) returns boolean language plpgsql security definer set search_path='' as $$
declare v_eu uuid:=privado.eu_id(); n int;
begin
  if v_eu is null then return false; end if;
  -- administração vendo como a pessoa: só consulta, sem gastar o primeiro acesso dela
  if p_como is not null and p_como<>v_eu then return privado.adm() and not exists(select 1 from public.acesso_dia where membro_id=p_como and dia=privado.hoje()); end if;
  insert into public.acesso_dia(membro_id,dia) values(v_eu,privado.hoje()) on conflict do nothing; get diagnostics n=row_count;
  delete from public.acesso_dia where membro_id=v_eu and dia<privado.hoje()-60; return n>0;
end $$;
revoke all on function public.tarefas_lista(date), public.tarefa_marca(bigint,boolean), public.tarefa_salvar(uuid,text,bigint), public.tarefa_apagar(bigint), public.primeiro_acesso(uuid) from public, anon;
grant execute on function public.tarefas_lista(date), public.tarefa_marca(bigint,boolean), public.tarefa_salvar(uuid,text,bigint), public.tarefa_apagar(bigint), public.primeiro_acesso(uuid) to authenticated;
