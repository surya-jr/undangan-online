-- Tabel "Ucapan & Doa" untuk undangan Surya & Dewi.
--
-- Cara pakai:
--   1. Buka project Supabase → SQL Editor → New query.
--   2. Tempel seluruh isi file ini, lalu klik Run.
--   3. Buka Project Settings → API (atau Data API / API Keys), salin:
--        - Project URL          → SUPABASE_URL di index.html
--        - anon / publishable key → SUPABASE_KEY di index.html
--      JANGAN pakai service_role / secret key di halaman web.
--
-- Menghapus ucapan yang tidak pantas: Table Editor → ucapan → hapus barisnya.

create table if not exists public.ucapan (
  id          bigint generated always as identity primary key,
  nama        text not null check (char_length(btrim(nama)) between 2 and 60),
  ucapan      text not null check (char_length(btrim(ucapan)) between 2 and 500),
  kehadiran   text not null check (kehadiran in ('hadir', 'tidak-hadir')),
  created_at  timestamptz not null default now()
);

create index if not exists ucapan_created_at_idx on public.ucapan (created_at desc);

-- Tamu (tanpa login) hanya boleh MEMBACA dan MENAMBAH, tidak bisa mengubah/menghapus.
alter table public.ucapan enable row level security;

drop policy if exists "ucapan bisa dibaca semua" on public.ucapan;
create policy "ucapan bisa dibaca semua"
  on public.ucapan for select
  to anon, authenticated
  using (true);

drop policy if exists "tamu bisa mengirim ucapan" on public.ucapan;
create policy "tamu bisa mengirim ucapan"
  on public.ucapan for insert
  to anon, authenticated
  with check (true);

revoke all on public.ucapan from anon, authenticated;
grant select on public.ucapan to anon, authenticated;
-- id dan created_at diisi otomatis oleh database, tamu tidak bisa memalsukannya.
grant insert (nama, ucapan, kehadiran) on public.ucapan to anon, authenticated;
