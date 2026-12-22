begin;
create schema ea_private;
revoke all on schema ea_private from public, anon, authenticated;

create table public.profiles (
 id uuid primary key references auth.users on delete cascade default auth.uid(),
 username text unique not null check(username ~ '^[a-z0-9_]{3,24}$'),
 display_name text not null check(length(trim(display_name)) between 1 and 40),
 avatar int not null default 0 check(avatar between 0 and 4),
 goal text not null default 'Inglés profesional' check(length(goal)<=120),
 share_activity boolean not null default false,
 registered_at timestamptz not null default now()
);
create table public.learning (
 player uuid primary key references public.profiles on delete cascade,
 revision bigint not null,
 state jsonb not null,
 summary jsonb not null,
 imported boolean not null,
 updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.learning enable row level security;
revoke all on public.profiles,public.learning from public,anon,authenticated;
grant select on public.profiles,public.learning to authenticated;
grant insert(username,display_name,avatar,goal,share_activity),update(username,display_name,avatar,goal,share_activity) on public.profiles to authenticated;
create policy self_profile on public.profiles for all to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy self_learning on public.learning for select to authenticated using(player=auth.uid());

-- Compare-and-swap. An import can only initialize an empty account.
create function public.save_learning(account uuid,expected bigint,payload jsonb,metrics jsonb,import_local boolean)
returns bigint language plpgsql security definer set search_path='' as $$
declare result bigint;
begin
 if auth.uid() is null or account is distinct from auth.uid() or expected is null or import_local is null
 or (import_local and expected<>0)
 or jsonb_typeof(payload->'history') is distinct from 'array'
 or jsonb_typeof(payload->'done') is distinct from 'array'
 or jsonb_typeof(payload->'records') is distinct from 'object'
 then raise exception 'invalid_save'; end if;
 if expected=0 then
 insert into public.learning(player,revision,state,summary,imported)
 values(account,1,payload,metrics,import_local) on conflict do nothing returning revision into result;
 else
 update public.learning set state=payload,summary=metrics,revision=revision+1,updated_at=now()
 where player=account and revision=expected returning revision into result;
 end if;
 if result is null then raise exception 'revision_conflict'; end if;
 return result;
end $$;
revoke all on function public.save_learning from public,anon;
grant execute on function public.save_learning to authenticated;
commit;
