/* Kerangka aplikasi: login, menu, router, aksi global. */
const Hal = {};          // halaman: Hal.nama(param) → { html, judul, setelah? }
const Aksi = {};
/** Tindakan yang hanya boleh dilakukan akun Sekjen. Akun Petugas input tidak melihat tombolnya,
    dan basis data juga menolaknya (lihat supabase/schema.sql bagian penjaga data). */
const SEKJEN_SAJA = ['tambahAkses', 'sandiAkses', 'cabutAkses', 'ubahAkses', 'ubahIdentitasLembaga', 'ujiAlih', 'ujiKosongkan', 'ujiIsiContoh',
  'hapusContoh', 'pulihkan', 'aturMandat', 'aturSyarat', 'arsipSemester', 'kunciTahun', 'bukaKunciTahun', 'usulkan', 'kelolaUsulan', 'spBuat', 'spUbah', 'spSerah', 'spHapus', 'skTerbit', 'skBatal', 'skHapusUji', 'sampahBuang', 'sampahKosongkan'];
document.head.insertAdjacentHTML('beforeend', `<style>${SEKJEN_SAJA.map(a => `body.peran-petugas [data-act="${a}"],body.peran-petugas [data-ubah="${a}"]`).join(',')},body.peran-petugas [data-sekjen]{display:none!important}</style>`);         // aksi tombol: data-act="nama" → Aksi.nama(el, e)
const UIState = { tabDash: 'ringkasan', ayatIdx: 0 };

const MENU = [
  ['', [['dashboard', 'Dashboard']]],
  ['Kepegawaian', [['sdm', 'Data SDM'], ['pemetaan', 'Pemetaan Tugas'], ['pendidikan', 'Pendidikan & Prestasi'], ['lpp', 'Capaian LPP']]],
  ['Kesekretariatan', [['kalender', 'Kalender & Kepanitiaan'], ['sk', 'SK Kepanitiaan'], ['persuratan', 'Persuratan'], ['tahun', 'Tahun Ajaran'], ['laporan', 'Laporan'], ['pengaturan', 'Pengaturan']]]
];
const BAWAH = [['dashboard', 'Dashboard'], ['sdm', 'SDM'], ['sk', 'SK'], ['lpp', 'LPP']];

/* Aplikasi terpasang sering tetap hidup di latar belakang: bila ditinggal lebih dari 5 menit lalu dibuka lagi, putar pembuka.
   Tidak diputar saat jendela isian terbuka, supaya tidak mengganggu pekerjaan yang belum disimpan. */
{ let sejak = 0; document.addEventListener('visibilitychange', () => {
  if (document.hidden) { sejak = Date.now(); return; }
  const lama = Date.now() - sejak; if (!sejak || lama < 3e5 || !Store.siap || !window.Pasang?.terpasang || $('.modal') || /^#\/sk\/edit/.test(location.hash)) return;
  const b = App.intro(true); if (b) b.siap.then(b.selesai); }); }

const App = {
  async mulai() {
    const intro = this.intro();
    if (!intro) $('#app').innerHTML = this.kerangka();
    let h;
    try { h = await Store.init(); } catch (e) { h = { status: 'galat', pesan: e.message || String(e) }; }
    if (intro) await intro.siap;
    this.lanjut(h);
    if (intro) intro.selesai();
  },

  /** Kerangka halaman (sebelum data siap): bentuk sidebar, kepala halaman, dan kartu. */
  kerangka() {
    const b = (n, c = '') => `<i class="kr ${c}"></i>`.repeat(n);
    return `<div class="kerangka" role="status" aria-label="Memuat SIM-SDM"><div class="kr-sisi">${logoRQ()}</div><div class="kr-isi">${b(1, 'kr-hero')}<div class="kr-stat">${b(4)}</div><div class="kr-dua"><div class="kr-kartu">${b(7)}</div><div class="kr-kartu">${b(5)}</div></div></div></div>`;
  },
  /** Animasi pembuka: setiap kali aplikasi dibuka, dan versi singkat (cepat) setelah login. Garis logo tergambar, terisi seperti air, nuqta muncul, lalu lengkung kubah terbuka. */
  intro(cepat = false) {
    let lewati = false; try { lewati = sessionStorage.getItem('rq-tanpa-intro') === '1'; } catch (e) { } // hanya dipakai uji otomatis
    if (lewati || gerakKurang() || $('.rqi')) return null;
    const laju = cepat ? 1.7 : 1;
    const el = document.createElement('div');
    el.className = 'rqi'; el.setAttribute('role', 'status'); el.setAttribute('aria-label', 'Memuat SIM-SDM');
    el.innerHTML = `<span class="rqi-foto"></span><div class="rqi-t"><svg viewBox="0 0 566 904" aria-hidden="true"><defs><clipPath id="rqiAir"><path/></clipPath></defs>
        <path class="rqi-garis" pathLength="1" d="${LOGO_RQ.badan}"/><path fill="#fff" fill-rule="evenodd" clip-path="url(#rqiAir)" d="${LOGO_RQ.badan}"/>${LOGO_RQ.nuqta.map((n, i) => `<path class="rqi-nq" style="animation-delay:${1.6 + i * .16}s" d="${n}"/>`).join('')}</svg>
        <b>Dayah Ruhul Qur'ani</b><span>Sistem Informasi Sumber Daya Manusia</span><i class="rqi-bilah"><u></u></i><small>${cepat ? 'Menyiapkan dashboard' : 'Memeriksa akun'}</small></div>
      <p class="rqi-basmalah" lang="ar" dir="rtl">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</p>`;
    document.body.appendChild(el);
    if (cepat && el.getAnimations) el.getAnimations({ subtree: true }).forEach(x => { x.playbackRate = laju; });
    const air = $('#rqiAir path', el), teks = $('small', el), t0 = performance.now(); let hidup = true;
    const halus = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, porsi = (t, x, y) => Math.min(1, Math.max(0, (t - x) / (y - x)));
    const gambar = w => {
      const t = (w - t0) / 1000 * laju, f = halus(porsi(t, .7, 2)), y = 904 * (1 - f) + 30 * (1 - f) - 10, tg = 22 * (1 - f) + 3;
      let d = `M-20 940L-20 ${y}`; for (let x = -20; x <= 590; x += 30) d += `L${x} ${(y + tg * Math.sin(x / 75 + t * 5)).toFixed(1)}`;
      air.setAttribute('d', d + 'L590 940Z'); if (t > 1.3 && teks.textContent === 'Memeriksa akun') teks.textContent = 'Memuat data SDM';
      if (hidup && t < 2.1) requestAnimationFrame(gambar);
    };
    requestAnimationFrame(gambar);
    const siap = new Promise(r => setTimeout(r, 2400 / laju));
    const selesai = () => {
      hidup = false; teks.textContent = Store.siap ? 'Menyiapkan dashboard' : 'Menyiapkan halaman masuk'; el.classList.add('penuh');
      setTimeout(() => {
        el.classList.add('buka'); const m0 = performance.now(), W = innerWidth, H = innerHeight;
        const buka = w => {
          const p = Math.min(1, (w - m0) / 950), z = p * p * (1.6 - .6 * p), gh = z * Math.max(H, W * .62) * 3.6, gw = gh * .9;
          if (p >= 1) return el.remove();
          let n = 0; const jalur = GERBANG.replace(/-?\d*\.?\d+/g, v => (n++ % 2 ? H + gh * .03 - gh + v * gh : W / 2 - gw / 2 + v * gw).toFixed(1));
          el.style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0Z ${jalur}")`; requestAnimationFrame(buka);
        };
        requestAnimationFrame(buka);
      }, 420);
      setTimeout(() => el.remove(), 2500); // pengaman bila tab di latar belakang
    };
    return { siap, selesai };
  },
  lanjut(h) {
    if (h.status === 'siap') {
      Store.siap = true; setTimeout(() => Store.rapikanSampah(), 4000);
      if (location.search) history.replaceState(null, '', location.pathname + location.hash);
      this.bangunShell(); this.route(); if (Store.mode === 'cloud' && Store.kosong && Store.penuh) this.tawarkanAwal();
      if (Store.penuh) Migrasi.predikat().catch(e => console.warn('migrasi', e));
      if (Store.mode === 'cloud' && !(Store.kosong && Store.penuh)) setTimeout(() => Tur.otomatis(), 1800); Store.mulaiSinkron(); return;
    }
    this.halamanLogin(h.status === 'pulih' ? 'baru' : 'sandi', h);
  },

  /* ---------- halaman login ---------- */
  /** semboyan dan ayat yang tampil bergantian; semuanya ditumpuk di satu tempat supaya tinggi halaman tidak berubah */
  kataLogin() {
    const ayat = ['dashboard', 'sdm', 'peta', 'sk', 'lpp'].map(k => { const a = AYAT[k];
      return `<figure><p class="ar" lang="ar" dir="rtl">${a.ar.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')}</p><figcaption>${esc(a.id)} <cite>${a.ref}</cite></figcaption></figure>`; });
    return `<div class="rql-kata" id="rqlKata"><h1 class="kini">Tata kelola SDM yang tertib, terukur, dan <em>amanah</em>.</h1>${ayat.join('')}</div><i class="rql-jalan" aria-hidden="true"></i>`;
  },
  putarKata() {
    clearInterval(this._tKata);
    const L = [...$('#rqlKata').children]; let i = 0;
    const pasang = () => L.forEach((e, n) => { e.classList.toggle('kini', n === i); e.setAttribute('aria-hidden', n !== i); });
    pasang();
    this._tKata = setInterval(() => { if (!L[0].isConnected) return clearInterval(this._tKata); if (document.hidden) return; i = (i + 1) % L.length; pasang(); }, 8000);
  },
  halamanLogin(mode = 'sandi', h = {}) {
    const P = (D.meta.pengaturan && D.meta.pengaturan.yayasan) ? D.meta.pengaturan : Hitung.pengaturanBawaan();
    $('#app').innerHTML = `<div class="rql-lentera">${UI.tombolTema()}</div><main class="rql">
      <section class="rql-kiri">
        <div class="rql-foto"><div class="rql-merek"><span class="rql-logo">${logoRQ()}<svg class="logo-rq rql-garis" viewBox="0 0 566 904" aria-hidden="true"><path pathLength="1" d="${LOGO_RQ.badan}"/></svg></span><div><b>Dayah Ruhul Qur'ani</b><span>${esc(P.yayasan)}, Aceh Barat</span></div></div></div>
        <div class="rql-pesan">${this.kataLogin()}
          <dl><div><dt>Data kepegawaian</dt><dd>Riwayat, status, dan masa khidmat setiap SDM.</dd></div><div><dt>Beban tugas</dt><dd>JP mengajar, tahfidz, dan LPP per semester.</dd></div><div><dt>Surat keputusan</dt><dd>Penyusunan hingga penerbitan SK kepanitiaan.</dd></div></dl></div>
      </section>
      <section class="rql-kanan"><div class="rql-latar" aria-hidden="true">${logoRQ('rql-air')}</div><div class="rql-form" id="mkartu"></div>
        <ul class="rql-peran"><li>${ikon('kunci')}<div><b>Sekretaris Jenderal</b><span>Menetapkan aturan dan menerbitkan SK.</span></div></li><li>${ikon('pena')}<div><b>Petugas sekretariat</b><span>Mencatat dan memperbarui data. Setiap perubahan tercatat atas nama pengguna.</span></div></li></ul>
        <p class="rql-kaki">Sekretariat Jenderal Dayah Ruhul Qur'ani Meulaboh</p></section>
    </main>`;
    this.formLogin(mode, h); this.putarKata();
  },
  formLogin(mode, h = {}) {
    const k = $('#mkartu'); if (!k) return;
    const email = this._email || '';
    const kelasPesan = s => (s === 'ditolak' || s === 'galat') ? 'bahaya' : 'info';
    const pesan = h.pesan ? `<div class="m-pesan ${kelasPesan(h.status)}" role="alert">${esc(h.pesan)}</div>` : '';
    const judul = {
      sandi: ['', 'Masuk ke SIM-SDM', 'Gunakan akun yang terdaftar di Sekretariat Jenderal.'],
      tautan: ['Tanpa kata sandi', 'Masuk lewat email', 'Tautan masuk sekali pakai dikirim ke email akun Sekjen.'],
      lupa: ['Lupa kata sandi', 'Atur ulang', 'Masukkan email akun. Tautan untuk membuat kata sandi baru akan dikirim.'],
      baru: ['Hampir selesai', 'Kata sandi baru', 'Buat kata sandi baru minimal 8 karakter untuk akun ini.']
    }[mode];
    const ikEmail = '<svg class="ik m-ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
    const fEmail = `<label class="m-fld"><span>Alamat email</span><div class="m-inp">${ikEmail}<input type="email" id="mEmail" autocomplete="username" inputmode="email" placeholder="nama@gmail.com" value="${esc(email)}"></div></label>`;
    const fSandi = (id, lab, ac) => `<label class="m-fld"><span>${lab}</span><div class="m-inp">${ikon('kunci', 'm-ik')}<input type="password" id="${id}" autocomplete="${ac}" placeholder="••••••••"><button type="button" class="m-lihat" data-lihat="${id}" aria-label="Tampilkan kata sandi">Lihat</button></div></label>`;
    const isi = mode === 'sandi'
      ? fEmail + fSandi('mSandi', 'Kata sandi', 'current-password') + `<div class="m-baris"><span class="m-caps" id="mCaps" hidden>Caps Lock aktif</span></div>`
      : mode === 'baru' ? fSandi('mSandi', 'Kata sandi baru', 'new-password') + fSandi('mSandi2', 'Ulangi kata sandi', 'new-password')
      : fEmail;
    const tombol = { sandi: 'Masuk', tautan: 'Kirim tautan masuk', lupa: 'Kirim tautan atur ulang', baru: 'Simpan & masuk' }[mode];
    const alt = ''; // hanya email + kata sandi
    k.innerHTML = `<div class="m-kepala"><h2>${judul[1]}</h2><p>${judul[2]}</p></div>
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
          if (r.status === 'siap') { const buka = this.intro(true); if (buka) await buka.siap; this.lanjut(r); if (buka) buka.selesai(); return; }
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
    const P = D.meta.pengaturan, saya = Store.petugas ? Store.namaSaya : (P.sekjen || 'Sekretaris Jenderal');
    document.body.classList.remove('laci');
    $('#app').innerHTML = `
      <aside class="rqs" id="sisi" aria-label="Menu">${siluetRQ()}
        <a class="rqs-merek" href="#/dashboard">${logoRQ()}<span><b>SIM-SDM</b><small>Dayah Ruhul Qur'ani</small></span></a>
        <button class="rqs-gagang" data-act="sisiAlih" aria-controls="sisi"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9 4.5v15"/><path class="gg-p" d="M16 9.5L13.5 12l2.5 2.5"/></svg></button>
        <button class="rqs-cari" data-act="bukaCari" data-tip="Cari (Ctrl+K)">${ikon('cari')}<span>Cari</span><kbd>Ctrl K</kbd></button>
        <nav>${MENU.map(([g, it]) => `${g ? `<span class="rqs-g">${g}</span>` : ''}${it.map(([k, t]) => `<a class="rqs-a" href="#/${k}" data-nav="${k}" data-tip="${t}">${ikon(k)}<span>${t}</span><em data-lencana="${k}" hidden></em></a>`).join('')}`).join('')}</nav>
        <div class="rqs-cepat"><span class="rqs-g">Tindakan cepat</span><button data-act="tambahSDM">${ikon('sdmTambah')}Tambah SDM</button><button data-act="skBaru">${ikon('skTambah')}Buat SK</button></div>
        <div class="rqs-bawah">
          <a class="rqs-sem" href="#/pemetaan" id="sisiSem"></a>
          <div class="rqs-lain">${UI.tombolTema()}<button data-act="pasangApp" class="ml-pasang">${ikon('unduh')}Pasang</button><button data-act="mulaiTur">${ikon('bintang')}Tur</button></div>
          <div class="rqs-kaki"><a href="#/pengaturan" title="Buka Pengaturan" data-tip="${esc(saya)}">${UI.foto({ nama: saya }, 42)}<span><b>${esc(saya)}</b><small>${Store.petugas ? 'Petugas input' : P.sekjen ? 'Sekretaris Jenderal' : 'Isi nama Sekjen'}</small></span></a>
            <button data-act="keluarAkun" aria-label="Keluar" title="Keluar">${ikon('keluar')}</button></div>
        </div></aside><div class="rqs-tirai" aria-hidden="true"></div>
      <div class="utama">${Store.mode === 'contoh' ? `<div class="pita">Mode pengembangan lokal (tidak tampil di web resmi).</div>` : ''}${modeUji() ? `<a class="pita-uji" href="#/pengaturan"><b>Mode uji coba</b><span>data boleh dihapus</span><span class="pu-ekor">matikan di Pengaturan sebelum dipakai resmi</span></a>` : ''}
        <i class="jalur" aria-hidden="true"></i><main id="isi" tabindex="-1"></main></div>
      <nav class="bnav" aria-label="Menu bawah"><svg class="bn-gel" aria-hidden="true"><defs><linearGradient id="gelGaris" x1="0" x2="1"><stop offset="0" stop-color="#85CED1" stop-opacity="0"/><stop offset=".08" stop-color="#9FE0E4"/><stop offset=".92" stop-color="#9FE0E4"/><stop offset="1" stop-color="#85CED1" stop-opacity="0"/></linearGradient><linearGradient id="gelIsi" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9FE0E4" stop-opacity=".26"/><stop offset="1" stop-color="#9FE0E4" stop-opacity="0"/></linearGradient></defs><path class="gel-isi" fill="url(#gelIsi)"/><path class="gel-garis" fill="none" stroke="url(#gelGaris)"/></svg>${BAWAH.map(([k, t]) => `<a class="bn" href="#/${k}" data-nav="${k}"><span class="bn-ik">${ikon(k)}</span><span>${t}</span></a>`).join('')}<button class="bn" data-act="menuLain" data-nav="lainnya" aria-controls="sisi" aria-expanded="false"><span class="bn-ik">${ikon('lainnya')}</span><span>Lainnya</span></button></nav>`;
    Sisi.tanda();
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
    const isi = $('#isi'); isi.innerHTML = h.html + this.kolofon(); labelTabel(isi); isi.classList.remove('hanya-lihat'); kunciTampilan(isi, nama, param); isi.dataset.hal = this.halKini; this.animasiMasuk(isi);
    const bg = $('.anim-bagan', isi); if (bg && bg.getAnimations) bg.getAnimations({ subtree: true }).forEach(z => { z.playbackRate = 2.6; }); // bagan jabatan: terisi ± 1,5 detik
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
    return `<footer class="hal-kaki"><span class="hk-garis" aria-hidden="true">${logoRQ()}</span><b>Dayah Ruhul Qur'ani Meulaboh</b><span>SIM-SDM · Sekretariat Jenderal · ${t}</span></footer>`;
  },
  /** isi halaman muncul berjenjang (kartu demi kartu), angka menghitung naik */
  animasiMasuk(isi) {
    isi.classList.remove('masuk');
    if (gerakKurang()) return;
    const SEL = '.rqh,.rq-bar,.statgrid,.ros-dua>*,.kal-dua>*,.kartu,.stat,.banner,.tabs,.saring,.hal-kaki,.sdm-grid>*,.sk-grid>*,.sdm-gol>*,.skv-kop,.langkah,.pratinjau,.lpp-grid>*,.tkgrid>*,.lap-grid>*,.angka5>*';
    const semua = [...isi.querySelectorAll(SEL)];
    const daun = semua.filter(e => e.matches('.rqh,.statgrid') || !semua.some(x => x !== e && e.contains(x)));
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
    const n = {
      sdm: [Hitung.aktif().length, '', 'SDM aktif', ''],
      sk: [D.sk.filter(k => k.status === 'draf').length, 'emas', 'SK draf', ' draf'],
      persuratan: [pengingatSurat().length, 'emas', 'hal perlu ditindaklanjuti', '']
    };
    $$('[data-lencana]').forEach(b => { const v = n[b.dataset.lencana]; const ada = v && v[0] > 0;
      b.hidden = !ada; if (ada) { b.textContent = v[0] + v[3]; b.className = v[1]; b.title = `${v[0]} ${v[2]}`; } });
    const s = $('#sisiSem'); if (s) { const kini = Hitung.semester(), isi = PEM_KOL.map(k => Hitung.pem(k, kini.key).length > 0), n = isi.filter(Boolean).length;
      s.innerHTML = `<small>Semester berjalan</small><b>${kini.nama}</b><i>${isi.map(x => `<u class="${x ? 'on' : ''}"></u>`).join('')}</i><small>${n} dari ${isi.length} bagian pemetaan terisi</small>`; }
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
/** Di HP & tablet, "Lainnya" membuka panel kecil dari kanan berisi menu yang belum ada di toolbar; ketuk lagi atau ketuk di luar untuk menutup. */
const laci = buka => {
  const on = document.body.classList.toggle('laci', buka), t = $('.bn[data-act=menuLain]');
  if (t) t.setAttribute('aria-expanded', String(on));
  if (on) $('#sisi').scrollTop = 0;
  Gelombang.ke();
  return on;
};
Aksi.menuLain = () => { laci(); };
document.addEventListener('click', e => {
  if (!document.body.classList.contains('laci') || e.target.closest('[data-act=menuLain]')) return;
  const dalam = e.target.closest('.rqs');
  if (!dalam || e.target.closest('.rqs a, .rqs [data-act]:not([data-act=gantiTema])')) laci(false);
}, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('laci')) laci(false); });
{ // geser ke kanan untuk menutup
  let x0 = null; addEventListener('touchstart', e => { x0 = document.body.classList.contains('laci') ? e.touches[0].clientX : null; }, { passive: true });
  addEventListener('touchend', e => { if (x0 !== null && e.changedTouches[0].clientX - x0 > 50) laci(false); x0 = null; }, { passive: true });
}
Aksi.ayatBerikut = el => {
  UIState.ayatIdx = (UIState.ayatIdx + 1) % AYAT_DASH.length;
  const box = el.closest('.rqh-ayat'); if (!box) return;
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
  const ha = e.target.closest('.rqh-ayat'); if (ha && innerWidth < 700) { ha.classList.toggle('buka'); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  Store._grup = null; // penghapusan dari tindakan baru = kelompok baru di tempat sampah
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
    const a = (document.body.classList.contains('laci') && nav.querySelector('[data-act=menuLain]')) || nav.querySelector('.bn[aria-current]') || nav.querySelector('.bn');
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
// tab bawah langsung menyala saat diketuk (sebelum halaman selesai dimuat)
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

/** Beri nama kolom pada setiap sel, supaya di HP baris tabel tampil sebagai kartu yang terbaca utuh. */
function labelTabel(akar) {
  $$('.tabel', akar).forEach(t => { const kol = $$('thead th', t).map(x => x.textContent.trim()); if (!kol.length) return; t.classList.add('lipat');
    $$('tbody tr', t).forEach(tr => [...tr.children].forEach((td, i) => { if (td.colSpan > 1) td.classList.add('lebar'); else if (kol[i]) td.dataset.l = kol[i]; })); });
}

/* ---------------- sidebar laptop: penuh / jalur ikon ----------------
   Panelnya tidak bergeser: tepi kanannya yang ditarik. Melengkung ke dalam saat mengecil, menggembung saat melebar, lalu bergoyang halus; ikon tetap di tempat. */
const Sisi = {
  get tutup() { return document.body.classList.contains('sisi-tutup'); },
  tanda() { const g = $('.rqs-gagang'); if (!g) return; const t = this.tutup ? 'Lebarkan menu' : 'Kecilkan menu'; g.setAttribute('aria-expanded', !this.tutup); g.setAttribute('aria-label', t); g.dataset.tip = t; g.title = this.tutup ? '' : t + ' (Ctrl+B)'; },
  atur(tutup, gerak = true) {
    if (tutup === this.tutup) return;
    const el = $('#sisi'), g = $('.rqs-gagang'), W = 262, R = 68, H = innerHeight;
    cancelAnimationFrame(this._raf); (this._isi || []).forEach(a => a.cancel()); this._isi = []; this.tip();
    document.body.classList.toggle('sisi-tutup', tutup); this.tanda();
    try { localStorage.setItem('rq-sisi', tutup ? '0' : '1'); } catch (e) { }
    if (!el || !g || !gerak || gerakKurang() || innerWidth < 1000) return;
    el.classList.add('gerak'); document.body.classList.add('sisi-gerak');
    this._isi = $$('.rqs-merek>span,.rqs-cari>span,.rqs-cari kbd,.rqs-g,.rqs-a>span,.rqs-a em,.rqs-cepat button,.rqs-sem,.rqs-lain>*:not(.lentera),.lt-teks,.rqs-kaki a>span:last-child,.rqs-kaki button', el).map((x, i) => x.animate(
      tutup ? [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-16px)' }] : [{ opacity: 0, transform: 'translateX(-22px)' }, { opacity: 1, transform: 'none' }],
      { duration: tutup ? 220 : 400, delay: tutup ? i * 4 : 110 + i * 12, easing: 'cubic-bezier(.2,.8,.2,1)', fill: tutup ? 'forwards' : 'backwards' }));
    const t0 = performance.now(), lama = tutup ? 620 : 720;
    const langkah = kini => {
      const p = Math.min(1, Math.max(0, (kini - t0) / lama)), e = tutup ? (p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2) : 1 - (1 - p) ** 3.4;
      const x = R + (W - R) * (tutup ? 1 - e : e), b = (tutup ? 1 : -1) * 84 * (1 - p) * Math.sin(Math.PI * 1.7 * p);
      const s = Math.max(R - 12, b > 0 ? x : x + b), m = Math.max(R - 12, b > 0 ? x - b : x);
      el.style.clipPath = `path("M0 0H${s}C${s} ${H * .26} ${m} ${H * .28} ${m} ${H / 2}S${s} ${H * .74} ${s} ${H}H0Z")`;
      if (p < 1) { this._raf = requestAnimationFrame(langkah); return; }
      el.style.clipPath = ''; el.classList.remove('gerak'); document.body.classList.remove('sisi-gerak'); this._isi.forEach(a => a.cancel()); this._isi = [];
    };
    langkah(t0);
  },
  /** nama menu di samping ikon saat menu dikecilkan */
  tip(el) {
    let t = $('#sisiTip'); if (!el || !this.tutup || innerWidth < 1000) { if (t) t.hidden = true; return; }
    if (!t) { t = document.createElement('div'); t.id = 'sisiTip'; t.setAttribute('aria-hidden', 'true'); document.body.appendChild(t); }
    const r = el.getBoundingClientRect(); t.textContent = el.dataset.tip; t.style.top = `${r.top + r.height / 2}px`; t.hidden = false;
  }
};
['pointerover', 'focusin'].forEach(n => document.addEventListener(n, e => Sisi.tip(e.target.closest && e.target.closest('.rqs [data-tip]'))));
document.addEventListener('click', () => Sisi.tip(), true);
try { if (localStorage.getItem('rq-sisi') === '0') document.body.classList.add('sisi-tutup'); } catch (e) { }
Aksi.sisiAlih = () => Sisi.atur(!Sisi.tutup);
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b' && innerWidth >= 1000 && $('.rqs-gagang') && !$('.modal-bg')) { e.preventDefault(); Sisi.atur(!Sisi.tutup); } });
