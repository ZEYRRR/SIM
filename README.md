# SIM-SDM · Dayah Ruhul Qur'ani Meulaboh

Sistem Informasi Manajemen SDM khusus Sekretaris Jenderal: peta mandat, riwayat SDM sejak masuk, kesiapan amanah/naik pangkat, dan SK kepanitiaan otomatis.

Alamat web: **https://zeyrrr.github.io/SIM/**

## Isi folder

| Berkas | Fungsi |
|---|---|
| `index.html`, `style.css` | Halaman & tampilan |
| `js/config.js` | **Satu-satunya file yang perlu diisi** (alamat Supabase & email Sekjen) |
| `js/*.js` | Program (hitung mandat, halaman, cetak, Excel) |
| `supabase/schema.sql` | Skema basis data + keamanan RLS, dijalankan sekali di Supabase |
| `.github/workflows/jaga-supabase.yml` | Ping tiap 3 hari agar Supabase tidak tertidur |
| `assets/`, `og-image.jpg` | Logo, gedung, gambar pratinjau WhatsApp |

Selama `js/config.js` belum diisi, web berjalan dalam **mode contoh** (25 SDM contoh, tersimpan hanya di perangkat).

## Pemasangan (bisa dari tablet/HP)

1. **GitHub Pages**: repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
2. **Supabase**: SQL Editor → tempel isi `supabase/schema.sql` → Run.
3. **Auth**: Authentication → URL Configuration → *Site URL* dan *Redirect URLs* isi `https://zeyrrr.github.io/SIM/`.
4. **Matikan pendaftaran umum**: Authentication → Sign In / Providers → matikan *Allow new users to sign up* (akun hanya dibuat oleh pengelola).
5. **Anti-tidur**: GitHub repo → Settings → Secrets and variables → Actions → tambah `SUPABASE_URL` dan `SUPABASE_ANON_KEY`.

## Menambah akun Sekjen

1. Supabase → **Authentication → Users → Add user → Create new user**: isi email & kata sandi Sekjen, centang **Auto Confirm User**.
2. Supabase → **SQL Editor**, jalankan:
   ```sql
   insert into public.rq_admin (email) values ('email.sekjen@gmail.com');
   ```
3. Sekjen masuk di web dengan email + kata sandi tersebut (bisa mengganti sandi lewat *Lupa kata sandi?*).
4. Bila akun pengelola sementara tidak dipakai lagi: `delete from public.rq_admin where email = 'modeemalamm01@gmail.com';`

Hanya akun yang ada di **Users** *dan* di tabel **rq_admin** yang dapat membuka data. Akun lain ditolak walaupun bisa masuk.

## Data asli

Pengaturan → *Impor data asli (Excel)*: unduh template (SDM, pendidikan, jadwal MA/MTs, halaqah, cabang LPP, binaan asrama, Badan Usaha, tugas tambahan + SK, riwayat panitia lama, prestasi, lomba, piket), isi, lalu impor. Setelah data asli masuk: Pengaturan → *Hapus semua data contoh*.

## Yang masih menunggu keputusan Sekjen

Rumus mandat final (opsi a/b/c sudah bisa dipilih di Peta Mandat → Atur bobot & batas), batas tingkat, bobot piket, jenjang pangkat resmi, ukuran mandat tenaga jam kerja tetap, tenaga musiman, PJ Badan Usaha, nama golongan, alur SK usulan. Lihat menu **Keputusan Sekjen**.

Teks ayat & terjemahan wajib diperiksa ustadz sebelum dipakai resmi (`js/ui.js`, bagian `AYAT`).
