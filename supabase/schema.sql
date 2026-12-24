-- Tabela para salvar progresso e exibir o Ranking da Turma no Supabase (PostgreSQL)
create table if not exists public.rpg_students (
  student_code text primary key,
  hero_name text not null,
  turma_label text not null default 'Geral',
  grade_mode text not null default 'misto',
  class_id text not null default 'adventurer',
  pet_id text not null default 'capybara',
  current_zone text not null default 'Vila de Numerália',
  sword_level integer not null default 1,
  shield_level integer not null default 1,
  ring text,
  gold integer not null default 0,
  seals_count integer not null default 0,
  arena_wins integer not null default 0,
  answered integer not null default 0,
  correct integer not null default 0,
  save_json text not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_rpg_students_turma_score
  on public.rpg_students (turma_label, seals_count desc, arena_wins desc, correct desc);

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.rpg_students to anon, authenticated;

alter table public.rpg_students enable row level security;

create policy "rpg_students_select_public"
  on public.rpg_students
  for select
  to anon, authenticated
  using (true);

create policy "rpg_students_insert_valid"
  on public.rpg_students
  for insert
  to anon, authenticated
  with check (
    char_length(student_code) >= 2
    and char_length(hero_name) >= 1
    and seals_count between 0 and 3
    and answered >= 0
    and correct >= 0
    and correct <= answered
  );

create policy "rpg_students_update_valid"
  on public.rpg_students
  for update
  to anon, authenticated
  using (char_length(student_code) >= 2)
  with check (
    char_length(student_code) >= 2
    and char_length(hero_name) >= 1
    and seals_count between 0 and 3
    and answered >= 0
    and correct >= 0
    and correct <= answered
  );
