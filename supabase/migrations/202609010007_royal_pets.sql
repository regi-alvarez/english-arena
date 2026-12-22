-- Royal Pets: conservar los índices existentes y habilitar el sexto.
alter table public.profiles drop constraint profiles_avatar_check,
 add constraint profiles_avatar_check check (avatar between 0 and 5);

create or replace function public.my_groups() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'name',g.name,'description',g.description,
 'role',me.role,'invite',case when me.role in ('owner','admin') then g.invite end,
 'members',(select jsonb_agg(jsonb_build_object('id',p.id,'username',p.username,'avatar',p.avatar,'name',p.display_name,
 'role',m.role,'active',case when p.share_activity then l.state->'history'->-1->>'day' end) order by p.username)
 from public.memberships m join public.profiles p on p.id=m.player left join public.learning l on l.player=p.id
 where m.team=g.id)) order by g.name),'[]'::jsonb)
 from public.study_groups g join public.memberships me on me.team=g.id where me.player=auth.uid()
$$;

create or replace function public.lab_feed() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('moderator',exists(select from ea_private.moderators where player=auth.uid()),
 'posts',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'kind',p.kind,'body',p.body,'status',p.status,'author',u.username,'avatar',u.avatar,
 'votes',(select count(*) from public.votes where proposal=p.id),
 'voted',exists(select from public.votes where proposal=p.id and voter=auth.uid()),
 'comments',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'author',a.username,'avatar',a.avatar,'body',c.body) order by c.created_at)
 from public.comments c join public.profiles a on a.id=c.author where c.proposal=p.id),'[]'::jsonb)) order by p.created_at desc)
 from public.proposals p join public.profiles u on u.id=p.author),'[]'::jsonb))
 where auth.uid() is not null
$$;
