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

Web resmi selalu memakai Supabase (tanpa mode uji coba). Saat pertama kali masuk dan basis data masih kosong, unit & pengaturan dasar dibuat otomatis; data SDM diisi lewat template Excel atau menu Data SDM.

## Pemasangan (bisa dari tablet/HP)

1. **GitHub Pages**: repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
2. **Supabase**: SQL Editor → tempel isi `supabase/schema.sql` → Run.
3. **Auth**: Authentication → URL Configuration → *Site URL* dan *Redirect URLs* isi `https://zeyrrr.github.io/SIM/`.
4. **Pendaftaran umum**: boleh dimatikan (Authentication → Sign In / Providers → *Allow new users to sign up*). Bila masuk dengan Google lalu muncul pesan "Signups not allowed", nyalakan kembali: data tetap aman karena hanya akun di daftar akses yang bisa membukanya.
5. **Anti-tidur**: GitHub repo → Settings → Secrets and variables → Actions → tambah `SUPABASE_URL` dan `SUPABASE_ANON_KEY`.

## Akun untuk akses web (Gmail)

**Sekali saja — aktifkan masuk dengan Google:**
1. Google Cloud Console (console.cloud.google.com) → buat proyek → *APIs & Services → OAuth consent screen* (External, isi nama aplikasi "SIM-SDM RQ") → *Credentials → Create credentials → OAuth client ID* → jenis **Web application**.
2. *Authorized redirect URIs* isi: `https://tbilendtnjrfwhvgruxi.supabase.co/auth/v1/callback` → Create → salin **Client ID** dan **Client secret**.
3. Supabase → **Authentication → Sign In / Providers → Google** → aktifkan, tempel Client ID & secret → Save.

**Akun pertama** (sekali, di SQL Editor):
```sql
select public.rq_buat_akun('modeemalamm01@gmail.com', 'kata-sandi-minimal-8');
```

**Akun berikutnya** (misalnya Gmail Sekjen) cukup dari web: **Pengaturan → Akun & akses web → Tambah akun Gmail**. Kata sandi boleh dikosongkan; pemilik Gmail masuk dengan tombol **Masuk dengan akun Google**. Akses juga bisa dicabut dari kartu yang sama.

Hanya akun yang terdaftar di daftar akses (tabel `rq_admin`) yang dapat membuka data. Akun Google lain memang bisa melewati layar Google, tetapi SIM-SDM menolaknya dan tidak memuat data apa pun.

## Data asli

Pengaturan → *Impor data asli (Excel)*: unduh template (SDM, pendidikan, jadwal MA/MTs, halaqah, cabang LPP, binaan asrama, Badan Usaha, tugas tambahan + SK, riwayat panitia lama, prestasi, lomba, piket), isi, lalu impor. Bila sebelumnya pernah mengisi data contoh, Pengaturan menampilkan tombol *Hapus semua data contoh*.

## Yang masih menunggu keputusan Sekjen

Rumus mandat final (opsi a/b/c sudah bisa dipilih di Peta Mandat → Atur bobot & batas), batas tingkat, bobot piket, jenjang pangkat resmi, ukuran mandat tenaga jam kerja tetap, tenaga musiman, PJ Badan Usaha, nama golongan, alur SK usulan. Lihat menu **Keputusan Sekjen**.

Teks ayat & terjemahan wajib diperiksa ustadz sebelum dipakai resmi (`js/ui.js`, bagian `AYAT`).
