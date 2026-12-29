/* Kerangka aplikasi: login, menu, router, aksi global. */
const Hal = {};          // halaman: Hal.nama(param) → { html, judul, setelah? }
const Aksi = {};
/** Tindakan yang hanya boleh dilakukan akun Sekjen. Akun Petugas input tidak melihat tombolnya,
    dan basis data juga menolaknya (lihat supabase/schema.sql bagian penjaga data). */
const SEKJEN_SAJA = ['tambahAkses', 'sandiAkses', 'cabutAkses', 'ubahAkses', 'ubahIdentitasLembaga', 'ujiAlih', 'ujiKosongkan', 'ujiIsiContoh',
  'hapusContoh', 'pulihkan', 'aturMandat', 'aturSyarat', 'arsipSemester', 'usulkan', 'kelolaUsulan', 'skTerbit', 'skBatal', 'skHapusUji'];
document.head.insertAdjacentHTML('beforeend', `<style>${SEKJEN_SAJA.map(a => `body.peran-petugas [data-act="${a}"],body.peran-petugas [data-ubah="${a}"]`).join(',')},body.peran-petugas [data-sekjen]{display:none!important}</style>`);         // aksi tombol: data-act="nama" → Aksi.nama(el, e)
const UIState = { tabDash: 'ringkasan', ayatIdx: 0 };

const MENU = [
  ['Utama', [['dashboard', 'Dashboard']]],
  ['Sumber daya', [['sdm', 'Data SDM'], ['pemetaan', 'Pemetaan Tugas'], ['pendidikan', 'Pendidikan & Prestasi'], ['lpp', 'Capaian LPP'], ['kalender', 'Kalender & Kepanitiaan'], ['sk', 'SK Kepanitiaan']]],
  ['Lainnya', [['laporan', 'Laporan'], ['pengaturan', 'Pengaturan']]]
];
const BAWAH = [['dashboard', 'Dashboard'], ['sdm', 'SDM'], ['sk', 'SK'], ['lpp', 'LPP']];

const App = {
  async mulai() {
    const intro = this.intro();
    if (!intro) $('#app').innerHTML = `<div class="memuat" role="status"><div class="mm-logo"><i class="mm-cincin" aria-hidden="true"></i><img src="assets/logo-gold-sm.png" alt=""></div><p class="mm-teks">Memuat SIM-SDM<span class="mm-titik" aria-hidden="true"><i></i><i></i><i></i></span></p><div class="mm-bilah" aria-hidden="true"><i></i></div><small>Dayah Ruhul Qur'ani Meulaboh</small></div>`;
    let h;
    try { h = await Store.init(); } catch (e) { h = { status: 'galat', pesan: e.message || String(e) }; }
    if (intro) await intro.siap;
    this.lanjut(h);
    if (intro) intro.selesai();
  },

  /** Animasi pembuka logo RQ (sekali per sesi). Logo lalu "terbang" ke tempatnya di halaman login. */
  intro() {
    let sudah = false; try { sudah = !!sessionStorage.getItem('rq-intro'); sessionStorage.setItem('rq-intro', '1'); } catch (e) { }
    if (sudah || gerakKurang()) return null;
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
      this.bangunShell(); this.route(); if (Store.mode === 'cloud' && Store.kosong && Store.penuh) this.tawarkanAwal();
      if (Store.penuh) Migrasi.predikat().catch(e => console.warn('migrasi', e));
      if (Store.mode === 'cloud' && !(Store.kosong && Store.penuh)) setTimeout(() => Tur.otomatis(), 1800); Store.mulaiSinkron(); return;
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
        <p class="masuk-catatan">${ikon('kunci', 'kecil')} Khusus Sekretariat Jenderal Dayah Ruhul Qur'ani. Data pribadi SDM hanya dimuat setelah masuk.</p></section>
    </main>`;
    this.formLogin(mode, h);
  },
  formLogin(mode, h = {}) {
    const k = $('#mkartu'); if (!k) return;
    const email = this._email || '';
    const kelasPesan = s => (s === 'ditolak' || s === 'galat') ? 'bahaya' : 'info';
    const pesan = h.pesan ? `<div class="m-pesan ${kelasPesan(h.status)}" role="alert">${esc(h.pesan)}</div>` : '';
    const judul = {
      sandi: ["Assalamu'alaikum", 'Masuk SIM-SDM', 'Gunakan akun yang terdaftar: Sekretaris Jenderal atau petugas sekretariat.'],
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
        <a class="sj" href="#/pengaturan" title="${Store.petugas ? 'Akun petugas input' : 'Identitas Sekjen · buka Pengaturan'}">
          <span class="sj-ava">${UI.foto({ nama: Store.petugas ? Store.namaSaya : P.sekjen || 'Sekretaris Jenderal' }, 46)}</span>
          <span class="sj-n"><span class="sj-jab">${Store.petugas ? 'Petugas input · Sekretariat' : 'Sekretaris Jenderal'}</span>
            ${Store.petugas ? `<b>${esc(Store.namaSaya)}</b>` : `<b class="${P.sekjen ? '' : 'sj-belum'}">${esc(P.sekjen || 'Nama belum diisi')}</b>`}
            <small class="sj-lembaga">Dayah Ruhul Qur'ani Meulaboh</small></span>
        </a>
        <nav>${MENU.map(([g, it]) => `<span class="nav-g">${g}</span>${it.map(([k, t]) => `<a class="nav" href="#/${k}" data-nav="${k}"><span class="nav-ik">${ikon(k)}</span><span class="nav-t">${t}</span><span class="nav-b" data-lencana="${k}" hidden></span></a>`).join('')}`).join('')}</nav>
        <span class="side-mandala" aria-hidden="true"></span>
        <div class="side-kaki">
          <div class="sk-merek"><img src="assets/logo-mark-gold.png" alt="Logo RQ"><span><b>SIM-SDM</b><small>Manajemen SDM</small></span>
            <button class="sk-tema" data-act="gantiTema" aria-label="Ganti mode terang atau gelap" title="Mode terang / gelap"><span class="ik-t">${ikon('bulan')}</span><span class="ik-g">${ikon('matahari')}</span></button>
            <button class="sk-keluar" data-act="keluarAkun" aria-label="Keluar" title="Keluar">${ikon('keluar')}</button></div>
        </div></aside>
      <div class="utama">${Store.mode === 'contoh' ? `<div class="pita">Mode pengembangan lokal (tidak tampil di web resmi).</div>` : ''}${modeUji() ? `<a class="pita-uji" href="#/pengaturan"><b>Mode uji coba</b> · data boleh dihapus<span class="pu-ekor"> · matikan di Pengaturan sebelum dipakai resmi</span></a>` : ''}
        <i class="jalur" aria-hidden="true"></i><main id="isi" tabindex="-1"></main></div>
      <nav class="bnav"><svg class="bn-gel" aria-hidden="true"><defs><linearGradient id="gelGaris" x1="0" x2="1"><stop offset="0" stop-color="#D9B86A" stop-opacity="0"/><stop offset=".08" stop-color="#E8C979"/><stop offset=".92" stop-color="#E8C979"/><stop offset="1" stop-color="#D9B86A" stop-opacity="0"/></linearGradient><linearGradient id="gelIsi" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E8C979" stop-opacity=".26"/><stop offset="1" stop-color="#E8C979" stop-opacity="0"/></linearGradient></defs><path class="gel-isi" fill="url(#gelIsi)"/><path class="gel-garis" fill="none" stroke="url(#gelGaris)"/></svg>${BAWAH.map(([k, t]) => `<a class="bn" href="#/${k}" data-nav="${k}"><span class="bn-ik">${ikon(k)}</span><span>${t}</span></a>`).join('')}<button class="bn" data-act="menuLain" data-nav="lainnya"><span class="bn-ik">${ikon('lainnya')}</span><span>Lainnya</span></button></nav>`;
  },
  route() {
    if (!Store.siap) return;
    const [nama = 'dashboard', ...param] = location.hash.replace(/^#\/?/, '').split('/');
    const fn = Hal[nama] || Hal.dashboard;
    const pakaiSem = nama === 'pemetaan' || nama === 'laporan' || (nama === 'dashboard' && param[0] === 'peta');
    if (!pakaiSem && Hitung._semLihat) Hitung.semLihat = null;
    Hitung.reset();
    this.halKini = nama === 'dashboard' ? (param[0] || 'ringkasan') : nama;
    let h;
    try { h = fn(...param.map(decodeURIComponent)); }
    catch (e) { console.error(e); h = { html: `<div class="banner bahaya">Terjadi kesalahan: ${esc(e.message)}</div>` }; }
    const isi = $('#isi'); isi.innerHTML = h.html + this.kolofon(); isi.dataset.hal = this.halKini; this.animasiMasuk(isi);
    const jl = $('.jalur'); if (jl) { jl.classList.remove('jalan'); void jl.offsetWidth; jl.classList.add('jalan'); }
    document.title = `${h.judul || 'SIM-SDM'} · Dayah Ruhul Qur'ani`;
    const aktif = h.menu || nama;
    $$('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === aktif || (!BAWAH.some(b => b[0] === aktif) && a.dataset.nav === 'lainnya' && a.classList.contains('bn'))));
    this.lencana(); Gelombang.ke();
    const grup = MENU.find(([, it]) => it.some(([k]) => k === aktif)), item = grup && grup[1].find(([k]) => k === aktif);
    const jj = $('#jejak'); if (jj) jj.innerHTML = `${grup ? `<span>${grup[0]}</span>${ikon('kanan', 'kecil')}` : ''}<b>${esc(item ? item[1] : (h.judul || ''))}</b>`;
    if (h.setelah) setTimeout(h.setelah, 0);
    if (!this._lewatGulir) window.scrollTo({ top: 0 });
    this._lewatGulir = false;
  },
  /** kaki setiap halaman: ornamen geometri, nama lembaga, tanggal */
  kolofon() {
    const t = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<footer class="hal-kaki"><span class="hk-orn" aria-hidden="true"></span><b>Dayah Ruhul Qur'ani Meulaboh</b><span>SIM-SDM · Sekretariat Jenderal · ${t}</span></footer>`;
  },
  /** isi halaman muncul berjenjang (kartu demi kartu), angka menghitung naik */
  animasiMasuk(isi) {
    isi.classList.remove('masuk');
    if (gerakKurang()) return;
    const SEL = '.hero,.sapa,.kartu,.stat,.banner,.tabs,.saring,.hal-kaki,.sdm-grid>*,.sk-grid>*,.sdm-gol>*,.skv-kop,.langkah,.pratinjau,.lpp-grid>*,.tkgrid>*,.lap-grid>*,.angka5>*';
    const semua = [...isi.querySelectorAll(SEL)];
    const daun = semua.filter(e => e.matches('.hero,.sapa') || !semua.some(x => x !== e && e.contains(x)));
    let n = 0;
    daun.forEach(e => { const r = e.getBoundingClientRect(); if (r.top > innerHeight + 200) return; e.style.setProperty('--i', Math.min(n++, 14)); e.classList.add('ms'); });
    [...isi.querySelectorAll('tbody tr')].slice(0, 14).forEach((tr, k) => { tr.style.setProperty('--i', k); tr.classList.add('ms-b'); });
    void isi.offsetWidth; isi.classList.add('masuk');
    clearTimeout(this._tMs); this._tMs = setTimeout(() => { $$('.ms,.ms-b', isi).forEach(e => e.classList.remove('ms', 'ms-b')); isi.classList.remove('masuk'); }, 2200);
    isi.querySelectorAll('.stat b, .angka5 b').forEach(b => {
      const t = b.textContent.trim(); if (!/^\d{1,4}$/.test(t) || t === '0') return;
      const akhir = +t, mulai = performance.now(), lama = 900;
      const langkah = w => { const p = Math.min(1, (w - mulai) / lama); b.textContent = Math.round(akhir * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(langkah); };
      b.textContent = '0'; requestAnimationFrame(langkah);
    });
  },
  /** angka kecil di sidebar: hal yang perlu perhatian Sekjen */
  lencana() {
    const now = hariIni();
    const n = {
      sk: [D.sk.filter(k => k.status === 'draf').length, 'emas', 'SK draf']
    };
    $$('[data-lencana]').forEach(b => { const v = n[b.dataset.lencana]; const ada = v && v[0] > 0;
      b.hidden = !ada; if (ada) { b.textContent = v[0]; b.className = 'nav-b ' + v[1]; b.title = `${v[0]} ${v[2]}`; } });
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
  const P = D.meta.pengaturan;
  UI.modal('Menu', `<a href="#/pengaturan" class="ml-sj" data-x>${UI.foto({ nama: Store.petugas ? Store.namaSaya : P.sekjen || 'Sekretaris Jenderal' }, 44)}<span><small>${Store.petugas ? 'Petugas input · Sekretariat' : 'Sekretaris Jenderal'}</small><b>${esc(Store.petugas ? Store.namaSaya : P.sekjen || 'Nama belum diisi')}</b><em>Dayah Ruhul Qur'ani Meulaboh</em></span></a><div class="menu-lain">${MENU.flatMap(([, it]) => it).filter(([k]) => !BAWAH.some(b => b[0] === k)).map(([k, t]) => `<a href="#/${k}" class="ml-it" data-x>${ikon(k)}<span>${t}</span></a>`).join('')}
    <button class="ml-it ml-pasang" data-act="pasangApp" data-x>${ikon('unduh')}<span>Pasang aplikasi</span></button>
    <button class="ml-it" data-act="mulaiTur" data-x>${ikon('bintang')}<span>Tur aplikasi</span></button>
    <button class="ml-it" data-act="gantiTema" data-x><span class="ik-t">${ikon('bulan')}</span><span class="ik-g">${ikon('matahari')}</span><span class="ml-tema"></span></button>
    <button class="ml-it" data-act="keluarAkun" data-x>${ikon('keluar')}<span>${Store.mode === 'cloud' ? 'Keluar' : 'Mode contoh'}</span></button></div>`);
};
Aksi.ayatBerikut = el => {
  UIState.ayatIdx = (UIState.ayatIdx + 1) % AYAT_DASH.length;
  const box = el.closest('.hero-ayat'); if (!box) return;
  box.classList.add('keluar');
  setTimeout(() => { const t = document.createElement('div'); t.innerHTML = UI.ayatHero(AYAT_DASH[UIState.ayatIdx], { ganti: true }); box.replaceWith(t.firstElementChild); }, 220);
};
Aksi.pasangApp = async () => {
  if (Pasang.terpasang) return UI.toast('SIM-SDM sudah terpasang sebagai aplikasi');
  if (Pasang.ev) { Pasang.ev.prompt(); const r = await Pasang.ev.userChoice; Pasang.ev = null; document.documentElement.classList.remove('bisa-pasang'); if (r.outcome === 'accepted') UI.toast('Aplikasi SIM-SDM dipasang'); return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  UI.modal('Pasang aplikasi SIM-SDM', ios
    ? '<p>Di Safari: ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas), lalu pilih <b>Tambah ke Layar Utama</b>.</p>'
    : '<p>Di Chrome: ketuk menu <b>⋮</b> di kanan atas, lalu pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</p><p class="small muted">Bila pilihan itu belum muncul, muat ulang halaman sekali lalu coba lagi.</p>');
};
Aksi.go = el => { location.hash = el.dataset.href; };
/** Bentuk genangan air yang menjalar: tepi bergelombang tidak beraturan, makin lama makin tenang. */
function bentukAir(x, y, jari, n = 15) {
  const N = 30, f = [], acak = [Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3];
  const arah = Math.random() * 6.3; // air lebih cepat mengalir ke satu arah
  for (let k = 0; k <= n; k++) {
    const t = k / n, e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // pelan-cepat-pelan
    const R = jari * 1.45 * e + 2, gel = (1 - t) * .9 + .06;
    const P = [];
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2;
      const w = .22 * Math.sin(2 * a + acak[0] + t * 2.2) + .16 * Math.sin(3 * a + acak[1] - t * 3.1)
        + .10 * Math.sin(5 * a + acak[2] + t * 4.4) + .06 * Math.sin(8 * a + acak[3] - t * 6) + .18 * Math.cos(a - arah);
      const r = Math.max(0, R * (1 + gel * w));
      P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    // kurva halus (Catmull-Rom → Bézier) agar tepinya mengalir, bukan bersudut
    const p = i => P[(i + N) % N], r1 = v => v.toFixed(1);
    let d = `M${r1(P[0][0])} ${r1(P[0][1])}`;
    for (let i = 0; i < N; i++) {
      const a0 = p(i - 1), a1 = p(i), a2 = p(i + 1), a3 = p(i + 2);
      d += `C${r1(a1[0] + (a2[0] - a0[0]) / 6)} ${r1(a1[1] + (a2[1] - a0[1]) / 6)} ${r1(a2[0] - (a3[0] - a1[0]) / 6)} ${r1(a2[1] - (a3[1] - a1[1]) / 6)} ${r1(a2[0])} ${r1(a2[1])}`;
    }
    f.push({ clipPath: `path('${d}Z')` });
  }
  return f;
}
/** Ganti terang/gelap: warna baru menjalar seperti air dari tombol yang diketuk hingga memenuhi layar. */
Aksi.gantiTema = el => {
  const p = el.dataset.tema !== undefined ? el.dataset.tema : (Tema.aktif() === 'gelap' ? 'terang' : 'gelap');
  const ubah = () => {
    Tema.atur(p);
    $$('.lentera').forEach(t => { t.outerHTML = UI.tombolTema(); });
    $$('[data-tema-pilih]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tema === Tema.pilihan())));
  };
  const html = document.documentElement;
  const sebelum = html.getAttribute('data-tema');
  if (!document.startViewTransition || gerakKurang()) {
    html.classList.add('ganti-tema'); ubah(); setTimeout(() => html.classList.remove('ganti-tema'), 450); return;
  }
  const r = el.getBoundingClientRect();
  const x = r.width ? r.left + r.width / 2 : innerWidth / 2, y = r.height ? r.top + r.height / 2 : innerHeight / 2;
  const jari = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  html.classList.add('vt-tema');
  const vt = document.startViewTransition(ubah);
  vt.ready.then(() => {
    if (html.getAttribute('data-tema') === sebelum) return; // pilihan sama: tidak ada yang berubah
    html.animate(bentukAir(x, y, jari), { duration: 1300, easing: 'linear', pseudoElement: '::view-transition-new(root)' });
  }).catch(() => { });
  vt.finished.finally(() => html.classList.remove('vt-tema'));
};

document.addEventListener('click', e => {
  const g = e.target.closest('.ayat-ganti'); if (g) return Aksi.ayatBerikut(g);
  const ha = e.target.closest('.hero-ayat'); if (ha && innerWidth < 700) { ha.classList.toggle('buka'); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = Aksi[el.dataset.act]; if (!f) return console.warn('aksi?', el.dataset.act);
  e.preventDefault();
  if (Store.petugas && SEKJEN_SAJA.includes(el.dataset.act)) return UI.toast('Hanya Sekjen yang dapat melakukan ini', 'peringatan');
  const r = f(el, e);
  if (r && typeof r.then === 'function') {
    // tombol yang memicu proses lama menampilkan pemutar + bilah muat di atas layar
    const t = setTimeout(() => { el.classList.add('sibuk'); el.setAttribute('aria-busy', 'true'); UI.muat(true); }, 180);
    r.catch(err => { console.error(err); UI.toast(err.message || String(err), 'bahaya'); })
      .finally(() => { clearTimeout(t); el.classList.remove('sibuk'); el.removeAttribute('aria-busy'); UI.muat(false); });
  }
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-ubah]'); if (!el) return;
  if (Store.petugas && SEKJEN_SAJA.includes(el.dataset.ubah)) { el.value = ''; return UI.toast('Hanya Sekjen yang dapat melakukan ini', 'peringatan'); }
  const f = Aksi[el.dataset.ubah]; if (f) Promise.resolve(f(el, e)).catch(err => UI.toast(err.message || String(err), 'bahaya'));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const m = $$('.modal-bg').pop(); if (m) m.click(); }
  if (e.key === 'Enter' && e.target.matches('[data-act][role="button"], tr[data-act]')) e.target.click();
});
window.addEventListener('hashchange', () => App.route());

/** Sekali jalan: ubah semua istilah lama (Pratama/Madya/Utama/Paripurna) yang tersimpan menjadi predikat A–E. */
const Migrasi = {
  teks(s) {
    if (!/Pratama|Madya|Paripurna/.test(s || '')) return s;
    return String(s)
      .replace(/Tingkat Pratama\s*·\s*Madya\s*·\s*Utama\s*·\s*Paripurna\.?/g, 'Predikat mandat A · B · C · D · E (A tertinggi).')
      .replace(/Pratama\/Madya\/Utama\/Paripurna/g, 'predikat A/B/C/D/E')
      .replace(/\bBatas tingkat\b/g, 'Batas predikat').replace(/\btingkat\b/g, 'predikat').replace(/\bTingkat\b/g, 'Predikat')
      .replace(/\bParipurna\b/g, 'A').replace(/\bUtama\b/g, 'B').replace(/\bMadya\b/g, 'D').replace(/\bPratama\b/g, 'E');
  },
  async predikat() {
    const ubah = [];
    if (Hitung.aturanLama) { await Store.putMeta('aturan', D.meta.aturan); Hitung.aturanLama = false; ubah.push('aturan mandat'); }
    const kp = D.keputusan.filter(k => ['judul', 'isi', 'komentar'].some(f => this.teks(k[f]) !== k[f]))
      .map(k => ({ ...k, judul: this.teks(k.judul), isi: this.teks(k.isi), komentar: this.teks(k.komentar) }));
    if (kp.length) { await Store.putMany('keputusan', kp); ubah.push(`${kp.length} keputusan`); }
    // arsip semester yang tidak terkunci: tulis ulang predikat; yang terkunci tetap utuh (tampil A–E dari total)
    const ar = D.arsip.filter(a => !a.terkunci && a.data && Object.values(a.data).some(v => PREDIKAT_LAMA[v.tingkat]))
      .map(a => { const data = {}; Object.entries(a.data).forEach(([id, v]) => { data[id] = { ...v, tingkat: v.total != null ? Hitung.tingkat(v.total) : (PREDIKAT_LAMA[v.tingkat] || v.tingkat) }; }); return { ...a, data }; });
    if (ar.length) { await Store.putMany('arsip', ar); ubah.push(`${ar.length} arsip semester`); }
    if (!ubah.length) return;
    await Store.log('Predikat mandat diubah ke A–E', ubah.join(', '));
    UI.toast(`Predikat mandat diperbarui ke A–E: ${ubah.join(', ')}`);
    App.segarkan();
  },
};

/** HP/tablet: garis emas bercahaya di bilah bawah yang naik membentuk gundukan di tab aktif dan meluncur saat pindah. */
const Gelombang = {
  x: null, _raf: 0,
  bentuk(cx, W, H) {
    const b = H - 1.5, t = 3, hw = Math.min(33, W / 11), R = Math.min(22, H / 2), r = R - 1.5, f = v => v.toFixed(1);
    const kiri = Math.max(R, cx - hw - 18), kanan = Math.min(W - R, cx + hw + 18);
    const gundukan = `L${f(kiri)} ${f(b)}C${f(cx - hw + 2)} ${f(b)} ${f(cx - hw * .7)} ${t} ${f(cx)} ${t}C${f(cx + hw * .7)} ${t} ${f(cx + hw - 2)} ${f(b)} ${f(kanan)} ${f(b)}`;
    return {
      garis: `M1.5 ${f(H - R)}A${f(r)} ${f(r)} 0 0 0 ${f(R)} ${f(b)}${gundukan}L${f(W - R)} ${f(b)}A${f(r)} ${f(r)} 0 0 0 ${f(W - 1.5)} ${f(H - R)}`,
      isi: `M${f(kiri)} ${f(b)}${gundukan.replace(/^L[^C]+/, '')}Z`,
    };
  },
  gambar(cx) {
    const nav = $('.bnav'), svg = nav && nav.querySelector('.bn-gel'); if (!svg) return;
    const W = nav.clientWidth, H = nav.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const d = this.bentuk(cx, W, H);
    svg.querySelector('.gel-garis').setAttribute('d', d.garis); svg.querySelector('.gel-isi').setAttribute('d', d.isi);
  },
  ke(instan) {
    const nav = $('.bnav'); if (!nav || !nav.offsetWidth) return;
    const a = nav.querySelector('.bn[aria-current]') || nav.querySelector('.bn');
    const tuju = a.offsetLeft + a.offsetWidth / 2;
    cancelAnimationFrame(this._raf);
    if (this.x == null || instan || gerakKurang()) { this.x = tuju; return this.gambar(tuju); }
    const dari = this.x, t0 = performance.now(), lama = 620;
    const jalan = now => {
      const p = Math.min(1, (now - t0) / lama), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      this.x = dari + (tuju - dari) * e; this.gambar(this.x);
      if (p < 1) this._raf = requestAnimationFrame(jalan);
    };
    this._raf = requestAnimationFrame(jalan);
  },
};
addEventListener('resize', () => Gelombang.ke(true));
// gundukan langsung bergerak saat tab diketuk (sebelum halaman selesai dimuat)
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.bnav .bn'); if (!b || b.dataset.act) return;
  $$('.bnav .bn').forEach(x => x.toggleAttribute('aria-current', x === b)); Gelombang.ke();
});

window.addEventListener('DOMContentLoaded', () => App.mulai());

/** simpan + segarkan + toast; dipakai banyak halaman */
async function simpan(kol, obj, pesan = 'Tersimpan', log) {
  await Store.put(kol, obj); if (log) await Store.log(log[0], log[1]);
  UI.toast(pesan); App.segarkan(); return obj;
}
