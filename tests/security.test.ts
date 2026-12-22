import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";

test("PostgreSQL: aislamiento de usuarios, roles, comunidad y recompensas", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const a = "10000000-0000-4000-8000-000000000001",
    b = "20000000-0000-4000-8000-000000000002";
  const run = async (sql: string) => db.exec(sql);
  const row = async (sql: string) =>
    (await db.query(sql)).rows[0] as Record<string, any>;
  const call = async (sql: string) =>
    (await row("select public." + sql + " as value")).value;
  const as = async (id: string) =>
    run(
      "reset role;set role authenticated;set request.jwt.claim.sub='" +
        id +
        "'",
    );
  await run(`create role anon;create role authenticated;create schema auth;
 create table auth.users(id uuid primary key);insert into auth.users values('${a}'),('${b}');
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 grant usage on schema auth to authenticated,anon;`);
  for (const f of readdirSync("supabase/migrations").sort()) {
    const sql = readFileSync("supabase/migrations/" + f, "utf8");
    if (f.endsWith("_profile.sql")) {
      const c = "30000000-0000-4000-8000-000000000003";
      await run(
        `insert into auth.users values ('${c}');insert into public.profiles(id,username,display_name) values ('${c}','older','Privado')`,
      );
      const d = "40000000-0000-4000-8000-000000000004";
      await run(
        `insert into auth.users values ('${d}');insert into public.profiles(id,username,display_name) values ('${d}','hidden','Oculto')`,
      );
      await run(
        sql.replace("any(array[]::text[])", "any(array['hidden']::text[])"),
      );
      await as(d);
      assert.equal((await call("my_activity()")).position, null);
      await as(c);
      assert.equal((await call("standings()")).rows[0].name, "older");
      await run(
        "update public.profiles set global_board=false,avatar=4; reset role",
      );
    } else await run(sql);
    if (f.endsWith("_royal_pets.sql")) {
      const older = await row(
        "select avatar,global_board from public.profiles where username='older'",
      );
      assert.deepEqual(older, { avatar: 4, global_board: false });
    }
  }
  await run("set role anon");
  await assert.rejects(call("my_activity()"), /permission denied/);
  await assert.rejects(run("select public.lab_feed()"), /permission denied/);
  await run("reset role");
  const exposed = await row(
    "select count(*) as bad from pg_tables where schemaname='public' and not rowsecurity",
  );
  assert.equal(Number(exposed.bad), 0);
  await as(a);
  await run(
    "insert into public.profiles(username,display_name) values('alpha','A')",
  );
  const first = (await call("standings()")).rows;
  assert.equal(first.length, 1);
  assert.deepEqual(first[0], {
    name: "alpha",
    avatar: 0,
    score: 0,
    lvl: 1,
    pos: 1,
    me: true,
  });
  assert.equal((await call("my_activity()")).position, 1);
  for (let avatar = 0; avatar < 6; avatar++) {
    await run(`update public.profiles set avatar=${avatar}`);
    assert.equal((await call("standings()")).rows[0].avatar, avatar);
  }
  await assert.rejects(
    run("update public.profiles set avatar=6"),
    /profiles_avatar_check/,
  );
  const payload = `'{"history":[{"day":"2026-09-01"}],"done":[],"records":{},"welcome":3,"interests":["Música"]}','{}'`;
  assert.equal(await call(`save_learning('${a}',0,${payload},true)`), 1);
  assert.deepEqual(
    (await row("select state from public.learning")).state.interests,
    ["Música"],
  );
  assert.equal(
    (await row("select state from public.learning")).state.welcome,
    3,
  );
  await assert.rejects(
    call(`save_learning('${a}',0,${payload},true)`),
    /revision_conflict/,
  );
  assert.equal(await call(`save_learning('${a}',1,${payload},false)`), 2);
  await call("manage_group('create',title=>'Dev')");
  const [g] = await call("my_groups()");
  assert.equal(g.role, "owner");
  await as(b);
  await assert.rejects(
    run(
      "insert into public.profiles(username,display_name) values('ALpHa','B')",
    ),
    /unique/,
  );
  await run(
    "insert into public.profiles(username,display_name) values('Ñandú-Ü_8','B')",
  );
  await assert.rejects(
    run("update public.profiles set username='AlPhA'"),
    /unique/,
  );
  for (const invalid of ["ab", "a".repeat(25), "a b", "abc.", "猫猫猫"]) {
    await assert.rejects(
      run(`update public.profiles set username='${invalid}'`),
      /profiles_username_check/,
    );
  }
  assert.equal(
    (await row("select username from public.profiles")).username,
    "Ñandú-Ü_8",
  );
  await as(a);
  await assert.rejects(
    run("update public.profiles set username='ñANDÚ-ü_8'"),
    /unique/,
  );
  await as(b);
  await run("update public.profiles set username='ÁÉÍÓÚÑÜ_0123456789-abcDE'");
  assert.equal(
    (await call("standings()")).rows.find((r: { me: boolean }) => r.me).name,
    "ÁÉÍÓÚÑÜ_0123456789-abcDE",
  );
  await run("update public.profiles set username='bravo'");
  assert.equal(await row("select * from public.learning"), undefined);
  assert.equal(
    await row(
      `update public.profiles set display_name='X' where id='${a}' returning id`,
    ),
    undefined,
  );
  await assert.rejects(
    call(`save_learning('${a}',2,${payload},false)`),
    /invalid_save/,
  );
  assert.deepEqual(await call("my_groups()"), []);
  assert.equal(await row("select name from public.study_groups"), undefined);
  await assert.rejects(
    call("manage_group('join',code=>'bad')"),
    /invalid_invite/,
  );
  await call(`manage_group('join',code=>'${g.invite}')`);
  await assert.rejects(
    run("select invite from public.study_groups"),
    /permission denied/,
  );
  assert.equal((await call(`standings('${g.id}')`)).rows.length, 2);
  const [joined] = await call("my_groups()");
  assert.equal(joined.invite, null);
  assert.equal(joined.members[0].avatar, 5);
  assert.equal(joined.members.length, 2);
  assert.equal(joined.members[0].active, null);
  await assert.rejects(
    run("update public.memberships set role='owner'"),
    /permission denied/,
  );
  await assert.rejects(
    call(`manage_group('admin','${g.id}','${b}')`),
    /forbidden/,
  );
  await as(a);
  await call(`manage_group('admin','${g.id}','${b}')`);
  await run("update public.profiles set share_activity=true");
  await as(b);
  assert.equal((await call("my_groups()"))[0].members[0].active, "2026-09-01");
  await assert.rejects(
    call(`manage_group('remove','${g.id}','${a}')`),
    /forbidden/,
  );
  await call(`manage_group('leave','${g.id}')`);
  assert.deepEqual(await call("my_groups()"), []);
  await assert.rejects(
    call(`manage_group('join',code=>'${g.invite}')`),
    /invalid_invite/,
  );
  await run("insert into public.proposals(kind,body) values('Error','Test')");
  const [post] = (await call("lab_feed()")).posts;
  await run(`insert into public.votes(proposal) values('${post.id}')`);
  await assert.rejects(
    run(`insert into public.votes(proposal) values('${post.id}')`),
    /unique/,
  );
  await assert.rejects(call(`moderate('${post.id}','Publicada')`), /forbidden/);
  await run(`reset role;insert into ea_private.moderators values('${a}')`);
  await as(a);
  await run(
    `insert into public.comments(proposal,body) values('${post.id}','Bien')`,
  );
  await call(`moderate('${post.id}','Publicada')`);
  const result = (await call("lab_feed()")).posts[0];
  assert.equal(result.avatar, 0);
  assert.equal(result.comments[0].avatar, 5);
  assert.equal(result.votes, 1);
  assert.equal(result.comments.length, 1);
  assert.equal(result.status, "Publicada");
  await assert.rejects(
    run("select * from ea_private.daily_attempts"),
    /permission denied/,
  );
  await assert.rejects(call("daily_challenge()"), /permission denied/);
  await assert.rejects(
    run("select * from ea_private.prompts"),
    /permission denied/,
  );
  assert.equal((await call("standings()")).rows.length, 2);
  await as(b);
  await run("update public.profiles set global_board=false");
  assert.equal((await call("my_activity()")).position, null);
  await as(a);
  await run("update public.profiles set global_board=false");
  assert.deepEqual((await call("standings()")).rows, []);
  await run("update public.profiles set global_board=true,share_global=true");
  assert.equal((await call("standings()")).rows.length, 1);
  const challenge = await call("daily_round()");
  assert.equal(challenge.solution, null);
  assert.deepEqual((await call("my_activity()")).rounds, []);
  assert.equal(challenge.why, null);
  await assert.rejects(
    call("daily_round('bad',current_date-1)"),
    /invalid_round/,
  );
  await run("reset role");
  const solution = (
    await row("select answer_key from ea_private.daily_attempts")
  ).answer_key;
  await as(a);
  assert.equal(
    (
      await call(
        `daily_round(' ${solution.toUpperCase()}!','${challenge.day}')`,
      )
    ).points,
    10,
  );
  assert.equal((await call(`daily_round('bad','${challenge.day}')`)).total, 10);
  assert.equal((await call("daily_round()")).solution, solution);
  assert.equal((await call("my_activity()")).rounds[0].points, 10);
  await as(b);
  await assert.rejects(call(`standings('${g.id}')`), /forbidden/);
  assert.deepEqual((await call("my_activity()")).rounds, []);
  assert.equal((await call("daily_round()")).prompt, challenge.prompt);
  assert.equal((await call("daily_round()")).solution, null);
  assert.equal((await call(`daily_round('bad','${challenge.day}')`)).points, 0);
  assert.equal(
    (await call(`daily_round('${solution}','${challenge.day}')`)).total,
    0,
  );
  await run("update public.profiles set global_board=true,share_global=true");
  for (const period of ["week", "month", "all"]) {
    const board = await call(`standings(null,'${period}','points')`);
    assert.deepEqual(
      board.rows.map((x: { score: number }) => x.score),
      [10, 0],
    );
    assert.equal(board.rows[1].me, true);
    assert.equal(board.feed.length, 1);
    assert.ok(!JSON.stringify(board).includes(a));
  }
  await as(a);
  await run("update public.profiles set share_global=false");
  assert.equal((await call("standings()")).feed.length, 0);
  await assert.rejects(
    run("insert into ea_private.practice default values"),
    /permission denied/,
  );
  const attempt = {
    id: 0,
    source: "practice",
    prompt: "Traducí · Hello",
    response: "Hola",
    ok: true,
  };
  const batch = JSON.stringify({
    history: [
      {},
      attempt,
      attempt,
      { ...attempt, prompt: "Inventada" },
      { ...attempt, prompt: "Traducí · Goodbye", response: "Wrong" },
    ],
    done: [],
    records: {},
  });
  await call(`save_learning('${a}',2,'${batch}','{"xp":1000000}',false)`);
  assert.equal((await call("standings(null,'week','xp')")).rows[0].score, 10);
  assert.equal(
    (await call("standings(null,'all','points')")).rows[0].score,
    10,
  );
  await as(b);
  await call(`save_learning('${b}',0,'${batch}','{}',true)`);
  assert.equal((await call("standings(null,'all','xp')")).rows[1].score, 0);
  await run(
    "reset role;update ea_private.practice set earned=now()-interval '2 months';update ea_private.daily_attempts set day=current_date-60",
  );
  await as(a);
  assert.equal((await call("standings(null,'month','xp')")).rows[0].score, 0);
  assert.equal((await call("standings(null,'all','xp')")).rows[0].score, 10);
  const ties = (await call("standings()")).rows;
  assert.equal(ties[0].me, true);
  assert.equal(ties[1].pos, 2);
  await run(
    "reset role;update ea_private.calendar set task=11 where day=current_date",
  );
  await as(a);
  const fresh = await call("daily_round()");
  assert.equal(fresh.points, null);
  assert.equal(fresh.topic, "Viajes");
  assert.equal((await call(`daily_round('6','${fresh.day}')`)).total, 20);
  await as(b);
  assert.equal((await call("daily_round()")).solution, null);
  await assert.rejects(
    call(`daily_round(' ','${fresh.day}')`),
    /invalid_round/,
  );
  assert.equal((await call("daily_round()")).points, null);
  await as(a);
  await run("update public.profiles set share_team=true");
  const group = await call(`standings('${g.id}')`);
  assert.equal(group.rows.length, 1);
  assert.ok(
    group.feed.some((r: { label: string }) => r.label.includes("Se unió")),
  );
  assert.ok(
    group.feed.some((r: { label: string }) => r.label.includes("Superó")),
  );
  assert.ok(
    group.feed.some((r: { label: string }) => r.label.includes("Desbloqueó")),
  );
  await run("update public.profiles set share_team=false");
  assert.deepEqual((await call(`standings('${g.id}')`)).feed, []);
  await call(`moderate('${post.id}','delete_post')`);
  assert.deepEqual((await call("lab_feed()")).posts, []);
  await call(`manage_group('dissolve','${g.id}')`);
  assert.deepEqual(await call("my_groups()"), []);
});
