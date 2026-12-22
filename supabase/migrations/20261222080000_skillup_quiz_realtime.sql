-- Skill.up Quiz & Ulangan — secure multiplayer room + Realtime
-- Run once in Supabase SQL Editor. Does not expose answer keys through table SELECT.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
alter extension pgcrypto set schema extensions;

create table if not exists public.quiz_rooms (
  id uuid primary key default gen_random_uuid(),
  pin_code text not null unique check (pin_code ~ '^[A-Z0-9]{6}$'),
  mode text not null check (mode in ('higher','sail','chicken','diamond')),
  host_name text not null,
  room_name text not null,
  category text not null default 'Umum',
  option_count integer not null default 4 check (option_count between 2 and 8),
  timer_sec integer not null default 15 check (timer_sec = 15),
  finish_target integer not null default 18 check (finish_target > 0),
  max_players integer not null default 30 check (max_players between 1 and 30),
  use_bots boolean not null default false,
  bot_count integer not null default 0 check (bot_count between 0 and 30),
  status text not null default 'lobby' check (status in ('lobby','reading','answering','reveal','finished')),
  current_q_idx integer not null default 0 check (current_q_idx >= 0),
  question_started_at timestamptz,
  questions_json jsonb not null default '[]'::jsonb check (jsonb_typeof(questions_json) = 'array'),
  created_at timestamptz not null default now(),
  phase_started_at timestamptz,
  updated_at timestamptz not null default now(),
  host_token_hash text not null,
  room_channel_key text not null,
  host_channel_key text not null,
  constraint quiz_rooms_bot_config_check check ((use_bots and bot_count <= max_players) or (not use_bots and bot_count = 0))
);

create table if not exists public.quiz_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.quiz_rooms(id) on delete cascade,
  player_name text not null check (length(btrim(player_name)) between 1 and 40),
  avatar_json jsonb not null default '{}'::jsonb,
  score integer not null default 0 check (score >= 0),
  streak integer not null default 0 check (streak >= 0),
  progress_value integer not null default 0 check (progress_value >= 0),
  is_bot boolean not null default false,
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  session_token_hash text,
  constraint quiz_players_avatar_size check (pg_column_size(avatar_json) <= 8192)
);

create table if not exists public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.quiz_rooms(id) on delete cascade,
  player_id uuid not null references public.quiz_players(id) on delete cascade,
  q_idx integer not null check (q_idx >= 0),
  option_index integer not null check (option_index between 0 and 7),
  is_correct boolean not null,
  response_ms integer not null check (response_ms >= 0),
  points_awarded integer not null default 0 check (points_awarded >= 0),
  answered_at timestamptz not null default now(),
  constraint quiz_answers_one_per_question unique (room_id, player_id, q_idx)
);

-- Internal IP-hash rate limiter for PIN lookup. It is not exposed through the Data API.
create table if not exists public.quiz_join_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  attempted_at timestamptz not null default now()
);

-- The UNIQUE constraint on pin_code already creates the lookup index.
create index if not exists quiz_rooms_status_created_idx on public.quiz_rooms(status, created_at desc);
create index if not exists quiz_players_room_id_idx on public.quiz_players(room_id);
create index if not exists quiz_players_room_score_idx on public.quiz_players(room_id, score desc, joined_at);
create index if not exists quiz_answers_room_id_idx on public.quiz_answers(room_id);
create index if not exists quiz_answers_room_question_idx on public.quiz_answers(room_id, q_idx);
create index if not exists quiz_join_attempts_ip_time_idx on public.quiz_join_attempts(ip_hash, attempted_at desc);

alter table public.quiz_rooms enable row level security;
alter table public.quiz_players enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.quiz_join_attempts enable row level security;

-- The browser never reads or writes these tables directly. All data access is through validated RPCs.
revoke all on table public.quiz_rooms, public.quiz_players, public.quiz_answers, public.quiz_join_attempts from PUBLIC, anon, authenticated;
grant usage on schema public to anon;

create or replace function public._skillup_token_hash(p_token text)
returns text
language sql immutable
set search_path = ''
as $$
  select pg_catalog.encode(extensions.digest(pg_catalog.convert_to(coalesce(p_token, ''), 'UTF8'), 'sha256'), 'hex');
$$;

create or replace function public._skillup_request_ip_hash()
returns text
language plpgsql stable
set search_path = ''
as $$
declare
  v_headers jsonb;
  v_ip text;
begin
  v_headers := coalesce(nullif(pg_catalog.current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  v_ip := coalesce(v_headers ->> 'x-forwarded-for', v_headers ->> 'x-real-ip', 'unknown');
  return public._skillup_token_hash(v_ip);
exception when others then
  return public._skillup_token_hash('unknown');
end;
$$;

create or replace function public.skillup_create_quiz_room(
  p_pin_code text,
  p_mode text,
  p_host_name text,
  p_room_name text,
  p_category text,
  p_option_count integer,
  p_timer_sec integer,
  p_finish_target integer,
  p_max_players integer,
  p_use_bots boolean,
  p_bot_count integer,
  p_questions_json jsonb,
  p_host_token text
)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_room public.quiz_rooms%rowtype;
  v_question jsonb;
  v_bot_names text[] := array['Dinda','Raka','Salsa','Bima','Nadia','Fajar','Citra','Rizky','Putri','Galih','Alya','Bagus','Tiara','Dimas','Vina','Hendra','Intan','Arif','Laras','Yoga','Wulan','Mila','Bayu','Rani','Farhan','Siti','Reza','Kiki','Taufik'];
  v_bot_skins text[] := array['mint','sky','sun','coral','cosmic','orange','lime','teal','silver','midnight','berry','sakura'];
  v_i integer;
  v_pin text;
  v_bot_count integer;
begin
  v_pin := pg_catalog.upper(pg_catalog.btrim(coalesce(p_pin_code,'')));
  if v_pin !~ '^[A-Z0-9]{6}$' then raise exception 'PIN harus terdiri dari 6 karakter.'; end if;
  if p_mode is null or p_mode not in ('higher','sail','chicken','diamond') then raise exception 'Mode quiz tidak valid.'; end if;
  if p_host_name is null or pg_catalog.length(pg_catalog.btrim(p_host_name)) not between 1 and 40 then raise exception 'Nama host tidak valid.'; end if;
  if p_room_name is null or pg_catalog.length(pg_catalog.btrim(p_room_name)) not between 1 and 80 then raise exception 'Nama room tidak valid.'; end if;
  if p_host_token is null or pg_catalog.length(p_host_token) < 24 then raise exception 'Token sesi host tidak valid.'; end if;
  if p_option_count is null or p_option_count not between 2 and 8 then raise exception 'Jumlah opsi harus 2 sampai 8.'; end if;
  if p_timer_sec is distinct from 15 then raise exception 'Durasi jawab untuk room realtime adalah 15 detik.'; end if;
  if p_max_players is null or p_max_players not between 1 and 30 then raise exception 'Maksimal pemain harus 1 sampai 30.'; end if;
  v_bot_count := case when coalesce(p_use_bots,false) then greatest(0, least(p_max_players, coalesce(p_bot_count,0))) else 0 end;
  if p_questions_json is null or jsonb_typeof(p_questions_json) is distinct from 'array' then
    raise exception 'Data soal harus berupa array.';
  end if;
  if jsonb_array_length(p_questions_json) = 0 or jsonb_array_length(p_questions_json) > 100 or pg_catalog.pg_column_size(p_questions_json) > 1048576 then
    raise exception 'Room harus memiliki 1 sampai 100 soal dengan ukuran maksimal 1 MB.';
  end if;
  for v_question in select value from jsonb_array_elements(p_questions_json) loop
    if jsonb_typeof(v_question) is distinct from 'object'
      or pg_catalog.length(pg_catalog.btrim(coalesce(v_question ->> 'q',''))) not between 1 and 2000
      or jsonb_typeof(v_question -> 'opts') is distinct from 'array' then
      raise exception 'Format soal tidak valid.';
    end if;
    if jsonb_array_length(v_question -> 'opts') < 2 or jsonb_array_length(v_question -> 'opts') > p_option_count then
      raise exception 'Jumlah opsi pada soal tidak sesuai pengaturan room.';
    end if;
    if exists (select 1 from jsonb_array_elements(v_question -> 'opts') opt(value)
      where jsonb_typeof(opt.value) is distinct from 'string' or pg_catalog.btrim(opt.value #>> '{}') = '') then
      raise exception 'Setiap opsi harus berupa teks dan tidak boleh kosong.';
    end if;
    if coalesce(v_question ->> 'ans','') !~ '^[0-9]+$' then
      raise exception 'Kunci jawaban soal tidak valid.';
    end if;
    if (v_question ->> 'ans')::integer >= jsonb_array_length(v_question -> 'opts') then
      raise exception 'Kunci jawaban soal tidak valid.';
    end if;
  end loop;
  insert into public.quiz_rooms (
    pin_code, mode, host_name, room_name, category, option_count, timer_sec,
    finish_target, max_players, use_bots, bot_count, status, current_q_idx,
    questions_json, phase_started_at, host_token_hash, room_channel_key, host_channel_key
  ) values (
    v_pin, p_mode, pg_catalog.btrim(p_host_name), pg_catalog.btrim(p_room_name),
    coalesce(nullif(pg_catalog.btrim(p_category),''),'Umum'), p_option_count, 15,
    greatest(1,coalesce(p_finish_target,18)), p_max_players, coalesce(p_use_bots,false), v_bot_count,
    'lobby', 0, p_questions_json, pg_catalog.clock_timestamp(),
    public._skillup_token_hash(p_host_token),
    pg_catalog.replace(gen_random_uuid()::text,'-',''),
    pg_catalog.replace(gen_random_uuid()::text,'-','')
  ) returning * into v_room;

  for v_i in 1..v_bot_count loop
    insert into public.quiz_players(room_id, player_name, avatar_json, is_bot)
    values (
      v_room.id,
      v_bot_names[((v_i - 1) % array_length(v_bot_names,1)) + 1] || ' (Bot)',
      jsonb_build_object('bot',true,'name',v_bot_names[((v_i - 1) % array_length(v_bot_names,1)) + 1],
        'skin',v_bot_skins[((v_i - 1) % array_length(v_bot_skins,1)) + 1],'expression','happy','hat','none','acc','none','pattern','plain'),
      true
    );
  end loop;

  return jsonb_build_object(
    'room', jsonb_build_object(
      'id',v_room.id,'pin_code',v_room.pin_code,'mode',v_room.mode,'host_name',v_room.host_name,
      'room_name',v_room.room_name,'category',v_room.category,'option_count',v_room.option_count,
      'timer_sec',v_room.timer_sec,'finish_target',v_room.finish_target,'max_players',v_room.max_players,
      'use_bots',v_room.use_bots,'bot_count',v_room.bot_count,'status',v_room.status,
      'current_q_idx',v_room.current_q_idx,'questions_json',v_room.questions_json,
      'created_at',v_room.created_at,'phase_started_at',v_room.phase_started_at
    ),
    'room_channel_key',v_room.room_channel_key,
    'host_channel_key',v_room.host_channel_key
  );
exception when unique_violation then
  raise exception 'PIN bentrok dengan room lain. Coba buat room lagi.';
end;
$$;

create or replace function public.skillup_join_quiz_room(
  p_pin_code text,
  p_player_name text,
  p_avatar_json jsonb,
  p_player_token text
)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_room public.quiz_rooms%rowtype;
  v_player public.quiz_players%rowtype;
  v_ip_hash text;
  v_attempts integer;
begin
  if p_player_name is null or pg_catalog.length(pg_catalog.btrim(p_player_name)) not between 1 and 40 then raise exception 'Nama pemain harus 1 sampai 40 karakter.'; end if;
  if p_player_token is null or pg_catalog.length(p_player_token) < 24 then raise exception 'Sesi pemain tidak valid.'; end if;
  if p_avatar_json is not null and jsonb_typeof(p_avatar_json) is distinct from 'object' then raise exception 'Data avatar tidak valid.'; end if;
  if pg_catalog.pg_column_size(coalesce(p_avatar_json,'{}'::jsonb)) > 8192 then raise exception 'Data avatar terlalu besar.'; end if;
  v_ip_hash := public._skillup_request_ip_hash();
  delete from public.quiz_join_attempts where attempted_at < now() - interval '1 day';
  select count(*) into v_attempts from public.quiz_join_attempts where ip_hash=v_ip_hash and attempted_at > now() - interval '5 minutes';
  if v_attempts >= 20 then raise exception 'Terlalu banyak percobaan PIN. Coba lagi beberapa menit.'; end if;
  insert into public.quiz_join_attempts(ip_hash) values(v_ip_hash);

  if p_pin_code is null or pg_catalog.btrim(p_pin_code) !~ '^[A-Za-z0-9]{6}$' then raise exception 'PIN room harus tepat 6 karakter.'; end if;
  select * into v_room from public.quiz_rooms where pin_code=pg_catalog.upper(pg_catalog.btrim(p_pin_code)) for update;
  if not found then raise exception 'Room tidak ditemukan. Periksa PIN 6 karakter.'; end if;

  -- Existing sessions can reconnect. New seats may join until the room is finished.
  select * into v_player from public.quiz_players
    where room_id=v_room.id and session_token_hash=public._skillup_token_hash(p_player_token) and is_bot=false
    limit 1;
  if found then
    update public.quiz_players set last_seen_at=clock_timestamp() where id=v_player.id returning * into v_player;
  else
    if v_room.status = 'finished' then raise exception 'Room sudah selesai; pemain baru tidak dapat bergabung.'; end if;
    if (select count(*) from public.quiz_players where room_id=v_room.id) >= v_room.max_players then raise exception 'Room sudah penuh.'; end if;
    insert into public.quiz_players(room_id,player_name,avatar_json,session_token_hash)
      values(v_room.id,pg_catalog.btrim(p_player_name),coalesce(p_avatar_json,'{}'::jsonb),public._skillup_token_hash(p_player_token))
      returning * into v_player;
  end if;

  return jsonb_build_object(
    'room',jsonb_build_object('id',v_room.id,'pin_code',v_room.pin_code,'mode',v_room.mode,
      'room_name',v_room.room_name,'category',v_room.category,'option_count',v_room.option_count,
      'timer_sec',v_room.timer_sec,'finish_target',v_room.finish_target,'max_players',v_room.max_players,
      'status',v_room.status,'current_q_idx',v_room.current_q_idx,'phase_started_at',v_room.phase_started_at,
      'question_started_at',v_room.question_started_at),
    'room_channel_key',v_room.room_channel_key,
    'player',jsonb_build_object('id',v_player.id,'player_name',v_player.player_name,'avatar_json',v_player.avatar_json,
      'score',v_player.score,'streak',v_player.streak,'progress_value',v_player.progress_value,'is_bot',v_player.is_bot)
  );
end;
$$;

create or replace function public.skillup_host_get_state(p_room_id uuid, p_host_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room public.quiz_rooms%rowtype; v_players jsonb; v_answers jsonb;
begin
  select * into v_room from public.quiz_rooms where id=p_room_id and host_token_hash=public._skillup_token_hash(p_host_token);
  if not found then raise exception 'Sesi host tidak valid.'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.player_name,'avatar_json',p.avatar_json,'score',p.score,'streak',p.streak,'progress_value',p.progress_value,'is_bot',p.is_bot,'joined_at',p.joined_at) order by p.score desc,p.joined_at), '[]'::jsonb)
    into v_players from public.quiz_players p where p.room_id=v_room.id;
  select coalesce(jsonb_agg(jsonb_build_object('player_id',a.player_id,'q_idx',a.q_idx,'option_index',a.option_index,'is_correct',a.is_correct,'response_ms',a.response_ms,'points_awarded',a.points_awarded) order by a.answered_at), '[]'::jsonb)
    into v_answers from public.quiz_answers a where a.room_id=v_room.id and a.q_idx=v_room.current_q_idx;
  return jsonb_build_object('server_now',clock_timestamp(),'room',to_jsonb(v_room) - 'host_token_hash','players',v_players,'answers',v_answers,
    'room_channel_key',v_room.room_channel_key,'host_channel_key',v_room.host_channel_key);
end; $$;

create or replace function public.skillup_player_get_state(p_room_id uuid, p_player_id uuid, p_player_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room public.quiz_rooms%rowtype; v_player public.quiz_players%rowtype; v_players jsonb; v_q jsonb; v_my_answer jsonb;
begin
  select * into v_room from public.quiz_rooms where id=p_room_id;
  if not found then raise exception 'Room tidak ditemukan.'; end if;
  select * into v_player from public.quiz_players where id=p_player_id and room_id=p_room_id and session_token_hash=public._skillup_token_hash(p_player_token) and not is_bot;
  if not found then raise exception 'Sesi pemain tidak valid.'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.player_name,'avatar_json',p.avatar_json,'score',p.score,'streak',p.streak,'progress_value',p.progress_value,'is_bot',p.is_bot) order by p.score desc,p.joined_at), '[]'::jsonb)
    into v_players from public.quiz_players p where p.room_id=p_room.id;
  v_q := case when v_room.status='lobby' then null else v_room.questions_json -> v_room.current_q_idx end;
  select jsonb_build_object('option_index',a.option_index)
    into v_my_answer from public.quiz_answers a where a.room_id=p_room_id and a.player_id=p_player_id and a.q_idx=v_room.current_q_idx;
  return jsonb_build_object(
    'server_now',clock_timestamp(),
    'my_answer',v_my_answer,
    'room',jsonb_build_object('id',v_room.id,'pin_code',v_room.pin_code,'mode',v_room.mode,'room_name',v_room.room_name,
      'category',v_room.category,'option_count',v_room.option_count,'timer_sec',v_room.timer_sec,
      'finish_target',v_room.finish_target,'max_players',v_room.max_players,'status',v_room.status,
      'current_q_idx',v_room.current_q_idx,'question_started_at',v_room.question_started_at,
      'phase_started_at',v_room.phase_started_at,'question_count',jsonb_array_length(v_room.questions_json)),
    'question',case when v_q is null then null else jsonb_build_object('q',v_q->'q','opts',v_q->'opts') end,
    'player',jsonb_build_object('id',v_player.id,'player_name',v_player.player_name,'avatar_json',v_player.avatar_json,'score',v_player.score,'streak',v_player.streak,'progress_value',v_player.progress_value),
    'players',v_players
  );
end; $$;

create or replace function public.skillup_player_get_reveal(p_room_id uuid, p_player_id uuid, p_player_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room public.quiz_rooms%rowtype; v_player public.quiz_players%rowtype; v_answer public.quiz_answers%rowtype; v_q jsonb; v_board jsonb;
begin
  select * into v_room from public.quiz_rooms where id=p_room_id;
  if not found or v_room.status not in ('reveal','finished') then raise exception 'Hasil soal belum tersedia.'; end if;
  select * into v_player from public.quiz_players where id=p_player_id and room_id=p_room_id and session_token_hash=public._skillup_token_hash(p_player_token) and not is_bot;
  if not found then raise exception 'Sesi pemain tidak valid.'; end if;
  select * into v_answer from public.quiz_answers where room_id=p_room_id and player_id=p_player_id and q_idx=v_room.current_q_idx;
  v_q := v_room.questions_json -> v_room.current_q_idx;
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.player_name,'avatar_json',p.avatar_json,'score',p.score,'streak',p.streak,'progress_value',p.progress_value,'is_bot',p.is_bot) order by p.score desc,p.joined_at), '[]'::jsonb)
    into v_board from public.quiz_players p where p.room_id=p_room_id;
  return jsonb_build_object('server_now',clock_timestamp(),'correct_index',(v_q->>'ans')::integer,
    'answered',(v_answer.id is not null),'option_index',case when v_answer.id is null then null else v_answer.option_index end,
    'is_correct',case when v_answer.id is null then false else v_answer.is_correct end,
    'points_awarded',case when v_answer.id is null then 0 else v_answer.points_awarded end,
    'players',v_board,'status',v_room.status,'current_q_idx',v_room.current_q_idx);
end; $$;

create or replace function public.skillup_host_start_room(p_room_id uuid, p_host_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room public.quiz_rooms%rowtype;
begin
  update public.quiz_rooms set status='reading',current_q_idx=0,phase_started_at=clock_timestamp(),question_started_at=null,updated_at=clock_timestamp()
    where id=p_room_id and host_token_hash=public._skillup_token_hash(p_host_token) and status='lobby' returning * into v_room;
  if not found then raise exception 'Room tidak berada di lobby atau sesi host tidak valid.'; end if;
  return jsonb_build_object('status',v_room.status,'current_q_idx',v_room.current_q_idx,'phase_started_at',v_room.phase_started_at);
end; $$;

create or replace function public.skillup_host_start_answering(p_room_id uuid, p_host_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room public.quiz_rooms%rowtype;
begin
  select * into v_room from public.quiz_rooms where id=p_room_id and host_token_hash=public._skillup_token_hash(p_host_token) for update;
  if not found then raise exception 'Sesi host tidak valid.'; end if;
  if v_room.status <> 'reading' or v_room.phase_started_at is null or clock_timestamp() < v_room.phase_started_at + interval '5 seconds' then
    raise exception 'Fase baca soal 5 detik belum selesai.';
  end if;
  update public.quiz_rooms set status='answering',question_started_at=clock_timestamp(),phase_started_at=clock_timestamp(),updated_at=clock_timestamp()
    where id=p_room_id returning * into v_room;
  return jsonb_build_object('status',v_room.status,'current_q_idx',v_room.current_q_idx,'question_started_at',v_room.question_started_at,'timer_sec',v_room.timer_sec);
end; $$;

create or replace function public.skillup_submit_answer(p_room_id uuid, p_player_id uuid, p_player_token text, p_q_idx integer, p_option_index integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_room public.quiz_rooms%rowtype; v_player public.quiz_players%rowtype; v_q jsonb;
  v_response_ms integer; v_correct_index integer; v_correct boolean; v_progress_add integer := 0; v_points integer := 0;
  v_answer public.quiz_answers%rowtype;
begin
  select * into v_room from public.quiz_rooms where id=p_room_id for update;
  if not found or v_room.status <> 'answering' then raise exception 'Fase jawab belum aktif.'; end if;
  if p_q_idx is distinct from v_room.current_q_idx then raise exception 'Soal sudah berganti.'; end if;
  if v_room.question_started_at is null then raise exception 'Waktu soal belum dimulai.'; end if;
  v_response_ms := greatest(0,floor(extract(epoch from (clock_timestamp()-v_room.question_started_at))*1000)::integer);
  if v_response_ms > v_room.timer_sec*1000 then raise exception 'Waktu menjawab sudah habis.'; end if;
  select * into v_player from public.quiz_players where id=p_player_id and room_id=p_room_id and session_token_hash=public._skillup_token_hash(p_player_token) and not is_bot for update;
  if not found then raise exception 'Sesi pemain tidak valid.'; end if;
  v_q := v_room.questions_json -> v_room.current_q_idx;
  if p_option_index is null or p_option_index < 0 or p_option_index >= jsonb_array_length(v_q->'opts') then raise exception 'Pilihan jawaban tidak valid.'; end if;
  v_correct_index := (v_q->>'ans')::integer;
  v_correct := p_option_index = v_correct_index;
  if v_correct then
    if v_room.mode in ('higher','sail') then
      v_progress_add := case when v_response_ms <= 5000 then 3 when v_response_ms <= 10000 then 2 else 1 end;
    else
      v_progress_add := 1;
    end if;
    v_points := v_progress_add*100;
  end if;
  insert into public.quiz_answers(room_id,player_id,q_idx,option_index,is_correct,response_ms,points_awarded)
    values(p_room_id,p_player_id,p_q_idx,p_option_index,v_correct,v_response_ms,v_points)
    on conflict(room_id,player_id,q_idx) do nothing returning * into v_answer;
  if v_answer.id is null then raise exception 'Jawaban untuk soal ini sudah dikirim.'; end if;
  update public.quiz_players set score=score+v_points, streak=case when v_correct then streak+1 else 0 end,
    progress_value=progress_value+v_progress_add,last_seen_at=clock_timestamp() where id=p_player_id returning * into v_player;
  return jsonb_build_object('accepted',true,'is_correct',v_correct,'points_awarded',v_points,'response_ms',v_response_ms,
    'score',v_player.score,'streak',v_player.streak,'progress_value',v_player.progress_value);
end; $$;

create or replace function public.skillup_player_heartbeat(p_room_id uuid, p_player_id uuid, p_player_token text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  update public.quiz_players set last_seen_at=clock_timestamp() where id=p_player_id and room_id=p_room_id and not is_bot
    and session_token_hash=public._skillup_token_hash(p_player_token);
  get diagnostics v_count = row_count;
  if v_count=0 then raise exception 'Sesi pemain tidak valid.'; end if;
  return true;
end; $$;

create or replace function public.skillup_host_reveal_question(p_room_id uuid, p_host_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_room public.quiz_rooms%rowtype; v_q jsonb; v_bot public.quiz_players%rowtype;
  v_option_count integer; v_pick integer; v_correct_index integer; v_correct boolean;
  v_ms integer; v_add integer; v_points integer; v_human_count integer; v_human_answers integer;
begin
  select * into v_room from public.quiz_rooms where id=p_room_id and host_token_hash=public._skillup_token_hash(p_host_token) for update;
  if not found or v_room.status <> 'answering' then raise exception 'Room tidak sedang dalam fase jawab.'; end if;
  select count(*) into v_human_count from public.quiz_players where room_id=p_room_id and not is_bot;
  select count(*) into v_human_answers from public.quiz_answers a join public.quiz_players p on p.id=a.player_id
    where a.room_id=p_room_id and a.q_idx=v_room.current_q_idx and not p.is_bot;
  if v_human_answers < v_human_count and clock_timestamp() < v_room.question_started_at + make_interval(secs=>v_room.timer_sec) then
    raise exception 'Timer jawab belum selesai dan belum semua pemain mengirim jawaban.';
  end if;
  v_q := v_room.questions_json -> v_room.current_q_idx;
  v_option_count := jsonb_array_length(v_q->'opts');
  v_correct_index := (v_q->>'ans')::integer;
  for v_bot in select * from public.quiz_players where room_id=p_room_id and is_bot loop
    if not exists(select 1 from public.quiz_answers where room_id=p_room_id and player_id=v_bot.id and q_idx=v_room.current_q_idx) then
      v_pick := floor(random()*v_option_count)::integer;
      v_ms := 500 + floor(random()*9500)::integer;
      v_correct := v_pick=v_correct_index;
      if v_correct then
        if v_room.mode in ('higher','sail') then v_add := case when v_ms<=5000 then 3 when v_ms<=10000 then 2 else 1 end;
        else v_add := 1; end if;
      else v_add := 0; end if;
      v_points := v_add*100;
      insert into public.quiz_answers(room_id,player_id,q_idx,option_index,is_correct,response_ms,points_awarded)
        values(p_room_id,v_bot.id,v_room.current_q_idx,v_pick,v_correct,v_ms,v_points)
        on conflict(room_id,player_id,q_idx) do nothing;
      update public.quiz_players set score=score+v_points,streak=case when v_correct then streak+1 else 0 end,
        progress_value=progress_value+v_add,last_seen_at=clock_timestamp() where id=v_bot.id;
    end if;
  end loop;
  update public.quiz_rooms set status='reveal',phase_started_at=clock_timestamp(),updated_at=clock_timestamp()
    where id=p_room_id returning * into v_room;
  return jsonb_build_object('status',v_room.status,'current_q_idx',v_room.current_q_idx,'phase_started_at',v_room.phase_started_at);
end; $$;

create or replace function public.skillup_host_next_question(p_room_id uuid, p_host_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room public.quiz_rooms%rowtype; v_finish boolean; v_max_progress integer;
begin
  select * into v_room from public.quiz_rooms where id=p_room_id and host_token_hash=public._skillup_token_hash(p_host_token) for update;
  if not found or v_room.status <> 'reveal' then raise exception 'Room belum berada di fase hasil.'; end if;
  select coalesce(max(progress_value),0) into v_max_progress from public.quiz_players where room_id=p_room_id;
  v_finish := (v_room.current_q_idx+1 >= jsonb_array_length(v_room.questions_json))
    or (v_room.mode='higher' and v_max_progress >= v_room.finish_target);
  if v_finish then
    update public.quiz_rooms set status='finished',phase_started_at=clock_timestamp(),updated_at=clock_timestamp() where id=p_room_id returning * into v_room;
  else
    update public.quiz_rooms set status='reading',current_q_idx=current_q_idx+1,question_started_at=null,
      phase_started_at=clock_timestamp(),updated_at=clock_timestamp() where id=p_room_id returning * into v_room;
  end if;
  return jsonb_build_object('status',v_room.status,'current_q_idx',v_room.current_q_idx,'phase_started_at',v_room.phase_started_at);
end; $$;

-- Minimal public/private Realtime messages authorization. Room key is shared with joined players;
-- host key is only returned by the host RPCs. Players can publish Presence, not fake server broadcasts.
create or replace function public.skillup_realtime_can_read_room()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.quiz_rooms r
    where r.id::text = pg_catalog.split_part(realtime.topic(),':',3)
      and r.room_channel_key = pg_catalog.split_part(realtime.topic(),':',4)
      and pg_catalog.split_part(realtime.topic(),':',2) = 'room'
  );
$$;

create or replace function public.skillup_realtime_can_read_host()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.quiz_rooms r
    where r.id::text = pg_catalog.split_part(realtime.topic(),':',3)
      and r.host_channel_key = pg_catalog.split_part(realtime.topic(),':',4)
      and pg_catalog.split_part(realtime.topic(),':',2) = 'host'
  );
$$;

create or replace function public._skillup_broadcast_room_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_safe jsonb;
begin
  v_safe := jsonb_build_object('id',new.id,'pin_code',new.pin_code,'mode',new.mode,'room_name',new.room_name,
    'category',new.category,'option_count',new.option_count,'timer_sec',new.timer_sec,'finish_target',new.finish_target,
    'max_players',new.max_players,'status',new.status,'current_q_idx',new.current_q_idx,
    'question_started_at',new.question_started_at,'phase_started_at',new.phase_started_at,
    'question_count',jsonb_array_length(new.questions_json));
  perform realtime.send(jsonb_build_object('room',v_safe),'room_changed',
    'skillup:room:'||new.id::text||':'||new.room_channel_key,true);
  return new;
end; $$;

create or replace function public._skillup_broadcast_player_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_room public.quiz_rooms%rowtype; v_player jsonb; v_room_id uuid;
begin
  v_room_id := case when tg_op='DELETE' then old.room_id else new.room_id end;
  select * into v_room from public.quiz_rooms where id=v_room_id;
  if not found then
    if tg_op='DELETE' then return old; else return new; end if;
  end if;
  if tg_op='DELETE' then
    perform realtime.send(jsonb_build_object('action','remove','player_id',old.id),'player_changed',
      'skillup:room:'||v_room.id::text||':'||v_room.room_channel_key,true);
    perform realtime.send(jsonb_build_object('action','remove','player_id',old.id),'player_changed',
      'skillup:host:'||v_room.id::text||':'||v_room.host_channel_key,true);
    return old;
  end if;
  v_player := jsonb_build_object('id',new.id,'name',new.player_name,'avatar_json',new.avatar_json,'score',new.score,
    'streak',new.streak,'progress_value',new.progress_value,'is_bot',new.is_bot,'joined_at',new.joined_at,'last_seen_at',new.last_seen_at);
  perform realtime.send(jsonb_build_object('action','upsert','player',v_player),'player_changed',
    'skillup:room:'||v_room.id::text||':'||v_room.room_channel_key,true);
  perform realtime.send(jsonb_build_object('action','upsert','player',v_player),'player_changed',
    'skillup:host:'||v_room.id::text||':'||v_room.host_channel_key,true);
  return new;
end; $$;

create or replace function public._skillup_broadcast_answer()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_room public.quiz_rooms%rowtype;
begin
  select * into v_room from public.quiz_rooms where id=new.room_id;
  if found then
    perform realtime.send(jsonb_build_object('answer',jsonb_build_object('player_id',new.player_id,'q_idx',new.q_idx,
      'option_index',new.option_index,'is_correct',new.is_correct,'response_ms',new.response_ms,'points_awarded',new.points_awarded)),
      'answer_received','skillup:host:'||v_room.id::text||':'||v_room.host_channel_key,true);
  end if;
  return new;
end; $$;

-- Trigger creation is repeatable.
drop trigger if exists skillup_room_broadcast on public.quiz_rooms;
create trigger skillup_room_broadcast after insert or update on public.quiz_rooms
  for each row execute function public._skillup_broadcast_room_change();
drop trigger if exists skillup_player_broadcast on public.quiz_players;
create trigger skillup_player_broadcast after insert or update or delete on public.quiz_players
  for each row execute function public._skillup_broadcast_player_change();
drop trigger if exists skillup_answer_broadcast on public.quiz_answers;
create trigger skillup_answer_broadcast after insert on public.quiz_answers
  for each row execute function public._skillup_broadcast_answer();

-- Restrict every SECURITY DEFINER RPC to the browser's anon role; no service_role key is used in the client.
revoke all on function public._skillup_token_hash(text) from public, anon, authenticated;
revoke all on function public._skillup_request_ip_hash() from public, anon, authenticated;
revoke all on function public._skillup_broadcast_room_change() from public, anon, authenticated;
revoke all on function public._skillup_broadcast_player_change() from public, anon, authenticated;
revoke all on function public._skillup_broadcast_answer() from public, anon, authenticated;
revoke all on function public.skillup_create_quiz_room(text,text,text,text,text,integer,integer,integer,integer,boolean,integer,jsonb,text) from public, authenticated;
revoke all on function public.skillup_join_quiz_room(text,text,jsonb,text) from public, authenticated;
revoke all on function public.skillup_host_get_state(uuid,text) from public, authenticated;
revoke all on function public.skillup_player_get_state(uuid,uuid,text) from public, authenticated;
revoke all on function public.skillup_player_get_reveal(uuid,uuid,text) from public, authenticated;
revoke all on function public.skillup_host_start_room(uuid,text) from public, authenticated;
revoke all on function public.skillup_host_start_answering(uuid,text) from public, authenticated;
revoke all on function public.skillup_submit_answer(uuid,uuid,text,integer,integer) from public, authenticated;
revoke all on function public.skillup_player_heartbeat(uuid,uuid,text) from public, authenticated;
revoke all on function public.skillup_host_reveal_question(uuid,text) from public, authenticated;
revoke all on function public.skillup_host_next_question(uuid,text) from public, authenticated;
revoke all on function public.skillup_realtime_can_read_room() from public, authenticated;
revoke all on function public.skillup_realtime_can_read_host() from public, authenticated;
grant execute on function public.skillup_create_quiz_room(text,text,text,text,text,integer,integer,integer,integer,boolean,integer,jsonb,text) to anon;
grant execute on function public.skillup_join_quiz_room(text,text,jsonb,text) to anon;
grant execute on function public.skillup_host_get_state(uuid,text) to anon;
grant execute on function public.skillup_player_get_state(uuid,uuid,text) to anon;
grant execute on function public.skillup_player_get_reveal(uuid,uuid,text) to anon;
grant execute on function public.skillup_host_start_room(uuid,text) to anon;
grant execute on function public.skillup_host_start_answering(uuid,text) to anon;
grant execute on function public.skillup_submit_answer(uuid,uuid,text,integer,integer) to anon;
grant execute on function public.skillup_player_heartbeat(uuid,uuid,text) to anon;
grant execute on function public.skillup_host_reveal_question(uuid,text) to anon;
grant execute on function public.skillup_host_next_question(uuid,text) to anon;
grant execute on function public.skillup_realtime_can_read_room() to anon;
grant execute on function public.skillup_realtime_can_read_host() to anon;

-- Realtime table publication requested by the application. Repeated runs do not duplicate entries.
do $$
declare v_table text;
begin
  foreach v_table in array array['quiz_rooms','quiz_players','quiz_answers'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname='supabase_realtime' and schemaname='public' and tablename=v_table
    ) then
      execute pg_catalog.format('alter publication supabase_realtime add table public.%I',v_table);
    end if;
  end loop;
end $$;

-- Private room broadcasts: read access requires the exact per-room secret.
drop policy if exists "skillup_room_channel_read" on realtime.messages;
create policy "skillup_room_channel_read" on realtime.messages
  for select to anon using (public.skillup_realtime_can_read_room());
drop policy if exists "skillup_room_presence_write" on realtime.messages;
create policy "skillup_room_presence_write" on realtime.messages
  for insert to anon with check (extension='presence' and public.skillup_realtime_can_read_room());
drop policy if exists "skillup_host_channel_read" on realtime.messages;
create policy "skillup_host_channel_read" on realtime.messages
  for select to anon using (public.skillup_realtime_can_read_host());

comment on table public.quiz_rooms is 'Skill.up realtime Quiz rooms. Read/write through validated RPCs only.';
comment on table public.quiz_players is 'Skill.up realtime room players and avatar data. Read/write through validated RPCs only.';
comment on table public.quiz_answers is 'Skill.up one-answer-per-player-per-question records. Never directly selectable by anon clients.';
