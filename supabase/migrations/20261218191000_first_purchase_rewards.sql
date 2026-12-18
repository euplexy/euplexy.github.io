create table euplexy_private.referral_policy (
 singleton boolean primary key default true check(singleton),
 kind text not null check(kind in ('fixed','percent')),
 amount numeric(10,2) not null check(amount>0 and (kind<>'percent' or amount<=100)),
 enabled boolean not null
);
create table euplexy_private.referral_firsts (
 buyer uuid primary key, sponsor uuid not null, purchase uuid unique not null,
 receipt text not null, paid_at timestamptz not null default now(),
 voucher uuid unique references public.vouchers(id) on delete restrict,
 refunded boolean not null default false
);
create index referral_sponsor on euplexy_private.referral_firsts(sponsor);
revoke all on euplexy_private.referral_policy,euplexy_private.referral_firsts from public,anon,authenticated;

create function euplexy_private.reward_first_purchase() returns trigger
language plpgsql security definer set search_path='' as $$
declare parent_id uuid; rule euplexy_private.referral_policy; reward_id uuid;
begin
 if new.status='order refunded' then
   update euplexy_private.referral_firsts set refunded=true where purchase=new.id returning voucher into reward_id;
   update public.vouchers set active=false where id=reward_id;
   return new;
 end if;
 if new.status<>'payment made' or old.status<>'payment pending' or new.total<=0 then return new; end if;
 select invited_by into parent_id from public.euplexy_invites where member=new.user_id;
 if parent_id is null or exists(select 1 from public.orders where user_id=new.user_id and id<>new.id
   and total>0 and status in ('payment made','ready for delivery','out for delivery','delivered','order refunded')) then return new; end if;
 -- One row per buyer even when rewards are paused or an order is later deleted.
 insert into euplexy_private.referral_firsts(buyer,sponsor,purchase,receipt)
 values(new.user_id,parent_id,new.id,new.order_number) on conflict do nothing;
 if not found then return new; end if;
 select * into rule from euplexy_private.referral_policy where enabled;
 if found then
   insert into public.vouchers(code,discount_type,discount_value,scope,active,max_redemptions)
   values('REF'||upper(left(replace(gen_random_uuid()::text,'-',''),20)),rule.kind,rule.amount,'all',true,1)
   returning id into reward_id;
   update euplexy_private.referral_firsts set voucher=reward_id where buyer=new.user_id;
 end if;
 return new;
end $$;
revoke all on function euplexy_private.reward_first_purchase() from public,anon,authenticated;
create trigger reward_first_purchase after update of status on public.orders
for each row when (old.status is distinct from new.status) execute function euplexy_private.reward_first_purchase();

-- Keep existing price calculation, rate limits and redemption locks. Scope both voucher lookups to the recipient.
do $$
declare original text; patched text;
begin
 original:=pg_get_functiondef('public.preview_voucher(text)'::regprocedure);
 patched:=replace(original,'where code = upper(trim(p_code)) and active',
 'where code = upper(trim(p_code)) and active and not exists (select 1 from euplexy_private.referral_firsts f where f.voucher=vouchers.id and (f.sponsor<>v_user or f.refunded))');
 if original=patched then raise exception 'Unexpected preview definition'; end if;
 execute patched;
 original:=pg_get_functiondef('public.place_order(text,text,text,text,jsonb,text)'::regprocedure);
 patched:=replace(original,'where v.code = v_code and v.active = true',
 'where v.code = v_code and v.active = true and not exists (select 1 from euplexy_private.referral_firsts f where f.voucher=v.id and (f.sponsor<>v_user_id or f.refunded))');
 if original=patched then raise exception 'Unexpected order definition'; end if;
 execute patched;
end $$;

create function public.manage_referrals(p_kind text default null,p_amount numeric default null,p_enabled boolean default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not public.is_store_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
 if p_enabled is not null then
   if p_amount is null or p_amount<>round(p_amount,2) or p_amount>99999999.99 then raise exception 'Invalid amount'; end if;
   insert into euplexy_private.referral_policy(kind,amount,enabled) values(p_kind,p_amount,p_enabled)
   on conflict(singleton) do update set kind=excluded.kind,amount=excluded.amount,enabled=excluded.enabled;
 end if;
 return jsonb_build_object('policy',(select to_jsonb(r) from euplexy_private.referral_policy r),
 'rows',coalesce((select jsonb_agg(jsonb_build_object(
 'sender',a.email,'friend',b.email,'joined',i.created_at,'receipt',f.receipt,'paid',f.paid_at,
 'amount',v.discount_value,'kind',v.discount_type,'state',case
 when f.refunded then 'Refunded' when f.purchase is null then 'Awaiting purchase'
 when f.voucher is null then 'Rewards off' when v.redemption_count>0 then 'Redeemed'
 when not v.active then 'Disabled' else 'Issued' end) order by i.created_at desc)
 from public.euplexy_invites i join auth.users a on a.id=i.invited_by join auth.users b on b.id=i.member
 left join euplexy_private.referral_firsts f on f.buyer=i.member left join public.vouchers v on v.id=f.voucher),'[]'::jsonb));
end $$;
create function public.my_referral_rewards() returns jsonb language sql security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('code',v.code,'amount',v.discount_value,'kind',v.discount_type)
 order by f.paid_at desc),'[]'::jsonb) from euplexy_private.referral_firsts f join public.vouchers v on v.id=f.voucher
 where f.sponsor=auth.uid() and not f.refunded and v.active and v.redemption_count=0
$$;
revoke all on function public.manage_referrals(text,numeric,boolean),public.my_referral_rewards() from public,anon;
grant execute on function public.manage_referrals(text,numeric,boolean),public.my_referral_rewards() to authenticated;
