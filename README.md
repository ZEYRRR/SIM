# SIM-SDM · Dayah Ruhul Qur'ani Meulaboh

Sistem Informasi Manajemen SDM khusus Sekretaris Jenderal: peta mandat, riwayat SDM sejak masuk, kesiapan amanah/naik pangkat, dan SK kepanitiaan otomatis.

Alamat web: **https://zeyrrr.github.io/SIM/**

## Isi folder

| Berkas | Fungsi |
|---|---|
| `index.html`, `style.css` | Halaman & tampilan |
| `js/config.js` | **Satu-satunya file yang perlu diisi** (alamat & kunci publik Supabase). Email tidak ditulis di sini |
| `js/*.js` | Program (hitung mandat, halaman, cetak, Excel) |
| `js/vendor/` | Pustaka Supabase & SheetJS disimpan di repo (tidak bergantung CDN), lengkap dengan lisensinya |
| `tests/uji-asap.js` | Uji otomatis: membuka semua halaman di laptop, HP, tablet dan melapor bila ada galat |
| `sw.js`, `manifest.webmanifest` | Aplikasi terpasang (PWA/APK) & cadangan berkas saat sinyal lemah |
| `supabase/schema.sql` | Skema basis data + keamanan RLS, dijalankan sekali di Supabase |
| `.github/workflows/jaga-supabase.yml` | Ping tiap 3 hari agar Supabase tidak tertidur |
| `assets/`, `og-image.jpg` | Logo, foto, ornamen SVG, gambar pratinjau WhatsApp. `logo-full.png` & `logo-mark.png` disimpan sebagai logo induk (resolusi tinggi) |

Web resmi selalu memakai Supabase. Saat pertama kali masuk dan basis data masih kosong, unit & pengaturan dasar dibuat otomatis; data SDM diisi lewat template Excel atau menu Data SDM.

## Pemasangan (bisa dari tablet/HP)

1. **GitHub Pages**: repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
2. **Supabase**: SQL Editor → tempel isi `supabase/schema.sql` → Run. (Untuk basis data baru: isi dulu email pengelola pertama di bagian `rq_admin` atau pakai `rq_buat_akun` di bagian bawah.)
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

**Peran akun**
- **Sekjen** (akses penuh): semua fitur.
- **Petugas input** (staf Sekjen): menambah, mengubah, dan menghapus data SDM, pemetaan tugas, kegiatan, prestasi, lomba, dan draf SK, serta impor Excel. Petugas **tidak dapat** menerbitkan/mengubah/membatalkan SK terbit, mengubah aturan JP & identitas lembaga, mengelola usulan amanah & arsip semester, memulihkan cadangan, atau mengelola akun. Batasan ini dijaga oleh basis data, bukan hanya oleh tampilan.

Akun baru dari web otomatis berperan Petugas input (bisa dipilih Sekjen). Peran dan nama diubah lewat tombol *Ubah* di kartu akun. Akun lama tetap berperan Sekjen.

Setiap catatan menyimpan **siapa yang terakhir mengubahnya** (`diubah_oleh`, diisi oleh basis data), tampil di profil SDM dan halaman SK. Catatan aktivitas di Pengaturan juga menampilkan kolom *Oleh*.

## Tampilan

- Saat web pertama kali dibuka dalam satu sesi, tampil animasi logo RQ yang berlanjut ke halaman masuk.
- Laptop/tablet mendatar: sidebar berisi identitas Sekjen, menu, dan merek. HP/tablet tegak: menu kaca di bawah dengan garis emas bergelombang yang meluncur ke menu aktif.
- Tiap menu memiliki lambang beranimasi; isi halaman muncul berjenjang. Animasi mati otomatis bila perangkat memakai pengaturan *kurangi gerakan*.
- Mode terang/gelap lewat tombol bulan/matahari; warna baru menjalar dari tombol ke seluruh layar.

## Predikat mandat

Mandat (jam per bulan) dinilai dengan predikat **A–E** (batas bawaan D ≥ 50, C ≥ 70, B ≥ 90, A ≥ 115 jam; di bawah 50 = E). Batas dapat diubah di Peta Mandat → *Atur bobot & batas*. Data lama yang masih memakai Pratama/Madya/Utama/Paripurna diubah otomatis saat Sekjen masuk; arsip yang sudah terkunci tidak diubah.

## Dipakai di beberapa perangkat

Data tersimpan di Supabase. Tiap 60 detik (dan setiap kali aplikasi dibuka kembali) web memeriksa apakah ada perubahan dari perangkat lain; bila ada, data dimuat ulang dan muncul pemberitahuan *Data diperbarui dari perangkat lain*. Pemeriksaan ditunda selama jendela/formulir sedang diisi. Tetap hindari dua orang mengubah **data yang sama** pada saat bersamaan — yang terakhir disimpan yang berlaku.

Catatan aktivitas yang ditampilkan di web hanya **365 hari terakhir** agar web tetap ringan; catatan lebih lama tetap tersimpan di Supabase.

## Pemetaan per semester

Roster MA/MTs, halaqah tahfidz, cabang LPP, pengasuhan, dan badan usaha disimpan **per semester**. Di Pemetaan Tugas, Peta Mandat, dan Laporan ada pilihan **Semester** (seperti direktori). Semester baru yang masih kosong bisa diisi dengan **Salin dari semester sebelumnya**, lalu disesuaikan; data semester lama tetap utuh. Impor Excel pemetaan hanya mengganti data semester yang sedang dipilih.

Kinerja jangka panjang dilihat di **Laporan → Rekap kinerja lintas semester / tahun** (1–5 tahun, per semester atau per tahun ajaran): JP rata-rata, predikat, poin kepanitiaan, dan tren.

**Nomor SK** otomatis: `01.NNN.YTM-RQ/BB/TTTT`. "01" tetap, NNN nomor urut (mulai 001 setiap tahun), BB bulan dan TTTT tahun penetapan.

## Tur aplikasi

Saat pertama kali masuk, setiap akun disambut **tur singkat** (±1 menit) yang menyorot bagian penting aplikasi satu per satu: menu, Dashboard, Data SDM, Pemetaan Tugas, SK, Peta Mandat, Laporan, dan Pengaturan. Tur dapat **dilewati** kapan saja (tombol *Lewati tur* atau Esc) dan hanya muncul sekali per akun di setiap perangkat. Tur dapat diulang dari **Pengaturan → Tampilan → Tur aplikasi**, atau dari menu **Lainnya** di HP.

## Mode uji coba

Selama masa uji bersama Sekjen, data (termasuk SK terbit & arsip terkunci) boleh dihapus permanen dan ada tombol *Kosongkan data*. **Matikan mode uji coba di Pengaturan sebelum dipakai resmi**, lalu hapus data contoh.

## Cadangan

Pengaturan → *Cadangkan data* (JSON/Excel). Disarankan mengunduh cadangan JSON **minimal sekali sebulan** dan menyimpannya di Google Drive dayah. Cadangan berisi catatan aktivitas 365 hari terakhir. Uji pemulihan sesekali memakai web lokal (lihat *Uji otomatis*), bukan web resmi.

## Uji otomatis

Sebelum mengubah program, jalankan dari folder repo (perlu Node 18+ dan Playwright):

```
npm i -D playwright && npx playwright install chromium   # sekali saja
node tests/uji-asap.js
```

Uji ini menjalankan web dalam mode contoh (tanpa menyentuh Supabase), membuka semua menu di ukuran laptop, HP, dan tablet, lalu gagal bila ada galat skrip, berkas hilang, halaman kosong, atau halaman melebar ke samping. Setiap kali berkas JS/CSS diubah, naikkan juga angka `?v=` di `index.html`.

## Data asli

Pengaturan → *Impor data asli (Excel)*: unduh template (SDM, pendidikan, jadwal MA/MTs, halaqah, cabang LPP, binaan asrama, Badan Usaha, tugas tambahan + SK, riwayat panitia lama, prestasi, lomba, piket), isi, lalu impor. Bila sebelumnya pernah mengisi data contoh, Pengaturan menampilkan tombol *Hapus semua data contoh*.

## Ketentuan yang dipakai

- Mandat = JP mengajar per bulan: madrasah 1 sel roster = 1 JP (sekali masuk 2 JP), tahfidz 3 JP, LPP 2 JP sekali masuk; 1 JP = 35 menit.
- Kepanitiaan per semester: ketua 20 poin; koordinator/sekretaris/bendahara/PJ 15; anggota 10.
- Batas predikat JP, menit per JP, dan poin dapat diubah di Peta Mandat → *Atur JP & batas*.
- Bagan jabatan diubah di Peta Mandat → Bagan Jabatan (tambah, ubah, hapus jabatan).

Menu *Keputusan Sekjen* sudah ditiadakan sejak web dipakai resmi; catatan lamanya tetap tersimpan di basis data dan ikut dalam cadangan.

Teks ayat & terjemahan wajib diperiksa ustadz sebelum dipakai resmi (`js/ui.js`, bagian `AYAT`).
