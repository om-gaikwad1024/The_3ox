create extension if not exists "uuid-ossp";

create table tasks (
  id          uuid        primary key default uuid_generate_v4(),
  title       text        not null,
  description text,
  column      text        not null default 'dump',
  deadline    timestamptz,
  status      text        not null default 'active',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table tasks enable row level security;
create policy "allow_all" on tasks for all using (true) with check (true);