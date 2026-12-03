-- =====================================================================
-- SIM-SDM Dayah Ruhul Qur'ani Meulaboh — skema Supabase
-- Cara pakai: Supabase → SQL Editor → New query → tempel SELURUH isi
-- file ini → Run. Aman dijalankan ulang.
--
-- Yang boleh masuk = akun di Authentication → Users YANG emailnya juga ada
-- di tabel rq_admin di bawah. Menambah/mencabut akses cukup lewat SQL:
--   insert into public.rq_admin (email) values ('email.sekjen@gmail.com');
--   delete from public.rq_admin where email = 'email.lama@gmail.com';
-- =====================================================================

-- (1) Daftar email yang boleh masuk. GANTI email contoh di bawah.
create table if not exists public.rq_admin (
  email text primary key
);
alter table public.rq_admin enable row level security;
-- tidak ada policy: tabel ini tidak bisa dibaca/diubah dari web sama sekali.

insert into public.rq_admin (email) values
  ('modeemalamm01@gmail.com')          -- akun pengelola sementara
  -- , ('email.sekjen@gmail.com')     -- ← tambahkan email Sekjen di sini
on conflict do nothing;

-- Fungsi pemeriksa: apakah pengguna yang login adalah Sekjen?
create or replace function public.is_sekjen()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.rq_admin
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_sekjen() from public;
grant execute on function public.is_sekjen() to anon, authenticated;

-- (2) Tabel data utama. Setiap catatan (SDM, SK, lomba, dll.) disimpan
--     sebagai satu baris: koleksi + id + isi JSON.
create table if not exists public.rq_data (
  koleksi    text not null,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (koleksi, id)
);
create index if not exists rq_data_koleksi_idx on public.rq_data (koleksi);
alter table public.rq_data enable row level security;

drop policy if exists "sekjen_select" on public.rq_data;
drop policy if exists "sekjen_insert" on public.rq_data;
drop policy if exists "sekjen_update" on public.rq_data;
drop policy if exists "sekjen_delete" on public.rq_data;
create policy "sekjen_select" on public.rq_data for select to authenticated using (public.is_sekjen());
create policy "sekjen_insert" on public.rq_data for insert to authenticated with check (public.is_sekjen());
create policy "sekjen_update" on public.rq_data for update to authenticated using (public.is_sekjen()) with check (public.is_sekjen());
create policy "sekjen_delete" on public.rq_data for delete to authenticated using (public.is_sekjen());

-- Arsip semester yang terkunci tidak boleh ditimpa/dihapus kecuali
-- kuncinya dibuka dulu (buka kunci wajib alasan, dicatat di log).
create or replace function public.rq_jaga_arsip()
returns trigger language plpgsql as $$
begin
  if tg_op in ('UPDATE','DELETE') and old.koleksi = 'arsip'
     and coalesce((old.data ->> 'terkunci')::boolean, false) then
    if tg_op = 'DELETE' then
      raise exception 'Arsip semester terkunci tidak dapat dihapus.';
    end if;
    -- hanya boleh berubah bila permintaan membuka kunci disertai alasan
    if coalesce((new.data ->> 'terkunci')::boolean, false)
       or coalesce(new.data ->> 'alasan_buka', '') = '' then
      raise exception 'Arsip semester terkunci. Buka kunci dengan alasan terlebih dahulu.';
    end if;
  end if;
  -- SK yang sudah terbit tidak boleh dihapus (hanya dibatalkan)
  if tg_op = 'DELETE' and old.koleksi = 'sk'
     and coalesce(old.data ->> 'status', '') in ('terbit','batal','arsip')
     and coalesce(old.data ->> 'contoh', 'false') <> 'true' then
    raise exception 'SK yang sudah terbit tidak dapat dihapus, hanya dibatalkan.';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists rq_jaga_arsip_trg on public.rq_data;
create trigger rq_jaga_arsip_trg before update or delete on public.rq_data
  for each row execute function public.rq_jaga_arsip();

-- (3) Tabel "ping" untuk GitHub Actions agar proyek tidak tertidur.
--     Isinya tidak rahasia (hanya satu angka).
create table if not exists public.rq_ping (id int primary key, catatan text);
insert into public.rq_ping values (1, 'tetap terjaga') on conflict do nothing;
alter table public.rq_ping enable row level security;
drop policy if exists "ping_publik" on public.rq_ping;
create policy "ping_publik" on public.rq_ping for select to anon, authenticated using (true);

-- (4) Uji cepat (opsional): harus mengembalikan 0 baris bila dijalankan
--     sebagai pengguna anonim. Di SQL Editor Anda adalah admin, jadi
--     uji RLS yang sebenarnya dilakukan dengan login akun lain di web.
-- select count(*) from public.rq_data;
