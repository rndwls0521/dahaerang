-- 다해랑 업데이트: 여행 계획(trip)도 동기화되도록 허용
-- Supabase → SQL Editor에 붙여넣고 Run (한 번만 하면 돼요)
alter table public.records drop constraint if exists records_kind_check;
alter table public.records add constraint records_kind_check
  check (kind in ('memory', 'wish', 'profile', 'trip'));
