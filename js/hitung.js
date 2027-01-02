/* Semua perhitungan: semester, mandat, JP, kepanitiaan, kesiapan amanah, riwayat. */
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Ahad'];
const JENJANG = ['SMA', 'D3', 'S1', 'S2', 'S3'];
const GOLONGAN = {
  pengasuh: { nama: 'Tenaga Pengasuh', ket: 'Pimpinan, kepala unit, musyrif' },
  kepengasuhan: { nama: 'Tenaga Kepengasuhan', ket: 'Satpam, juru masak, kebersihan, Badan Usaha' },
  pendidik: { nama: 'Tenaga Pendidik', ket: 'Waka, guru, ustadz, pelatih' },
  kependidikan: { nama: 'Tenaga Kependidikan', ket: 'Staf TU, operator, bendahara' }
};
const STATUS_SDM = ['Tetap', 'Tidak Tetap', 'Musiman'];
const TINGKAT = ['E', 'D', 'C', 'B', 'A']; // predikat mandat, dari terendah ke tertinggi
const PEM_KOL = ['roster', 'halaqah', 'cabang', 'musyrif', 'bu']; // pemetaan tugas yang disimpan per semester
const SEM_MULAI = '2023-1'; // pencatatan dimulai tahun ajaran 2023/2024
const SEM_AWAL = '2026-1'; // data pemetaan lama (tanpa kolom sem) dianggap milik Ganjil 2026/2027
const KET_PREDIKAT = { A: 'Sangat tinggi', B: 'Tinggi', C: 'Sedang', D: 'Cukup', E: 'Rendah' };
const PREDIKAT_LAMA = { Pratama: 'E', Madya: 'D', Utama: 'B', Paripurna: 'A' }; // istilah lama -> predikat baru
/* Peta Mandat dihitung dalam JP (jam pelajaran) per bulan, dari tiga sumber mengajar. */
const KAT = {
  madrasah: { nama: 'Madrasah (MA/MTs)', warna: 'var(--k-jadwal,#23696C)' },
  tahfiz: { nama: 'Tahfidz', warna: 'var(--k-jabatan,#85CED1)' },
  lpp: { nama: 'LPP', warna: 'var(--k-panitia,#5B8FCB)' }
};
const PERAN_PANITIA = { ketua: 'Ketua panitia', koord: 'Koordinator/Sekretaris/Bendahara/PJ', anggota: 'Anggota' };
const JENIS_KELUAR = ['Mengundurkan diri', 'Mutasi', 'Pensiun', 'Selesai kontrak', 'Diberhentikan', 'Wafat'];
const TINGKAT_LOMBA = ['Dayah', 'Kabupaten', 'Provinsi', 'Nasional', 'Internasional'];
const HASIL_LOMBA = ['Juara 1', 'Juara 2', 'Juara 3', 'Harapan/finalis', 'Tidak juara', 'Terjadwal'];

const hariIni = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const iso = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const tgl = s => s ? new Date(String(s).length === 10 ? s + 'T00:00:00' : s) : null;
const fmtTgl = (s, pendek) => { const d = tgl(s); if (!d || isNaN(d)) return '–'; return `${d.getDate()} ${pendek ? BULAN[d.getMonth()].slice(0, 3) : BULAN[d.getMonth()]} ${d.getFullYear()}`; };
const bulat = (n, k = 0) => { const f = 10 ** k; return Math.round((+n || 0) * f) / f; };

const Hitung = {
  /* ---------- bawaan ---------- */
  aturanBawaan() {
    return {
      bobot: { kepala: 20, tambahan: 12, binaan: 3, pj_bu: 15, petugas_bu: 8, piket: 8, ketua: 24, koord: 15, anggota: 8 },
      bagi_panitia: 6,
      batas: { d: 50, c: 70, b: 90, a: 115 }, // batas bawah tiap predikat (setara jam/bulan); di bawah D = E
      rumus: 'a', faktor_c: 1.5,
      // JP: 1 JP = 35 menit. Sekali masuk: madrasah 2 JP, tahfidz 3 JP, LPP 2 JP.
      jp: { menit: 35, madrasah: 2, tahfiz: 3, lpp: 2 },
      batas_jp: { d: 24, c: 48, b: 72, a: 96 }, // batas bawah predikat dalam JP/bulan; di bawah D = E
      poin: { ketua: 20, koord: 15, anggota: 10 }, // poin keaktifan kepanitiaan per kegiatan
      syarat: { khidmat: 2, pendidikan: 'S1', tingkat: 'D' }
    };
  },
  pengaturanBawaan() {
    return {
      nama: "Dayah Ruhul Qur'ani Meulaboh", yayasan: 'Yayasan Tibers Meulaboh',
      pimpinan: 'Ustadz Kamil Syafruddin, Lc., Dipl.', jabatan_pimpinan: 'Ketua Pengurus Yayasan Tibers Meulaboh',
      ttd_sk: 'KAMIL SYAFRUDDIN', sekjen: '',
      alamat: 'Meulaboh, Kabupaten Aceh Barat, Aceh', telepon: '', email: '', izin: '',
      npsn_ma: '70045455', npsn_mts: '70044786', kota: 'Aceh Barat',
      cadangan_terakhir: null
    };
  },
  lengkapiMeta() {
    const a = this.aturanBawaan(), A = D.meta.aturan || {};
    // aturan lama (Pratama/Madya/Utama/Paripurna) -> predikat A–E, batas lama tetap dipakai
    if (A.batas && A.batas.a == null && A.batas.paripurna != null) {
      const L = A.batas;
      A.batas = { d: +L.madya, c: Math.round((+L.madya + +L.utama) / 2), b: +L.utama, a: +L.paripurna };
      this.aturanLama = true;
    }
    if (A.syarat && PREDIKAT_LAMA[A.syarat.tingkat]) { A.syarat.tingkat = PREDIKAT_LAMA[A.syarat.tingkat]; this.aturanLama = true; }
    D.meta.aturan = { ...a, ...A, bobot: { ...a.bobot, ...(A.bobot || {}) }, batas: { ...a.batas, ...(A.batas || {}) }, jp: { ...a.jp, ...(A.jp || {}) }, batas_jp: { ...a.batas_jp, ...(A.batas_jp || {}) }, poin: { ...a.poin, ...(A.poin || {}) }, syarat: { ...a.syarat, ...(A.syarat || {}) } };
    D.meta.pengaturan = { ...this.pengaturanBawaan(), ...(D.meta.pengaturan || {}) };
    // nama Sekjen tidak lagi disamarkan: hapus nama samaran lama agar diisi nama asli
    if (/\*/.test(D.meta.pengaturan.sekjen || '')) D.meta.pengaturan.sekjen = '';
  },
  get A() { return D.meta.aturan; },

  /* ---------- semester ---------- */
  semester(d = hariIni()) {
    d = tgl(d) || hariIni();
    const y = d.getFullYear(), m = d.getMonth();
    const ganjil = m >= 6, ta0 = ganjil ? y : y - 1;
    return { key: `${ta0}-${ganjil ? 1 : 2}`, ta: `${ta0}/${ta0 + 1}`, ganjil, nama: `${ganjil ? 'Ganjil' : 'Genap'} ${ta0}/${ta0 + 1}`,
      pendek: `${ganjil ? 'Gj' : 'Gn'} ${String(ta0).slice(2)}/${String(ta0 + 1).slice(2)}`,
      mulai: ganjil ? `${y}-07-01` : `${y}-01-01`, selesai: ganjil ? `${y}-12-31` : `${y}-06-30` };
  },
  semKey(k) { const [t, s] = k.split('-').map(Number); return this.semester(s === 1 ? `${t}-08-01` : `${t + 1}-02-01`); },
  semSebelum(k, n = 1) { let [t, s] = k.split('-').map(Number); for (let i = 0; i < n; i++) { if (s === 2) s = 1; else { s = 2; t--; } } return `${t}-${s}`; },
  daftarSemester(dariTgl, sampaiKey = this.semester().key) {
    const out = []; let k = this.semester(dariTgl).key, aman = 0;
    while (aman++ < 80) { out.push(k); if (k === sampaiKey) break; const [t, s] = k.split('-').map(Number); k = s === 1 ? `${t}-2` : `${t + 1}-1`; }
    return out;
  },
  tahunAjaran(d) { return this.semester(d).ta; },

  /* ---------- pemetaan per semester ----------
     Roster, halaqah, cabang LPP, pengasuhan, dan badan usaha disimpan per semester (kolom "sem", mis. "2026-1").
     Data lama tanpa "sem" dianggap milik SEM_AWAL. semLihat = semester yang sedang dilihat (bawaan: semester berjalan). */
  _semLihat: null,
  get semLihat() { return this._semLihat || this.semester().key; },
  set semLihat(k) { this._semLihat = k && k !== this.semester().key ? k : null; this.reset(); },
  pem(kol, key = this.semLihat) { return (D[kol] || []).filter(x => (x.sem || SEM_AWAL) === key); },
  adaPem(key) { return PEM_KOL.some(k => this.pem(k, key).length); },
  /* ---------- kunci semester ----------
     Aturan ini harus sama dengan fungsi rq_semester di supabase/schema.sql. */
  /** semester pemilik satu catatan: pemetaan dari kolom sem, lainnya dari tanggalnya; '' bila tidak terikat semester */
  semCatatan(kol, o) {
    if (PEM_KOL.includes(kol)) return o.sem || SEM_AWAL;
    if (kol === 'riwayat' && o.jenis === 'jabatan') return ''; // jabatan bisa berjalan lintas tahun
    const t = { sk: () => o.tgl_tetap || o.tgl_acara, surat: () => o.arah === 'masuk' ? o.tgl_terima || o.tanggal : o.tanggal }[kol] || (['rapat', 'peringatan', 'kegiatan', 'lomba', 'prestasi', 'riwayat', 'usulan'].includes(kol) ? () => o.tanggal : null);
    const m = t && /^(\d{4})-(\d{2})/.exec(t() || ''); return m ? +m[2] >= 7 ? `${m[1]}-1` : `${m[1] - 1}-2` : '';
  },
  semTerkunci(key) { return D.arsip.some(a => a.id === key && a.terkunci && a.kunci_isi); },
  /** kunci semester bila catatan ini terkunci, selain itu '' */
  kunciCatatan(kol, o) { const k = this.semCatatan(kol, o); return k && this.semTerkunci(k) ? k : ''; },
  /** semester yang bisa dipilih: dari awal pencatatan sampai semester berikutnya */
  semesterTersedia() {
    const kini = this.semester().key;
    const [t, s] = kini.split('-').map(Number), depan = s === 1 ? `${t}-2` : `${t + 1}-1`;
    return this.daftarSemester(this.semKey(SEM_MULAI).mulai, depan).reverse();
  },

  /* ---------- akses data ---------- */
  sdm(id) { return D.sdm.find(s => s.id === id); },
  aktif() { return D.sdm.filter(s => s.aktif !== false); },
  unit(kode) { return D.unit.find(u => u.id === kode || u.kode === kode); },
  menit(kode, bawaan) { const u = this.unit(kode); return +(u && u.menit) || bawaan; },
  tglMasuk(s) { return s.tgl_masuk || (s.tahun_masuk ? `${s.tahun_masuk}-07-01` : iso(hariIni())); },
  masaKhidmat(s) {
    const akhir = s.aktif === false && s.keluar?.tanggal ? tgl(s.keluar.tanggal) : hariIni();
    return Math.max(0, (akhir - tgl(this.tglMasuk(s))) / (365.25 * 864e5));
  },
  teksKhidmat(s) { const t = this.masaKhidmat(s), th = Math.floor(t), bl = Math.floor((t - th) * 12); return th ? `${th} th ${bl} bln` : `${bl} bln`; },
  pendidikanTertinggi(id) {
    const p = D.pendidikan.filter(x => x.sdm === id).sort((a, b) => JENJANG.indexOf(b.jenjang) - JENJANG.indexOf(a.jenjang));
    return p[0] || null;
  },

  /* ---------- tugas tambahan ---------- */
  statusTugas(t, pada = hariIni()) {
    const s = tgl(t.selesai), m = tgl(t.mulai);
    if (m && m > pada) return { k: 'belum', t: 'Belum mulai' };
    if (s && s < pada) return { k: 'berakhir', t: 'Masa tugas berakhir' };
    if (s && (s - pada) / 864e5 <= 61) return { k: 'segera', t: 'Berakhir < 2 bulan' };
    return { k: 'berjalan', t: 'Berjalan' };
  },
  tugasAktif(id, pada = hariIni()) { return D.tugas.filter(t => t.sdm === id && ['berjalan', 'segera'].includes(this.statusTugas(t, pada).k)); },
  piketAktif(id) { return D.piket.filter(p => p.sdm === id && (!p.sampai || tgl(p.sampai) >= hariIni())); },

  /* ---------- kepanitiaan ---------- */
  peranPanitia(jabatan) {
    const j = String(jabatan || '').toLowerCase();
    if (/wakil/.test(j)) return 'koord';
    if (/^ketua|ketua panitia|ketua umum/.test(j)) return 'ketua';
    if (/koordinator|penanggung jawab|^pj\b|sekretaris|bendahara|pembina|pengarah/.test(j)) return 'koord';
    return 'anggota';
  },
  pimpinanPanitia(jabatan) {
    const j = String(jabatan || '').toLowerCase();
    return this.peranPanitia(jabatan) === 'ketua' || /wakil ketua|koordinator|penanggung jawab|^pj\b/.test(j);
  },
  skBerlaku() { return D.sk.filter(k => k.status === 'terbit' || k.status === 'arsip'); },
  tglSK(k) { return k.tgl_acara || k.tgl_tetap; },
  /** semua kepanitiaan seseorang: dari SK (termasuk yang batal, ditandai) + riwayat lama */
  panitiaSDM(id) {
    const out = [];
    D.sk.filter(k => k.status !== 'draf').forEach(k => (k.susunan || []).forEach(r => {
      if ((r.sdm || []).includes(id)) out.push({ sumber: 'sk', sk: k, nama: k.nama, jabatan: r.jabatan, tanggal: this.tglSK(k), no_sk: k.nomor,
        batal: k.status === 'batal', pimpinan: this.pimpinanPanitia(r.jabatan), peran: this.peranPanitia(r.jabatan), bukti: true });
    }));
    D.riwayat.filter(r => r.sdm === id && r.jenis === 'panitia').forEach(r => out.push({ sumber: 'riwayat', r, nama: r.kegiatan, jabatan: r.jabatan,
      tanggal: r.tanggal, no_sk: r.no_sk, batal: false, pimpinan: this.pimpinanPanitia(r.jabatan), peran: this.peranPanitia(r.jabatan), bukti: !!(r.no_sk || r.bukti), contoh: r.contoh }));
    return out.sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)));
  },

  /* ---------- mandat sekarang (JP per bulan) ---------- */
  /** baris JP: madrasah (1 sel roster = 1 JP/pekan), halaqah tahfidz, cabang LPP. Visit asrama tidak dihitung. */
  jadwal(id, key = this.semLihat) {
    const J = this.A.jp, rows = [];
    const perUnit = {};
    this.pem('roster', key).filter(r => r.guru === id).forEach(r => { const k = r.unit || 'MA'; (perUnit[k] = perUnit[k] || { n: 0, mapel: new Set() }).n++; perUnit[k].mapel.add(r.mapel); });
    Object.entries(perUnit).forEach(([u, v]) => rows.push({ kat: 'madrasah', tugas: `Mengajar ${u === 'MTS' ? 'MTs' : u}`, ket: `${v.n} JP/pekan · ${[...v.mapel].join(', ')}`, jp: v.n * 4 }));
    this.pem('halaqah', key).filter(h => h.pembina === id).forEach(h => { const n = +h.sesi_pekan || 0;
      rows.push({ kat: 'tahfiz', tugas: `Halaqah ${h.nama}`, ket: `${n} kali masuk/pekan × ${J.tahfiz} JP`, jp: n * J.tahfiz * 4 }); });
    this.pem('cabang', key).filter(c => (c.pembina || []).includes(id)).forEach(c => { const n = +c.pertemuan_pekan || 0;
      rows.push({ kat: 'lpp', tugas: `LPP ${c.nama}`, ket: `${n} kali masuk/pekan × ${J.lpp} JP`, jp: n * J.lpp * 4 }); });
    return rows;
  },
  /** amanah yang sedang dipegang (tidak dihitung ke JP, hanya ditampilkan) */
  amanahAktif(id, key = this.semLihat) {
    const out = [];
    D.unit.filter(u => u.kepala === id).forEach(u => out.push('Kepala ' + u.nama));
    this.tugasAktif(id).forEach(t => out.push(t.nama));
    this.pem('musyrif', key).filter(m => m.sdm === id).forEach(m => out.push((m.peran === 'koordinator' ? 'Koordinator asrama ' : 'Musyrif asrama ') + m.asrama));
    this.pem('bu', key).forEach(b => { if (b.pj === id) out.push('PJ ' + b.nama); else if ((b.anggota || []).includes(id)) out.push('Petugas ' + b.nama); });
    this.piketAktif(id).forEach(p => out.push(`Guru piket ${p.unit || ''} (${(p.hari || []).join(', ')})`.replace('  ', ' ')));
    return out;
  },
  mandat(id, key = this.semLihat) {
    const rows = this.jadwal(id, key);
    const per = {}; Object.keys(KAT).forEach(k => per[k] = 0);
    rows.forEach(r => per[r.kat] += r.jp);
    const jpBulan = Object.values(per).reduce((a, b) => a + b, 0);
    const tanpaJP = jpBulan === 0;
    return { rows, per, total: jpBulan, jpBulan, tanpaJP, jamKerjaTetap: tanpaJP, tingkat: this.tingkat(jpBulan),
      jamBulan: jpBulan * this.A.jp.menit / 60, amanah: this.amanahAktif(id, key), sem: key };
  },
  tingkat(n) { const b = this.A.batas_jp; return n >= b.a ? 'A' : n >= b.b ? 'B' : n >= b.c ? 'C' : n >= b.d ? 'D' : 'E'; },
  /** rentang JP/bulan untuk satu predikat, mis. "48–72" */
  rentang(t) { const b = this.A.batas_jp; return { A: `≥ ${b.a}`, B: `${b.b}–${b.a}`, C: `${b.c}–${b.b}`, D: `${b.d}–${b.c}`, E: `< ${b.d}` }[t] || ''; },
  /** keaktifan kepanitiaan dalam satu semester: ketua 20, koordinator/sekretaris/bendahara/PJ 15, anggota 10 */
  panitiaPoin(id, key = this.semLihat) {
    const sm = this.semKey(key), P = this.A.poin;
    const list = this.panitiaSDM(id).filter(p => !p.batal && p.tanggal >= sm.mulai && p.tanggal <= sm.selesai)
      .map(p => ({ ...p, poin: +P[p.peran] || 0 }));
    return { list, n: list.length, poin: list.reduce((a, p) => a + p.poin, 0),
      ketua: list.filter(p => p.peran === 'ketua').length, koord: list.filter(p => p.peran === 'koord').length, anggota: list.filter(p => p.peran === 'anggota').length };
  },
  /** teks singkat untuk profil: "2 kali" atau nama agendanya bila baru sekali */
  teksPanitia(pp) { return pp.n === 0 ? 'Belum terlibat' : pp.n === 1 ? `${pp.list[0].jabatan} · ${pp.list[0].nama}` : `${pp.n} kali terlibat`; },
  _cache: null,
  semuaMandat(key = this.semLihat) {
    this._cache = this._cache || {};
    if (this._cache[key]) return this._cache[key];
    const m = {}; this.aktif().forEach(s => m[s.id] = this.mandat(s.id, key));
    return (this._cache[key] = m);
  },
  reset() { this._cache = null; },

  /* ---------- riwayat per semester ---------- */
  arsip(key) { return D.arsip.find(a => a.id === key); },
  /** JP/bulan satu SDM pada satu semester: arsip terkunci → dihitung dari pemetaan semester itu → arsip lama. */
  nilaiSemester(id, key) {
    const a = this.arsip(key); const r = a && a.data && a.data[id];
    if (!(a && a.terkunci && r) && (this.adaPem(key) || key === this.semester().key)) {
      const m = (this.semuaMandat(key)[id]) || this.mandat(id, key);
      return { total: m.total, jp: m.jpBulan * 6, tingkat: m.tingkat, dariArsip: false };
    }
    if (!r) return null;
    // arsip baru menyimpan JP/bulan (skala 'jp'); arsip lama: JP semester ÷ 6
    const total = r.skala === 'jp' ? +r.total : r.jp != null ? +r.jp / 6 : +r.total || 0;
    return { total, jp: total * 6, tingkat: this.tingkat(total), dariArsip: true };
  },
  seriSemester(id, n = 6) {
    const s = this.sdm(id); const semua = this.daftarSemester(this.tglMasuk(s));
    const pilih = n ? semua.slice(-n) : semua;
    return pilih.map(k => ({ key: k, sem: this.semKey(k), v: this.nilaiSemester(id, k), panitia: this.panitiaSemester(id, k) }));
  },
  panitiaSemester(id, key) {
    const sm = this.semKey(key);
    const list = this.panitiaSDM(id).filter(p => !p.batal && p.tanggal >= sm.mulai && p.tanggal <= sm.selesai);
    return { pimpinan: list.filter(p => p.pimpinan).length, anggota: list.filter(p => !p.pimpinan).length, n: list.length };
  },
  tren(id) {
    const kini = this.semLihat; const v0 = this.nilaiSemester(id, kini);
    const p = [1, 2].map(i => this.nilaiSemester(id, this.semSebelum(kini, i))).filter(Boolean);
    if (!v0 || !p.length) return { arah: 'baru', persen: 0 };
    const rata = p.reduce((a, b) => a + b.total, 0) / p.length;
    if (!rata) return { arah: 'baru', persen: 0 };
    const persen = (v0.total - rata) / rata * 100;
    return { arah: persen > 5 ? 'naik' : persen < -5 ? 'turun' : 'stabil', persen: bulat(persen) };
  },
  trenJP(seri) {
    const v = seri.filter(x => x.v).map(x => x.v.jp); if (v.length < 2) return { t: 'Stabil', p: 0 };
    const a = v[v.length - 1], b = v[v.length - 2]; const p = b ? bulat((a - b) / b * 100) : 0;
    return { t: p > 5 ? 'Meningkat' : p < -5 ? 'Menurun' : 'Stabil', p };
  },

  /* ---------- kesiapan amanah ---------- */
  pernahAmanah(id) {
    const list = [];
    D.tugas.filter(t => t.sdm === id).forEach(t => list.push(t.nama));
    D.unit.filter(u => u.kepala === id).forEach(u => list.push('Kepala ' + u.nama));
    D.musyrif.filter(m => m.sdm === id && m.peran === 'koordinator').forEach(m => list.includes('Koordinator asrama ' + m.asrama) || list.push('Koordinator asrama ' + m.asrama));
    D.bu.filter(b => b.pj === id).forEach(b => list.includes('PJ ' + b.nama) || list.push('PJ ' + b.nama));
    D.riwayat.filter(r => r.sdm === id && r.jenis === 'jabatan').forEach(r => list.push(r.jabatan || r.kegiatan));
    this.panitiaSDM(id).filter(p => !p.batal && p.pimpinan).forEach(p => list.push(`${p.jabatan} ${p.nama}`));
    return list;
  },
  prestasiSDM(id) { return D.prestasi.filter(p => p.sdm === id); },
  kesiapan(id) {
    const s = this.sdm(id), A = this.A, m = this.semuaMandat()[id] || this.mandat(id);
    const pend = this.pendidikanTertinggi(id);
    const syarat = [
      { k: 'khidmat', t: `Masa khidmat ≥ ${A.syarat.khidmat} tahun`, ok: this.masaKhidmat(s) >= A.syarat.khidmat, ket: this.teksKhidmat(s) },
      { k: 'pendidikan', t: `Pendidikan minimal ${A.syarat.pendidikan}`, ok: !!pend && JENJANG.indexOf(pend.jenjang) >= JENJANG.indexOf(A.syarat.pendidikan), ket: pend ? `${pend.jenjang} ${pend.jurusan || ''}` : 'Belum diisi' },
      { k: 'mandat', t: `Predikat mandat minimal ${A.syarat.tingkat}`, ok: m.tanpaJP || TINGKAT.indexOf(m.tingkat) >= TINGKAT.indexOf(A.syarat.tingkat), ket: m.tanpaJP ? 'Tidak mengajar (tanpa JP)' : `${m.tingkat} · ${bulat(m.jpBulan)} JP/bulan` },
      { k: 'amanah', t: 'Pernah memegang amanah', ok: this.pernahAmanah(id).length > 0, ket: this.pernahAmanah(id).slice(0, 2).join('; ') || 'Belum ada' },
      { k: 'prestasi', t: 'Berprestasi / membina santri berprestasi', ok: this.prestasiSDM(id).length > 0, ket: `${this.prestasiSDM(id).length} prestasi` }
    ];
    const skor = syarat.filter(x => x.ok).length;
    const label = skor >= 5 ? 'Siap diamanahkan' : skor === 4 ? 'Hampir siap' : skor === 3 ? 'Berkembang' : 'Perlu waktu';
    const saran = [];
    const kepala = D.unit.some(u => u.kepala === id);
    if (s.status === 'Tidak Tetap' && skor >= 4) saran.push('Dapat diusulkan menjadi SDM Tetap');
    if (s.status === 'Tetap' && skor >= 4 && !kepala) saran.push('Layak tugas tambahan/jabatan');
    if (!m.tanpaJP && m.tingkat === 'E') saran.push('JP masih sedikit (predikat E): dapat diberi kesempatan amanah tambahan');
    if (m.tingkat === 'A') saran.push('JP sudah tinggi (predikat A): amanah baru sebaiknya disertai pelimpahan sebagian tugas');
    const tr = this.tren(id);
    if (tr.arah === 'naik') saran.push(`JP terus meningkat (+${tr.persen}%)`);
    if (tr.arah === 'turun') saran.push('JP menurun, perlu dilihat sebabnya');
    return { syarat, skor, label, saran, kelas: ['perlu', 'perlu', 'perlu', 'kembang', 'hampir', 'siap'][skor] };
  },

  /* ---------- LPP ---------- */
  capaianPembina(id) {
    const satuTahun = new Date(hariIni()); satuTahun.setFullYear(satuTahun.getFullYear() - 1);
    const lomba = D.lomba.filter(l => (l.pembina || []).includes(id)).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal));
    const baru = lomba.filter(l => tgl(l.tanggal) >= satuTahun && l.hasil !== 'Terjadwal');
    const juara = n => lomba.filter(l => l.hasil === 'Juara ' + n).length;
    const berjuara = baru.filter(l => /^Juara/.test(l.hasil));
    const tertinggi = lomba.filter(l => /^Juara/.test(l.hasil)).map(l => TINGKAT_LOMBA.indexOf(l.tingkat)).sort((a, b) => b - a)[0];
    return {
      cabang: this.pem('cabang').filter(c => (c.pembina || []).includes(id)), lomba, j1: juara(1), j2: juara(2), j3: juara(3),
      ikut12: baru.length, santri: baru.reduce((a, l) => a + (+l.jml_santri || 0), 0),
      persen: baru.length ? bulat(berjuara.length / baru.length * 100) : 0,
      tertinggi: tertinggi >= 0 ? TINGKAT_LOMBA[tertinggi] : '–',
      indikator: berjuara.length ? 'Berhasil' : baru.length ? 'Aktif berlomba' : 'Belum ikut lomba',
      perluEvaluasi: lomba.filter(l => ['Tidak juara', 'Harapan/finalis'].includes(l.hasil) && !(l.evaluasi && l.evaluasi.sebab))
    };
  },

  /* ---------- nomor surat ---------- */
  /** Nomor SK: 01.NNN.YTM-RQ/BB/TTTT — "01" tetap, NNN nomor urut (diisi manual), BB bulan & TTTT tahun penetapan. */
  urutSK(k) {
    const n = String(k.nomor || ''), a = n.match(/^01\.(\d+)\.YTM/);
    // nomor format lama (NN.123.YTM-RQ) tidak ikut dihitung; nomor format baru ditandai nomor_v 2 saat terbit
    return a && (k.nomor_v === 2 || a[1] !== '123') ? +a[1] : 0;
  },
  /** Nomor urut diisi manual; kosong bila belum diisi. */
  nomorSK(tanggal, urut) {
    const d = tgl(tanggal) || hariIni(), n = String(urut || '').replace(/\D/g, '');
    return +n ? `01.${n.padStart(3, '0')}.YTM-RQ/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` : '';
  },
  /** nomor urut dari sebuah nomor SK, mis. 01.920.YTM-RQ/12/2026 -> 920 */
  urutDari(nomor) { return (String(nomor || '').match(/^\d+\.(\d+)\./) || [])[1] || ''; },
  /** SK bernomor urut terbesar pada tahun tertentu (patokan saat mengisi manual) */
  skTerakhir(th) {
    return D.sk.filter(k => k.nomor && k.status !== 'draf' && String(k.nomor).endsWith('/' + th)).sort((a, b) => this.urutSK(b) - this.urutSK(a) || String(b.tgl_tetap).localeCompare(a.tgl_tetap))[0];
  },
  nomorUsulan(tanggal) {
    const d = tgl(tanggal) || hariIni(); const th = d.getFullYear();
    const urut = Math.max(0, ...D.usulan.filter(u => u.nomor && u.nomor.endsWith('/' + th)).map(u => parseInt(u.nomor, 10) || 0)) + 1;
    return `${String(urut).padStart(3, '0')}/USL-SDM/RQ/${ROMAWI[d.getMonth()]}/${th}`;
  },
  idRQ(tahun, tambahan = []) {
    const pre = `RQ_${tahun}_`;
    const n = Math.max(0, ...D.sdm.concat(tambahan).filter(s => String(s.idrq || '').startsWith(pre)).map(s => parseInt(s.idrq.slice(pre.length), 10) || 0)) + 1;
    return pre + String(n).padStart(2, '0');
  },

  /* ---------- garis waktu riwayat ---------- */
  peristiwa(id) {
    const s = this.sdm(id), ev = [];
    const add = (tanggal, jenis, judul, ket = '', o = {}) => tanggal && ev.push({ tanggal, jenis, judul, ket, ...o });
    add(this.tglMasuk(s), 'mulai', 'Mulai berkhidmat', s.asal === 'dayah' ? 'Alumni / asal dayah' : 'Dari luar dayah', { bukti: true, contoh: s.contoh });
    (s.status_riwayat || []).forEach(r => add(r.tanggal, 'status', r.status === 'Tetap' ? 'Diangkat menjadi SDM Tetap' : `Status menjadi ${r.status}`, r.ket || '', { bukti: !!r.no_sk, no_sk: r.no_sk, contoh: r.contoh }));
    D.tugas.filter(t => t.sdm === id).forEach(t => {
      add(t.mulai, 'jabatan', `Mulai memegang amanah: ${t.nama}`, t.no_sk ? `SK ${t.no_sk}` : '', { bukti: !!t.no_sk, no_sk: t.no_sk, link: t.bukti, contoh: t.contoh });
      if (t.selesai && tgl(t.selesai) <= hariIni()) add(t.selesai, 'jabatan-selesai', `Selesai memegang amanah: ${t.nama}`, '', { bukti: !!t.no_sk, contoh: t.contoh });
    });
    D.riwayat.filter(r => r.sdm === id && r.jenis !== 'panitia').forEach(r => {
      const jenis = r.jenis === 'jabatan' ? 'jabatan' : r.jenis === 'prestasi' ? 'prestasi' : 'lain';
      add(r.tanggal, jenis, r.jenis === 'jabatan' ? `Memegang amanah: ${r.jabatan || r.kegiatan}` : (r.kegiatan || r.jabatan), [r.ket, r.sampai ? `s.d. ${fmtTgl(r.sampai, 1)}` : ''].filter(Boolean).join(' · '),
        { bukti: !!(r.no_sk || r.bukti), no_sk: r.no_sk, link: r.bukti, contoh: r.contoh, riwayatId: r.id });
    });
    this.panitiaSDM(id).forEach(p => add(p.tanggal, 'panitia', `${p.jabatan} · ${p.nama}`, p.no_sk ? `SK ${p.no_sk}` : '',
      { bukti: p.bukti, no_sk: p.no_sk, batal: p.batal, skId: p.sk?.id, riwayatId: p.r?.id, contoh: p.contoh, pimpinan: p.pimpinan }));
    this.prestasiSDM(id).forEach(p => add(p.tanggal, 'prestasi', p.nama, `${p.jenis === 'santri' ? 'Membina santri' : 'Pribadi'} · ${p.peringkat || ''} ${p.tingkat || ''}`.trim(), { bukti: !!p.bukti, link: p.bukti, contoh: p.contoh }));
    D.pendidikan.filter(p => p.sdm === id && +p.tahun_lulus >= +(s.tahun_masuk || 9999)).forEach(p =>
      add(`${p.tahun_lulus}-08-01`, 'pendidikan', `Menyelesaikan ${p.jenjang} ${p.jurusan || ''}`.trim(), `${p.kampus || ''} · sambil berkhidmat`, { bukti: true, contoh: p.contoh }));
    D.usulan.filter(u => u.sdm === id).forEach(u => add(u.tanggal, 'usulan', `Diusulkan: ${u.amanah}`, `${u.jenis} · ${u.status}`, { bukti: !!u.nomor, no_sk: u.nomor }));
    // naik predikat mandat dari arsip
    let sebelum = null;
    this.daftarSemester(this.tglMasuk(s)).forEach(k => { const v = this.nilaiSemester(id, k); if (!v) return;
      if (sebelum && TINGKAT.indexOf(v.tingkat) > TINGKAT.indexOf(sebelum)) add(this.semKey(k).mulai, 'naik', `Predikat mandat naik ke ${v.tingkat}`, this.semKey(k).nama, { bukti: v.dariArsip });
      sebelum = v.tingkat; });
    if (s.aktif === false && s.keluar) add(s.keluar.tanggal, 'keluar', `Keluar: ${s.keluar.jenis}`, s.keluar.ket || '', { bukti: !!s.keluar.no_sk, no_sk: s.keluar.no_sk });
    return ev.sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)));
  },

  /* ---------- pengingat ---------- */
  pengingat() {
    const out = [], now = hariIni(), kini = this.semester();
    if (!this.adaPem(kini.key)) out.unshift({ jenis: 'tugas', t: `Pemetaan tugas ${kini.nama} belum diisi: JP semester ini masih 0`, go: '#/pemetaan' });
    D.kegiatan.forEach(k => { const d = (tgl(k.tanggal) - now) / 864e5;
      if (d >= 0 && d <= 7) out.push({ jenis: 'kegiatan', t: `${k.nama}: ${d === 0 ? 'hari ini' : d === 1 ? 'besok (H-1)' : 'H-' + d}`, go: '#/kalender' }); });
    D.tugas.forEach(t => { if (this.statusTugas(t).k === 'segera') { const s = this.sdm(t.sdm); if (s && s.aktif !== false) out.push({ jenis: 'tugas', t: `Tugas "${t.nama}" ${s.nama} berakhir ${fmtTgl(t.selesai, 1)}`, go: '#/profil/' + s.id }); } });
    const c = D.meta.pengaturan.cadangan_terakhir;
    if (!c || (now - tgl(c)) / 864e5 > 30) out.push({ jenis: 'cadangan', t: 'Data belum dicadangkan bulan ini', go: '#/pengaturan' });
    return out;
  }
};
