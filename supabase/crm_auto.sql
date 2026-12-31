-- Planejamentos no CRM, feito pelo banco: pendente entra em "Orçamento enviado", pago (com ou sem planejamento antes) vai para "Tratamento fechado", reprovado volta para "Leads frios".
-- Campos do lead: pl = planejamentos em aberto ligados a ele · po = data do planejamento mais recente · au = criado por aqui.
create or replace function privado.nk(t text) returns text language sql immutable set search_path='' as
$$ select translate(lower(btrim(regexp_replace(coalesce(t,''),'\s+',' ','g'))),'áàâãäéèêëíìîïóòôõöúùûüç','aaaaaeeeeiiiiooooouuuuc') $$;
-- o lead do paciente: já ligado ao planejamento, ou de mesmo nome (sem telefone diferente)
create or replace function privado.crm_acha(p_id text, d jsonb) returns text language sql stable set search_path='' as $$
  select l.id from public.docs l, lateral (select right(regexp_replace(coalesce(l.data->>'t',''),'\D','','g'),8) a, right(regexp_replace(coalesce(d->>'tel',''),'\D','','g'),8) b) f
  where l.col='lead' and (coalesce(l.data->'pl','[]') ? p_id or (privado.nk(l.data->>'n')=privado.nk(d->>'pac') and (length(f.a)<8 or length(f.b)<8 or f.a=f.b)))
  order by coalesce(l.data->'pl','[]') ? p_id desc, l.updated_at desc limit 1 $$;
create or replace function privado.crm_grava(p_id text, d jsonb) returns void language sql set search_path='' as
$$ insert into public.docs(col,id,data,updated_at) values('lead',p_id,d,now()) on conflict (col,id) do update set data=excluded.data, updated_at=now() where public.docs.data is distinct from excluded.data $$;
create or replace function privado.crm_dia(d jsonb) returns text language sql stable set search_path='' as
$$ select case when d->>'dv' ~ '^\d{4}-\d{2}-\d{2}$' then d->>'dv' else (now() at time zone 'America/Sao_Paulo')::date::text end $$;
create or replace function privado.crm_novo(p_id text, d jsonb) returns jsonb language sql stable set search_path='' as
$$ select jsonb_build_object('id','pl'||p_id,'ts',(extract(epoch from now())*1000)::bigint,'n',left(btrim(d->>'pac'),120),'t',coalesce(d->>'tel',''),'pr',left(coalesce(d->>'procs',''),120),'v',coalesce(d->'rec','0'),'r',coalesce(d->>'ven',''),'i',coalesce(d->>'ind',''),'d',privado.crm_dia(d),'o','','h','[]'::jsonb,'au',1) $$;

create or replace function privado.crm_abre(p_id text, d jsonb, novo boolean) returns void language plpgsql set search_path='' as $$
declare k text; x jsonb; liga boolean;
begin
  if btrim(coalesce(d->>'pac',''))='' then return; end if;
  k:=privado.crm_acha(p_id,d);
  if k is null then x:=privado.crm_novo(p_id,d); k:=x->>'id'; else select data into x from public.docs where col='lead' and id=k for update; end if;
  liga:=novo or not coalesce(x->'pl','[]') ? p_id;
  if liga then x:=(x-'mot')||jsonb_build_object('et','orc','pl',(coalesce(x->'pl','[]')-p_id)||jsonb_build_array(p_id)); end if;
  if not (x->>'et'='fech' and x ? 'vs') then x:=x||jsonb_build_object('po',privado.crm_dia(d),'v',coalesce(d->'rec','0'),'pr',left(coalesce(d->>'procs',''),120)); end if;
  if coalesce(x->>'t','')='' then x:=x||jsonb_build_object('t',coalesce(d->>'tel','')); end if;
  if coalesce(x->>'r','')='' then x:=x||jsonb_build_object('r',coalesce(d->>'ven','')); end if;
  perform privado.crm_grava(k,x);
end $$;
-- venda paga entra em "Tratamento fechado", com ou sem planejamento antes. Campos do lead: vs = vendas pagas {id: valor} · ea = etapa antes de fechar
create or replace function privado.crm_soma(vs jsonb) returns numeric language sql immutable set search_path='' as
$$ select coalesce(sum(value::numeric),0) from jsonb_each_text(coalesce(vs,'{}')) $$;
create or replace function privado.crm_paga(p_id text, d jsonb) returns void language plpgsql set search_path='' as $$
declare k text; x jsonb; vs jsonb;
begin
  if btrim(coalesce(d->>'pac',''))='' then return; end if;
  select id into k from public.docs where col='lead' and coalesce(data->'vs','{}') ? p_id limit 1;
  if k is null then k:=privado.crm_acha(p_id,d); end if;
  if k is null then x:=privado.crm_novo(p_id,d); k:=x->>'id'; else
    select data into x from public.docs where col='lead' and id=k for update;
    if coalesce(x->>'et','novo')<>'fech' then x:=x||jsonb_build_object('ea',coalesce(x->>'et','novo')); end if;
  end if;
  vs:=coalesce(x->'vs','{}')||jsonb_build_object(p_id,coalesce(d->'rec','0'));
  x:=(x-'lem'-'mot')||jsonb_build_object('et','fech','vs',vs,'v',privado.crm_soma(vs),'po',privado.crm_dia(d),'pr',left(coalesce(d->>'procs',''),120));
  if coalesce(x->>'t','')='' then x:=x||jsonb_build_object('t',coalesce(d->>'tel','')); end if;
  if coalesce(x->>'r','')='' then x:=x||jsonb_build_object('r',coalesce(d->>'ven','')); end if;
  if coalesce(x->>'i','')='' then x:=x||jsonb_build_object('i',coalesce(d->>'ind','')); end if;
  perform privado.crm_grava(k,x);
end $$;
-- venda corrigida: acompanha o valor, sem mudar a etapa
create or replace function privado.crm_corrige(p_id text, d jsonb) returns void language plpgsql set search_path='' as $$
declare k text; x jsonb; vs jsonb;
begin
  select id,data into k,x from public.docs where col='lead' and coalesce(data->'vs','{}') ? p_id limit 1 for update; if k is null then return; end if;
  vs:=(x->'vs')||jsonb_build_object(p_id,coalesce(d->'rec','0')); x:=x||jsonb_build_object('vs',vs);
  if x->>'et'='fech' then x:=x||jsonb_build_object('v',privado.crm_soma(vs),'pr',left(coalesce(d->>'procs',''),120)); end if;
  perform privado.crm_grava(k,x);
end $$;
-- venda excluída ou movida para pendente: o lead volta para a etapa em que estava; se só existia por causa dela, sai junto
create or replace function privado.crm_estorna(p_id text) returns void language plpgsql set search_path='' as $$
declare k text; x jsonb; vs jsonb;
begin
  select id,data into k,x from public.docs where col='lead' and coalesce(data->'vs','{}') ? p_id limit 1 for update; if k is null then return; end if;
  vs:=(x->'vs')-p_id;
  if vs<>'{}'::jsonb then x:=x||jsonb_build_object('vs',vs); if x->>'et'='fech' then x:=x||jsonb_build_object('v',privado.crm_soma(vs)); end if;
  elsif x ? 'au' and not x ? 'ea' and coalesce(x->'pl','[]')='[]'::jsonb and coalesce(x->'h','[]')='[]'::jsonb and coalesce(x->>'o','')='' and not x ? 'lem' then delete from public.docs where col='lead' and id=k; return;
  else if x->>'et'='fech' then x:=x||jsonb_build_object('et',coalesce(x->>'ea','contato')); end if; x:=x-'vs'-'ea'; end if;
  perform privado.crm_grava(k,x);
end $$;
create or replace function privado.crm_fecha(p_id text, d jsonb) returns void language plpgsql set search_path='' as $$
declare k text; x jsonb;
begin
  select id,data into k,x from public.docs where col='lead' and coalesce(data->'pl','[]') ? p_id limit 1 for update; if k is null then return; end if;
  -- a venda paga já trouxe o valor final: aqui só desliga o planejamento
  if x ? 'vs' then perform privado.crm_grava(k,(x-'lem'-'mot')||jsonb_build_object('et','fech','v',privado.crm_soma(x->'vs'),'pl',(x->'pl')-p_id)); return; end if;
  perform privado.crm_grava(k,(x-'lem'-'mot')||jsonb_build_object('et','fech','v',coalesce(d->'rec',x->'v'),'pl',(x->'pl')-p_id));
end $$;
create or replace function privado.crm_reprova(p_id text, d jsonb) returns void language plpgsql set search_path='' as $$
declare k text; x jsonb; nota text; pl jsonb;
begin
  if btrim(coalesce(d->>'pac',''))='' then return; end if;
  k:=privado.crm_acha(p_id,d);
  if k is null then x:=privado.crm_novo(p_id,d); k:=x->>'id'; else select data into x from public.docs where col='lead' and id=k for update; end if;
  nota:='Orçamento reprovado em '||to_char(now() at time zone 'America/Sao_Paulo','DD/MM/YYYY')||': '||coalesce(nullif(d->>'procs',''),'sem procedimentos')||'. Valor: R$ '||translate(to_char(coalesce((d->>'rec')::numeric,0),'FM999,999,990.00'),',.','.,')
    ||coalesce('. Pagamento: '||nullif(d->>'pay',''),'')||coalesce('. Data do orçamento: '||to_char(privado.crm_dia(d)::date,'DD/MM/YYYY'),'')||coalesce('. Vendedor: '||nullif(d->>'ven',''),'')||coalesce('. Indicação: '||nullif(d->>'ind',''),'')||coalesce('. Observações: '||nullif(btrim(d->>'obs'),''),'')||'.';
  pl:=coalesce(x->'pl','[]')-p_id;
  x:=(x-'mot')||jsonb_build_object('pl',pl,'o',left(nota||coalesce(E'\n\n'||nullif(x->>'o',''),''),3000));
  if not (x->>'et'='fech' and x ? 'vs') then x:=x||jsonb_build_object('v',coalesce(d->'rec',x->'v')); end if;
  if jsonb_array_length(pl)=0 and not (x->>'et'='fech' and x ? 'vs') then x:=x||jsonb_build_object('et','frio'); end if; -- quem já tem tratamento pago continua em Tratamento fechado
  perform privado.crm_grava(k,x);
end $$;
-- planejamento excluído: o lead que só existia por causa dele sai junto; se já houve contato, fica
create or replace function privado.crm_solta(p_id text) returns void language plpgsql set search_path='' as $$
declare k text; x jsonb;
begin
  select id,data into k,x from public.docs where col='lead' and coalesce(data->'pl','[]') ? p_id limit 1 for update; if k is null then return; end if;
  if x ? 'vs' and jsonb_array_length((x->'pl')-p_id)=0 then perform privado.crm_grava(k,x||jsonb_build_object('pl','[]'::jsonb,'et',case when x->>'et'='orc' then 'fech' else x->>'et' end,'v',privado.crm_soma(x->'vs'))); return; end if;
  if x ? 'au' and jsonb_array_length((x->'pl')-p_id)=0 and coalesce(x->'h','[]')='[]'::jsonb and coalesce(x->>'o','')='' and not x ? 'lem' then delete from public.docs where col='lead' and id=k;
  else perform privado.crm_grava(k,x||jsonb_build_object('pl',(x->'pl')-p_id)); end if;
end $$;

create or replace function privado.crm_auto() returns trigger language plpgsql security definer set search_path='' as $$
declare c text; i text; d jsonb; mudo text:=coalesce(current_setting('app.sem_registro',true),'');
begin
  if tg_op='DELETE' then c:=old.col;i:=old.id;d:=old.data; else c:=new.col;i:=new.id;d:=new.data; end if;
  if c not in ('pend','rep','orto','atend') then return null; end if;
  begin
    perform set_config('app.sem_registro','1',true);
    if c='atend' then
      if coalesce(d->>'orto','')='' then -- parcelas de ortodontia não: vale o contrato
        if tg_op='INSERT' then perform privado.crm_paga(i,d); elsif tg_op='UPDATE' then perform privado.crm_corrige(i,d); else perform privado.crm_estorna(i); end if; end if;
    elsif c='pend' then
      if tg_op='INSERT' then perform privado.crm_abre(i,d,true);
      elsif tg_op='UPDATE' then perform privado.crm_abre(i,d,false);
      elsif exists(select 1 from public.docs where col='atend' and updated_at>now()-interval '90 seconds' and privado.nk(data->>'pac')=privado.nk(d->>'pac')) then perform privado.crm_fecha(i,d);
      else perform privado.crm_solta(i); end if;
    elsif c='rep' then if tg_op='INSERT' then perform privado.crm_reprova(i,d); end if;
    elsif coalesce(d->>'jun','') in ('','false') then
      if tg_op='DELETE' then if d->>'st'='proposta' then perform privado.crm_solta(i); else perform privado.crm_estorna(i); end if;
      elsif d->>'st'='proposta' then perform privado.crm_abre(i,d||'{"procs":"Ortodontia"}',tg_op='INSERT' or old.data->>'st' is distinct from 'proposta');
      elsif d->>'st'='ativo' and (tg_op='INSERT' or old.data->>'st'='proposta') then perform privado.crm_paga(i,d||'{"procs":"Ortodontia"}'); perform privado.crm_fecha(i,d);
      elsif tg_op='UPDATE' and old.data->>'st'='proposta' and d->>'st'='reprovada' then perform privado.crm_reprova(i,d||'{"procs":"Ortodontia"}'); end if;
    end if;
  exception when others then raise warning 'crm_auto: %',sqlerrm; -- o CRM nunca impede uma venda ou um planejamento de ser salvo
  end;
  perform set_config('app.sem_registro',mudo,true);
  return null;
end $$;
revoke all on function privado.nk(text), privado.crm_acha(text,jsonb), privado.crm_grava(text,jsonb), privado.crm_dia(jsonb), privado.crm_novo(text,jsonb), privado.crm_abre(text,jsonb,boolean), privado.crm_soma(jsonb), privado.crm_paga(text,jsonb), privado.crm_corrige(text,jsonb), privado.crm_estorna(text), privado.crm_fecha(text,jsonb), privado.crm_reprova(text,jsonb), privado.crm_solta(text), privado.crm_auto() from public;
drop trigger if exists docs_registro_crm on public.docs;
create trigger docs_registro_crm after insert or update or delete on public.docs for each row execute function privado.crm_auto();
-- os planejamentos que já estavam em aberto entram agora, do mais antigo ao mais recente
do $$ declare r record; begin
  perform set_config('app.sem_registro','1',true);
  for r in select id,data from public.docs p where col='pend' and not exists(select 1 from public.docs l where l.col='lead' and coalesce(l.data->'pl','[]') ? p.id) order by privado.crm_dia(data) loop perform privado.crm_abre(r.id,r.data,true); end loop;
  perform set_config('app.sem_registro','',true);
end $$;
-- vendas pagas de pacientes que ainda não estavam no CRM
do $$ declare r record; begin
  perform set_config('app.sem_registro','1',true);
  for r in select id,data from public.docs a where col='atend' and coalesce(data->>'orto','')='' and not exists(select 1 from public.docs l where l.col='lead' and privado.nk(l.data->>'n')=privado.nk(a.data->>'pac')) order by privado.crm_dia(data) loop perform privado.crm_paga(r.id,r.data); end loop;
  perform set_config('app.sem_registro','',true);
end $$;
