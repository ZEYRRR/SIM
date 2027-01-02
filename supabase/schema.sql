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
-- peran: 'sekjen' = akses penuh · 'petugas' = staf input data (lihat bagian 6)
alter table public.rq_admin add column if not exists nama text;
alter table public.rq_admin add column if not exists peran text not null default 'sekjen';
alter table public.rq_admin drop constraint if exists rq_admin_peran_cek;
alter table public.rq_admin add constraint rq_admin_peran_cek check (peran in ('sekjen','petugas'));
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

-- Peran akun yang sedang login: 'sekjen', 'petugas', atau null (tanpa akses).
create or replace function public.rq_peran()
returns text language sql stable security definer set search_path = public
as $$
  select peran from public.rq_admin
  where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1;
$$;
create or replace function public.rq_penuh()
returns boolean language sql stable security definer set search_path = public
as $$ select coalesce(public.rq_peran(), '') = 'sekjen'; $$;
-- Identitas akun yang sedang login (dipakai web untuk menampilkan nama & peran).
create or replace function public.rq_saya()
returns table (email text, nama text, peran text)
language sql stable security definer set search_path = public
as $$
  select a.email, a.nama, a.peran from public.rq_admin a
  where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''));
$$;
revoke all on function public.rq_peran() from public;
revoke all on function public.rq_penuh() from public;
revoke all on function public.rq_saya() from public;
grant execute on function public.rq_peran() to authenticated;
grant execute on function public.rq_penuh() to authenticated;
grant execute on function public.rq_saya() to authenticated;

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
-- Surat peringatan staf (beserta salinannya di tempat sampah) hanya untuk peran Sekjen.
create policy "sekjen_select" on public.rq_data for select to authenticated using ((select public.is_sekjen()) and ((select public.rq_penuh()) or not (koleksi = 'peringatan' or (koleksi = 'sampah' and coalesce(data ->> 'kol', '') = 'peringatan'))));
create policy "sekjen_insert" on public.rq_data for insert to authenticated with check ((select public.is_sekjen()) and ((select public.rq_penuh()) or not (koleksi = 'peringatan' or (koleksi = 'sampah' and coalesce(data ->> 'kol', '') = 'peringatan'))));
create policy "sekjen_update" on public.rq_data for update to authenticated using ((select public.is_sekjen()) and ((select public.rq_penuh()) or not (koleksi = 'peringatan' or (koleksi = 'sampah' and coalesce(data ->> 'kol', '') = 'peringatan')))) with check ((select public.is_sekjen()) and ((select public.rq_penuh()) or not (koleksi = 'peringatan' or (koleksi = 'sampah' and coalesce(data ->> 'kol', '') = 'peringatan'))));
create policy "sekjen_delete" on public.rq_data for delete to authenticated using ((select public.is_sekjen()) and ((select public.rq_penuh()) or not (koleksi = 'peringatan' or (koleksi = 'sampah' and coalesce(data ->> 'kol', '') = 'peringatan'))));

-- Semester pemilik satu catatan ("2023-1" = Ganjil 2023/2024). Aturannya sama dengan Hitung.semCatatan di js/hitung.js.
create or replace function public.rq_semester(p_kol text, p_data jsonb)
returns text language sql immutable set search_path = public as $$
  select case
    when p_kol in ('roster','halaqah','cabang','musyrif','bu') then coalesce(nullif(p_data ->> 'sem', ''), '2026-1')
    when t ~ '^[0-9]{4}-[0-9]{2}' then
      case when substr(t, 6, 2)::int >= 7 then substr(t, 1, 4) || '-1' else (substr(t, 1, 4)::int - 1)::text || '-2' end
    else '' end
  from (select case
    when p_kol = 'sk' then coalesce(nullif(p_data ->> 'tgl_tetap', ''), p_data ->> 'tgl_acara')
    when p_kol = 'surat' and p_data ->> 'arah' = 'masuk' then coalesce(nullif(p_data ->> 'tgl_terima', ''), p_data ->> 'tanggal')
    when p_kol = 'riwayat' and p_data ->> 'jenis' = 'jabatan' then ''
    when p_kol in ('surat','rapat','peringatan','kegiatan','lomba','prestasi','riwayat','usulan') then p_data ->> 'tanggal'
    else '' end as t) x
$$;
create or replace function public.rq_sem_terkunci(p_kol text, p_data jsonb)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.rq_data a where a.koleksi = 'arsip' and a.id = public.rq_semester(p_kol, p_data)
    and a.data ->> 'terkunci' = 'true' and a.data ->> 'kunci_isi' = 'true')
$$;
revoke all on function public.rq_sem_terkunci(text, jsonb) from public, anon;

-- Penjaga data (berjalan di basis data, tidak bisa dilewati dari web):
--  · arsip semester terkunci tidak boleh ditimpa/dihapus kecuali dibuka dengan alasan
--  · semua catatan di semester yang dikunci Sekjen tidak boleh ditambah, diubah, atau dihapus
--  · SK yang sudah terbit tidak boleh dihapus (hanya dibatalkan)
--  · akun PETUGAS tidak boleh: mengubah aturan & identitas lembaga, mengarsipkan
--    semester, mengelola usulan amanah, atau menerbitkan/mengubah/membatalkan SK terbit
--  · setiap catatan diberi tanda siapa yang terakhir mengubahnya (diubah_oleh)
create or replace function public.rq_jaga_arsip()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_peran text := public.rq_peran();
  v_kol text := case when tg_op = 'DELETE' then old.koleksi else new.koleksi end;
  v_id  text := case when tg_op = 'DELETE' then old.id else new.id end;
  v_sk_lama text := case when tg_op = 'INSERT' then '' else coalesce(old.data ->> 'status', '') end;
  v_sk_baru text := case when tg_op = 'DELETE' then '' else coalesce(new.data ->> 'status', '') end;
  v_email text := auth.jwt() ->> 'email';
  v_oleh text;
begin
  if (tg_op <> 'INSERT' and public.rq_sem_terkunci(old.koleksi, old.data))
     or (tg_op <> 'DELETE' and public.rq_sem_terkunci(new.koleksi, new.data)) then
    raise exception 'Semester ini sudah dikunci, jadi datanya hanya bisa dilihat.';
  end if;
  if tg_op in ('UPDATE','DELETE') and old.koleksi = 'arsip'
     and coalesce((old.data ->> 'terkunci')::boolean, false) then
    if tg_op = 'DELETE' then
      raise exception 'Arsip semester terkunci tidak dapat dihapus.';
    end if;
    if coalesce((new.data ->> 'terkunci')::boolean, false)
       or coalesce(new.data ->> 'alasan_buka', '') = '' then
      raise exception 'Arsip semester terkunci. Buka kunci dengan alasan terlebih dahulu.';
    end if;
  end if;
  if tg_op = 'DELETE' and old.koleksi = 'sk'
     and v_sk_lama in ('terbit','batal','arsip')
     and coalesce(old.data ->> 'contoh', 'false') <> 'true' then
    raise exception 'SK yang sudah terbit tidak dapat dihapus, hanya dibatalkan.';
  end if;

  if v_peran = 'petugas' then
    if v_kol = 'meta' and v_id in ('aturan','pengaturan') then
      raise exception 'Hanya Sekjen yang dapat mengubah aturan JP dan identitas lembaga.';
    end if;
    if v_kol in ('arsip','usulan') then
      raise exception 'Hanya Sekjen yang dapat mengarsipkan semester dan mengelola usulan amanah.';
    end if;
    if v_kol = 'sk' and (v_sk_lama in ('terbit','batal') or v_sk_baru in ('terbit','batal')) then
      raise exception 'Hanya Sekjen yang dapat menerbitkan, mengubah, atau membatalkan SK yang sudah terbit.';
    end if;
    if v_kol = 'rapat' and 'sah' in (v_sk_lama, v_sk_baru) then
      raise exception 'Hanya Sekjen yang dapat mengesahkan atau mengubah notulen yang sudah sah.';
    end if;
  end if;

  if tg_op = 'DELETE' then return old; end if;
  if v_email is not null then
    select coalesce(nullif(trim(a.nama), ''), a.email) into v_oleh
      from public.rq_admin a where lower(a.email) = lower(v_email);
    new.data := new.data || jsonb_build_object('diubah_oleh', coalesce(v_oleh, v_email));
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists rq_jaga_arsip_trg on public.rq_data;
create trigger rq_jaga_arsip_trg before insert or update or delete on public.rq_data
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
--     Sekjen, tanpa service_role key. Semua fungsi memeriksa rq_penuh().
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

-- Semua fungsi di bawah hanya untuk akun berperan 'sekjen'.
drop function if exists public.rq_akses_daftar();
drop function if exists public.rq_akses_tambah(text, text);

-- Daftar akun yang punya akses
create or replace function public.rq_akses_daftar()
returns table (email text, nama text, peran text, ada_akun boolean, terakhir_masuk timestamptz, dibuat timestamptz)
language plpgsql stable security definer
set search_path = public, auth
as $$
begin
  if not public.rq_penuh() then raise exception 'Hanya Sekjen yang dapat mengelola akun.'; end if;
  return query
    select a.email, a.nama, a.peran, (u.id is not null), u.last_sign_in_at, u.created_at
    from public.rq_admin a left join auth.users u on lower(u.email) = lower(a.email)
    order by (a.peran <> 'sekjen'), a.email;
end $$;

-- Ubah nama tampilan / peran akun
create or replace function public.rq_akses_ubah(p_email text, p_nama text default null, p_peran text default null)
returns void
language plpgsql security definer
set search_path = public
as $$
declare v_email text := lower(trim(p_email)); v_lama text;
begin
  if not public.rq_penuh() then raise exception 'Hanya Sekjen yang dapat mengelola akun.'; end if;
  select peran into v_lama from public.rq_admin where lower(email) = v_email;
  if v_lama is null then raise exception 'Akun tidak ditemukan.'; end if;
  if p_peran is not null and p_peran not in ('sekjen','petugas') then raise exception 'Peran tidak dikenal.'; end if;
  if coalesce(p_peran, v_lama) <> 'sekjen' and v_lama = 'sekjen' then
    if v_email = lower(coalesce(auth.jwt() ->> 'email', '')) then
      raise exception 'Tidak dapat menurunkan peran akun yang sedang dipakai.';
    end if;
    if (select count(*) from public.rq_admin where peran = 'sekjen') <= 1 then
      raise exception 'Minimal harus ada satu akun Sekjen.';
    end if;
  end if;
  update public.rq_admin
    set nama = case when p_nama is null then nama else nullif(trim(p_nama), '') end,
        peran = coalesce(p_peran, peran)
    where lower(email) = v_email;
end $$;

-- Tambah akun baru / beri akses (juga dipakai untuk mengganti kata sandi).
-- Akun baru dari web berperan 'petugas' kecuali dipilih 'sekjen'.
create or replace function public.rq_akses_tambah(p_email text, p_sandi text default null, p_nama text default null, p_peran text default null)
returns text
language plpgsql security definer
set search_path = public, extensions
as $$
declare v_email text := lower(trim(p_email)); v_baru boolean;
begin
  if not public.rq_penuh() then raise exception 'Hanya Sekjen yang dapat mengelola akun.'; end if;
  v_baru := not exists (select 1 from public.rq_admin where lower(email) = v_email);
  if v_baru then
    insert into public.rq_admin (email, nama, peran)
      values (v_email, nullif(trim(p_nama), ''), coalesce(p_peran, 'petugas'));
  end if;
  if coalesce(p_sandi, '') = '' then
    if not exists (select 1 from auth.users where lower(email) = v_email) then
      p_sandi := encode(gen_random_bytes(18), 'base64');
      perform public.rq_buat_akun(v_email, p_sandi);
    end if;
  else
    perform public.rq_buat_akun(v_email, p_sandi);
  end if;
  if not v_baru and (p_nama is not null or p_peran is not null) then
    perform public.rq_akses_ubah(v_email, p_nama, p_peran);
  end if;
  return v_email;
end $$;

-- Cabut akses (akun login tetap ada, tetapi tidak dapat membuka data)
create or replace function public.rq_akses_cabut(p_email text)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.rq_penuh() then raise exception 'Hanya Sekjen yang dapat mengelola akun.'; end if;
  if lower(p_email) = lower(coalesce(auth.jwt() ->> 'email', '')) then
    raise exception 'Tidak dapat mencabut akses akun yang sedang dipakai.';
  end if;
  if (select peran from public.rq_admin where lower(email) = lower(p_email)) = 'sekjen'
     and (select count(*) from public.rq_admin where peran = 'sekjen') <= 1 then
    raise exception 'Minimal harus ada satu akun Sekjen.';
  end if;
  delete from public.rq_admin where lower(email) = lower(p_email);
end $$;

revoke all on function public.rq_akses_daftar() from public, anon;
revoke all on function public.rq_akses_tambah(text, text, text, text) from public, anon;
revoke all on function public.rq_akses_ubah(text, text, text) from public, anon;
revoke all on function public.rq_akses_cabut(text) from public, anon;
grant execute on function public.rq_akses_daftar() to authenticated;
grant execute on function public.rq_akses_tambah(text, text, text, text) to authenticated;
grant execute on function public.rq_akses_ubah(text, text, text) to authenticated;
grant execute on function public.rq_akses_cabut(text) to authenticated;

-- ---------------------------------------------------------------------
-- AKUN PERTAMA: hapus tanda "--" di baris bawah, isi kata sandi, Run.
-- (Bila hanya ingin masuk dengan Google, kata sandi tetap diisi apa saja
--  minimal 8 karakter; login Google untuk Gmail yang sama tersambung sendiri.)
-- Setelah itu akun berikutnya cukup ditambahkan dari web
-- (Pengaturan → Akun & akses web).
-- ---------------------------------------------------------------------
-- select public.rq_buat_akun('email.pengelola@contoh.com', 'GANTI-kata-sandi-anda');
