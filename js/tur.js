/* Tur pengenalan aplikasi: menyorot bagian penting satu per satu. Bisa dilewati kapan saja.
   Otomatis muncul sekali per akun saat pertama kali masuk; bisa diulang dari Pengaturan → Tampilan. */
const Tur = {
  kunci() { return 'rq-tur-selesai:' + String(Store.user?.email || 'lokal').toLowerCase(); },
  sudah() { try { return !!localStorage.getItem(this.kunci()); } catch (e) { return true; } },
  tandai() { try { localStorage.setItem(this.kunci(), new Date().toISOString()); } catch (e) { } },
  hp() { return innerWidth < 900; },

  langkah() {
    const ptg = Store.petugas, hp = this.hp();
    const nama = ptg ? Store.namaSaya : (D.meta.pengaturan.sekjen || 'Sekjen');
    return [
      { judul: `Ahlan wa sahlan, ${nama}`, ikon: 'dashboard',
        isi: `Selamat datang di <b>SIM-SDM Dayah Ruhul Qur'ani</b>. Tur singkat ini (±1 menit) mengenalkan bagian-bagian penting aplikasi.${ptg ? ' Anda masuk sebagai <b>Petugas input</b>.' : ''}` },
      { rute: '#/dashboard', sel: hp ? '.bnav' : '.rqs nav', judul: 'Menu utama',
        isi: hp ? 'Menu utama ada di bawah layar. Menu lain (Pemetaan, Kalender, Persuratan, Laporan, Pengaturan) ada di panel kecil, dibuka dari tombol <b>Lainnya</b>.'
          : 'Semua halaman ada di menu kiri: Dashboard, data sumber daya, Laporan, dan Pengaturan. Angka kecil menandakan ada yang perlu diperhatikan.' },
      { rute: '#/dashboard', sel: '#isi > .tabs', judul: 'Dashboard',
        isi: '<b>Ringkasan</b> kondisi SDM hari ini, <b>Peta Mandat</b> (JP, kepanitiaan, masa kerja, bagan jabatan), dan <b>Kesiapan Amanah</b>.' },
      { rute: '#/sdm', sel: '#isi [data-act=tambahSDM]', judul: 'Data SDM',
        isi: 'Tambah ustadz/ustadzah dan tenaga kependidikan di sini. Ketuk kartu seseorang untuk membuka profil lengkap: identitas, pendidikan, riwayat, prestasi.' },
      { rute: '#/pemetaan', sel: '#isi .tabs', judul: 'Pemetaan Tugas',
        isi: 'Isi roster MA/MTs, halaqah tahfidz, cabang LPP, pengasuhan, dan badan usaha. <b>Semua JP dihitung dari sini</b>, jadi jaga agar sesuai kenyataan.' },
      { rute: '#/sk', sel: '#isi [data-act=skBaru]', judul: 'SK Kepanitiaan',
        isi: ptg ? 'Susun <b>draf SK</b> dalam 3 langkah: identitas, susunan panitia, periksa. Penerbitan SK dilakukan oleh Sekjen.'
          : 'Susun SK dalam 3 langkah lalu <b>Terbitkan</b>. Nomor urutnya diketik sendiri, dan panitia langsung masuk ke poin kepanitiaan.' },
      { rute: '#/persuratan', sel: '#isi .tabs', judul: 'Persuratan',
        isi: 'Catat surat masuk dan teruskan ke yang menangani, buat surat keluar dari Data SDM, serta jalankan rapat: undangan, daftar hadir, layar infocus, dan notulen.' },
      { rute: '#/dashboard/peta', sel: '.peta-bag', judul: 'Peta Mandat',
        isi: 'Empat bagian: <b>JP mengajar</b> dengan predikat A–E, <b>poin kepanitiaan</b>, <b>masa kerja</b>, dan <b>bagan jabatan</b> dayah.' },
      { rute: '#/laporan', sel: '.lap-grid', judul: 'Laporan',
        isi: 'Rekap JP, profil, dan riwayat SDM berkop resmi. Cetak langsung atau simpan sebagai PDF.' },
      { rute: '#/pengaturan', sel: ptg ? '.peran-k' : '.tpl', judul: ptg ? 'Akun Anda' : 'Impor Excel & cadangan',
        isi: ptg ? 'Di sini tertulis apa saja yang dapat Anda kerjakan. Impor Excel dan cadangan data juga ada di halaman ini.'
          : 'Unduh <b>template Excel</b>, isi data asli, lalu impor. Di halaman ini juga ada cadangan data, aturan JP, dan pengelolaan akun.' },
      { rute: '#/pengaturan', sel: hp ? '.bn[data-act=menuLain]' : '.rqs-lain', judul: 'Tema & keluar',
        isi: hp ? 'Ketuk <b>Lainnya</b> untuk membuka menu samping: semua halaman, mode terang/gelap, pasang aplikasi, dan keluar. Ketuk lagi atau ketuk di luar untuk menutup.'
          : 'Ganti mode terang/gelap dan keluar dari akun lewat tombol di bawah menu.' },
      { rute: '#/dashboard', judul: 'Siap digunakan', ikon: 'bintang', akhir: 1,
        isi: 'Tur selesai. Tur dapat diulang kapan saja dari <b>Pengaturan → Tampilan → Tur aplikasi</b>. Panduan lengkap tersedia dalam berkas PDF dari Sekjen.' }
    ];
  },

  /** dipanggil setelah masuk: tampilkan tur sekali per akun */
  otomatis(coba = 0) {
    if (this.aktif || this.sudah()) return;
    if (document.querySelector('.modal-bg, .intro') || document.hidden) { if (coba < 20) setTimeout(() => this.otomatis(coba + 1), 1500); return; }
    this.mulai();
  },

  mulai() {
    if (this.aktif) return;
    Sisi.atur(false, false);
    this.L = this.langkah(); this.i = 0; this.aktif = true;
    this.el = document.createElement('div');
    this.el.className = 'tur'; this.el.setAttribute('role', 'dialog'); this.el.setAttribute('aria-modal', 'true'); this.el.setAttribute('aria-label', 'Tur aplikasi');
    this.el.innerHTML = `<div class="tur-lubang"></div><div class="tur-kartu" tabindex="-1"></div>`;
    document.body.appendChild(this.el);
    this._atur = () => this.posisi();
    this._kunci = e => {
      if (e.key === 'Escape') { e.stopPropagation(); this.tutup(); }
      else if (e.key === 'ArrowRight') this.ke(this.i + 1);
      else if (e.key === 'ArrowLeft') this.ke(this.i - 1);
    };
    addEventListener('resize', this._atur); addEventListener('scroll', this._atur, true); addEventListener('keydown', this._kunci, true);
    this.el.addEventListener('click', e => {
      const b = e.target.closest('[data-tur]'); if (!b) return;
      const a = b.dataset.tur;
      if (a === 'lewati' || a === 'selesai') this.tutup(); else if (a === 'lanjut') this.ke(this.i + 1); else if (a === 'kembali') this.ke(this.i - 1);
    });
    this.ke(0);
  },

  async ke(n) {
    if (!this.aktif || n < 0) return;
    if (n >= this.L.length) return this.tutup();
    const no = ++this._no; this.i = n; const s = this.L[n];
    this.el.classList.add('pindah');
    if (s.rute && location.hash !== s.rute) { location.hash = s.rute; await new Promise(r => setTimeout(r, 420)); }
    if (no !== this._no) return;
    let t = s.sel ? [...document.querySelectorAll(s.sel)].find(x => x.offsetParent || getComputedStyle(x).position === 'fixed') : null;
    if (t) { t.scrollIntoView({ block: t.getBoundingClientRect().height > innerHeight * .4 ? 'start' : 'center', inline: 'nearest', behavior: 'instant' }); await new Promise(r => setTimeout(r, 60)); }
    this.target = t;
    const kartu = this.el.querySelector('.tur-kartu'), akhir = n === this.L.length - 1;
    kartu.innerHTML = `${!t ? `<span class="tur-ik">${ikon(s.ikon || 'dashboard')}</span>` : ''}
      <small class="tur-no">${n === 0 ? 'Tur aplikasi' : `Langkah ${n} dari ${this.L.length - 2}`}</small>
      <h3>${s.judul}</h3><p>${s.isi}</p>
      <div class="tur-titik">${this.L.map((_, k) => `<i class="${k === n ? 'ini' : k < n ? 'lewat' : ''}"></i>`).join('')}</div>
      <div class="tur-aksi">${akhir ? '' : `<button class="lnk" data-tur="lewati">Lewati tur</button>`}<span class="grow"></span>
        ${n > 0 && !akhir ? `<button class="btn sek kecil" data-tur="kembali">‹ Kembali</button>` : ''}
        <button class="btn kecil ${akhir ? 'emas' : ''}" data-tur="${akhir ? 'selesai' : 'lanjut'}">${n === 0 ? 'Mulai tur ›' : akhir ? 'Mulai bekerja' : 'Lanjut ›'}</button></div>`;
    this.el.classList.toggle('tengah', !t);
    this.posisi();
    this.el.classList.remove('pindah');
    kartu.focus({ preventScroll: true });
  },

  posisi() {
    if (!this.aktif) return;
    const lub = this.el.querySelector('.tur-lubang'), k = this.el.querySelector('.tur-kartu'), t = this.target;
    const vw = innerWidth, vh = innerHeight, m = 12;
    if (!t || !t.isConnected) {
      Object.assign(lub.style, { left: vw / 2 + 'px', top: vh / 2 + 'px', width: '0px', height: '0px' });
      Object.assign(k.style, { left: Math.max(m, (vw - k.offsetWidth) / 2) + 'px', top: Math.max(m, (vh - k.offsetHeight) / 2) + 'px' });
      return;
    }
    const r = t.getBoundingClientRect(), p = 6, w = k.offsetWidth, h = k.offsetHeight, bawah = this.hp() ? 80 : 0;
    const L = Math.max(4, r.left - p), T = Math.max(4, r.top - p), R = Math.min(vw - 4, r.right + p);
    let B = Math.min(vh - 4, r.bottom + p);
    // bagian yang terlalu tinggi: sorot bagian atasnya saja agar kartu muat di bawahnya
    if (vh - B < h + m * 2 && T < h + m * 2 && vw - R < w + m * 2) B = Math.max(T + 48, vh - h - m * 2 - bawah);
    Object.assign(lub.style, { left: L + 'px', top: T + 'px', width: Math.max(0, R - L) + 'px', height: Math.max(0, B - T) + 'px' });
    let x, y;
    if (vh - B >= h + m * 2) y = B + m;                    // di bawah sorotan
    else if (T >= h + m * 2) y = T - h - m;                // di atas sorotan
    else if (vw - R >= w + m * 2) { x = R + m; y = Math.min(Math.max(m, r.top), vh - h - m); } // di kanan
    else y = Math.max(m, vh - h - m - bawah);
    if (x == null) x = Math.min(Math.max(m, r.left + r.width / 2 - w / 2), vw - w - m);
    Object.assign(k.style, { left: x + 'px', top: y + 'px' });
  },

  tutup() {
    if (!this.aktif) return;
    this.aktif = false; this._no++; this.tandai();
    removeEventListener('resize', this._atur); removeEventListener('scroll', this._atur, true); removeEventListener('keydown', this._kunci, true);
    const el = this.el; el.classList.add('pergi'); setTimeout(() => el.remove(), 250);
    if (location.hash !== '#/dashboard') location.hash = '#/dashboard';
  },
  _no: 0
};
Aksi.mulaiTur = () => Tur.mulai();
