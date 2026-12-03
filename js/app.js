/* Kerangka aplikasi: login, menu, router, aksi global. */
const Hal = {};          // halaman: Hal.nama(param) → { html, judul, setelah? }
const Aksi = {};         // aksi tombol: data-act="nama" → Aksi.nama(el, e)
const UIState = { tabDash: 'ringkasan', ayatIdx: 0 };

const MENU = [
  ['Utama', [['dashboard', 'Dashboard']]],
  ['Sumber daya', [['sdm', 'Data SDM'], ['pemetaan', 'Pemetaan Tugas'], ['pendidikan', 'Pendidikan & Prestasi'], ['lpp', 'Capaian LPP'], ['kalender', 'Kalender & Kepanitiaan'], ['sk', 'SK Kepanitiaan']]],
  ['Lainnya', [['laporan', 'Laporan'], ['keputusan', 'Keputusan Sekjen'], ['pengaturan', 'Pengaturan']]]
];
const BAWAH = [['dashboard', 'Dashboard'], ['sdm', 'SDM'], ['sk', 'SK'], ['lpp', 'LPP']];

const App = {
  async mulai() {
    $('#app').innerHTML = `<div class="memuat">${'<img src="assets/logo-gold-sm.png" alt="">'}<p>Memuat SIM-SDM…</p></div>`;
    let h;
    try { h = await Store.init(); } catch (e) { h = { status: 'galat', pesan: e.message || String(e) }; }
    if (Store.sb) Store.sb.auth.onAuthStateChange(async (ev, session) => {
      if (ev === 'SIGNED_IN' && session && !Store.siap) { const r = await Store.setelahLogin(session.user); this.lanjut(r); }
    });
    this.lanjut(h);
  },
  lanjut(h) {
    if (h.status === 'siap') { Store.siap = true; this.bangunShell(); this.route(); if (Store.mode === 'cloud' && Store.kosong) this.tawarkanAwal(); return; }
    this.halamanLogin(h);
  },
  halamanLogin(h = {}) {
    const cfg = Store.cfg;
    $('#app').innerHTML = `<main class="login">${UI.ornamen()}<div class="login-kartu anim">
      <img src="assets/logo-gold-sm.png" alt="Logo Dayah Ruhul Qur'ani" class="login-logo">
      <span class="eyebrow">SIM-SDM</span><h1>Dayah Ruhul Qur'ani<br>Meulaboh</h1>
      <p class="muted">Peta mandat, riwayat khidmat, dan kesiapan amanah SDM. Khusus Sekretaris Jenderal.</p>
      ${h.pesan ? `<div class="banner ${h.status === 'ditolak' ? 'bahaya' : 'peringatan'}">${esc(h.pesan)}</div>` : ''}
      <form id="fLogin" class="login-f"><label class="fld"><span>Email Sekjen</span><input type="email" id="lgEmail" required autocomplete="email" placeholder="nama@gmail.com"></label>
      <button class="btn penuh" type="submit">Kirim tautan masuk ke email</button></form>
      ${cfg.LOGIN_GOOGLE ? `<button class="btn sek penuh" id="lgGoogle">Masuk dengan Google</button>` : ''}
      <p class="small muted">Tautan masuk dikirim ke email. Buka email di perangkat ini lalu ketuk tautannya.</p></div>
      ${UI.ayat('dashboard')}</main>`;
    $('#fLogin').onsubmit = async e => {
      e.preventDefault(); const email = $('#lgEmail').value.trim();
      if (!Store.emailDiizinkan(email)) return UI.toast('Email ini tidak terdaftar sebagai Sekjen.', 'bahaya');
      const b = $('#fLogin button'); b.disabled = true; b.textContent = 'Mengirim…';
      const { error } = await Store.kirimMagicLink(email);
      b.disabled = false; b.textContent = 'Kirim tautan masuk ke email';
      if (error) UI.toast('Gagal: ' + error.message, 'bahaya'); else UI.toast('Tautan masuk sudah dikirim. Periksa kotak masuk email.', 'ok');
    };
    if ($('#lgGoogle')) $('#lgGoogle').onclick = () => Store.loginGoogle();
  },
  async tawarkanAwal() {
    const v = await UI.modal('Basis data masih kosong', `<p>Assalamu'alaikum, Sekjen. Basis data Supabase belum berisi data. Pilih cara memulai:</p>
      <ul><li><b>Isi data contoh</b>: 25 SDM contoh untuk mencoba semua fitur. Nanti dapat diganti dengan data asli.</li><li><b>Mulai kosong</b>: hanya unit & pengaturan dasar; data diisi lewat template Excel.</li></ul>`,
      { tombol: [{ t: 'Mulai kosong', kelas: 'sek', nilai: 'kosong' }, { t: 'Isi data contoh', nilai: 'contoh' }] });
    try { if (v === 'contoh') await Store.isiContoh(); else if (v === 'kosong') await Store.mulaiKosong(); else return; UI.toast('Siap digunakan'); this.route(); }
    catch (e) { UI.toast(e.message, 'bahaya'); }
  },
  bangunShell() {
    const P = D.meta.pengaturan;
    $('#app').innerHTML = `
      <aside class="side"><a class="brand" href="#/dashboard"><img src="assets/logo-gold-sm.png" alt=""><span><b>SIM-SDM</b><small>Dayah Ruhul Qur'ani</small></span></a>
        <nav>${MENU.map(([g, it]) => `<span class="nav-g">${g}</span>${it.map(([k, t]) => `<a class="nav" href="#/${k}" data-nav="${k}">${ikon(k)}<span>${t}</span></a>`).join('')}`).join('')}</nav>
        <div class="side-kaki"><span class="small">${esc(P.sekjen)}</span><button class="lnk" data-act="keluarAkun">${ikon('keluar', 'kecil')} ${Store.mode === 'cloud' ? 'Keluar' : 'Mode contoh'}</button></div></aside>
      <div class="utama">${Store.mode === 'contoh' ? `<div class="pita">Mode contoh: data tersimpan hanya di perangkat ini. Isi <code>js/config.js</code> untuk memakai Supabase.</div>` : ''}
        <main id="isi" tabindex="-1"></main></div>
      <nav class="bnav">${BAWAH.map(([k, t]) => `<a class="bn" href="#/${k}" data-nav="${k}">${ikon(k)}<span>${t}</span></a>`).join('')}<button class="bn" data-act="menuLain" data-nav="lainnya">${ikon('lainnya')}<span>Lainnya</span></button></nav>`;
  },
  route() {
    if (!Store.siap) return;
    const [nama = 'dashboard', ...param] = location.hash.replace(/^#\/?/, '').split('/');
    const fn = Hal[nama] || Hal.dashboard;
    Hitung.reset();
    let h;
    try { h = fn(...param.map(decodeURIComponent)); }
    catch (e) { console.error(e); h = { html: `<div class="banner bahaya">Terjadi kesalahan: ${esc(e.message)}</div>` }; }
    const isi = $('#isi'); isi.innerHTML = h.html; isi.classList.remove('masuk'); void isi.offsetWidth; isi.classList.add('masuk');
    document.title = `${h.judul || 'SIM-SDM'} · Dayah Ruhul Qur'ani`;
    const aktif = h.menu || nama;
    $$('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === aktif || (!BAWAH.some(b => b[0] === aktif) && a.dataset.nav === 'lainnya' && a.classList.contains('bn'))));
    if (h.setelah) setTimeout(h.setelah, 0);
    if (!this._lewatGulir) window.scrollTo({ top: 0 });
    this._lewatGulir = false;
  },
  /** render ulang halaman yang sedang tampil tanpa naik ke atas */
  segarkan() { this._lewatGulir = true; this.route(); }
};

/* ---------- aksi global ---------- */
Aksi.keluarAkun = async () => {
  if (Store.mode === 'cloud') { if (await UI.konfirmasi('Keluar', 'Keluar dari SIM-SDM di perangkat ini?', 'Keluar')) Store.keluar(); }
  else UI.modal('Mode contoh', `<p>Web sedang berjalan dengan data contoh yang tersimpan di perangkat ini saja. Untuk memakai Supabase, isi <code>SUPABASE_URL</code> dan <code>SUPABASE_ANON_KEY</code> di file <code>js/config.js</code>.</p>`,
    { tombol: [{ t: 'Kembalikan data contoh awal', kelas: 'sek', aksi: async () => { if (await UI.konfirmasi('Reset', 'Semua perubahan di perangkat ini dihapus dan diganti data contoh awal.', 'Reset', 1)) { Store.resetContoh(); App.route(); } } }, { t: 'Tutup', nilai: 1 }] });
};
Aksi.menuLain = () => {
  UI.modal('Menu', `<div class="menu-lain">${MENU.flatMap(([, it]) => it).filter(([k]) => !BAWAH.some(b => b[0] === k)).map(([k, t]) => `<a href="#/${k}" class="ml-it" data-x>${ikon(k)}<span>${t}</span></a>`).join('')}
    <button class="ml-it" data-act="keluarAkun" data-x>${ikon('keluar')}<span>${Store.mode === 'cloud' ? 'Keluar' : 'Mode contoh'}</span></button></div>`);
};
Aksi.ayatBerikut = el => {
  UIState.ayatIdx = (UIState.ayatIdx + 1) % AYAT_DASH.length;
  const box = el.closest('.ayat'); const baru = document.createElement('div'); baru.innerHTML = UI.ayat(AYAT_DASH[UIState.ayatIdx], true);
  box.replaceWith(baru.firstElementChild);
};
Aksi.go = el => { location.hash = el.dataset.href; };

document.addEventListener('click', e => {
  const g = e.target.closest('.ayat-ganti'); if (g) return Aksi.ayatBerikut(g);
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = Aksi[el.dataset.act]; if (!f) return console.warn('aksi?', el.dataset.act);
  e.preventDefault();
  Promise.resolve(f(el, e)).catch(err => { console.error(err); UI.toast(err.message || String(err), 'bahaya'); });
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-ubah]'); if (!el) return;
  const f = Aksi[el.dataset.ubah]; if (f) Promise.resolve(f(el, e)).catch(err => UI.toast(err.message || String(err), 'bahaya'));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const m = $$('.modal-bg').pop(); if (m) m.click(); }
  if (e.key === 'Enter' && e.target.matches('[data-act][role="button"], tr[data-act]')) e.target.click();
});
window.addEventListener('hashchange', () => App.route());
window.addEventListener('DOMContentLoaded', () => App.mulai());

/** simpan + segarkan + toast; dipakai banyak halaman */
async function simpan(kol, obj, pesan = 'Tersimpan', log) {
  await Store.put(kol, obj); if (log) await Store.log(log[0], log[1]);
  UI.toast(pesan); App.segarkan(); return obj;
}
