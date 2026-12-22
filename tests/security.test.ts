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
  for (const f of readdirSync("supabase/migrations").sort())
    await run(readFileSync("supabase/migrations/" + f, "utf8"));
  await run("set role anon");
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
      "insert into public.profiles(username,display_name) values('alpha','B')",
    ),
    /unique/,
  );
  await run(
    "insert into public.profiles(username,display_name) values('bravo','B')",
  );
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
  const [joined] = await call("my_groups()");
  assert.equal(joined.invite, null);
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
  assert.equal(result.votes, 1);
  assert.equal(result.comments.length, 1);
  assert.equal(result.status, "Publicada");
  await assert.rejects(
    run("select * from ea_private.daily_attempts"),
    /permission denied/,
  );
  const challenge = await call("daily_challenge()");
  assert.equal(challenge.solution, null);
  const [total, passed] = challenge.prompt.match(/\d+/g).map(Number);
  assert.equal(
    (await call(`daily_challenge(${total - passed},'${challenge.day}')`)).total,
    10,
  );
  assert.equal(
    (await call(`daily_challenge(0,'${challenge.day}')`)).points,
    10,
  );
  await as(b);
  assert.equal((await call("daily_challenge()")).total, 0);
  assert.equal((await call(`daily_challenge(0,'${challenge.day}')`)).points, 0);
  assert.equal((await call(`daily_challenge(22,'${challenge.day}')`)).total, 0);
  await as(a);
  await call(`moderate('${post.id}','delete_post')`);
  assert.deepEqual((await call("lab_feed()")).posts, []);
  await call(`manage_group('dissolve','${g.id}')`);
  assert.deepEqual(await call("my_groups()"), []);
});
