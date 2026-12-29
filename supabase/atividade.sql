-- Atividade da equipe (simulações, PDFs, telas usadas) e leitura mais rápida. Rode depois do equipe.sql.

-- As permissões passam a ser calculadas uma vez por consulta, e não uma vez por registro.
create or replace function privado.areas(w boolean) returns text[] language sql stable security definer set search_path='' as
$$ select coalesce(array_agg(c),'{}') from unnest(array['app','atend','pend','rep','lead','rel','fluxo','orto','evol']) c where case when w then privado.grava(c) else privado.le(c) end $$;
revoke all on function privado.areas(boolean) from public;
grant execute on function privado.areas(boolean) to authenticated;
alter policy "equipe le"     on public.docs using (col = any((select privado.areas(false))::text[]));
alter policy "equipe insere" on public.docs with check (col = any((select privado.areas(true))::text[]));
alter policy "equipe altera" on public.docs using (col = any((select privado.areas(true))::text[])) with check (col = any((select privado.areas(true))::text[]));
alter policy "equipe apaga"  on public.docs using (col = any((select privado.areas(true))::text[]));

-- administrador e proprietária veem a atividade de todos
alter policy "admin ve registro" on public.auditoria using ((select privado.papel()) in ('admin','dona'));
create index if not exists auditoria_doc on public.auditoria(uid,doc_id) where doc_id like 'x%';

create or replace function public.anotar(itens jsonb) returns void language plpgsql security definer set search_path='' as $$
declare m public.membros; e jsonb; v_id text; v_ac text; v_dt jsonb; v_como text;
begin
  select * into m from public.membros where uid=auth.uid() and ativo; if m.id is null then raise exception 'Sem acesso'; end if;
  if jsonb_typeof(itens)<>'array' or jsonb_array_length(itens)>30 then raise exception 'Lista inválida'; end if;
  v_como:=privado.como(m.papel);
  for e in select * from jsonb_array_elements(itens) loop
    v_id:=e->>'id'; v_ac:=e->>'acao'; v_dt:=case when jsonb_typeof(e->'det')='object' and length((e->'det')::text)<4000 then jsonb_strip_nulls(e->'det') else '{}' end;
    continue when v_id is null or v_id !~ '^x[0-9a-z]{6,30}$' or v_ac is null or not v_ac = any(array['Simulou venda','Gerou PDF','Baixou arquivo','Exportou backup','Selecionou backup para importar','Usou o sistema','Saiu do sistema']);
    update public.auditoria set at=case when v_ac='Usou o sistema' then at else now() end, alvo=nullif(left(e->>'alvo',120),''), det=v_dt where uid=m.uid and doc_id=v_id and acao=v_ac and at>now()-interval '24 hours';
    if not found then insert into public.auditoria(uid,nome,email,acao,area,doc_id,alvo,det,como) values(m.uid,m.nome,m.email,v_ac,case v_ac when 'Simulou venda' then 'simulacao' when 'Usou o sistema' then 'uso' when 'Saiu do sistema' then 'uso' else 'pdf' end,v_id,nullif(left(e->>'alvo',120),''),v_dt,v_como); end if;
  end loop;
end $$;
revoke all on function public.anotar(jsonb) from public, anon;
grant execute on function public.anotar(jsonb) to authenticated;
