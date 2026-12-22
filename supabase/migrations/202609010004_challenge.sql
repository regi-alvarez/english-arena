begin;
-- Claves de respuesta y recompensas solo en el servidor.
create table ea_private.daily_attempts(
 player uuid references public.profiles on delete cascade,
 day date not null,
 prompt text not null,
 solution int not null,
 response int,
 points int check(points in (0,10)),
 primary key(player,day)
);
create function public.daily_challenge(submission int default null,challenge_day date default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); today date:=(now() at time zone 'utc')::date;
 total int:=10+floor(random()*60)::int; passed int:=2+floor(random()*7)::int;
 task ea_private.daily_attempts;
begin
 if actor is null then raise exception 'forbidden'; end if;
 insert into ea_private.daily_attempts(player,day,prompt,solution)
 values(actor,today,format('Of %s builds, %s passed. All others failed. How many failed?',total,passed),total-passed)
 on conflict do nothing;
 if submission is not null and challenge_day=today then
 update ea_private.daily_attempts set response=submission, points=case when solution=submission then 10 else 0 end
 where player=actor and day=today and response is null;
 end if;
 select * into task from ea_private.daily_attempts where player=actor and day=today;
 return jsonb_build_object('day',today,'prompt',task.prompt,'points',task.points,
 'solution',case when task.response is not null then task.solution end,
 'total',(select coalesce(sum(points),0) from ea_private.daily_attempts where player=actor));
end $$;
revoke all on function public.daily_challenge from public,anon;
grant execute on function public.daily_challenge to authenticated;
revoke all on all tables in schema ea_private from public,anon,authenticated;
alter table ea_private.daily_attempts enable row level security;
alter table ea_private.moderators enable row level security;
commit;
