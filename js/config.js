/* =====================================================================
   KONFIGURASI SIM-SDM — satu-satunya file yang perlu diisi.
   Ambil dari Supabase: Project Settings → API.
   Web resmi selalu memakai Supabase. Bila kosong, web menampilkan
   pesan "belum tersambung" (mode lokal hanya untuk localhost).
   Kunci di bawah adalah kunci publik ("publishable"), aman berada di web
   karena akses dijaga RLS. JANGAN pernah menaruh kunci service_role di sini.
   ===================================================================== */
window.RQ_CONFIG = {
  SUPABASE_URL: 'https://tbilendtnjrfwhvgruxi.supabase.co',      // contoh: 'https://abcdxyz.supabase.co'
  SUPABASE_ANON_KEY: 'sb_publishable_lp_rgeDqbLlDjEpJSxtxyQ_mYfMAAZH',   // "anon public" / "publishable" key. JANGAN service_role!
  // Siapa yang boleh masuk diatur di Supabase (tabel rq_admin) atau dari web:
  // Pengaturan → Akun & akses web. Email tidak ditulis di sini agar tidak terbuka untuk umum.
  // true = tampilkan tombol "Masuk dengan Google" (perlu diaktifkan di Supabase → Auth → Providers)
  LOGIN_GOOGLE: false,
  // Lokasi cuaca (Meulaboh)
  CUACA: { lat: 4.1363, lon: 96.1285, nama: 'Meulaboh' }
};
