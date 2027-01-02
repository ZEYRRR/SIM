/* Penyimpanan data: Supabase (mode resmi) atau localStorage (mode contoh). */
const KOLEKSI = ['unit', 'sdm', 'pendidikan', 'tugas', 'piket', 'riwayat', 'roster', 'halaqah', 'cabang',
  'musyrif', 'bu', 'kegiatan', 'sk', 'prestasi', 'lomba', 'usulan', 'arsip', 'keputusan', 'log', 'surat', 'rapat', 'peringatan', 'sampah'];
/** lama data terhapus disimpan di tempat sampah */
const HARI_SAMPAH = 30;
const LS_KEY = 'rq-simsdm-v1';

const D = { meta: { pengaturan: {}, aturan: {} } };
KOLEKSI.forEach(k => D[k] = []);

const uid = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const Store = {
  mode: 'contoh', sb: null, user: null, siap: false,
  /** peran akun: 'sekjen' (akses penuh) atau 'petugas' (staf input). Mode lokal = sekjen. */
  peran: 'sekjen', namaAkun: '', skemaLama: false,
  get penuh() { return this.mode !== 'cloud' || this.peran === 'sekjen'; },
  get petugas() { return !this.penuh; },
  get namaSaya() { return this.namaAkun || this.user?.email || 'Sekjen'; },

  get cfg() { return window.RQ_CONFIG || {}; },
  get cloud() { return !!(this.cfg.SUPABASE_URL && this.cfg.SUPABASE_ANON_KEY); },

  async init() {
    if (!this.cloud) {
      // Tanpa Supabase web tidak dipakai. Mode lokal hanya untuk pengembangan di komputer (localhost).
      if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname))
        return { status: 'galat', pesan: 'SIM-SDM belum tersambung ke Supabase. Isi SUPABASE_URL dan SUPABASE_ANON_KEY di js/config.js.' };
      this.mode = 'contoh'; this.muatLokal(); return { status: 'siap' };
    }
    this.mode = 'cloud';
    if (!window.supabase) return { status: 'galat', pesan: 'Pustaka Supabase gagal dimuat. Periksa koneksi internet.' };
    this.sb = window.supabase.createClient(this.cfg.SUPABASE_URL, this.cfg.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' }
    });
    const { data: { session } } = await this.sb.auth.getSession();
    const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.replace(/^#/, ''));
    const galatUrl = q.get('error_description') || h.get('error_description');
    if (galatUrl) return { status: 'login', pesan: App.artiGalat(galatUrl.replace(/\+/g, ' ')) };
    if (!session) return { status: 'login' };
    if (q.get('pulih') === '1') return { status: 'pulih', user: session.user };
    return this.setelahLogin(session.user);
  },

  /** Pemeriksa akses resmi ada di Supabase (fungsi is_sekjen + tabel rq_admin). */
  async setelahLogin(user) {
    this.user = user;
    const { data: boleh, error } = await this.sb.rpc('is_sekjen');
    if (error) return { status: 'galat', pesan: 'Basis data belum disiapkan (fungsi is_sekjen tidak ditemukan). Jalankan supabase/schema.sql di SQL Editor. Rincian: ' + error.message };
    if (!boleh) {
      await this.sb.auth.signOut();
      return { status: 'ditolak', pesan: `Akun ${user.email} belum diberi akses SIM-SDM. Hubungi pengelola agar email ini ditambahkan ke daftar Sekjen di Supabase.` };
    }
    // peran & nama akun (bila schema.sql lama belum diperbarui, dianggap Sekjen seperti sebelumnya)
    const { data: saya, error: e2 } = await this.sb.rpc('rq_saya');
    if (e2) { this.skemaLama = true; this.peran = 'sekjen'; }
    else { const r = (saya || [])[0] || {}; this.peran = r.peran === 'petugas' ? 'petugas' : 'sekjen'; this.namaAkun = r.nama || ''; }
    document.body.classList.toggle('peran-petugas', this.petugas);
    try { await this.muatCloud(); } catch (e) { return { status: 'galat', pesan: 'Gagal memuat data: ' + (e.message || e) }; }
    return { status: 'siap' };
  },
  alamatKembali() { return location.origin + location.pathname; },
  async loginSandi(email, password) { return this.sb.auth.signInWithPassword({ email, password }); },
  async kirimMagicLink(email) {
    return this.sb.auth.signInWithOtp({ email, options: { emailRedirectTo: this.alamatKembali(), shouldCreateUser: false } });
  },
  async lupaSandi(email) { return this.sb.auth.resetPasswordForEmail(email, { redirectTo: this.alamatKembali() + '?pulih=1' }); },
  async gantiSandi(password) { return this.sb.auth.updateUser({ password }); },
  async aksesDaftar() { const { data, error } = await this.sb.rpc('rq_akses_daftar'); if (error) throw error; return data || []; },
  async aksesTambah(email, sandi, nama, peran) {
    const arg = { p_email: email, p_sandi: sandi || null };
    if (!this.skemaLama) Object.assign(arg, { p_nama: nama ?? null, p_peran: peran ?? null });
    const { data, error } = await this.sb.rpc('rq_akses_tambah', arg); if (error) throw error; return data;
  },
  async aksesUbah(email, nama, peran) { const { error } = await this.sb.rpc('rq_akses_ubah', { p_email: email, p_nama: nama ?? null, p_peran: peran ?? null }); if (error) throw error; },
  async aksesCabut(email) { const { error } = await this.sb.rpc('rq_akses_cabut', { p_email: email }); if (error) throw error; },
  async loginGoogle() {
    return this.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: this.alamatKembali(), queryParams: { prompt: 'select_account' } } });
  },
  async keluar() {
    if (this.sb) await this.sb.auth.signOut();
    location.hash = ''; location.reload();
  },

  /* ---------- muat ---------- */
  terapkan(baris) {
    D.meta = { pengaturan: {}, aturan: {} };
    KOLEKSI.forEach(k => D[k] = []);
    baris.forEach(r => {
      if (this.petugas && (r.koleksi === 'peringatan' || (r.koleksi === 'sampah' && r.data.kol === 'peringatan'))) return; // rahasia Sekjen
      if (r.koleksi === 'meta') D.meta[r.id] = r.data;
      else if (D[r.koleksi]) D[r.koleksi].push(r.data);
    });
    Hitung.lengkapiMeta();
  },
  /** Catatan aktivitas yang dimuat ke web: 365 hari terakhir saja (yang lebih lama tetap tersimpan di Supabase). */
  HARI_LOG: 365,
  batasLog() { const d = new Date(); d.setDate(d.getDate() - this.HARI_LOG); return d.toISOString().slice(0, 10); },
  /** ambil semua baris (bertahap 1000) — log lama dilewati */
  async _ambil(kolom) {
    let semua = [], dari = 0; const per = 1000;
    for (;;) {
      const { data, error } = await this.sb.from('rq_data').select(kolom)
        .or(`koleksi.neq.log,updated_at.gte.${this.batasLog()}`)
        .order('koleksi').order('id').range(dari, dari + per - 1);
      if (error) throw error;
      semua = semua.concat(data);
      if (data.length < per) break;
      dari += per;
    }
    return semua;
  },
  async muatCloud() {
    const semua = await this._ambil('koleksi,id,data,updated_at');
    this.kosong = semua.length === 0;
    this.jejak = new Map(semua.map(r => [r.koleksi + '|' + r.id, r.updated_at]));
    this.terapkan(semua);
  },

  /* ---------- sinkron antarperangkat ----------
     Tiap 60 detik (dan saat aplikasi dibuka kembali) web memeriksa cap waktu baris di Supabase.
     Bila ada yang diubah/dihapus dari perangkat lain, data dimuat ulang dan halaman disegarkan,
     sehingga perangkat ini tidak menimpa data baru dengan salinan lama. */
  jejak: new Map(), milikSendiri: new Set(), _versiTulis: 0, _menulis: 0,
  _tandai(kunci) { this._versiTulis++; kunci.forEach(k => this.milikSendiri.add(k)); },
  mulaiSinkron() {
    if (this.mode !== 'cloud' || this._sinkron) return;
    this._sinkron = setInterval(() => this.cekPerubahan(), 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.cekPerubahan(); });
    addEventListener('online', () => this.cekPerubahan());
  },
  /** true bila Sekjen sedang mengisi formulir/jendela — jangan diganggu */
  _sibuk() {
    if (document.querySelector('.modal-bg') || (typeof rapatSibuk === 'function' && rapatSibuk())) return true;
    const a = document.activeElement;
    return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest('.utama'));
  },
  async cekPerubahan() {
    if (this.mode !== 'cloud' || !this.siap || this._cek || document.hidden || !navigator.onLine) return;
    if (this._menulis || this._sibuk()) return;
    this._cek = true;
    const versi = this._versiTulis, sendiri = new Set(this.milikSendiri);
    try {
      const baris = await this._ambil('koleksi,id,updated_at');
      if (versi !== this._versiTulis || this._menulis) return; // ada penyimpanan baru — periksa lagi nanti
      const baru = new Map(baris.map(r => [r.koleksi + '|' + r.id, r.updated_at]));
      let asing = 0;
      baru.forEach((t, k) => { if (this.jejak.get(k) !== t && !sendiri.has(k)) asing++; });
      this.jejak.forEach((t, k) => { if (!baru.has(k) && !sendiri.has(k)) asing++; });
      if (!asing) { this.jejak = baru; sendiri.forEach(k => this.milikSendiri.delete(k)); return; }
      if (this._sibuk()) return;
      await this.muatCloud();
      sendiri.forEach(k => this.milikSendiri.delete(k));
      if (typeof App !== 'undefined') { App.segarkan(); App.lencana && App.lencana(); }
      UI.toast(`Data diperbarui dari perangkat lain (${asing} perubahan)`);
    } catch (e) { console.warn('sinkron', e); }
    finally { this._cek = false; }
  },
  muatLokal() {
    let isi = null;
    try { isi = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { isi = null; }
    if (!isi) isi = DataContoh.buat();
    this.terapkan(this.keBaris(isi));
  },
  simpanLokal: null,
  jadwalSimpanLokal() {
    clearTimeout(this._t);
    this._t = setTimeout(() => {
      try { localStorage.setItem(LS_KEY, JSON.stringify(this.ekspor())); }
      catch (e) { UI.toast('Penyimpanan perangkat penuh. Unduh cadangan.', 'bahaya'); }
    }, 250);
  },

  keBaris(isi) {
    const out = [];
    Object.entries(isi.meta || {}).forEach(([id, data]) => out.push({ koleksi: 'meta', id, data }));
    KOLEKSI.forEach(k => (isi[k] || []).forEach(o => out.push({ koleksi: k, id: o.id, data: o })));
    return out;
  },
  ekspor() {
    const o = { versi: 1, dibuat: new Date().toISOString(), meta: D.meta };
    KOLEKSI.forEach(k => o[k] = D[k]);
    return o;
  },

  /* ---------- tulis ---------- */
  async put(kol, obj) {
    if (kol === 'meta') throw new Error('pakai putMeta');
    if (!obj.id) obj.id = uid(kol.slice(0, 2) + '_');
    obj.diubah = new Date().toISOString(); obj.diubah_oleh = this.namaSaya;
    const arr = D[kol]; const i = arr.findIndex(x => x.id === obj.id);
    if (PEM_KOL.includes(kol) && !obj.sem) obj.sem = i >= 0 ? SEM_AWAL : Hitung.semLihat; // data lama tanpa tanda = semester awal
    const lama = i >= 0 ? arr[i] : null;
    this.jaga(kol, obj, lama);
    if (i >= 0) arr[i] = obj; else arr.push(obj);
    try { await this._tulis([{ koleksi: kol, id: obj.id, data: obj }]); }
    catch (e) { if (i >= 0) arr[i] = lama; else arr.pop(); throw e; }
    return obj;
  },
  /** menolak perubahan pada semester yang sudah dikunci Sekjen (basis data juga menolaknya) */
  jaga(kol, ...L) {
    for (const o of L) { const k = o && Hitung.kunciCatatan(kol, o); if (k) throw new Error(`${Hitung.semKey(k).nama} sudah dikunci, jadi datanya hanya bisa dilihat`); }
  },
  async putMany(kol, list) {
    list.forEach(o => { const a = o.id && D[kol].find(x => x.id === o.id); this.jaga(kol, PEM_KOL.includes(kol) && !o.sem ? { sem: a ? SEM_AWAL : Hitung.semLihat } : o, a); });
    list.forEach(o => { if (!o.id) o.id = uid(kol.slice(0, 2) + '_'); o.diubah = new Date().toISOString(); o.diubah_oleh = this.namaSaya;
      const i = D[kol].findIndex(x => x.id === o.id);
      if (PEM_KOL.includes(kol) && !o.sem) o.sem = i >= 0 ? SEM_AWAL : Hitung.semLihat; if (i >= 0) D[kol][i] = o; else D[kol].push(o); });
    for (let i = 0; i < list.length; i += 400)
      await this._tulis(list.slice(i, i + 400).map(o => ({ koleksi: kol, id: o.id, data: o })));
  },
  async putMeta(id, data) {
    D.meta[id] = data;
    await this._tulis([{ koleksi: 'meta', id, data }]);
  },
  /** Tempat sampah: salinan disimpan DULU, baru datanya dihapus. Penghapusan dari satu tindakan memakai grup yang sama. */
  _grup: null,
  _bungkus(kol, data, lain = {}) {
    this._grup = this._grup || uid('gr_');
    return { id: uid('sm_'), kol, data, judul: judulSampah(kol, data), grup: this._grup, dihapus: new Date().toISOString(), oleh: this.namaSaya, ...lain };
  },
  /** simpan versi lama catatan yang ikut berubah karena penghapusan (mis. nama dicabut dari SK) */
  async sampahUbah(kol, lama, baru) { await this.put('sampah', this._bungkus(kol, lama, { ubah: 1, cap: baru.diubah })); },
  /** hapus banyak sekaligus; isi lama masuk tempat sampah dalam satu grup */
  async delMany(kol, ids) {
    ids = ids.filter(id => D[kol].some(x => x.id === id)); if (!ids.length) return;
    this.jaga(kol, ...D[kol].filter(x => ids.includes(x.id)));
    if (kol !== 'sampah' && kol !== 'log') await this.putMany('sampah', D[kol].filter(x => ids.includes(x.id)).map(o => this._bungkus(kol, o)));
    if (this.mode === 'cloud') {
      this._menulis++;
      try {
        for (let i = 0; i < ids.length; i += 100) {
          const bag = ids.slice(i, i + 100), { error } = await this.sb.from('rq_data').delete().eq('koleksi', kol).in('id', bag);
          if (error) throw error;
          D[kol] = D[kol].filter(x => !bag.includes(x.id)); this._tandai(bag.map(id => kol + '|' + id));
        }
      } finally { this._menulis--; }
    } else { D[kol] = D[kol].filter(x => !ids.includes(x.id)); this.jadwalSimpanLokal(); }
  },
  /** buang isi tempat sampah yang lewat 30 hari */
  async rapikanSampah() {
    const batas = new Date(Date.now() - HARI_SAMPAH * 864e5).toISOString(), lama = D.sampah.filter(x => x.dihapus < batas).map(x => x.id);
    if (lama.length) try { await this.delMany('sampah', lama); } catch (e) { console.warn('sampah', e); }
  },
  /** langsung: tanpa tempat sampah (data turunan/latihan) · data: isi asli bila catatan sempat diubah sebelum dihapus */
  async del(kol, id, { langsung, data } = {}) {
    if (!D[kol].some(x => x.id === id)) return;
    this.jaga(kol, D[kol].find(x => x.id === id));
    const smp = langsung || kol === 'sampah' || kol === 'log' ? null : await this.put('sampah', this._bungkus(kol, data || D[kol].find(x => x.id === id)));
    try { await this._del(kol, id); }
    catch (e) { if (smp) await this._del('sampah', smp.id).catch(() => { }); throw e; }
  },
  async _del(kol, id) {
    const i = D[kol].findIndex(x => x.id === id); if (i < 0) return;
    const lama = D[kol][i];
    D[kol].splice(i, 1);
    if (this.mode === 'cloud') {
      this._menulis++;
      try {
        const { error } = await this.sb.from('rq_data').delete().eq('koleksi', kol).eq('id', id);
        if (error) { D[kol].splice(i, 0, lama); throw error; }
        this._tandai([kol + '|' + id]);
      } finally { this._menulis--; }
    } else this.jadwalSimpanLokal();
  },
  async _tulis(rows) {
    if (this.mode === 'cloud') {
      this._menulis++;
      try {
        const { error } = await this.sb.from('rq_data').upsert(rows, { onConflict: 'koleksi,id' });
        if (error) throw error;
        this._tandai(rows.map(r => r.koleksi + '|' + r.id));
      } finally { this._menulis--; }
    } else this.jadwalSimpanLokal();
  },

  async log(aksi, ket) {
    const o = { id: uid('lg_'), waktu: new Date().toISOString(), aksi, ket: ket || '', oleh: this.namaSaya, peran: this.peran };
    try { await this.put('log', o); } catch (e) { console.warn(e); }
  },

  /* ---------- cadangan ---------- */
  async pulihkan(isi) {
    // semester yang terkunci tidak disentuh; kunci dari cadangan ditulis paling akhir supaya isinya sempat masuk
    const tetap = (kol, o) => !!o && (kol === 'arsip' ? !!o.terkunci : !!Hitung.kunciCatatan(kol, o));
    const kini = new Map(KOLEKSI.flatMap(k => (D[k] || []).filter(o => tetap(k, o)).map(o => [k + '|' + o.id, { koleksi: k, id: o.id, data: o }])));
    const baris = this.keBaris(isi).filter(r => r.koleksi === 'meta' || !(kini.has(r.koleksi + '|' + r.id) || (r.koleksi !== 'arsip' && Hitung.kunciCatatan(r.koleksi, r.data))))
      .sort((a, b) => (a.koleksi === 'arsip') - (b.koleksi === 'arsip'));
    if (this.mode === 'cloud') {
      for (let i = 0; i < baris.length; i += 400) {
        const { error } = await this.sb.from('rq_data').upsert(baris.slice(i, i + 400), { onConflict: 'koleksi,id' });
        if (error) throw error;
      }
      await this.muatCloud();
    } else {
      this.terapkan([...baris, ...kini.values()]);
      localStorage.setItem(LS_KEY, JSON.stringify(this.ekspor()));
    }
  },
  async isiContoh() {
    await this.pulihkan(DataContoh.buat());
  },
  async mulaiKosong() {
    const isi = { meta: { pengaturan: Hitung.pengaturanBawaan(), aturan: Hitung.aturanBawaan() }, unit: DataContoh.unit() };
    await this.pulihkan(isi);
  },
  resetContoh() {
    localStorage.removeItem(LS_KEY);
    this.muatLokal();
  },
  /** Mode uji coba: hapus walau SK sudah terbit / arsip terkunci (dibuka dulu agar lolos pengaman basis data). */
  async hapusPaksa(kol, o) {
    if (!o) return; const data = o;
    if (kol === 'sk' && o.status !== 'draf') o = await this.put('sk', { ...o, status: 'draf' });
    if (kol === 'arsip' && o.terkunci) o = await this.put('arsip', { ...o, terkunci: false, alasan_buka: 'Hapus (mode uji coba)' });
    await this.del(kol, o.id, { data });
  },
  /** Mode uji coba: kosongkan seluruh isi koleksi yang dipilih sekaligus. */
  async kosongkan(kols) {
    if (this.mode === 'cloud') {
      const buka = [];
      if (kols.includes('arsip')) D.arsip.filter(a => a.terkunci).forEach(a => buka.push({ koleksi: 'arsip', id: a.id, data: { ...a, terkunci: false, alasan_buka: 'Kosongkan data (mode uji coba)' } }));
      if (kols.includes('sk')) D.sk.filter(k => k.status !== 'draf').forEach(k => buka.push({ koleksi: 'sk', id: k.id, data: { ...k, status: 'draf' } }));
      for (let i = 0; i < buka.length; i += 400) {
        const { error } = await this.sb.from('rq_data').upsert(buka.slice(i, i + 400), { onConflict: 'koleksi,id' });
        if (error) throw error;
        this._tandai(buka.slice(i, i + 400).map(r => r.koleksi + '|' + r.id));
      }
      const { error } = await this.sb.from('rq_data').delete().in('koleksi', kols);
      if (error) throw error;
      const kunci = []; this.jejak.forEach((t, k) => { if (kols.includes(k.split('|')[0])) kunci.push(k); });
      this._tandai(kunci);
    }
    kols.forEach(k => D[k] = []);
    if (this.mode !== 'cloud') { this.jadwalSimpanLokal(); }
  }
};
/** Selama uji coba bersama Sekjen, data boleh dihapus permanen. Dimatikan dari Pengaturan sebelum dipakai resmi. */
const modeUji = () => D.meta.pengaturan.mode_uji !== false;
