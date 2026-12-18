create or replace function public.my_referral_history() returns jsonb
language sql security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
 'friend',coalesce(nullif(p.display_name,''),'Customer'),'joined',i.created_at,'paid',f.paid_at,
 'state',case when f.refunded then 'Refunded' when f.purchase is null then 'Awaiting first purchase'
 when f.voucher is null then 'No reward issued' when exists(select 1 from public.orders o where o.user_id=f.sponsor and o.voucher_code=v.code and o.status in ('payment made','ready for delivery','out for delivery','delivered','order refunded')) then 'Used'
 when v.redemption_count>0 then 'Reserved for checkout' when v.active then 'Available' else 'Disabled' end,
 'kind',v.discount_type,'amount',v.discount_value,'code',v.code,
 'used_on',(select max(o.created_at) from public.orders o where o.user_id=f.sponsor and o.voucher_code=v.code and o.status in ('payment made','ready for delivery','out for delivery','delivered','order refunded'))
 ) order by i.created_at desc),'[]'::jsonb)
 from public.euplexy_invites i left join public.profiles p on p.id=i.member
 left join euplexy_private.referral_firsts f on f.buyer=i.member
 left join public.vouchers v on v.id=f.voucher where i.invited_by=auth.uid()
$$;
revoke all on function public.my_referral_history() from public,anon;
grant execute on function public.my_referral_history() to authenticated;
