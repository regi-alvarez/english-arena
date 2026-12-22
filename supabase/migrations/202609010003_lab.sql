begin;
create table ea_private.moderators(player uuid primary key references public.profiles on delete cascade);
create table public.proposals(
 id uuid primary key default gen_random_uuid(),
 author uuid not null default auth.uid() references public.profiles on delete cascade,
 kind text not null check(kind in ('Funcionalidad','Error','Sugerencia')),
 body text not null check(length(trim(body)) between 1 and 1200),
 status text not null default 'Recibida' check(status in ('Recibida','En revisión','En desarrollo','Publicada','Descartada')),
 created_at timestamptz not null default now()
);
create table public.comments(
 id uuid primary key default gen_random_uuid(),
 proposal uuid not null references public.proposals on delete cascade,
 author uuid not null default auth.uid() references public.profiles on delete cascade,
 body text not null check(length(trim(body)) between 1 and 500),
 created_at timestamptz not null default now()
);
create table public.votes(
 proposal uuid references public.proposals on delete cascade,
 voter uuid default auth.uid() references public.profiles on delete cascade,
 primary key(proposal,voter)
);
alter table public.proposals enable row level security;
alter table public.comments enable row level security;
alter table public.votes enable row level security;
revoke all on public.proposals,public.comments,public.votes from public,anon,authenticated;
grant insert(kind,body) on public.proposals to authenticated;
grant insert(proposal,body) on public.comments to authenticated;
grant insert(proposal) on public.votes to authenticated;
create policy own_proposal on public.proposals for insert to authenticated with check(author=auth.uid());
create policy own_comment on public.comments for insert to authenticated with check(author=auth.uid());
create policy own_vote on public.votes for insert to authenticated with check(voter=auth.uid());

create function public.lab_feed() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('moderator',exists(select from ea_private.moderators where player=auth.uid()),
 'posts',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'kind',p.kind,'body',p.body,'status',p.status,'author',u.username,
 'votes',(select count(*) from public.votes where proposal=p.id),
 'voted',exists(select from public.votes where proposal=p.id and voter=auth.uid()),
 'comments',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'author',a.username,'body',c.body) order by c.created_at)
 from public.comments c join public.profiles a on a.id=c.author where c.proposal=p.id),'[]'::jsonb)) order by p.created_at desc)
 from public.proposals p join public.profiles u on u.id=p.author),'[]'::jsonb))
 where auth.uid() is not null
$$;
create function public.moderate(target uuid,action text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from ea_private.moderators where player=auth.uid()) then raise exception 'forbidden'; end if;
 if action='delete_comment' then delete from public.comments where id=target;
 elsif action='delete_post' then delete from public.proposals where id=target;
 else update public.proposals set status=action where id=target; end if;
end $$;
revoke all on function public.lab_feed,public.moderate from public,anon;
grant execute on function public.lab_feed,public.moderate to authenticated;
commit;
