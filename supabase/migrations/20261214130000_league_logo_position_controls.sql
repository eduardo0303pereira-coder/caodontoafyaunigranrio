alter table public.leagues
  add column if not exists logo_position_x integer not null default 50,
  add column if not exists logo_position_y integer not null default 50,
  add column if not exists logo_zoom integer not null default 100;
