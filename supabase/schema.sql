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

-- Isi email pengelola pertama: hapus tanda "--" di dua baris bawah dan ganti emailnya.
-- (Email sengaja tidak ditulis di repo agar tidak terbuka untuk umum.)
-- insert into public.rq_admin (email) values ('email.pengelola@contoh.com')
-- on conflict do nothing;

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

-- Izin tabel. Proyek Supabase baru tidak memberikannya otomatis.
-- RLS di atas tetap membatasi isinya hanya untuk akun Sekjen.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.rq_data to authenticated;
revoke all on public.rq_data from anon;
revoke all on public.rq_admin from anon, authenticated;

-- (3) Tabel "ping" untuk GitHub Actions agar proyek tidak tertidur.
--     Isinya tidak rahasia (hanya satu angka).
create table if not exists public.rq_ping (id int primary key, catatan text);
insert into public.rq_ping values (1, 'tetap terjaga') on conflict do nothing;
alter table public.rq_ping enable row level security;
drop policy if exists "ping_publik" on public.rq_ping;
create policy "ping_publik" on public.rq_ping for select to anon, authenticated using (true);
grant select on public.rq_ping to anon, authenticated;

-- (4) Uji cepat (opsional): harus mengembalikan 0 baris bila dijalankan
--     sebagai pengguna anonim. Di SQL Editor Anda adalah admin, jadi
--     uji RLS yang sebenarnya dilakukan dengan login akun lain di web.
-- select count(*) from public.rq_data;

-- =====================================================================
-- (5) AKUN & AKSES WEB
--     Membuat akun login (email + kata sandi) langsung dari web oleh
--     Sekjen, tanpa service_role key. Semua fungsi memeriksa is_sekjen().
-- =====================================================================
create extension if not exists pgcrypto with schema extensions;

-- Fungsi dasar pembuat/pembaru akun. TIDAK bisa dipanggil dari web;
-- hanya dari SQL Editor atau lewat fungsi rq_akses_* di bawah.
create or replace function public.rq_buat_akun(p_email text, p_sandi text)
returns text
language plpgsql
security definer
set search_path = public, extensions, auth
as $$
declare
  v_email text := lower(trim(p_email));
  v_id uuid;
begin
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Alamat email tidak valid.'; end if;
  if length(coalesce(p_sandi, '')) < 8 then raise exception 'Kata sandi minimal 8 karakter.'; end if;

  select id into v_id from auth.users where lower(email) = v_email limit 1;
  if v_id is null then
    v_id := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
      crypt(p_sandi, gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v_id, v_id::text,
      jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), 'email', now(), now(), now());
  else
    update auth.users set encrypted_password = crypt(p_sandi, gen_salt('bf')),
      email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
    where id = v_id;
  end if;

  insert into public.rq_admin (email) values (v_email) on conflict do nothing;
  return v_email;
end $$;
revoke all on function public.rq_buat_akun(text, text) from public, anon, authenticated;

-- Daftar akun yang punya akses
create or replace function public.rq_akses_daftar()
returns table (email text, ada_akun boolean, terakhir_masuk timestamptz, dibuat timestamptz)
language plpgsql stable security definer
set search_path = public, auth
as $$
begin
  if not public.is_sekjen() then raise exception 'Tidak berwenang.'; end if;
  return query
    select a.email, (u.id is not null), u.last_sign_in_at, u.created_at
    from public.rq_admin a left join auth.users u on lower(u.email) = lower(a.email)
    order by a.email;
end $$;

-- Tambah akun baru / beri akses (juga dipakai untuk mengganti kata sandi).
-- Kata sandi boleh kosong untuk akun Gmail yang masuk dengan Google:
-- akun dibuat dengan sandi acak, lalu login Google tersambung otomatis.
create or replace function public.rq_akses_tambah(p_email text, p_sandi text default null)
returns text
language plpgsql security definer
set search_path = public, extensions
as $$
begin
  if not public.is_sekjen() then raise exception 'Tidak berwenang.'; end if;
  if coalesce(p_sandi, '') = '' then
    if exists (select 1 from auth.users where lower(email) = lower(trim(p_email))) then
      insert into public.rq_admin (email) values (lower(trim(p_email))) on conflict do nothing;
      return lower(trim(p_email));
    end if;
    p_sandi := encode(gen_random_bytes(18), 'base64');
  end if;
  return public.rq_buat_akun(p_email, p_sandi);
end $$;

-- Cabut akses (akun login tetap ada, tetapi tidak dapat membuka data)
create or replace function public.rq_akses_cabut(p_email text)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_sekjen() then raise exception 'Tidak berwenang.'; end if;
  if lower(p_email) = lower(coalesce(auth.jwt() ->> 'email', '')) then
    raise exception 'Tidak dapat mencabut akses akun yang sedang dipakai.';
  end if;
  if (select count(*) from public.rq_admin) <= 1 then
    raise exception 'Minimal harus ada satu akun yang memiliki akses.';
  end if;
  delete from public.rq_admin where lower(email) = lower(p_email);
end $$;

revoke all on function public.rq_akses_daftar() from public, anon;
revoke all on function public.rq_akses_tambah(text, text) from public, anon;
revoke all on function public.rq_akses_cabut(text) from public, anon;
grant execute on function public.rq_akses_daftar() to authenticated;
grant execute on function public.rq_akses_tambah(text, text) to authenticated;
grant execute on function public.rq_akses_cabut(text) to authenticated;

-- ---------------------------------------------------------------------
-- AKUN PERTAMA: hapus tanda "--" di baris bawah, isi kata sandi, Run.
-- (Bila hanya ingin masuk dengan Google, kata sandi tetap diisi apa saja
--  minimal 8 karakter; login Google untuk Gmail yang sama tersambung sendiri.)
-- Setelah itu akun berikutnya cukup ditambahkan dari web
-- (Pengaturan → Akun & akses web).
-- ---------------------------------------------------------------------
-- select public.rq_buat_akun('email.pengelola@contoh.com', 'GANTI-kata-sandi-anda');
