-- SPDX-License-Identifier: AGPL-3.0-only
-- Copyright (C) 2026 Daniel Sterzeck Dian
-- Proposed schema for the MVP.

create table device (
  id          bigint generated always as identity primary key,
  name        text not null,
  token_hash  bytea not null unique,
  created_at  timestamptz not null default now(),
  revoked_at  timestamptz
);

create table session (
  id              uuid primary key,
  device_id       bigint not null references device (id),
  started_at      timestamptz not null,
  ended_at        timestamptz,
  adapter         text,
  protocol        text,
  supported_pids  text[] not null default '{}'
);

create index session_device_started_idx on session (device_id, started_at desc);

create table batch (
  session_id   uuid not null references session (id) on delete cascade,
  seq          integer not null,
  received_at  timestamptz not null default now(),
  primary key (session_id, seq)
);

create table sample (
  session_id  uuid not null references session (id) on delete cascade,
  pid         text not null,
  ts          timestamptz not null,
  value       double precision not null,
  primary key (session_id, pid, ts)
);

create table dtc (
  session_id  uuid not null references session (id) on delete cascade,
  kind        text not null check (kind in ('stored', 'pending', 'permanent')),
  code        text not null check (code ~ '^[PCBU][0-3][0-9A-F]{3}$'),
  ts          timestamptz not null,
  primary key (session_id, kind, code, ts)
);
