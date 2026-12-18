create table public.euplexy_invites (
 member uuid primary key references auth.users(id) on delete cascade,
 code text unique not null default substr(replace(gen_random_uuid()::text,'-',''),1,10),
 invited_by uuid references public.euplexy_invites(member) on delete set null,
 created_at timestamptz not null default now(),
 check(member <> invited_by)
);
alter table public.euplexy_invites enable row level security;
revoke all on public.euplexy_invites from public,anon,authenticated;
create function public.my_euplexy_invite() returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid(); joined timestamptz; source text;
begin
 select created_at,raw_user_meta_data->>'euplexy_invite' into joined,source
 from auth.users where id=me and email_confirmed_at is not null;
 if joined is null then raise exception 'Confirmed account required'; end if;
 insert into public.euplexy_invites(member,invited_by)
 values(me,(select member from public.euplexy_invites where code=source and member<>me and created_at<joined))
 on conflict(member) do nothing;
 return jsonb_build_object('code',(select code from public.euplexy_invites where member=me),
 'joined',(select count(*) from public.euplexy_invites where invited_by=me));
end $$;
revoke execute on function public.my_euplexy_invite() from public,anon;
grant execute on function public.my_euplexy_invite() to authenticated;
create index euplexy_invites_parent on public.euplexy_invites(invited_by);
