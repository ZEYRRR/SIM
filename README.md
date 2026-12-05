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
4. **Pendaftaran umum**: matikan (Authentication → Sign In / Providers → *Allow new users to sign up* → off). Akun dibuat oleh Sekjen dari web, bukan oleh pendaftar.
5. **Anti-tidur**: GitHub repo → Settings → Secrets and variables → Actions → tambah `SUPABASE_URL` dan `SUPABASE_ANON_KEY`.

Hanya kunci *publishable/anon* yang boleh ada di web. Kunci `service_role` tidak boleh ditaruh di repo ini.

## Akun untuk akses web

Masuk ke SIM-SDM cukup dengan **email + kata sandi** (tanpa tombol Google).

**Akun pertama** (sekali, di SQL Editor Supabase):
```sql
select public.rq_buat_akun('email-anda@gmail.com', 'kata-sandi-minimal-8');
```

**Akun berikutnya** cukup dari web: **Pengaturan → Akun & akses web → Tambah akun**, isi email dan kata sandi (minimal 8 karakter), lalu berikan kata sandi itu kepada pemilik akun. Kata sandi bisa diganti lewat tombol *Atur sandi*, dan akses bisa dicabut dari kartu yang sama.

Hanya akun yang terdaftar di daftar akses (tabel `rq_admin`) yang dapat membuka data.

## Tampilan

- Saat web pertama kali dibuka dalam satu sesi, tampil animasi logo RQ yang berlanjut ke halaman masuk.
- Laptop/tablet mendatar: sidebar berisi identitas Sekjen, menu, dan merek. HP/tablet tegak: identitas Sekjen di bilah atas dan menu di bawah.
- Tiap menu memiliki lambang beranimasi; isi halaman muncul berjenjang. Animasi mati otomatis bila perangkat memakai pengaturan *kurangi gerakan*.
- Mode terang/gelap lewat tombol lentera di kanan atas.

## Data asli

Pengaturan → *Impor data asli (Excel)*: unduh template (SDM, pendidikan, jadwal MA/MTs, halaqah, cabang LPP, binaan asrama, Badan Usaha, tugas tambahan + SK, riwayat panitia lama, prestasi, lomba, piket), isi, lalu impor. Bila sebelumnya pernah mengisi data contoh, Pengaturan menampilkan tombol *Hapus semua data contoh*.

## Yang masih menunggu keputusan Sekjen

Rumus mandat final (opsi a/b/c sudah bisa dipilih di Peta Mandat → Atur bobot & batas), batas tingkat, bobot piket, jenjang pangkat resmi, ukuran mandat tenaga jam kerja tetap, tenaga musiman, PJ Badan Usaha, nama golongan, alur SK usulan. Lihat menu **Keputusan Sekjen**.

Teks ayat & terjemahan wajib diperiksa ustadz sebelum dipakai resmi (`js/ui.js`, bagian `AYAT`).
