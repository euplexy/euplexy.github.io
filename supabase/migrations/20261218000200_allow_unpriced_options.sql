CREATE OR REPLACE FUNCTION public.valid_product_options(t text, vals text[], prices jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare k text; v jsonb;
begin
  if t is null or vals is null or prices is null or jsonb_typeof(prices) <> 'object' then return false; end if;
  if t not in ('','shoe_size','volume','storage','data','custom') then return false; end if;
  if t = '' then return cardinality(vals)=0 and prices='{}'::jsonb; end if;
  if cardinality(vals) not between 1 and 60 or exists(select 1 from unnest(vals) x where x is null or length(trim(x)) not between 1 and 60) then return false; end if;
  if (select count(distinct lower(x)) from unnest(vals) x) <> cardinality(vals) then return false; end if;
  for k,v in select key,value from jsonb_each(prices) loop
    if not (k=any(vals)) or jsonb_typeof(v)<>'number' then return false; end if;
    if (v #>> '{}')::numeric < 0 or (v #>> '{}')::numeric > 999999999 then return false; end if;
  end loop;
  return true;
end; $function$

