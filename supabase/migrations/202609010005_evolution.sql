begin;
alter table public.profiles add column share_team boolean not null default false,add column share_global boolean not null default false, add column global_board boolean not null default false;
grant update(global_board,share_global,share_team) on public.profiles to authenticated;
alter table public.memberships add column joined_at timestamptz;
alter table public.memberships alter column joined_at set default now();

-- Keep all previous attempts, including the reward for the transition day.
revoke execute on function public.daily_challenge(int,date) from authenticated,anon,public;
alter table ea_private.daily_attempts add column written text, add column answer_key text, add column explanation text,
 add column topic text, add column scene text, add column difficulty text, alter column solution drop not null;
create table ea_private.prompts(
 id int primary key, topic text, difficulty text, scene text, prompt text, answer text, explanation text
);
insert into ea_private.prompts values
(1,'Informática','A2','Access denied. Contact the owner.','¿A quién contactás? Escribí el sustantivo en inglés.','owner','Owner es quien tiene la propiedad del recurso. Contact indica a quién pedir ayuda.'),
(2,'Videojuegos','B1','You can respawn unless the timer expires.','Copiá el conector que indica una excepción.','unless','Unless equivale a if … not. Podés volver si el tiempo no se agota.'),
(3,'Viajes','A2','The train has been delayed, not cancelled.','¿Qué palabra indica que saldrá más tarde?','delayed','Delayed indica demora. Cancelled implicaría que no sale.'),
(4,'Cultura','A2','The exhibit opens at noon and closes at dusk.','Escribí la palabra que significa mediodía.','noon','Noon es mediodía. Dusk es el anochecer.'),
(5,'Conversación','A1','I am thirsty. Could I have some water?','¿Qué adjetivo expresa la necesidad de beber?','thirsty','Thirsty significa con sed. Hungry significa con hambre.'),
(6,'Trabajo','B1','Please bring the deadline forward by a week.','Completá con earlier o later. The report is due ___ now.','earlier','Bring forward adelanta una fecha. Push back la retrasa.'),
(7,'Misterio','A2','Sam left before Jo. Kim left after Jo.','Who left last? Escribí solo el nombre.','Kim','After significa después. Kim salió después de Jo y Sam ya se había ido.'),
(8,'Gramática','A2','The lights went out while we were having dinner.','Completá con el auxiliar. We ___ eating when it happened.','were','El pasado continuo con we usa were + verbo en -ing.'),
(9,'Lectura','B1','All visitors except staff must wear a badge.','¿Qué grupo queda exento? Copiá una palabra.','staff','Except excluye al personal de la obligación.'),
(10,'Escucha','A2','Meet me at the library, opposite the bank.','Where will you meet? Escribí solo el lugar sin artículo.','library','At introduce el punto de encuentro. Opposite señala qué hay enfrente.'),
(11,'Viajes','A1','My flight leaves at six.','Escribí la hora en números.','6','Six corresponde a 6. At introduce la hora de salida.'),
(12,'Trabajo','B2','Had we tested the patch, we would have noticed the bug.','Completá la versión sin inversión. If we ___ tested the patch…','had','Had we tested equivale a if we had tested. Se trata de un pasado hipotético.');
create table ea_private.calendar(day date primary key, task int references ea_private.prompts);
alter table ea_private.calendar enable row level security;
alter table ea_private.prompts enable row level security;

create function public.daily_round(submission text default null,challenge_day date default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); today date:=(now() at time zone 'utc')::date;
 q ea_private.prompts; t ea_private.daily_attempts;
begin
 if actor is null then raise exception 'forbidden'; end if;
 if submission is not null and (challenge_day is distinct from today or length(trim(submission)) not between 1 and 100) then raise exception 'invalid_round'; end if;
 insert into ea_private.calendar select today,id from ea_private.prompts
 where id not in (select task from ea_private.calendar where day between today-10 and today-1)
 order by random() limit 1 on conflict do nothing;
 select p.* into strict q from ea_private.prompts p join ea_private.calendar c on p.id=c.task where c.day=today;
 insert into ea_private.daily_attempts(player,day,prompt,answer_key,explanation,topic,scene,difficulty)
 values(actor,today,q.prompt,q.answer,q.explanation,q.topic,q.scene,q.difficulty)
 on conflict(player,day) do update set prompt=q.prompt,answer_key=q.answer,explanation=q.explanation,topic=q.topic,scene=q.scene,difficulty=q.difficulty
 where daily_attempts.points is null and daily_attempts.answer_key is null;
 if submission is not null then
 update ea_private.daily_attempts set written=submission,points=case when lower(btrim(submission,' .!?,'))=lower(answer_key) then 10 else 0 end
 where player=actor and day=today and points is null;
 end if;
 select * into strict t from ea_private.daily_attempts where player=actor and day=today;
 return jsonb_build_object('day',today,'scene',t.scene,'difficulty',t.difficulty,'topic',coalesce(t.topic,'Archivo'),'prompt',t.prompt,'points',t.points,
 'solution',case when t.points is not null then coalesce(t.answer_key,t.solution::text) end,
 'why',case when t.points is not null then coalesce(t.explanation,'Failed significa que fallaron las compilaciones que no pasaron.') end,
 'total',(select coalesce(sum(points),0) from ea_private.daily_attempts where player=actor));
end $$;

-- Noncompetitive learning events. Ignore imported history, client totals and dates.
create table ea_private.practice(
 player uuid references public.profiles on delete cascade, event_key text, earned timestamptz not null default now(),
 xp int not null, primary key(player,event_key)
);
alter table ea_private.practice enable row level security;
revoke all on ea_private.practice,ea_private.prompts,ea_private.calendar from public,anon,authenticated;
create table ea_private.catalog(unit int,slot int,en text,es text,primary key(unit,slot));
alter table ea_private.catalog enable row level security;
revoke all on ea_private.catalog from public,anon,authenticated;
insert into ea_private.catalog values
(0,0,'Hello','Hola'),
(0,1,'I am Alex','Soy Alex'),
(0,2,'Goodbye','Adiós'),
(0,3,'Hello! My name is Sam. ¿Cómo se llama quien habla?','Sam'),
(1,0,'We','Nosotros'),
(1,1,'She','Ella'),
(1,2,'They','Ellos'),
(1,3,'¿Qué pronombre reemplaza a Tom and I?','We'),
(2,0,'I am ready','Estoy listo'),
(2,1,'He is ready','Él está listo'),
(2,2,'We are ready','Estamos listos'),
(2,3,'Detectá el error en They is ready. ¿Qué palabra está mal?','is'),
(3,0,'Two','Dos'),
(3,1,'Five','Cinco'),
(3,2,'Eight','Ocho'),
(3,3,'I have three books. ¿Cuántos libros tengo?','3'),
(4,0,'An apple','Una manzana'),
(4,1,'A book','Un libro'),
(4,2,'The book','El libro'),
(4,3,'Completá con el artículo indefinido para una naranja. ___ orange','An'),
(5,0,'I need water','Necesito agua'),
(5,1,'I need milk','Necesito leche'),
(5,2,'I need a key','Necesito una llave'),
(5,3,'I need water and milk. ¿Qué NO pedí?','Una llave'),
(6,0,'I work','Trabajo'),
(6,1,'She codes','Ella programa'),
(6,2,'They work','Ellos trabajan'),
(6,3,'He ___ every day. Elegí la forma de trabajar.','works'),
(7,0,'Do you work?','¿Trabajás?'),
(7,1,'She does not work','Ella no trabaja'),
(7,2,'Does he work?','¿Él trabaja?'),
(7,3,'Detectá el error en Does she works? ¿Qué palabra debe ir sin s?','works'),
(8,0,'Open the file','Abrí el archivo'),
(8,1,'Save the file','Guardá el archivo'),
(8,2,'Close the app','Cerrá la aplicación'),
(8,3,'Save the file. Close the app. ¿Qué hacés primero?','Guardar'),
(9,0,'File not found','Archivo no encontrado'),
(9,1,'Access denied','Acceso denegado'),
(9,2,'Login failed','Falló el inicio de sesión'),
(9,3,'Access denied. ¿Qué conviene revisar?','Permisos'),
(10,0,'Save','Guardar'),
(10,1,'Cancel','Cancelar'),
(10,2,'Delete','Eliminar'),
(10,3,'¿Qué botón borra una foto?','Delete'),
(11,0,'Required','Obligatorio'),
(11,1,'Optional','Opcional'),
(11,2,'Deprecated','Obsoleto'),
(11,3,'Email required. Phone optional. ¿Qué dato podés omitir?','Teléfono'),
(12,0,'Loop','Bucle'),
(12,1,'Function','Función'),
(12,2,'Variable','Variable'),
(12,3,'¿Qué estructura expresa repetición?','Loop'),
(13,0,'Install the app','Instalá la aplicación'),
(13,1,'Run the app','Ejecutá la aplicación'),
(13,2,'Test the app','Probá la aplicación'),
(13,3,'First install, then run, finally test. ¿Cuál es el segundo paso?','Ejecutar'),
(14,0,'Create a branch','Creá una rama'),
(14,1,'Push changes','Enviá cambios'),
(14,2,'Pull changes','Traé cambios'),
(14,3,'Push changes to GitHub. ¿En qué dirección van los cambios?','Al remoto'),
(15,0,'Can you help?','¿Podés ayudar?'),
(15,1,'I can review','Puedo revisar'),
(15,2,'I need help','Necesito ayuda'),
(15,3,'Can you review my code? ¿Qué te piden?','Revisar código'),
(16,0,'a red car','un auto rojo'),
(16,1,'a blue pen','una lapicera azul'),
(16,2,'a green bag','un bolso verde'),
(16,3,'Choose the green bag, not the blue one. ¿Qué color buscás?','Verde'),
(17,0,'Open the door','Abrí la puerta'),
(17,1,'Close the window','Cerrá la ventana'),
(17,2,'Wait here','Esperá acá'),
(17,3,'Close the window and then wait here. ¿Qué hacés primero?','Cerrar la ventana'),
(18,0,'She works at six','Ella trabaja a las seis'),
(18,1,'I walk every day','Camino todos los días'),
(18,2,'We study at night','Estudiamos de noche'),
(18,3,'Leo works at six but studies at night. What does he do at night?','He studies'),
(19,0,'It is on the desk','Está sobre el escritorio'),
(19,1,'It is in the box','Está dentro de la caja'),
(19,2,'It is under the bed','Está debajo de la cama'),
(19,3,'The keys are in the box on the desk. ¿Qué abrís para sacar las llaves?','La caja'),
(20,0,'My sister has a dog','Mi hermana tiene un perro'),
(20,1,'My parents cook together','Mis padres cocinan juntos'),
(20,2,'My brother reads','Mi hermano lee'),
(20,3,'My sister has a dog. My brother walks it. Who owns the dog?','My sister'),
(21,0,'I enjoy dancing','Disfruto bailar'),
(21,1,'I prefer tea to coffee','Prefiero el té al café'),
(21,2,'I like swimming','Me gusta nadar'),
(21,3,'I like tea but prefer coffee to tea. What should you offer first?','Coffee'),
(22,0,'Could you help me','¿Podrías ayudarme?'),
(22,1,'Could you repeat that','¿Podrías repetir eso?'),
(22,2,'Sure, no problem','Claro, sin problema'),
(22,3,'A: Could you repeat that? B: ___ Elegí una respuesta afirmativa.','Sure, no problem'),
(23,0,'We went home','Fuimos a casa'),
(23,1,'They arrived yesterday','Llegaron ayer'),
(23,2,'Did you call','¿Llamaste?'),
(23,3,'We went home before the show started. Did we see the show there?','No, we left early'),
(24,0,'We were cooking','Estábamos cocinando'),
(24,1,'She was reading','Ella estaba leyendo'),
(24,2,'The phone rang','Sonó el teléfono'),
(24,3,'The phone rang while we were cooking. What was already happening?','Cooking'),
(25,0,'I am going to travel','Voy a viajar'),
(25,1,'We are going to move','Vamos a mudarnos'),
(25,2,'I will help you','Te ayudaré'),
(25,3,'The tickets are booked. We ___ visit Lima. ¿Qué forma marca un plan previo?','are going to'),
(26,0,'This train is faster','Este tren es más rápido'),
(26,1,'It is more expensive','Es más caro'),
(26,2,'This is the cheapest','Este es el más barato'),
(26,3,'A is cheaper than B. C is cheaper than A. Which is the cheapest?','C'),
(27,0,'You should rest','Deberías descansar'),
(27,1,'You must register','Debés registrarte'),
(27,2,'You must not enter','No debés entrar'),
(27,3,'You should bring water but you must carry ID. What is required?','ID'),
(28,0,'A ticket to York','Un pasaje a York'),
(28,1,'A return ticket','Un pasaje de ida y vuelta'),
(28,2,'Which platform','¿Qué andén?'),
(28,3,'A: Are you coming back today? B: Yes. A: Then you need ___ .','a return ticket'),
(29,0,'She has visited Rome','Ella ha visitado Roma'),
(29,1,'I have never flown','Nunca he volado'),
(29,2,'Have you finished yet','¿Ya terminaste?'),
(29,3,'I have never flown but I have taken a train. Which experience is new to me?','Flying'),
(30,0,'Can we meet on Friday','¿Podemos reunirnos el viernes?'),
(30,1,'I am free at noon','Estoy libre al mediodía'),
(30,2,'Please postpone the meeting','Por favor aplazá la reunión'),
(30,3,'We cannot meet on Friday. Can we meet on Monday instead? ¿Qué día proponen ahora?','Monday'),
(31,0,'I moved here in May','Me mudé acá en mayo'),
(31,1,'I have lived here since May','He vivido acá desde mayo'),
(31,2,'We met last year','Nos conocimos el año pasado'),
(31,3,'I joined in June and still work here. Which sentence stresses continuity?','I have worked here since June'),
(32,0,'If it rains, we will stay','Si llueve, nos quedaremos'),
(32,1,'If you ask, I will explain','Si preguntás, te explicaré'),
(32,2,'We will leave if it stops','Nos iremos si para'),
(32,3,'If the weather improves, we will hike. It is still raining heavily. What is uncertain?','Whether we will hike'),
(33,0,'The film had already started','La película ya había empezado'),
(33,1,'We arrived late','Llegamos tarde'),
(33,2,'We missed the opening','Nos perdimos el comienzo'),
(33,3,'By the time I reached the station, the train had left. I called a taxi and reached the office at nine. What happened first?','The train left'),
(34,0,'In my opinion, it works','En mi opinión, funciona'),
(34,1,'I agree with you','Estoy de acuerdo con vos'),
(34,2,'It helps because it saves time','Ayuda porque ahorra tiempo'),
(34,3,'Although remote work can feel lonely, I support it because it reduces travel. What is the main argument in favor?','Less commuting'),
(35,0,'She might be busy','Puede que esté ocupada'),
(35,1,'He must be tired','Debe de estar cansado'),
(35,2,'It cannot be true','No puede ser cierto'),
(35,3,'The light is on but nobody answers. Which option leaves room for doubt?','They might be asleep'),
(36,0,'Orders are checked daily','Los pedidos se revisan a diario'),
(36,1,'The file was deleted','El archivo fue eliminado'),
(36,2,'Tea is grown here','Acá se cultiva té'),
(36,3,'Orders are checked daily. Damaged items are returned before payment. Which detail is missing?','Who checks the orders'),
(37,0,'Back up your files','Hacé una copia de tus archivos'),
(37,1,'Restart the service','Reiniciá el servicio'),
(37,2,'Retry the request','Volvé a intentar la solicitud'),
(37,3,'Error: configuration missing. Restore the backup before restarting the service. Otherwise the process will stop again. What should you do first?','Restore the backup'),
(38,0,'I suggest checking the logs','Sugiero revisar los registros'),
(38,1,'Could we try again','¿Podríamos intentarlo otra vez?'),
(38,2,'Would you mind waiting','¿Te molestaría esperar?'),
(38,3,'A client reports slow uploads. The network looks fine, but the logs show repeated timeouts. We need evidence before changing settings. What is the best next step?','Investigate the timeouts'),
(39,0,'If we had known, we would have waited','Si lo hubiéramos sabido, habríamos esperado'),
(39,1,'I would have called','Habría llamado'),
(39,2,'Had I known, I would have stayed','De haberlo sabido, me habría quedado'),
(39,3,'Had the warning reached us earlier, we would have postponed the launch. The release went ahead as scheduled. What can we infer?','The warning came too late'),
(40,0,'The data is believed to have leaked','Se cree que los datos se filtraron'),
(40,1,'The cause remains unknown','La causa sigue siendo desconocida'),
(40,2,'The flaw has been fixed','La falla ha sido corregida'),
(40,3,'The incident is thought to have affected a small number of accounts. An independent audit is still underway. Which headline preserves the uncertainty?','Some accounts may have been affected'),
(41,0,'She said she would resign','Dijo que renunciaría'),
(41,1,'He asked where I lived','Preguntó dónde vivía'),
(41,2,'They said they had finished','Dijeron que habían terminado'),
(41,3,'On Monday Maya said, “I will reply tomorrow.” On Friday a colleague reports her promise. Which date did Maya mean?','Tuesday'),
(42,0,'Admittedly, the sample was small','Hay que admitir que la muestra era pequeña'),
(42,1,'The findings suggest a trend','Los resultados sugieren una tendencia'),
(42,2,'Further research is needed','Hace falta más investigación'),
(42,3,'Users who chose reminders studied more often. Admittedly, they were also more motivated at baseline. Without random assignment, the impact of reminders remains unclear. Which conclusion is defensible?','Motivation may explain the difference'),
(43,0,'Despite the delay, we finished','A pesar de la demora, terminamos'),
(43,1,'Although it rained, we played','Aunque llovió, jugamos'),
(43,2,'Consequently, costs rose','En consecuencia, subieron los costos'),
(43,3,'Demand fell sharply. ___, the company increased output to build inventory for the holiday season. Which connector signals an unexpected decision?','Nevertheless'),
(44,0,'We put it off','Lo aplazamos'),
(44,1,'They carried out the audit','Realizaron la auditoría'),
(44,2,'We ruled it out','Lo descartamos'),
(44,3,'The team ruled out a hardware fault, carried out a review and put off the upgrade until May. What was delayed?','The upgrade'),
(45,0,'I took ownership of the issue','Asumí la responsabilidad del problema'),
(45,1,'I reduced delays by automating tests','Reduje demoras automatizando pruebas'),
(45,2,'We met the deadline','Cumplimos el plazo'),
(45,3,'Asked about leadership, a candidate says: “We missed two deadlines. I introduced shorter reviews and late deliveries fell by a third.” Which follow-up best tests the claim without assuming causation?','What other changes occurred during that period?'),
(46,0,'We can proceed provided that tests pass','Podemos avanzar siempre que pasen las pruebas'),
(46,1,'The trade-off is acceptable','La contrapartida es aceptable'),
(46,2,'Latency fell whereas costs rose','La latencia bajó mientras que los costos subieron'),
(46,3,'A proposed cache halves response times but can serve outdated prices. The team approves deployment provided that price changes invalidate entries immediately. A nightly refresh is cheaper but leaves a gap. Which design meets the stated condition?','Invalidate entries on each price change');
create function ea_private.capture() returns trigger language plpgsql set search_path='' as $$
declare previous int:=0;
begin
 if tg_op='UPDATE' then previous:=jsonb_array_length(old.state->'history');
 elsif new.imported then return new; end if;
 insert into ea_private.practice(player,event_key,xp)
 select new.player,concat(c.unit,':',c.slot),10
 from jsonb_array_elements(new.state->'history') with ordinality h(a,n)
 join ea_private.catalog c on c.unit::text=a->>'id'
 where n>previous and a->>'source' in ('arena','practice') and (
 (c.slot=3 and a->>'prompt'=c.en and a->>'response'=c.es)
 or (c.slot<3 and (
 (a->>'prompt' in ('¿Qué significa “'||c.en||'”?','Traducí · '||c.en) and a->>'response'=c.es)
 or (a->>'prompt' in ('Traducí al inglés · '||c.es,'Traducí · '||c.es) and lower(trim(a->>'response'))=lower(c.en))
 )))
 on conflict do nothing;
 return new;
end $$;
revoke all on function ea_private.capture() from public,anon,authenticated;
create trigger collect after insert or update on public.learning for each row execute function ea_private.capture();

create function public.standings(team_id uuid default null,period text default 'week',metric text default 'points')
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid(); cutoff date; result jsonb;
begin
 if actor is null or (team_id is not null and not exists(select 1 from public.memberships where team=team_id and player=actor)) then raise exception 'forbidden'; end if;
 if period not in ('week','month','all') or metric not in ('xp','points') then raise exception 'invalid_filter'; end if;
 cutoff:=case when period='all' then '-infinity'::date else date_trunc(period,now() at time zone 'utc')::date end;
 with people as (
 select p.id,p.display_name,p.avatar,case when team_id is null then p.share_global else p.share_team end as share_activity,m.joined_at from public.profiles p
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
revoke all on function public.daily_round(text,date),public.standings(uuid,text,text) from public,anon,authenticated;
grant execute on function public.daily_round(text,date),public.standings(uuid,text,text) to authenticated;
commit;
