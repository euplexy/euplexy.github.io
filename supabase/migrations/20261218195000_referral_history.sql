create function public.my_referral_history() returns jsonb
language sql security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
 'friend',split_part(u.email,'@',1),'joined',i.created_at,'paid',f.paid_at,
 'state',case when f.refunded then 'Refunded' when f.purchase is null then 'Awaiting first purchase'
 when f.voucher is null then 'No reward issued' when v.redemption_count>0 then 'Used'
 when v.active then 'Available' else 'Disabled' end,
 'kind',v.discount_type,'amount',v.discount_value,'code',v.code,
 'used',case when v.redemption_count>0 then true else false end
 ) order by i.created_at desc),'[]'::jsonb)
 from public.euplexy_invites i join auth.users u on u.id=i.member
 left join euplexy_private.referral_firsts f on f.buyer=i.member
 left join public.vouchers v on v.id=f.voucher
 where i.invited_by=auth.uid()
$$;
revoke all on function public.my_referral_history() from public,anon;
grant execute on function public.my_referral_history() to authenticated;
-- Include the reward code and redemption date for authorized administrators.
create function public.referral_redemptions() returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if not public.is_store_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('sender',u.email,'friend',b.email,
 'code',v.code,'amount',v.discount_value,'kind',v.discount_type,
 'issued',f.paid_at,'used',v.redemption_count>0,
 'orders',(select coalesce(jsonb_agg(jsonb_build_object('number',o.order_number,'status',o.status,'date',o.created_at)), '[]'::jsonb)
 from public.orders o where o.user_id=f.sponsor and o.voucher_code=v.code)
 ) order by f.paid_at desc)
 from euplexy_private.referral_firsts f join public.vouchers v on v.id=f.voucher
 join auth.users u on u.id=f.sponsor join auth.users b on b.id=f.buyer),'[]'::jsonb);
end $$;
revoke all on function public.referral_redemptions() from public,anon;
grant execute on function public.referral_redemptions() to authenticated;
