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
    const intro = this.intro();
    if (!intro) $('#app').innerHTML = `<div class="memuat"><img src="assets/logo-gold-sm.png" alt=""><p>Memuat SIM-SDM…</p></div>`;
    let h;
    try { h = await Store.init(); } catch (e) { h = { status: 'galat', pesan: e.message || String(e) }; }
    if (intro) await intro.siap;
    this.lanjut(h);
    if (intro) intro.selesai();
  },

  /** Animasi pembuka logo RQ (sekali per sesi). Logo lalu "terbang" ke tempatnya di halaman login. */
  intro() {
    let sudah = false; try { sudah = !!sessionStorage.getItem('rq-intro'); sessionStorage.setItem('rq-intro', '1'); } catch (e) { }
    if (sudah || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    const el = document.createElement('div');
    el.className = 'intro'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="in-latar"></div><span class="in-mandala"></span><span class="in-cahaya"></span>
      <div class="in-tengah"><div class="in-logo"><img src="assets/logo-mark-gold.png" alt=""><i class="in-kilau"></i></div>
        <div class="in-teks"><b>SIM-SDM</b><span>Dayah Ruhul Qur'ani · Meulaboh</span></div><i class="in-garis"></i></div>`;
    document.body.appendChild(el);
    document.documentElement.classList.add('intro-jalan');
    const siap = new Promise(r => setTimeout(r, 2300));
    const selesai = async () => {
      const logo = $('.in-logo', el), img = $('img', logo);
      const tujuan = [$('.mv-logo'), $('.br-logo img')].find(t => t && t.offsetParent && t.getBoundingClientRect().height > 0);
      if (tujuan && tujuan.decode) await Promise.race([tujuan.decode().catch(() => { }), new Promise(r => setTimeout(r, 400))]);
      el.classList.add('pergi');
      if (tujuan) {
        const a = img.getBoundingClientRect(), b = tujuan.getBoundingClientRect();
        tujuan.style.visibility = 'hidden';
        logo.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.height / a.height})`;
        setTimeout(() => { tujuan.style.visibility = ''; }, 1000);
      } else logo.classList.add('hilang');
      setTimeout(() => document.documentElement.classList.remove('intro-jalan'), 550);
      setTimeout(() => el.remove(), 1150);
    };
    return { siap, selesai };
  },
  lanjut(h) {
    if (h.status === 'siap') {
      Store.siap = true;
      if (location.search) history.replaceState(null, '', location.pathname + location.hash);
      this.bangunShell(); this.route(); if (Store.mode === 'cloud' && Store.kosong) this.tawarkanAwal(); return;
    }
    this.halamanLogin(h.status === 'pulih' ? 'baru' : 'sandi', h);
  },

  /* ---------- halaman login ---------- */
  halamanLogin(mode = 'sandi', h = {}) {
    const P = (D.meta.pengaturan && D.meta.pengaturan.yayasan) ? D.meta.pengaturan : Hitung.pengaturanBawaan();
    const a = AYAT.dashboard;
    $('#app').innerHTML = `<div class="lentera-login">${UI.tombolTema()}</div><main class="masuk-hal">
      <section class="masuk-visual">
        <div class="mv-foto" aria-hidden="true"></div>${UI.ornamen()}
        <div class="mv-isi">
          <img src="assets/logo-mark-gold.png" alt="Logo Dayah Ruhul Qur'ani" class="mv-logo">
          <span class="eyebrow">Sistem Informasi Manajemen SDM</span>
          <h1>Dayah Ruhul Qur'ani <i>Meulaboh</i></h1>
          <p class="mv-slogan">Amanah tercatat, khidmat terjaga.</p>
          <figure class="mv-ayat"><p class="ar" lang="ar" dir="rtl">${a.ar}</p><figcaption>“${esc(a.id)}”<span>${a.ref}</span></figcaption></figure>
          <small class="mv-kaki">${esc(P.yayasan)} · Kabupaten Aceh Barat</small>
        </div>
      </section>
      <section class="masuk-panel"><div class="masuk-kartu" id="mkartu"></div>
        <figure class="masuk-ayat"><p class="ar" lang="ar" dir="rtl">${a.ar}</p><figcaption>“${esc(a.id)}”<span>${a.ref}</span></figcaption></figure>
        <p class="masuk-catatan">${ikon('kunci', 'kecil')} Halaman khusus Sekretaris Jenderal. Data pribadi SDM hanya dimuat setelah masuk.</p></section>
    </main>`;
    this.formLogin(mode, h);
  },
  formLogin(mode, h = {}) {
    const k = $('#mkartu'); if (!k) return;
    const email = this._email || '';
    const kelasPesan = s => (s === 'ditolak' || s === 'galat') ? 'bahaya' : 'info';
    const pesan = h.pesan ? `<div class="m-pesan ${kelasPesan(h.status)}" role="alert">${esc(h.pesan)}</div>` : '';
    const judul = {
      sandi: ["Assalamu'alaikum", 'Masuk Sekjen', 'Gunakan akun yang terdaftar untuk Sekretaris Jenderal.'],
      tautan: ['Tanpa kata sandi', 'Masuk lewat email', 'Tautan masuk sekali pakai dikirim ke email akun Sekjen.'],
      lupa: ['Lupa kata sandi', 'Atur ulang', 'Masukkan email akun. Tautan untuk membuat kata sandi baru akan dikirim.'],
      baru: ['Hampir selesai', 'Kata sandi baru', 'Buat kata sandi baru minimal 8 karakter untuk akun ini.']
    }[mode];
    const ikEmail = '<svg class="ik m-ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
    const fEmail = `<label class="m-fld"><span>Email</span><div class="m-inp">${ikEmail}<input type="email" id="mEmail" autocomplete="username" inputmode="email" placeholder="nama@gmail.com" value="${esc(email)}"></div></label>`;
    const fSandi = (id, lab, ac) => `<label class="m-fld"><span>${lab}</span><div class="m-inp">${ikon('kunci', 'm-ik')}<input type="password" id="${id}" autocomplete="${ac}" placeholder="••••••••"><button type="button" class="m-lihat" data-lihat="${id}" aria-label="Tampilkan kata sandi">Lihat</button></div></label>`;
    const isi = mode === 'sandi'
      ? fEmail + fSandi('mSandi', 'Kata sandi', 'current-password') + `<div class="m-baris"><span class="m-caps" id="mCaps" hidden>Caps Lock aktif</span></div>`
      : mode === 'baru' ? fSandi('mSandi', 'Kata sandi baru', 'new-password') + fSandi('mSandi2', 'Ulangi kata sandi', 'new-password')
      : fEmail;
    const tombol = { sandi: 'Masuk', tautan: 'Kirim tautan masuk', lupa: 'Kirim tautan atur ulang', baru: 'Simpan & masuk' }[mode];
    const alt = ''; // hanya email + kata sandi
    k.innerHTML = `<div class="m-kepala"><img src="assets/logo-gold-sm.png" alt="" class="m-logo-hp"><span class="eyebrow">${judul[0]}</span><h2>${judul[1]}</h2><p>${judul[2]}</p></div>
      ${pesan}<form id="mForm" novalidate>${isi}<button class="btn m-btn" type="submit">${tombol}</button></form>${alt}`;
    k.classList.remove('ganti'); void k.offsetWidth; k.classList.add('ganti');

    $$('[data-m]', k).forEach(b => b.onclick = () => { this._email = ($('#mEmail') && $('#mEmail').value) || this._email; this.formLogin(b.dataset.m); });
    $$('[data-lihat]', k).forEach(b => b.onclick = () => { const i = $('#' + b.dataset.lihat), t = i.type === 'password'; i.type = t ? 'text' : 'password'; b.textContent = t ? 'Sembunyikan' : 'Lihat'; });
    const sandi = $('#mSandi');
    if (sandi && mode === 'sandi') sandi.addEventListener('keyup', e => { const c = $('#mCaps'); if (c && e.getModifierState) c.hidden = !e.getModifierState('CapsLock'); });

    const f = $('#mForm');
    f.onsubmit = async e => {
      e.preventDefault();
      const tb = $('.m-btn', f), lbl = tb.innerHTML;
      const tampil = (t, j = 'bahaya') => { const lama = $('.m-pesan', k); if (lama) lama.outerHTML = ''; f.insertAdjacentHTML('beforebegin', `<div class="m-pesan ${j}" role="alert">${t}</div>`); };
      const em = $('#mEmail') ? $('#mEmail').value.trim().toLowerCase() : '';
      if ($('#mEmail') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return tampil('Tuliskan alamat email yang benar.');
      if (mode === 'sandi' && !$('#mSandi').value) return tampil('Kata sandi belum diisi.');
      if (mode === 'baru') {
        const a1 = $('#mSandi').value, a2 = $('#mSandi2').value;
        if (a1.length < 8) return tampil('Kata sandi minimal 8 karakter.');
        if (a1 !== a2) return tampil('Kedua kata sandi tidak sama.');
      }
      if (em) this._email = em;
      tb.disabled = true; tb.innerHTML = '<span class="m-putar"></span>Memproses…';
      try {
        if (mode === 'sandi' || mode === 'baru') {
          const { data, error } = mode === 'sandi' ? await Store.loginSandi(em, $('#mSandi').value) : await Store.gantiSandi($('#mSandi').value);
          if (error) throw error;
          if (mode === 'baru') UI.toast('Kata sandi baru tersimpan');
          tb.innerHTML = '<span class="m-putar"></span>Memeriksa akses…';
          const r = await Store.setelahLogin(data.user);
          if (r.status === 'siap') return this.lanjut(r);
          throw new Error(r.pesan);
        }
        const { error } = mode === 'tautan' ? await Store.kirimMagicLink(em) : await Store.lupaSandi(em);
        if (error) throw error;
        tampil(mode === 'tautan'
          ? `Tautan masuk sudah dikirim ke <b>${esc(em)}</b>. Buka email di perangkat ini, lalu ketuk tautannya.`
          : `Bila <b>${esc(em)}</b> terdaftar, tautan atur ulang sudah dikirim. Periksa juga folder Spam.`, 'ok');
      } catch (err) { tampil(esc(this.artiGalat(err))); }
      tb.disabled = false; tb.innerHTML = lbl;
    };
    setTimeout(() => { const x = mode === 'baru' || email ? $('#mSandi') : $('#mEmail'); if (x && matchMedia('(min-width:900px)').matches) x.focus(); }, 80);
  },
  artiGalat(e) {
    const m = String((e && e.message) || e);
    if (/invalid login credentials/i.test(m)) return 'Email atau kata sandi salah.';
    if (/email not confirmed/i.test(m)) return 'Email akun belum dikonfirmasi. Konfirmasikan akun di Supabase terlebih dahulu.';
    if (/signups not allowed|user not found/i.test(m)) return 'Email ini belum terdaftar sebagai akun di Supabase.';
    if (/rate limit|too many|security purposes/i.test(m)) return 'Terlalu sering mencoba. Tunggu sekitar satu menit, lalu coba lagi.';
    if (/should be different|same password/i.test(m)) return 'Kata sandi baru harus berbeda dari yang lama.';
    if (/password/i.test(m) && /(short|least|weak)/i.test(m)) return 'Kata sandi terlalu lemah. Gunakan minimal 8 karakter.';
    if (/failed to fetch|network/i.test(m)) return 'Tidak dapat terhubung. Periksa koneksi internet.';
    if (/provider is not enabled|unsupported provider/i.test(m)) return 'Masuk dengan Google belum diaktifkan di Supabase (Authentication → Sign In / Providers → Google).';
    return m;
  },
  async tawarkanAwal() {
    try { await Store.mulaiKosong(); Store.kosong = false; this.route(); } catch (e) { return UI.toast(e.message, 'bahaya'); }
    const v = await UI.modal('Selamat datang di SIM-SDM', `<p>Assalamu'alaikum. Basis data sudah disiapkan (unit & pengaturan dasar). Langkah berikutnya:</p>
      <ol><li>Isi <b>nama lengkap Sekjen</b> dan identitas lembaga di Pengaturan.</li><li>Unduh <b>template Excel</b> di Pengaturan, isi data SDM asli, lalu impor.</li><li>Atau tambah SDM satu per satu di menu <b>Data SDM</b>.</li></ol>`,
      { tombol: [{ t: 'Nanti', kelas: 'sek', nilai: 0 }, { t: 'Buka Pengaturan', nilai: 1 }] });
    if (v === 1) location.hash = '#/pengaturan';
  },
  bangunShell() {
    const P = D.meta.pengaturan;
    $('#app').innerHTML = `
      <aside class="side">
        <a class="sj" href="#/pengaturan" title="Identitas Sekjen · buka Pengaturan">
          <span class="sj-ava">${UI.foto({ nama: P.sekjen || 'Sekretaris Jenderal' }, 52)}<i class="sj-on" title="Tersambung"></i></span>
          <span class="sj-n"><small class="sj-salam" id="sjSalam">Assalamu'alaikum</small>
            <b class="${P.sekjen ? '' : 'sj-belum'}">${esc(P.sekjen || 'Nama Sekjen belum diisi')}</b>
            <span class="sj-jab">Sekretaris Jenderal</span></span>
        </a>
        <div class="sj-waktu" id="sideWaktu"></div>
        <div class="side-stat" id="sideStat"></div>
        <nav>${MENU.map(([g, it]) => `<span class="nav-g">${g}</span>${it.map(([k, t]) => `<a class="nav" href="#/${k}" data-nav="${k}"><span class="nav-ik">${ikon(k)}</span><span class="nav-t">${t}</span><span class="nav-b" data-lencana="${k}" hidden></span></a>`).join('')}`).join('')}</nav>
        <span class="side-mandala" aria-hidden="true"></span>
        <div class="side-kaki">
          <div class="side-cad" id="sideCad"></div>
          <div class="sk-merek"><img src="assets/logo-mark-gold.png" alt="Logo RQ"><span><b>SIM-SDM</b><small>Dayah Ruhul Qur'ani</small></span>
            <button class="sk-keluar" data-act="keluarAkun" aria-label="Keluar" title="Keluar">${ikon('keluar')}</button></div>
        </div></aside>
      <div class="utama">${Store.mode === 'contoh' ? `<div class="pita">Mode pengembangan lokal (tidak tampil di web resmi).</div>` : ''}
        <header class="atas"><span class="jejak" id="jejak"></span>${UI.tombolTema()}</header><main id="isi" tabindex="-1"></main></div>
      <nav class="bnav">${BAWAH.map(([k, t]) => `<a class="bn" href="#/${k}" data-nav="${k}"><span class="bn-ik">${ikon(k)}</span><span>${t}</span></a>`).join('')}<button class="bn" data-act="menuLain" data-nav="lainnya"><span class="bn-ik">${ikon('lainnya')}</span><span>Lainnya</span></button></nav>`;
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
    this.lencana();
    const grup = MENU.find(([, it]) => it.some(([k]) => k === aktif)), item = grup && grup[1].find(([k]) => k === aktif);
    const jj = $('#jejak'); if (jj) jj.innerHTML = `${grup ? `<span>${grup[0]}</span>${ikon('kanan', 'kecil')}` : ''}<b>${esc(item ? item[1] : (h.judul || ''))}</b>`;
    if (h.setelah) setTimeout(h.setelah, 0);
    if (!this._lewatGulir) window.scrollTo({ top: 0 });
    this._lewatGulir = false;
  },
  /** jam, salam, tanggal Masehi & Hijriah di bawah kartu Sekjen */
  waktu() {
    const el = $('#sideWaktu'); if (!el) return;
    const d = new Date(), j = d.getHours();
    const salam = j < 4 ? 'Selamat malam' : j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam';
    let hijri = ''; try { hijri = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { }
    const masehi = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    el.innerHTML = `<span class="sw-jam">${String(j).padStart(2, '0')}<i>:</i>${String(d.getMinutes()).padStart(2, '0')}</span><span class="sw-tgl"><b>${masehi}</b><small>${hijri}</small></span>`;
    const sl = $('#sjSalam'); if (sl) sl.title = salam;
    clearTimeout(this._tWaktu); this._tWaktu = setTimeout(() => this.waktu(), (60 - d.getSeconds()) * 1000 + 50);
  },
  /** angka kecil di sidebar: hal yang perlu perhatian Sekjen */
  lencana() {
    const now = hariIni();
    const n = {
      sdm: [Hitung.aktif().length, 'netral', 'SDM aktif'],
      sk: [D.sk.filter(k => k.status === 'draf').length, 'emas', 'SK draf'],
      kalender: [D.kegiatan.filter(k => { const d = (tgl(k.tanggal) - now) / 864e5; return d >= 0 && d <= 14; }).length, 'info', 'kegiatan 14 hari ke depan'],
      keputusan: [D.keputusan.filter(k => !k.status).length, 'emas', 'belum diputuskan']
    };
    $$('[data-lencana]').forEach(b => { const v = n[b.dataset.lencana]; const ada = v && v[0] > 0;
      b.hidden = !ada; if (ada) { b.textContent = v[0]; b.className = 'nav-b ' + v[1]; b.title = `${v[0]} ${v[2]}`; } });
    const st = $('#sideStat');
    if (st) {
      const sem = Hitung.semester(), m0 = tgl(sem.mulai), m1 = tgl(sem.selesai), pct = Math.max(0, Math.min(100, Math.round((now - m0) / (m1 - m0) * 100)));
      const sisa = Math.max(0, Math.round((m1 - now) / 864e5));
      const kotak = (href, v, t, k = '') => `<a class="ss ${k}" href="#/${href}"><b>${v}</b><small>${t}</small></a>`;
      st.innerHTML = `<div class="ss-baris">${kotak('sdm', n.sdm[0], 'SDM aktif')}${kotak('sk', n.sk[0], 'SK draf', n.sk[0] ? 'emas' : '')}${kotak('kalender', n.kalender[0], 'Agenda 14 hr')}</div>
        <div class="ss-sem"><span><b>Semester ${sem.pendek.replace('Gj', 'Ganjil').replace('Gn', 'Genap')}</b><small>${pct}% · sisa ${sisa} hari</small></span><i style="--p:${pct}%"></i></div>`;
    }
    const cd = $('#sideCad');
    if (cd) {
      const c = D.meta.pengaturan.cadangan_terakhir, hari = c ? Math.floor((now - tgl(String(c).slice(0, 10))) / 864e5) : null, telat = hari === null || hari > 30;
      cd.innerHTML = `<button class="sc ${telat ? 'telat' : ''}" data-act="cadangkan" data-f="json" title="Unduh cadangan data (JSON)">${ikon('unduh', 'kecil')}<span><b>${telat ? 'Saatnya mencadangkan' : 'Cadangan aman'}</b><small>${c ? `terakhir ${hari === 0 ? 'hari ini' : hari + ' hari lalu'}` : 'belum pernah dicadangkan'}</small></span></button>`;
    }
    this.waktu();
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
  const box = el.closest('.hero-ayat'); if (!box) return;
  box.classList.add('keluar');
  setTimeout(() => { const t = document.createElement('div'); t.innerHTML = UI.ayatHero(AYAT_DASH[UIState.ayatIdx], { ganti: true }); box.replaceWith(t.firstElementChild); }, 220);
};
Aksi.go = el => { location.hash = el.dataset.href; };
Aksi.gantiTema = el => {
  const p = el.dataset.tema !== undefined ? el.dataset.tema : (Tema.aktif() === 'gelap' ? 'terang' : 'gelap');
  document.documentElement.classList.add('ganti-tema');
  Tema.atur(p);
  setTimeout(() => document.documentElement.classList.remove('ganti-tema'), 450);
  $$('.lentera').forEach(t => { t.outerHTML = UI.tombolTema(); });
  $$('[data-tema-pilih]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tema === Tema.pilihan())));
};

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
