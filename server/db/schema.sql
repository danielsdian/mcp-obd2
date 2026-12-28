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

-- Maintenance and fuel log (ADR 0005). Typed in by the owner or extracted from their documents,
-- never read from the car. Documents are not stored, and there is no plate, VIN, tax ID or
-- location column. A wrong row is voided (voided_at), not edited or deleted.

create table service_record (
  id            bigint generated always as identity primary key,
  performed_on  date not null,
  odometer_km   integer check (odometer_km >= 0),
  category      text not null check (category in ('maintenance', 'repair', 'inspection', 'other')),
  summary       text not null check (summary <> ''),
  provider      text,
  total_amount  numeric(12, 2) check (total_amount >= 0),
  source        text not null check (source in ('typed', 'document')),
  notes         text,
  created_at    timestamptz not null default now(),
  voided_at     timestamptz
);

create table quote (
  id            bigint generated always as identity primary key,
  quoted_on     date not null,
  odometer_km   integer check (odometer_km >= 0),
  summary       text not null check (summary <> ''),
  provider      text,
  total_amount  numeric(12, 2) check (total_amount >= 0),
  source        text not null check (source in ('typed', 'document')),
  service_id    bigint references service_record (id),  -- set when the quoted work was done
  notes         text,
  created_at    timestamptz not null default now(),
  voided_at     timestamptz
);

-- A part, fluid or labor line of either a service or a quote. The odometer is the record's.
create table service_item (
  id           bigint generated always as identity primary key,
  service_id   bigint references service_record (id) on delete cascade,
  quote_id     bigint references quote (id) on delete cascade,
  kind         text not null check (kind in ('part', 'fluid', 'labor', 'other')),
  description  text not null check (description <> ''),
  brand        text,
  part_number  text,
  quantity     numeric(10, 3) not null default 1 check (quantity > 0),
  unit_price   numeric(12, 2) check (unit_price >= 0),
  check (num_nonnulls(service_id, quote_id) = 1)
);

create table refueling (
  id               bigint generated always as identity primary key,
  filled_on        date not null,
  odometer_km      integer not null check (odometer_km >= 0),
  litres           numeric(7, 3) not null check (litres > 0),
  total_amount     numeric(12, 2) not null check (total_amount >= 0),
  fuel             text not null check (fuel in ('gasoline', 'ethanol')),
  full_tank        boolean not null,
  previous_missed  boolean not null default false,  -- a fill before this one was not recorded
  source           text not null check (source in ('typed', 'document')),
  created_at       timestamptz not null default now(),
  voided_at        timestamptz
);

-- The same fill cannot be recorded twice.
create unique index refueling_once_idx on refueling (filled_on, odometer_km, litres)
  where voided_at is null;

-- A reading that comes with no service or refueling.
create table odometer_reading (
  id           bigint generated always as identity primary key,
  read_on      date not null,
  odometer_km  integer not null check (odometer_km >= 0),
  created_at   timestamptz not null default now(),
  voided_at    timestamptz
);

create view odometer_history as
  select read_on, odometer_km, 'reading' as origin from odometer_reading where voided_at is null
  union all
  select performed_on, odometer_km, 'service' from service_record
    where voided_at is null and odometer_km is not null
  union all
  select filled_on, odometer_km, 'refueling' from refueling where voided_at is null;
