begin;
create table public.study_groups (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(trim(name)) between 1 and 60),
 description text not null check(length(description)<=300),
 invite uuid not null unique default gen_random_uuid()
);
create table public.memberships (
 team uuid references public.study_groups on delete cascade,
 player uuid references public.profiles on delete cascade,
 role text not null check(role in ('owner','admin','member')),
 primary key(team,player)
);
create unique index one_owner on public.memberships(team) where role='owner';
create index teams_by_player on public.memberships(player);
alter table public.study_groups enable row level security;
alter table public.memberships enable row level security;
revoke all on public.study_groups,public.memberships from public,anon,authenticated;
grant select(id,name,description) on public.study_groups to authenticated;
grant select on public.memberships to authenticated;
create policy own_membership on public.memberships for select to authenticated using(player=auth.uid());
create policy group_access on public.study_groups for select to authenticated using(
 exists(select 1 from public.memberships m where m.team=id and m.player=auth.uid())
);

create function public.my_groups() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'name',g.name,'description',g.description,
 'role',me.role,'invite',case when me.role in ('owner','admin') then g.invite end,
 'members',(select jsonb_agg(jsonb_build_object('id',p.id,'username',p.username,'name',p.display_name,
 'role',m.role,'active',case when p.share_activity then l.state->'history'->-1->>'day' end) order by p.username)
 from public.memberships m join public.profiles p on p.id=m.player left join public.learning l on l.player=p.id
 where m.team=g.id)) order by g.name),'[]'::jsonb)
 from public.study_groups g join public.memberships me on me.team=g.id where me.player=auth.uid()
$$;

create function public.manage_group(action text,group_id uuid default null,target uuid default null,
 title text default '',description_text text default '',code text default '') returns void
 language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); gid uuid; mine text; theirs text;
begin
 if actor is null then raise exception 'forbidden'; end if;
 if action='create' then
  insert into public.study_groups(name,description) values(trim(title),description_text) returning id into gid;
  insert into public.memberships values(gid,actor,'owner');
 elsif action='join' then
  select id into gid from public.study_groups where invite::text=lower(trim(code)) for update;
  if gid is null then raise exception 'invalid_invite'; end if;
  insert into public.memberships values(gid,actor,'member') on conflict do nothing;
 else
  perform 1 from public.study_groups where id=group_id for update;
  select role into mine from public.memberships where team=group_id and player=actor;
  select role into theirs from public.memberships where team=group_id and player=target;
  if action='leave' and mine in ('admin','member') then
   delete from public.memberships where team=group_id and player=actor;
   if mine='admin' then
    update public.study_groups set invite=gen_random_uuid() where id=group_id;
   end if;
  elsif action='rotate' and mine in ('owner','admin') then
   update public.study_groups set invite=gen_random_uuid() where id=group_id;
  elsif action='remove' and actor<>target and (mine='owner' or (mine='admin' and theirs='member')) then
   delete from public.memberships where team=group_id and player=target;
   update public.study_groups set invite=gen_random_uuid() where id=group_id;
  elsif action in ('admin','member','transfer') and mine='owner' and theirs in ('admin','member') then
   if action='transfer' then
    update public.memberships set role='member' where team=group_id and player=actor;
    update public.memberships set role='owner' where team=group_id and player=target;
   else
    update public.memberships set role=action where team=group_id and player=target;
   end if;
   update public.study_groups set invite=gen_random_uuid() where id=group_id;
  elsif action='dissolve' and mine='owner' and (select count(*) from public.memberships where team=group_id)=1 then
   delete from public.study_groups where id=group_id;
  else raise exception 'forbidden'; end if;
 end if;
end $$;
revoke all on function public.manage_group,public.my_groups from public,anon;
grant execute on function public.manage_group,public.my_groups to authenticated;
commit;
