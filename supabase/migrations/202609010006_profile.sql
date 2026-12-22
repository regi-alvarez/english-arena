begin;
-- Run once. Add any documented opt-outs to this array before running.
-- Example: ARRAY['player_one','player_two']::text[]
alter table public.profiles alter column global_board set default true;
update public.profiles
set global_board = not (username = any(array[]::text[]))
where global_board = false;

alter table ea_private.daily_attempts add column answered_at timestamptz;
create function ea_private.stamp_answer() returns trigger
language plpgsql set search_path='' as $$
begin
 new.answered_at:=now();
 return new;
end $$;
revoke all on function ea_private.stamp_answer() from public,anon,authenticated;
create trigger stamp_answer before update of points on ea_private.daily_attempts
for each row when (old.points is null and new.points is not null)
execute function ea_private.stamp_answer();

create or replace function public.standings(team_id uuid default null,period text default 'week',metric text default 'points')
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid(); cutoff date; result jsonb;
begin
 if actor is null or (team_id is not null and not exists(select 1 from public.memberships where team=team_id and player=actor)) then raise exception 'forbidden'; end if;
 if period not in ('week','month','all') or metric not in ('xp','points') then raise exception 'invalid_filter'; end if;
 cutoff:=case when period='all' then '-infinity'::date else date_trunc(period,now() at time zone 'utc')::date end;
 with people as (
 select p.id,p.username as display_name,p.avatar,case when team_id is null then p.share_global else p.share_team end as share_activity,m.joined_at from public.profiles p
 left join public.memberships m on m.team=team_id and m.player=p.id
 where case when team_id is null then p.global_board else m.player is not null end
 ), events as (
 select player,day,points as amount,'points' as kind from ea_private.daily_attempts where points is not null
 union all select player,(earned at time zone 'utc')::date,xp,'xp' from ea_private.practice
 ), scores as (
 select p.id,p.display_name,p.avatar,coalesce(sum(amount) filter(where kind=metric and day>=cutoff),0) score,
 1+coalesce(sum(amount) filter(where kind='xp'),0)/200 as lvl
 from people p left join events e on p.id=e.player group by p.id,p.display_name,p.avatar
 ), ranked as (
 select row_number() over(order by score desc,id) as pos,display_name as name,avatar,lvl,score,id=actor as me from scores
 ), activity as (
 select p.display_name as name,e.day,'Superó el desafío diario' as label from people p join events e on e.player=p.id
 where p.share_activity and e.kind='points' and e.amount>0
 union all select p.display_name,e.day,'Sumó XP de práctica' from people p join events e on e.player=p.id where p.share_activity and e.kind='xp' group by p.id,p.display_name,e.day
 union all select p.display_name,min(e.day),'Desbloqueó su primer acierto de catálogo' from people p join events e on e.player=p.id where p.share_activity and e.kind='xp' group by p.id,p.display_name
 union all select display_name,(joined_at at time zone 'utc')::date,'Se unió al grupo' from people where joined_at is not null and share_activity
 )
 select jsonb_build_object('rows',coalesce((select jsonb_agg(r order by pos) from ranked r),'[]'),
 'feed',coalesce((select jsonb_agg(a order by day desc) from (select * from activity order by day desc limit 6) a),'[]')) into result;
 return result;
end $$;

revoke all on function public.standings(uuid,text,text) from public,anon;
grant execute on function public.standings(uuid,text,text) to authenticated;

create function public.my_activity() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid(); position_now bigint;
begin
 if actor is null then raise exception 'forbidden'; end if;
 select (r->>'pos')::bigint into position_now
 from jsonb_array_elements(public.standings(null,'week','points')->'rows') r
 where (r->>'me')::boolean;
 return jsonb_build_object('position',position_now,'rounds',coalesce((
 select jsonb_agg(jsonb_build_object(
 'day',day,'at',answered_at,'prompt',prompt,'topic',topic,'points',points,
 'response',coalesce(written,response::text),
 'answer',coalesce(answer_key,solution::text),'why',explanation
 ) order by day desc)
 from ea_private.daily_attempts where player=actor and points is not null
 ),'[]'::jsonb));
end $$;
revoke all on function public.my_activity() from public,anon,authenticated;
grant execute on function public.my_activity() to authenticated;
commit;
