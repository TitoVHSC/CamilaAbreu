-- Rode este arquivo uma vez no Supabase: SQL Editor > New query > cole > Run.

create table if not exists public.docs (
  col        text        not null,          -- coleção: app, atend, rel, fluxo
  id         text        not null,          -- identificador do documento
  data       jsonb       not null,          -- conteúdo
  updated_at timestamptz not null default now(),
  primary key (col, id)
);

alter table public.docs enable row level security;

-- Somente usuários logados (a equipe da clínica) leem e gravam. Visitantes anônimos não acessam nada.
drop policy if exists "equipe le"      on public.docs;
drop policy if exists "equipe insere"  on public.docs;
drop policy if exists "equipe altera"  on public.docs;
drop policy if exists "equipe apaga"   on public.docs;
create policy "equipe le"     on public.docs for select to authenticated using (true);
create policy "equipe insere" on public.docs for insert to authenticated with check (true);
create policy "equipe altera" on public.docs for update to authenticated using (true) with check (true);
create policy "equipe apaga"  on public.docs for delete to authenticated using (true);

-- Atualização em tempo real entre aparelhos.
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- Libera o acesso da tabela para usuários logados (projetos novos do Supabase não fazem isso sozinhos).
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.docs to authenticated;
