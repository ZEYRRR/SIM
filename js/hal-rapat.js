/* Ruang rapat: persiapan, catatan saat rapat, layar infocus, penutup, dan pengesahan notulen.
   Data tetap di D.rapat; daftar `hasil` dan `waktu` diisi otomatis supaya pencarian, undangan, dan SK tetap bekerja. */
const IKON_RAPAT={cek:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',layar:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',orang:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.7-3.8 3.5-5.6 7-5.6s6.3 1.8 7 5.6"/>',tgl:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',tutup:'<path d="M6 6l12 12M18 6L6 18"/>',mata:'<path d="M3 3l18 18M10.6 6.2A9.6 9.6 0 0 1 12 6c6 0 9 6 9 6a15 15 0 0 1-2.6 3.3M6.4 7.6A14.500 14.500 0 0 0 3 12s3 6 9 6a9 9 0 0 0 4-.9M9.9 9.9a3 3 0 0 0 4.200 4.200"/>',kirim:'<path d="M4 12l16-8-6 16-3-7z"/>',cetak:'<path d="M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z"/>',penuh:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',naik:'<path d="M12 19V5M6 11l6-6 6 6"/>',pena:'<path d="M4 20l1-4L16.500 4.500l3 3L8 19z"/>',kunci:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'};
const JENIS_RAPAT={
'Pimpinan dan lembaga':{
'Rapat Pimpinan':['Arah kebijakan dayah','Evaluasi kinerja unit','Pengangkatan dan pergantian jabatan','Persetujuan program dan anggaran','Peraturan dan tata tertib','Kerja sama dengan pihak luar','Rencana pengembangan dayah','Penyelesaian masalah lintas unit'],
'Rapat Kerja Tahunan':['Laporan pelaksanaan program tahun lalu','Evaluasi capaian sasaran','Penetapan sasaran tahun depan','Program kerja setiap unit','Rancangan anggaran tahunan','Kalender kegiatan dayah','Pembagian tugas dan penanggung jawab','Pengesahan program kerja'],
'Rapat Koordinasi Antar Unit':['Laporan perkembangan setiap unit','Kendala yang melibatkan beberapa unit','Penyelarasan jadwal kegiatan','Pembagian pemakaian ruang dan fasilitas','Alur komunikasi antar unit','Kegiatan bersama terdekat'],
'Rapat Evaluasi Bulanan':['Tindak lanjut keputusan bulan lalu','Evaluasi pelaksanaan program','Evaluasi kehadiran dan kedisiplinan','Capaian yang perlu dipertahankan','Kendala dan penyebabnya','Rencana kerja bulan depan'],
'Rapat Sumber Daya Manusia':['Evaluasi kinerja guru dan tenaga dayah','Kebutuhan dan penerimaan tenaga baru','Pembagian tugas dan jam pelajaran','Pengangkatan, mutasi, dan pemberhentian','Kesejahteraan dan kafalah','Pembinaan dan pelatihan','Izin, cuti, dan kehadiran','Penetapan surat keputusan'],
'Rapat Keuangan':['Laporan pemasukan dan pengeluaran','Realisasi anggaran','Usulan anggaran kegiatan','Iuran dan tunggakan santri','Bantuan, wakaf, dan donasi','Pengadaan barang','Pemeriksaan kas dan bukti transaksi'],
'Rapat Sarana dan Prasarana':['Kondisi bangunan dan fasilitas','Perbaikan yang mendesak','Rencana pembangunan','Pengadaan peralatan','Air, listrik, dan jaringan','Kebersihan dan keamanan lingkungan','Inventaris barang'],
'Rapat Khusus atau Mendesak':['Penjelasan keadaan','Langkah penanganan segera','Pembagian tugas penanganan','Penyampaian informasi ke wali santri','Pencegahan agar tidak terulang']},
'Pendidikan':{
'Rapat Dewan Guru':['Evaluasi kegiatan belajar mengajar','Evaluasi semester','Kehadiran dan kedisiplinan guru','Perkembangan dan masalah santri','Persiapan ujian','Pembagian tugas mengajar','Jadwal piket guru','Kegiatan dayah terdekat'],
'Rapat Kurikulum':['Evaluasi pelaksanaan kurikulum','Penyusunan jadwal pelajaran','Pembagian jam pelajaran','Kitab dan buku ajar','Perangkat mengajar guru','Penyelarasan pelajaran dayah dan madrasah','Kalender pendidikan','Supervisi kelas'],
'Rapat Tahfidz':['Evaluasi capaian hafalan','Pembagian halaqah dan musyrif','Target hafalan setiap kelas','Metode setoran dan murajaah','Santri yang tertinggal target','Persiapan ujian tahfidz','Persiapan wisuda tahfidz','Bacaan dan tahsin'],
'Rapat Persiapan Ujian':['Jadwal ujian','Penyusunan dan pengumpulan naskah soal','Pengawas dan ruang ujian','Syarat peserta ujian','Tata tertib ujian','Pemeriksaan dan pengolahan nilai','Ujian susulan dan perbaikan','Anggaran ujian'],
'Rapat Kenaikan Kelas dan Kelulusan':['Rekap nilai dan kehadiran','Pembacaan syarat kenaikan atau kelulusan','Santri yang perlu dipertimbangkan','Penetapan naik kelas atau lulus','Santri berprestasi','Pembagian rapor atau ijazah','Pemberitahuan kepada wali santri'],
'Rapat Akreditasi dan Pengawasan':['Pembagian tugas setiap standar','Kelengkapan dokumen','Temuan pada penilaian sebelumnya','Persiapan kunjungan','Jadwal pengumpulan berkas','Hasil supervisi atau visitasi'],
'Rapat LPP':['Evaluasi kegiatan pengembangan potensi','Pembagian pembina cabang','Jadwal latihan','Pemilihan peserta lomba','Persiapan lomba','Perlengkapan latihan','Hasil dan prestasi lomba']},
'Santri dan pengasuhan':{
'Rapat Pengasuhan dan Asrama':['Evaluasi kedisiplinan asrama','Jadwal piket asrama','Ibadah dan kegiatan harian','Kebersihan kamar dan lingkungan','Kesehatan santri','Dapur dan konsumsi','Perizinan pulang dan kunjungan','Keamanan asrama'],
'Rapat Pembinaan Santri':['Penyampaian kronologi','Keterangan pihak terkait','Tingkat pelanggaran menurut tata tertib','Bentuk pembinaan atau sanksi','Pendampingan santri','Pemanggilan wali santri','Jadwal pemantauan'],
'Rapat Penerimaan Santri Baru':['Susunan panitia','Kuota dan syarat pendaftaran','Jadwal pendaftaran dan seleksi','Biaya masuk','Brosur dan promosi','Materi dan penguji seleksi','Pengumuman dan daftar ulang','Masa taaruf santri'],
'Rapat Organisasi Santri':['Laporan setiap bagian','Evaluasi program kerja','Pemilihan dan pergantian pengurus','Rencana kegiatan','Tata tertib pengurus','Arahan pembina']},
'Kegiatan dan pihak luar':{
'Rapat Panitia Kegiatan':['Tujuan dan tema kegiatan','Susunan panitia dan pembagian tugas','Waktu dan tempat','Susunan acara','Undangan dan tamu','Anggaran dan sumber dana','Perlengkapan dan konsumsi','Dokumentasi dan publikasi','Persiapan akhir'],
'Rapat Evaluasi Kegiatan':['Laporan setiap seksi','Evaluasi pelaksanaan acara','Laporan keuangan kegiatan','Kendala di lapangan','Saran untuk kegiatan berikutnya','Penyusunan laporan pertanggungjawaban','Pembubaran panitia'],
'Rapat Wali Santri':['Penyampaian program dayah','Perkembangan belajar dan hafalan','Tata tertib dan perizinan','Biaya pendidikan','Masukan wali santri','Kerja sama rumah dan dayah','Pembentukan perwakilan wali'],
'Rapat Kerja Sama':['Perkenalan dan maksud pertemuan','Bentuk kerja sama','Hak dan kewajiban','Jangka waktu','Pembiayaan','Rancangan perjanjian','Narahubung setiap pihak'],
'Rapat Lainnya':['Laporan dan informasi','Evaluasi','Rencana kegiatan','Pembagian tugas']}};
const AGENDA_RAPAT=Object.assign({},...Object.values(JENIS_RAPAT)),SEMUA_AGENDA=[...new Set(Object.values(AGENDA_RAPAT).flat())];
const ACARA_RAPAT=['Pembukaan','Pembacaan ayat suci Al-Qur\'an','Sambutan pimpinan','Pembacaan notulen rapat lalu','Pembahasan agenda','Pembacaan keputusan','Doa dan penutup'];
const CATATAN={
keputusan:{t:'Keputusan',a:'Hal yang sudah disepakati atau ditetapkan rapat.',p:'Tulis satu keputusan yang disepakati',o:'Penanggung jawab',b:'Batas waktu',m:['Rapat menyepakati bahwa ','Rapat menetapkan ','Rapat menyetujui ','Rapat tidak menyetujui ']},
tugas:{t:'Tindak lanjut',a:'Pekerjaan setelah rapat. Wajib ada penanggung jawab dan batas waktu.',p:'Tulis pekerjaan yang harus dilakukan',o:'Penanggung jawab',b:'Batas waktu',m:['Menyusun ','Menyiapkan ','Menyampaikan kepada ','Memeriksa ','Melaporkan hasil ']},
evaluasi:{t:'Evaluasi',a:'Penilaian atas pelaksanaan: apa yang dinilai, hasilnya, dan sebabnya.',p:'Tulis yang dinilai, hasilnya, dan sebabnya',o:'Disampaikan oleh',m:['Sudah berjalan baik: ','Belum tercapai: ','Perlu ditingkatkan: ','Dibanding sebelumnya, ']},
laporan:{t:'Laporan',a:'Data atau perkembangan yang disampaikan kepada peserta.',p:'Tulis pokok laporan atau informasi',o:'Disampaikan oleh',m:['Dilaporkan bahwa ','Sampai saat ini ','Jumlah ']},
kendala:{t:'Kendala',a:'Masalah yang menghambat, beserta penyebabnya bila diketahui.',p:'Tulis masalah dan penyebabnya',o:'Disampaikan oleh',m:['Terkendala oleh ','Belum tersedia ','Kekurangan ','Terlambat karena ']},
usulan:{t:'Usulan',a:'Saran peserta yang belum diputuskan.',p:'Tulis usulan atau saran',o:'Diusulkan oleh',m:['Mengusulkan agar ','Menyarankan ','Mengusulkan perubahan ']},
arahan:{t:'Arahan pimpinan',a:'Petunjuk dari pimpinan yang harus diperhatikan.',p:'Tulis arahan pimpinan',o:'Disampaikan oleh',m:['Pimpinan mengarahkan agar ','Pimpinan mengingatkan ','Pimpinan menegaskan ']},
tunda:{t:'Ditunda',a:'Hal yang belum selesai dan akan dibahas lagi.',p:'Tulis hal yang ditunda dan alasannya',o:'Disiapkan oleh',b:'Dibahas lagi',m:['Ditunda karena ','Menunggu data ','Dibahas kembali pada rapat berikutnya: ']}};
const SIFAT_RAPAT = ['Biasa', 'Terbatas', 'Tertutup'], BENTUK_RAPAT = ['Tatap muka', 'Daring', 'Tatap muka dan daring'], KEHADIRAN = ['Hadir', 'Izin', 'Sakit', 'Tugas luar', 'Tanpa keterangan'],
  CARA_RAPAT = ['Musyawarah mufakat', 'Suara terbanyak', 'Ketetapan pimpinan'], LAMPIRAN_RAPAT = ['Surat undangan', 'Daftar hadir', 'Bahan paparan', 'Laporan unit', 'Foto kegiatan'];
const LANGKAH_RAPAT = [['siap', 'Persiapan'], ['tulis', 'Ruang rapat'], ['layar', 'Layar infocus'], ['tutup', 'Penutup'], ['sah', 'Pengesahan'], ['panduan', 'Panduan']];
const ri = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IKON_RAPAT[k]}</svg>`;
const pukul = x => String(x || '').replace(':', '.');
/** peserta disimpan sebagai id SDM; tamu sebagai nama biasa */
const nmRapat = v => !v ? '' : Hitung.sdm(v) ? nm(v) : v;
const KE_RAPAT = ['Pertama', 'Kedua', 'Ketiga', 'Keempat', 'Kelima', 'Keenam', 'Ketujuh', 'Kedelapan', 'Kesembilan', 'Kesepuluh'], keAgenda = i => 'Agenda ' + (KE_RAPAT[i] || i + 1);
const putusRapat = x => x.j === 'keputusan' || x.j === 'tugas';
const stHadir = (r, o) => (r.st || {})[o] || 'Hadir', yangHadir = r => (r.hadir || []).filter(o => stHadir(r, o) === 'Hadir');
const waktuRapat = r => r.mulai ? `${pukul(r.mulai)} WIB s.d. ${r.selesai ? pukul(r.selesai) + ' WIB' : 'selesai'}` : r.waktu || '';
const urutCatatan = r => (r.p || []).slice().sort((a, b) => a.ag - b.ag);

/** Melengkapi catatan rapat (termasuk rapat lama yang hanya punya daftar hasil) ke bentuk ruang rapat. */
function lengkapiRapat(a) {
  const r = JSON.parse(JSON.stringify(a)), jam = String(r.waktu || '').match(/(\d{1,2})[.:](\d{2})/);
  const o = { jenis: AGENDA_RAPAT[r.nama] ? r.nama : 'Rapat Lainnya', nomor: '', sifat: 'Biasa', bentuk: 'Tatap muka', mulai: jam ? jam[1].padStart(2, '0') + ':' + jam[2] : '', selesai: '', tempat: '', tujuan: '', pimpin: '', notulis: '', susunan: [...ACARA_RAPAT],
    agenda: [], beres: [], kini: 0, hadir: [], tamu: [], st: {}, cara: CARA_RAPAT[0], simpul: '', lanjut: '', lanjutHal: '', lamp: [], status: 'draf', catatan: '', ...r };
  if (!o.p) { o.p = (r.hasil || []).map(t => ({ ag: 0, j: 'keputusan', t, pj: '', b: '', r: 0 })); if (o.p.length && !o.agenda.length) o.agenda = ['Hasil rapat']; }
  return o;
}

/* ---------------- keadaan ruang rapat ---------------- */
const kosongCatatan = j => ({ j, t: '', pj: '', b: '', r: 0 });
const RR = { r: null, hal: 'siap', f: kosongCatatan('keputusan'), ubah: -1, baru: -1, tayang: 'buka', gelap: false, cari: '', kotor: false, versi: 0, jalan: null, tunda: 0, kirim: [], ket: '' };
const kanalRapat = 'BroadcastChannel' in window ? new BroadcastChannel('rq-layar') : null;
const kirimLayar = () => { if (kanalRapat && RR.r) kanalRapat.postMessage({ jenis: 'isi', html: isiLayar(), gelap: RR.gelap }); };
if (kanalRapat) kanalRapat.onmessage = e => { if (e.data && e.data.jenis === 'minta') kirimLayar(); };
const kunciCad = id => 'rq-rapat-' + id;

/* Simpan otomatis: tiap perubahan disalin dulu ke perangkat ini, lalu dikirim ke basis data.
   Bila sinyal putus, dicoba lagi sampai berhasil; salinan perangkat dihapus setelah tersimpan. */
function rapatBerubah() {
  const r = RR.r; RR.kotor = true; RR.versi++;
  try { localStorage.setItem(kunciCad(r.id), JSON.stringify(r)); } catch (e) { /* penuh atau mode privat */ }
  ketSimpan('proses', 'Menyimpan'); clearTimeout(RR.tunda); RR.tunda = setTimeout(simpanRapat, 900);
}
function ketSimpan(k, t) { RR.ket = [k, t]; $$('.rr .simpan').forEach(s => { s.className = 'simpan ' + k; s.textContent = t; }); }
function simpanRapat() {
  clearTimeout(RR.tunda);
  return RR.jalan = (RR.jalan || Promise.resolve()).then(async () => {
    const r = RR.r, v = RR.versi; if (!r || !RR.kotor) return true;
    try {
      if (!await cekRapatLain(r)) return false;
      const o = JSON.parse(JSON.stringify(r)); o.waktu = waktuRapat(o); o.hasil = urutCatatan(o).filter(putusRapat).map(x => x.t);
      try { await Store.put('rapat', o); } finally { if (o.diubah) RR.kirim.push(o.diubah); }
      r.diubah = o.diubah; r.diubah_oleh = o.diubah_oleh; RR.kirim = [o.diubah];
      if (RR.r === r && RR.versi === v) { RR.kotor = false; localStorage.removeItem(kunciCad(r.id)); ketSimpan('', 'Tersimpan ' + jamLayar()); }
      return true;
    } catch (e) {
      console.warn('rapat', e);
      if (RR.r === r) { ketSimpan('luring', navigator.onLine ? 'Belum tersimpan, dicoba lagi' : 'Tidak ada sinyal. Aman di perangkat ini'); RR.tunda = setTimeout(simpanRapat, 12000); }
      if (/Hanya Sekjen|dikunci/.test(e.message || '')) { clearTimeout(RR.tunda); UI.toast(e.message, 'bahaya'); }
      return false;
    }
  });
}
addEventListener('online', () => { if (RR.kotor) simpanRapat(); });
/** Sebelum menimpa, pastikan tidak ada perangkat lain yang lebih dulu mengubah rapat ini. */
async function cekRapatLain(r) {
  if (Store.mode !== 'cloud') return true;
  const { data, error } = await Store.sb.from('rq_data').select('data').eq('koleksi', 'rapat').eq('id', r.id).maybeSingle();
  if (error) throw error;
  const lain = data && data.data; if (!lain || lain.diubah === r.diubah || RR.kirim.includes(lain.diubah)) return true;
  const sah = lain.status === 'sah', v = await UI.modal('Rapat ini diubah di perangkat lain', `<p>${esc(lain.diubah_oleh || 'Petugas lain')} baru saja menyimpan perubahan pada rapat yang sama.${sah ? ' Notulennya sudah disahkan, jadi versi itu yang dipakai.' : ' Pilih versi yang dipakai.'}</p>`,
    { tombol: [...(sah ? [] : [{ t: 'Pakai tulisan saya', kelas: 'sek', nilai: 'saya' }]), { t: 'Pakai versi terbaru', nilai: 'lain' }] });
  if (v === 'saya') return true;
  if (v !== 'lain') throw new Error('belum dipilih');
  const i = D.rapat.findIndex(x => x.id === r.id); if (i >= 0) D.rapat[i] = lain; else D.rapat.push(lain);
  localStorage.removeItem(kunciCad(r.id)); RR.kotor = false; RR.r = lengkapiRapat(lain); ketSimpan('', 'Versi terbaru dipakai'); gambarRapat(); return false;
}
function muatRapat(id) {
  if (RR.r && RR.r.id === id && RR.kotor) return true;
  if (RR.r && RR.r.id !== id && RR.kotor) simpanRapat();
  const a = D.rapat.find(x => x.id === id); if (!a) return false;
  const pindah = !RR.r || RR.r.id !== id; RR.r = lengkapiRapat(a);
  if (pindah) { Object.assign(RR, { f: kosongCatatan('keputusan'), ubah: -1, baru: -1, cari: '', kotor: false, kirim: [], tayang: RR.r.sifat === 'Tertutup' ? 'tutup' : 'buka', ket: '' }); }
  let c = null; try { c = JSON.parse(localStorage.getItem(kunciCad(id)) || 'null'); } catch (e) { c = null; }
  if (c && a.status !== 'sah' && !kunciRapat(a)) { RR.r = lengkapiRapat(c); setTimeout(() => { UI.toast('Catatan yang belum sempat terkirim dipulihkan'); rapatBerubah(); }, 0); }
  return true;
}
/** dipakai Store: jangan muat ulang data saat catatan belum terkirim atau layar sedang penuh */
const rapatSibuk = () => RR.kotor || !!document.fullscreenElement;

/* ---------------- potongan tampilan ---------------- */
const rf = (t, isi, c = '') => `<label class="f ${c}"><span>${t}</span>${isi}</label>`;
const rin = (k, ty = 'text', ph = '') => `<input data-r="${k}" type="${ty}" value="${esc(RR.r[k])}" placeholder="${ph}">`;
const rpil = (k, L) => `<select data-r="${k}">${L.map(x => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}" ${v === RR.r[k] ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`;
const rcip = (t, on, a) => `<button type="button" class="cip" data-a="${a}" data-v="${esc(t)}" aria-pressed="${!!on}">${ri(on ? 'cek' : 'plus')}${esc(t)}</button>`;
const keRapat = k => `#/rapat/${RR.r.id}/${k}`;
const kendaliLayar = l => `<div class="kendali"><span>Yang tampil di infocus</span><div class="seg">${[['buka', 'Pembuka'], ['agenda', 'Agenda ini'], ['semua', 'Semua keputusan'], ['tutup', 'Sembunyikan']].map(([k, t]) => `<button data-a="tayang" data-k="${k}" aria-pressed="${RR.tayang === k}">${t}</button>`).join('')}</div>${l}</div>`;
function barisCatatan(x, n, alat) {
  const i = RR.r.p.indexOf(x), k = CATATAN[x.j];
  return `<li class="${i === RR.baru ? 'baru' : ''}"><span class="no">${n}</span><div><span class="jn j-${x.j}">${k.t}</span><p>${esc(x.t)}</p>${x.pj || x.b || x.r ? `<div class="kt">${x.pj ? `<span>${ri('orang')}${esc(nmRapat(x.pj))}</span>` : ''}${x.b ? `<span>${ri('tgl')}${k.b || 'Batas'} ${fmtTgl(x.b, 1)}</span>` : ''}${x.r ? `<span class="rhs">${ri('mata')}Tidak ditayangkan</span>` : ''}</div>` : ''}</div>${alat ? `<span class="al"><button class="rib" data-a="ubahCat" data-i="${i}" aria-label="Ubah catatan">${ri('pena')}</button><button class="rib hps" data-a="hapus" data-i="${i}" aria-label="Hapus catatan">${ri('tutup')}</button></span>` : ''}</li>`;
}
function kurangRapat(r) {
  const T = r.p.filter(putusRapat), k = [], c = (ok, t, h) => k.push({ ok: !!ok, t, h });
  c(r.nama && r.tanggal && r.mulai && r.tempat, 'Nama, tanggal, waktu, dan tempat', 'siap'); c(r.pimpin, 'Pemimpin rapat', 'siap'); c(r.notulis, 'Notulis', 'siap'); c(r.agenda.length, 'Agenda', 'siap'); c(yangHadir(r).length, 'Kehadiran peserta', 'siap');
  const s = r.agenda.filter((a, i) => !r.p.some(x => x.ag === i)); c(r.agenda.length && !s.length, s.length ? `Belum ada catatan: ${s.join(', ')}` : 'Setiap agenda punya catatan', 'tulis');
  c(T.length, 'Sedikitnya satu keputusan atau tindak lanjut', 'tulis');
  const t = r.p.filter(x => x.j === 'tugas' && (!x.pj || !x.b)).length; c(!t, t ? `${t} tindak lanjut belum lengkap` : 'Tindak lanjut punya penanggung jawab dan batas waktu', 'tulis'); c(r.selesai, 'Waktu selesai', 'tutup');
  return k;
}
const pilihanAgenda = () => (AGENDA_RAPAT[RR.r.jenis] || []).map(a => rcip(a, RR.r.agenda.includes(a), 'agPilih')).join('');
function hasilCariAgenda() {
  const q = RR.cari.trim().toLowerCase(); if (q.length < 2) return '';
  const L = SEMUA_AGENDA.filter(a => a.toLowerCase().includes(q)).slice(0, 12);
  return L.length ? L.map(a => rcip(a, RR.r.agenda.includes(a), 'agPilih')).join('') : '<p class="ket">Tidak ada di pilihan. Tekan Tambah untuk memakai tulisan Anda.</p>';
}
function isiLayar() {
  const R = RR.r, N = esc(R.nama), dayah = "Dayah Ruhul Qur'ani Meulaboh";
  if (RR.tayang === 'tutup') return `<div class="ly-p sembunyi"><div>${logoRQ('lg')}<b>${dayah}</b></div></div>`;
  if (RR.tayang === 'buka') return `<div class="ly-p"><div>${logoRQ('lg')}<b>${dayah}</b><h2>${N}</h2><p>${[esc(R.tempat), hariTgl(R.tanggal)].filter(Boolean).join(', ')}</p></div></div>`;
  const semua = RR.tayang === 'semua', L = urutCatatan(R).filter(x => !x.r && (semua ? putusRapat(x) : x.ag === R.kini)), a0 = Math.max(0, Math.min(R.kini - 1, R.agenda.length - 4));
  const muka = v => { const s = Hitung.sdm(v); return s && s.foto ? `<img class="ft" src="${esc(s.foto)}" alt="">` : `<span class="ft">${esc(nmRapat(v).replace(/^(Tgk\.|Ustadzah|Ustadz|Bapak|Ibu|Saudara)\s+/i, '').split(/[\s,]+/).slice(0, 2).map(w => w[0]).join('').toUpperCase())}</span>`; };
  return `<div class="ly-in"><header class="ly-k"><div class="ly-m">${logoRQ()}<div>Dayah Ruhul Qur'ani<br>Meulaboh</div></div><h1>${N}</h1><div class="ly-j"><span class="jam">${jamLayar()}</span>${hariTgl(R.tanggal)}</div></header>
<section class="ly-i"><div class="ly-h"><span>${semua ? N : keAgenda(R.kini)}</span><h2>${semua ? 'Keputusan rapat' : esc(R.agenda[R.kini] || '')}</h2></div>${L.length ? `<ol class="ly-l">${L.map((x, i) => `<li class="${R.p.indexOf(x) === RR.baru ? 'baru' : ''}"><span class="n">${i + 1}</span><div><span class="lj">${CATATAN[x.j].t}</span><b>${esc(x.t)}</b></div>${x.pj || x.b ? `<div class="pj">${x.pj ? muka(x.pj) : '<span></span>'}<div>${x.pj ? `<strong>${esc(nmRapat(x.pj))}</strong>` : ''}${x.b ? `${x.j === 'tunda' ? 'Dibahas lagi' : 'Batas'} ${fmtTgl(x.b)}` : CATATAN[x.j].o}</div></div>` : ''}</li>`).join('')}</ol><div class="ly-s" hidden></div>` : '<div class="ly-0">Agenda sedang dibahas</div>'}</section>
<ol class="ly-b">${R.agenda.map((a, i) => i < a0 || i > a0 + 3 ? '' : `<li class="${!semua && i === R.kini ? 'kini' : ''}"><i>${R.beres.includes(i) && (semua || i !== R.kini) ? ri('cek') : i + 1}</i><span>${esc(a)}</span></li>`).join('')}</ol></div>`;
}

/* ---------------- enam halaman ---------------- */
const HR = {
  siap() {
    const R = RR.r, op = [['', 'Belum ditentukan'], ...UI.opsiSDM()];
    return `<section class="kartu bg"><h2>Jenis dan identitas</h2><div class="gf">${rf('Jenis rapat', `<select data-r="jenis">${Object.entries(JENIS_RAPAT).map(([g, o]) => `<optgroup label="${g}">${Object.keys(o).map(x => `<option ${x === R.jenis ? 'selected' : ''}>${x}</option>`).join('')}</optgroup>`).join('')}</select>`)}${rf('Nama rapat', rin('nama'), 'l2')}
${rf('Hari dan tanggal', rin('tanggal', 'date'))}${rf('Mulai', rin('mulai', 'time'))}${rf('Tempat', rin('tempat', 'text', 'contoh: Aula Dayah'))}${rf('Sifat rapat', rpil('sifat', SIFAT_RAPAT))}${rf('Bentuk rapat', rpil('bentuk', BENTUK_RAPAT))}${rf('Nomor surat undangan', rin('nomor', 'text', 'Kosongkan bila tidak ada'))}
${rf('Pemimpin rapat', rpil('pimpin', op))}${rf('Notulis', rpil('notulis', op))}${rf('Tujuan rapat', rin('tujuan', 'text', 'Satu kalimat singkat'), 'penuh')}</div>${R.sifat === 'Tertutup' ? '<p class="ket">Rapat tertutup: layar infocus dimulai dalam keadaan tersembunyi.</p>' : ''}</section>
<section class="kartu bg"><h2>Agenda pembahasan</h2><div class="ag2"><div><h3>Pilihan untuk ${esc(R.jenis)}</h3><div class="cips" id="pilAg">${pilihanAgenda()}</div><label class="f rcr"><span>Cari dari ${SEMUA_AGENDA.length} pilihan agenda, atau tulis sendiri</span><div class="tb"><input id="cariAg" value="${esc(RR.cari)}" placeholder="contoh: anggaran"><button type="button" class="btn sek" data-a="agSendiri">Tambah</button></div></label><div class="cips" id="hslAg">${hasilCariAgenda()}</div></div>
<div><h3>Urutan agenda</h3>${R.agenda.length ? `<ol class="ur">${R.agenda.map((a, i) => `<li><i>${i + 1}</i><span>${esc(a)}</span><button class="rib" data-a="naik" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Naikkan ${esc(a)}">${ri('naik')}</button><button class="rib hps" data-a="agHapus" data-i="${i}" aria-label="Hapus ${esc(a)}">${ri('tutup')}</button></li>`).join('')}</ol>` : '<p class="kos">Belum ada agenda yang dipilih.</p>'}</div></div></section>
<section class="kartu bg"><div class="hd-h"><h2>Peserta</h2><b>${R.hadir.length} orang</b></div><h3>Tambah sekaligus</h3><div class="cips">${Object.entries(GOLONGAN).map(([k, g]) => { const L = golRapat(k); return L.length ? `<button type="button" class="cip" data-a="golongan" data-k="${k}" aria-pressed="${L.every(s => R.hadir.includes(s))}">${ri(L.every(s => R.hadir.includes(s)) ? 'cek' : 'plus')}${g.nama} (${L.length})</button>` : ''; }).join('')}<button type="button" class="cip" data-a="peserta">${ri('orang')}Pilih nama</button></div>
${R.hadir.length ? `<div class="psr">${R.hadir.map(s => `<span>${UI.foto(Hitung.sdm(s), 28)}${esc(nmRapat(s))}<button class="rib hps" data-a="lepas" data-v="${esc(s)}" aria-label="Keluarkan ${esc(nmRapat(s))}">${ri('tutup')}</button></span>`).join('')}</div>` : '<p class="ket">Peserta diambil dari Data SDM.</p>'}
${rf('Tamu atau peserta luar, satu nama per baris', `<textarea data-r="tamu" rows="2">${esc(R.tamu.join('\n'))}</textarea>`, 'rcr')}</section>
<section class="kartu bg"><h2>Susunan acara</h2><div class="cips">${ACARA_RAPAT.map(s => rcip(s, R.susunan.includes(s), 'susun')).join('')}</div></section>
<div class="kaki"><p>Semua isian tersimpan sendiri.</p><button class="btn sek" data-act="rpUndangan" data-id="${R.id}">Buat undangan</button><a class="btn es" href="${keRapat('tulis')}">Mulai rapat</a></div>`;
  },
  tulis() {
    const R = RR.r, F = RR.f, k = CATATAN[F.j], b = R.beres.includes(R.kini), L = R.p.filter(x => x.ag === R.kini), orang = [...R.hadir, ...R.tamu];
    if (!R.agenda.length) return `<section class="kartu bg">${UI.kosong('Belum ada agenda', `<a class="btn" href="${keRapat('siap')}">Isi persiapan</a>`, { ket: 'Pilih agenda rapat dulu, baru catatan bisa ditulis.' })}</section>`;
    return `${R.catatan && R.status === 'draf' ? `<div class="ctt atas"><b>Dikembalikan Sekjen:</b> ${esc(R.catatan)}</div>` : ''}${kendaliLayar(`<button class="lihat meja" data-a="jendela">${ri('layar')}Buka di infocus</button>`)}
<div class="ruang"><div class="sisi"><section class="kartu"><h2>Agenda</h2><ol class="rag">${R.agenda.map((a, i) => `<li><button data-a="agenda" data-i="${i}" ${i === R.kini ? 'aria-current="step"' : ''} class="${R.beres.includes(i) && i !== R.kini ? 'beres' : ''}"><i>${R.beres.includes(i) && i !== R.kini ? ri('cek') : i + 1}</i><span>${esc(a)}</span><small>${R.p.filter(x => x.ag === i).length || ''}</small></button></li>`).join('')}</ol><a class="rlnk" href="${keRapat('siap')}">${ri('plus')}Tambah agenda</a></section>
<section class="kartu"><div class="hd-h"><h2>Kehadiran</h2><b>${yangHadir(R).length} dari ${R.hadir.length} hadir</b></div>${R.hadir.length ? `<div class="hd">${R.hadir.map((o, i) => `<label class="${stHadir(R, o) === 'Hadir' ? '' : 'tdk'}">${UI.foto(Hitung.sdm(o), 30)}<span>${esc(nmRapat(o))}</span><select data-h="${i}" aria-label="Kehadiran ${esc(nmRapat(o))}">${KEHADIRAN.map(h => `<option ${h === stHadir(R, o) ? 'selected' : ''}>${h}</option>`).join('')}</select></label>`).join('')}</div><p class="ket dlm">Yang tidak diubah dihitung hadir.</p>` : `<p class="ket dlm">Peserta belum dipilih.</p><a class="rlnk" href="${keRapat('siap')}">${ri('plus')}Pilih peserta</a>`}</section></div>
<section class="kartu bhs"><div class="bhs-h"><div><h2>${esc(R.agenda[R.kini])}</h2><p>Agenda ke-${R.kini + 1} dari ${R.agenda.length}</p></div><button class="btn sek kecil" data-a="beres">${b ? 'Buka lagi' : ri('cek') + 'Selesai dibahas'}</button></div>
<div class="jns" role="group" aria-label="Jenis catatan">${Object.entries(CATATAN).map(([j, x]) => `<button data-a="jenis" data-k="${j}" aria-pressed="${F.j === j}">${x.t}</button>`).join('')}</div><p class="arti">${k.a}</p>
<form class="tulis" id="rrTulis"><textarea id="rrIsi" placeholder="${k.p}" aria-label="${k.p}">${esc(F.t)}</textarea><div class="mulai"><span>Awali dengan</span>${k.m.map(m => `<button type="button" data-a="awal" data-v="${esc(m)}">${esc(m.trim().replace(/[:,]$/, ''))}</button>`).join('')}</div>
<div class="tulis-b"><label class="rpil">${ri('orang')}<select data-f="pj" aria-label="${k.o}"><option value="">${k.o}${F.j === 'tugas' ? ' (wajib)' : ''}</option>${orang.map(o => `<option value="${esc(o)}" ${o === F.pj ? 'selected' : ''}>${esc(nmRapat(o))}</option>`).join('')}</select></label>${k.b ? `<label class="rpil">${ri('tgl')}<span>${k.b}</span><input type="date" data-f="b" value="${F.b}"></label>` : ''}<button type="button" class="mata" data-a="rahasia" aria-pressed="${!!F.r}">${ri('mata')}Jangan tayangkan</button><button class="btn">${RR.ubah >= 0 ? 'Simpan perubahan' : 'Tambah'}</button></div></form><p class="bantu">${RR.ubah >= 0 ? 'Sedang mengubah catatan. <button class="rlnk" data-a="batal">Batal</button>' : 'Baru muncul di infocus setelah ditekan Tambah atau Enter.'}</p>
${L.length ? `<ol class="pt">${L.map((x, i) => barisCatatan(x, i + 1, 1)).join('')}</ol>` : '<p class="kos">Belum ada catatan untuk agenda ini.</p>'}</section></div>
<div class="kaki"><p>Setelah semua agenda selesai, bacakan keputusannya lalu tutup rapat.</p><a class="btn es" href="${keRapat('tutup')}">Tutup rapat</a></div>`;
  },
  layar() {
    return `<div class="ly-bungkus">${kendaliLayar('')}<div class="ly ${RR.gelap ? 'gelap' : ''}" id="rrLy">${isiLayar()}</div><div class="ly-a"><p><span class="meja">Tekan Buka di infocus, geser jendelanya ke layar infocus, lalu tekan Layar penuh di jendela itu. Anda tetap mengetik di sini.</span><span class="tangan">Sambungkan perangkat ini ke infocus, lalu tekan Layar penuh.</span> Catatan bertanda "Jangan tayangkan" tidak muncul.</p><button class="btn sek" data-a="gelapLayar">${RR.gelap ? 'Layar terang' : 'Layar gelap'}</button><button class="btn sek" data-a="penuh">${ri('penuh')}Layar penuh</button><button class="btn meja" data-a="jendela">${ri('layar')}Buka di infocus</button></div></div>`;
  },
  tutup() {
    const R = RR.r, k = kurangRapat(R), n = k.filter(x => !x.ok).length;
    return `<div class="dua"><section class="kartu bg"><h2>Penutup</h2><div class="gf g2">${rf('Waktu selesai', `<div class="tb">${rin('selesai', 'time')}<button type="button" class="btn sek" data-a="sekarang">Sekarang</button></div>`)}${rf('Cara mengambil keputusan', rpil('cara', CARA_RAPAT))}${rf('Kesimpulan rapat', `<textarea data-r="simpul" rows="3" placeholder="Ringkas hasil rapat dalam satu atau dua kalimat">${esc(R.simpul)}</textarea>`, 'penuh')}${rf('Rapat berikutnya', rin('lanjut', 'date'))}${rf('Yang akan dibahas', rin('lanjutHal'))}</div><h3>Lampiran</h3><div class="cips">${LAMPIRAN_RAPAT.map(l => rcip(l, R.lamp.includes(l), 'lamp')).join('')}</div></section>
<section class="kartu bg"><h2>Kelengkapan notulen</h2><ul class="lkp">${k.map(x => `<li class="${x.ok ? 'ok' : ''}"><i>${x.ok ? ri('cek') : ''}</i><span>${esc(x.t)}</span>${x.ok ? '' : `<a class="rlnk" href="${keRapat(x.h)}">Lengkapi</a>`}</li>`).join('')}</ul>${R.status === 'draf' && !kunciRapat(R) ? `<button class="btn es lebar" data-a="ajukan" ${n ? 'disabled' : ''}>${ri('kirim')}Ajukan ke Sekjen</button>${n ? `<p class="ket">Masih ada ${n} bagian yang perlu dilengkapi.</p>` : ''}` : `<a class="btn lebar" href="${keRapat('sah')}">Lihat pengesahan</a>`}</section></div>`;
  },
  sah() {
    const R = RR.r, s = R.status === 'sah', aju = R.status === 'ajukan', T = urutCatatan(R).filter(putusRapat), dl = L => `<dl class="id">${L.filter(x => x[1]).map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;
    const kaki = kunciRapat(R) ? `<p>${s ? `Disahkan oleh ${esc(R.sah_oleh)}, ${fmtTgl(R.sah_tgl)}. ` : ''}Tahun ajaran ini sudah dikunci.</p><a class="btn es" href="#/persuratan/notulen/${R.id}">${ri('cetak')}Cetak notulen</a>` : s ? `<p>Disahkan oleh ${esc(R.sah_oleh)}, ${fmtTgl(R.sah_tgl)}. Isinya terkunci.</p><button class="btn sek" data-a="buka" data-sekjen>${ri('kunci')}Buka kunci</button><a class="btn es" href="#/persuratan/notulen/${R.id}">${ri('cetak')}Cetak notulen</a>`
      : aju ? `<p>${Store.penuh ? 'Setelah disahkan, isi notulen terkunci.' : 'Notulen sudah diajukan. Pengesahan dilakukan oleh Sekjen.'}</p><button class="btn sek" data-a="kembali" data-sekjen>Kembalikan ke notulis</button><button class="btn es" data-a="sahkan" data-sekjen>${ri('cek')}Sahkan notulen</button>` : `<p>Notulen belum diajukan oleh notulis.</p><a class="btn" href="${keRapat('tutup')}">Ke Penutup</a>`;
    return `<section class="kartu rsah"><div class="sah-h">${logoRQ()}<span>Dayah Ruhul Qur'ani Meulaboh</span><hr><h1>Notulen ${esc(R.nama)}</h1>${s ? '' : `<span class="pil peringatan">${aju ? 'Menunggu pengesahan' : 'Belum diajukan'}</span>`}</div>
${babNotulen(R).map(([j, isi]) => `<div class="bab"><h3>${j}</h3>${typeof isi === 'function' ? isi({ dl, daftar: L => `<ol class="sa">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`,
      bahas: L => L.map(([a, c], i) => `<h4>${i + 1}. ${esc(a)}</h4>${c.length ? `<ol class="pt">${c.map((x, n) => barisCatatan(x, n + 1)).join('')}</ol>` : '<p class="ket">Tidak ada catatan.</p>'}`).join(''),
      tabel: () => `<div class="gsr"><table><thead><tr><th>No</th><th>Uraian</th><th>Penanggung jawab</th><th>Batas waktu</th></tr></thead><tbody>${T.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.t)}</td><td>${esc(nmRapat(x.pj)) || '-'}</td><td>${x.b ? fmtTgl(x.b, 1) : '-'}</td></tr>`).join('') || '<tr><td colspan="4">Belum ada</td></tr>'}</tbody></table></div>` }) : ''}</div>`).join('')}
<div class="ttd"><div>Pemimpin rapat<div></div><b>${esc(nmRapat(R.pimpin)) || '-'}</b></div><div>Notulis<div></div><b>${esc(nmRapat(R.notulis)) || '-'}</b></div><div>Sekretaris Jenderal<div>${s ? `<span class="cap ${RR.baru === -2 ? 'baru' : ''}">Disahkan</span>` : ''}</div><b>${s ? fmtTgl(R.sah_tgl) : 'Belum disahkan'}</b></div></div>
<div class="sah-a">${kaki}</div></section>`;
  },
  panduan() {
    const L = [['siap', 'Persiapan', 'Sebelum rapat', 'notulis atau staf', ['Pilih jenis rapat. Pilihan agendanya langsung menyesuaikan.', 'Isi tanggal, waktu, tempat, pemimpin rapat, dan notulis.', 'Pilih agenda dan peserta, lalu atur urutannya.']], ['tulis', 'Ruang rapat', 'Selama rapat', 'notulis', ['Ubah kehadiran peserta yang tidak datang. Yang tidak diubah dihitung hadir.', 'Pilih jenis catatan, tulis satu hal, lalu tekan Tambah.', 'Tekan Selesai dibahas untuk pindah ke agenda berikutnya.']],
      ['layar', 'Layar infocus', 'Sejak peserta masuk', 'notulis', ['Tekan Buka di infocus, lalu geser jendelanya ke layar infocus.', 'Tampilkan Pembuka selama menunggu, lalu Agenda ini saat pembahasan dimulai.', 'Tekan Sembunyikan bila pembicaraan tidak untuk ditampilkan.']], ['tutup', 'Penutup', 'Sebelum rapat bubar', 'notulis dan pemimpin rapat', ['Bacakan semua keputusan kepada peserta.', 'Isi waktu selesai, kesimpulan, dan rapat berikutnya.', 'Lengkapi yang masih kurang, lalu ajukan ke Sekjen.']],
      ['sah', 'Pengesahan', 'Setelah rapat', 'Sekjen', ['Periksa isi notulen.', 'Sahkan, atau kembalikan dengan catatan perbaikan.', 'Notulen yang sudah sah terkunci dan bisa dicetak.']]];
    return `<ol class="lk">${L.map(([h, j, w, o, x], i) => `<li class="kartu"><i>${i + 1}</i><div><h2>${j}</h2><p>${w}, oleh ${o}</p></div><ul>${x.map(y => `<li>${y}</li>`).join('')}</ul><a class="btn sek kecil" href="${keRapat(h)}">Buka</a></li>`).join('')}</ol>
<section class="kartu bg"><h2>Jenis catatan</h2><dl class="id jk">${Object.values(CATATAN).map(k => `<dt>${k.t}</dt><dd>${k.a}</dd>`).join('')}</dl></section>
<section class="kartu bg"><h2>Jenis rapat dan agendanya</h2>${Object.entries(JENIS_RAPAT).map(([g, o]) => `<h3>${g}</h3>${Object.entries(o).map(([n, a]) => `<details><summary>${n}<small>${a.length} agenda</small></summary><p>${a.join(', ')}.</p></details>`).join('')}`).join('')}</section>`;
  }
};
const golRapat = k => Hitung.aktif().filter(s => s.golongan === k).map(s => s.id);

/** Bab A sampai F notulen, dipakai di layar pengesahan dan di berkas cetak supaya isinya selalu sama. */
function babNotulen(R) {
  const tdk = R.hadir.filter(o => stHadir(R, o) !== 'Hadir'), acara = ACARA_RAPAT.filter(x => R.susunan.includes(x));
  return [['Identitas rapat', f => f.dl([['Jenis rapat', R.jenis], ['Hari, tanggal', hariTgl(R.tanggal)], ['Waktu', waktuRapat(R)], ['Tempat', R.tempat], ['Sifat, bentuk', `${R.sifat}, ${R.bentuk.toLowerCase()}`], ['Surat undangan', R.nomor], ['Tujuan', R.tujuan], ['Pemimpin rapat', nmRapat(R.pimpin)], ['Notulis', nmRapat(R.notulis)]])],
    ['Peserta', f => f.dl([['Hadir', `${yangHadir(R).length} dari ${R.hadir.length} orang`], ['Nama', yangHadir(R).map(nmRapat).join('; ')], ['Tidak hadir', tdk.map(o => `${nmRapat(o)} (${stHadir(R, o).toLowerCase()})`).join('; ')], ['Tamu', R.tamu.join('; ')]])],
    ...(acara.length ? [['Susunan acara', f => f.daftar(acara)]] : []),
    ['Pembahasan', f => f.bahas(R.agenda.map((a, i) => [a, R.p.filter(x => x.ag === i)]))],
    ['Keputusan dan tindak lanjut', f => f.tabel()],
    ['Penutup', f => f.dl([['Keputusan diambil', R.cara], ['Kesimpulan', R.simpul], ['Rapat berikutnya', R.lanjut ? hariTgl(R.lanjut) + (R.lanjutHal ? `, membahas ${R.lanjutHal}` : '') : ''], ['Lampiran', R.lamp.join(', ')]])]
  ].map(([j, f], i) => [`${'ABCDEF'[i]}. ${j}`, f]);
}
/** naskah cetak notulen lengkap (rapat lama yang hanya punya daftar hasil tetap memakai bentuk lama) */
function notulenHTML(r) {
  const P = D.meta.pengaturan, R = lengkapiRapat(r), T = urutCatatan(R).filter(putusRapat), s = R.status === 'sah';
  const alat = { dl: tabelKV, daftar: L => `<ol style="margin:4px 0 10px;padding-left:22px">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`,
    bahas: L => L.map(([a, c], i) => `<p style="margin:8px 0 3px;break-after:avoid"><b>${i + 1}. ${esc(a)}</b></p>${c.length ? `<ul style="margin:0 0 6px;padding-left:36px">${c.map(x => `<li style="margin-bottom:3px;text-align:justify"><b>${CATATAN[x.j].t}:</b> ${esc(x.t)}${x.pj || x.b ? ` <i>(${[x.pj && nmRapat(x.pj), x.b && `${(CATATAN[x.j].b || 'Batas').toLowerCase()} ${fmtTgl(x.b)}`].filter(Boolean).map(esc).join(', ')})</i>` : ''}</li>`).join('')}</ul>` : '<p style="margin:0 0 6px 18px">Tidak ada catatan.</p>'}`).join(''),
    tabel: () => `<table class="tb"><thead><tr><th style="width:6%">No</th><th>Uraian</th><th style="width:28%">Penanggung jawab</th><th style="width:20%">Batas waktu</th></tr></thead><tbody>${T.map((x, i) => `<tr style="break-inside:avoid"><td class="tengah">${i + 1}</td><td>${esc(x.t)}</td><td>${esc(nmRapat(x.pj)) || '-'}</td><td>${x.b ? fmtTgl(x.b) : '-'}</td></tr>`).join('') || '<tr><td colspan="4">Belum ada</td></tr>'}</tbody></table>` };
  const nama = x => `<div class="sp"></div><b class="garis">${esc(x) || '...................................'}</b>`;
  const draf = s ? '' : `<div class="air" style="position:fixed;top:42%;left:0;right:0;text-align:center;font:700 72pt 'Source Sans 3',sans-serif;color:rgba(0,0,0,.07);transform:rotate(-20deg);pointer-events:none">DRAF</div>`;
  return Cetak.dok(`Notulen · ${R.nama} ${R.tanggal}`, `<section class="hal">${draf}${Cetak.kop()}<div class="tengah" style="margin:4px 0 12px"><b style="font-size:13.5pt">NOTULEN ${esc(R.nama).toUpperCase()}</b></div>
    ${babNotulen(R).map(([j, f]) => `<div class="sub" style="break-after:avoid">${j}</div>${f(alat)}`).join('')}
    <div class="ttd2"><div>&nbsp;<br>Pemimpin rapat,${nama(nmRapat(R.pimpin))}</div><div>${esc(P.kota)}, ${fmtTgl(R.tanggal)}<br>Notulis,${nama(nmRapat(R.notulis))}</div></div>
    <div class="ttd2" style="justify-content:center"><div class="tengah">${s ? `Disahkan, ${fmtTgl(R.sah_tgl)}` : 'Mengesahkan'}<br>Sekretaris Jenderal,${nama(P.sekjen)}</div></div></section>`);
}

/* ---------------- halaman dan tindakan ---------------- */
Hal.rapat = (id, hal = 'siap') => {
  if (!muatRapat(id)) return { judul: 'Rapat', menu: 'persuratan', html: UI.kosong('Rapat tidak ditemukan.', '<a class="btn sek kecil" href="#/persuratan/rapat">Kembali ke daftar</a>') };
  RR.hal = HR[hal] ? hal : 'siap';
  return { judul: RR.r.nama, menu: 'persuratan', html: `<div class="rr">${kulitRapat()}</div>`, setelah: pasangRapat };
};
function kulitRapat() {
  const R = RR.r, kn = LANGKAH_RAPAT.findIndex(x => x[0] === RR.hal), [kk, kt] = RR.ket || ['', 'Tersimpan otomatis'];
  return `<section class="kep"><div class="kep-a">${logoRQ()}<div><span>Dayah Ruhul Qur'ani Meulaboh</span><h1>${esc(R.nama)}</h1><p>${[hariTgl(R.tanggal), waktuRapat(R) && 'pukul ' + waktuRapat(R), esc(R.tempat)].filter(Boolean).join(', ')}</p></div></div>
<div class="kep-b"><a class="kep-k" href="#/persuratan/rapat/${R.id}">${ikon('kiri', 'kecil')} Ringkasan rapat</a><span class="simpan ${kk}" role="status">${kunciRapat(R) ? 'Terkunci, hanya bisa dilihat' : R.status === 'sah' ? 'Sudah disahkan dan terkunci' : kt}</span></div></section>
<nav class="lgk" aria-label="Langkah rapat">${LANGKAH_RAPAT.map(([k, t], i) => `<a href="${keRapat(k)}" ${i === kn ? 'aria-current="step"' : ''}>${i < 5 ? `<i>${i + 1}</i>` : ''}${t}</a>`).join('')}</nav><div class="rr-isi">${HR[RR.hal]()}</div>`;
}
function pasangRapat() {
  muatLayar($('#rrLy')); kirimLayar(); RR.baru = -1;
  [['.rr .rag', '.rr .rag [aria-current]'], ['.rr .lgk', '.rr .lgk [aria-current]']].forEach(([w, k]) => { const a = $(w), b = $(k); if (a && b && a.scrollWidth > a.clientWidth) a.scrollLeft += b.getBoundingClientRect().left - a.getBoundingClientRect().left - 12; });
}
function gambarRapat(fokus) {
  const a = $('.rr'); if (!a) return kirimLayar();
  a.innerHTML = kulitRapat(); pasangRapat();
  if (fokus) { const t = $('#rrIsi'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
}
const kunciRapat = r => Hitung.kunciCatatan('rapat', r), rapatTerkunci = () => (RR.r.status === 'sah' || kunciRapat(RR.r)) && (UI.toast(kunciRapat(RR.r) ? 'Tahun ajaran ini sudah dikunci' : 'Notulen sudah disahkan dan terkunci', 'peringatan'), true);
const ubahRapat = fokus => { rapatBerubah(); gambarRapat(fokus); };
function tambahCatatan() {
  if (rapatTerkunci()) return; const F = RR.f, R = RR.r, t = F.t.trim(), b = CATATAN[F.j].b ? F.b : '';
  if (!t) return $('#rrIsi').focus();
  if (F.j === 'tugas' && (!F.pj || !b)) return UI.toast('Tindak lanjut perlu penanggung jawab dan batas waktu', 'peringatan');
  const x = { ag: R.kini, j: F.j, t, pj: F.pj, b, r: F.r ? 1 : 0 };
  if (RR.ubah >= 0) { x.ag = R.p[RR.ubah].ag; R.p[RR.ubah] = x; RR.baru = RR.ubah; RR.ubah = -1; } else { R.p.push(x); RR.baru = R.p.length - 1; }
  if (RR.tayang === 'buka') RR.tayang = 'agenda';
  RR.f = kosongCatatan(F.j); ubahRapat(1);
}
function agendaBuang(i) {
  const R = RR.r; if (R.p.some(x => x.ag === i)) return UI.toast('Agenda ini sudah punya catatan, jadi tidak bisa dihapus', 'peringatan');
  R.agenda.splice(i, 1); R.p.forEach(x => { if (x.ag > i) x.ag--; }); R.beres = R.beres.filter(x => x !== i).map(x => x > i ? x - 1 : x);
  if (R.kini > i) R.kini--; R.kini = Math.max(0, Math.min(R.kini, R.agenda.length - 1)); ubahRapat();
}
function gantiJenisRapat(v) {
  const R = RR.r, l = R.jenis; R.jenis = v; if (!R.nama.trim() || R.nama === l) R.nama = v;
  if (v === 'Rapat Pembinaan Santri') { R.sifat = 'Tertutup'; RR.tayang = 'tutup'; }
}
/** pindah status (diajukan, disahkan, dibuka): baru berlaku setelah benar-benar tersimpan */
async function statusNotulen(isi, log, pesan, ke) {
  const lama = JSON.parse(JSON.stringify(RR.r)), id = lama.id; Object.assign(RR.r, isi); rapatBerubah();
  if (!await simpanRapat()) {
    if (RR.r.id === id && RR.kotor) { clearTimeout(RR.tunda); ['status', 'catatan', 'sah_oleh', 'sah_tgl'].forEach(k => { RR.r[k] = lama[k]; }); rapatBerubah(); gambarRapat(); UI.toast('Belum berhasil. Periksa sinyal lalu coba lagi.', 'bahaya'); }
    return false;
  }
  await Store.log(log, lama.nama); UI.toast(pesan); App.lencana();
  if (ke && RR.hal !== ke) location.hash = `#/rapat/${id}/${ke}`; else gambarRapat();
  return true;
}
const balikPilih = (L, v) => L.includes(v) ? L.filter(x => x !== v) : [...L, v];
const AR = {
  tayang: e => { RR.tayang = e.dataset.k; gambarRapat(); }, gelapLayar: () => { RR.gelap = !RR.gelap; gambarRapat(); },
  jendela: () => { const w = window.open('layar.html', 'rqLayar', 'popup,width=1280,height=720'); if (!w) return UI.toast('Izinkan jendela baru (pop-up) untuk web ini, lalu tekan lagi', 'peringatan'); w.focus(); setTimeout(kirimLayar, 600); },
  penuh: () => { const l = $('#rrLy'), g = () => UI.toast('Layar penuh tidak tersedia di peramban ini', 'peringatan'); if (!l.requestFullscreen) return g(); l.requestFullscreen().then(() => setTimeout(() => muatLayar(l), 200)).catch(g); },
  agenda: e => { RR.r.kini = +e.dataset.i; RR.ubah = -1; if (RR.tayang === 'buka') RR.tayang = 'agenda'; gambarRapat(); },
  beres: () => { if (rapatTerkunci()) return; const R = RR.r, i = R.kini; if (R.beres.includes(i)) R.beres = R.beres.filter(x => x !== i); else { R.beres.push(i); if (i < R.agenda.length - 1) R.kini++; } ubahRapat(); },
  jenis: e => { RR.f.j = e.dataset.k; gambarRapat(1); }, batal: () => { RR.ubah = -1; RR.f = kosongCatatan('keputusan'); gambarRapat(); },
  awal: e => { const v = e.dataset.v, F = RR.f, l = Object.values(CATATAN).flatMap(k => k.m).find(m => F.t.startsWith(m)); F.t = v + (l ? F.t.slice(l.length) : F.t); const t = $('#rrIsi'); t.value = F.t; t.focus(); t.setSelectionRange(t.value.length, t.value.length); },
  rahasia: e => { RR.f.r = RR.f.r ? 0 : 1; e.setAttribute('aria-pressed', !!RR.f.r); },
  hapus: async e => { if (rapatTerkunci()) return; const x = RR.r.p[+e.dataset.i]; if (!await UI.konfirmasi('Hapus catatan', `<b>${esc(x.t)}</b>`, 'Hapus', 1)) return; RR.r.p = RR.r.p.filter(y => y !== x); RR.ubah = -1; ubahRapat(); },
  ubahCat: e => { if (rapatTerkunci()) return; RR.ubah = +e.dataset.i; RR.f = { ...RR.r.p[RR.ubah] }; gambarRapat(1); $('#rrTulis').scrollIntoView({ block: 'center' }); },
  agPilih: e => { if (rapatTerkunci()) return; const v = e.dataset.v, i = RR.r.agenda.indexOf(v); if (i >= 0) return agendaBuang(i); RR.r.agenda.push(v); ubahRapat(); }, agHapus: e => { if (!rapatTerkunci()) agendaBuang(+e.dataset.i); },
  agSendiri: () => { if (rapatTerkunci()) return; const v = RR.cari.trim(); if (!v) return $('#cariAg').focus(); const t = v[0].toUpperCase() + v.slice(1); if (!RR.r.agenda.includes(t)) RR.r.agenda.push(t); RR.cari = ''; ubahRapat(); },
  naik: e => { if (rapatTerkunci()) return; const R = RR.r, i = +e.dataset.i, s = x => x === i ? i - 1 : x === i - 1 ? i : x; [R.agenda[i - 1], R.agenda[i]] = [R.agenda[i], R.agenda[i - 1]]; R.p.forEach(x => { x.ag = s(x.ag); }); R.beres = R.beres.map(s); R.kini = s(R.kini); ubahRapat(); },
  susun: e => { if (rapatTerkunci()) return; RR.r.susunan = balikPilih(RR.r.susunan, e.dataset.v); ubahRapat(); }, lamp: e => { if (rapatTerkunci()) return; RR.r.lamp = balikPilih(RR.r.lamp, e.dataset.v); ubahRapat(); },
  golongan: e => { if (rapatTerkunci()) return; const R = RR.r, L = golRapat(e.dataset.k), semua = L.every(s => R.hadir.includes(s)); R.hadir = semua ? R.hadir.filter(s => !L.includes(s) || s === R.pimpin || s === R.notulis) : [...new Set([...R.hadir, ...L])]; ubahRapat(); },
  lepas: e => { if (rapatTerkunci()) return; RR.r.hadir = RR.r.hadir.filter(s => s !== e.dataset.v); ubahRapat(); },
  peserta: async () => { if (rapatTerkunci()) return; const v = await UI.form('Peserta rapat', [{ k: 'hadir', t: 'Centang yang diundang', tipe: 'multi', opsi: UI.opsiSDM() }], RR.r, { lebar: 'lebar', simpan: 'Pakai' }); if (v) { RR.r.hadir = v.hadir; ubahRapat(); } },
  sekarang: () => { if (rapatTerkunci()) return; RR.r.selesai = new Date().toTimeString().slice(0, 5); ubahRapat(); },
  ajukan: () => kurangRapat(RR.r).every(x => x.ok) && statusNotulen({ status: 'ajukan', catatan: '' }, 'Ajukan notulen', 'Notulen diajukan ke Sekjen', 'sah'),
  sahkan: async () => { if (!Store.penuh) return; const r = RR.r; if (await statusNotulen({ status: 'sah', sah_oleh: Store.namaSaya, sah_tgl: iso(hariIni()) }, 'Sahkan notulen', 'Notulen disahkan') && RR.r === r) { RR.baru = -2; gambarRapat(); $('.rr .ttd')?.scrollIntoView({ block: 'center' }); } },
  buka: async () => { if (Store.penuh && await UI.konfirmasi('Buka kunci notulen', 'Isi notulen bisa diubah lagi dan perlu disahkan ulang.', 'Buka kunci')) statusNotulen({ status: 'ajukan', sah_oleh: '', sah_tgl: '' }, 'Buka kunci notulen', 'Kunci dibuka'); },
  kembali: async () => { if (!Store.penuh) return; const v = await UI.form('Kembalikan ke notulis', [{ k: 'c', t: 'Yang perlu diperbaiki', tipe: 'area', baris: 3, wajib: 1 }], {}, { simpan: 'Kembalikan' }); if (v) statusNotulen({ status: 'draf', catatan: v.c }, 'Kembalikan notulen', 'Dikembalikan ke notulis', 'tulis'); }
};
document.addEventListener('click', e => { const b = e.target.closest('.rr [data-a]'); if (b && !b.disabled) { if (b.tagName !== 'A') e.preventDefault(); AR[b.dataset.a](b); } });
document.addEventListener('submit', e => { if (e.target.id === 'rrTulis') { e.preventDefault(); tambahCatatan(); } });
document.addEventListener('input', e => {
  const t = e.target; if (!t.closest('.rr')) return;
  if (t.id === 'rrIsi') RR.f.t = t.value;
  else if (t.id === 'cariAg') { RR.cari = t.value; $('#hslAg').innerHTML = hasilCariAgenda(); }
  else if (t.dataset.r && t.tagName !== 'SELECT' && RR.r.status !== 'sah' && !kunciRapat(RR.r)) { RR.r[t.dataset.r] = t.dataset.r === 'tamu' ? t.value.split('\n').map(x => x.trim()).filter(Boolean) : t.value; rapatBerubah(); }
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset, R = RR.r; if (!t.closest('.rr')) return;
  if (d.f) { RR.f[d.f] = t.value; return; }
  if (!d.r && d.h === undefined) return;
  if (rapatTerkunci()) return gambarRapat();
  if (d.h !== undefined) { R.st[R.hadir[+d.h]] = t.value; $('.rr .sisi .hd-h b').textContent = `${yangHadir(R).length} dari ${R.hadir.length} hadir`; t.closest('label').classList.toggle('tdk', t.value !== 'Hadir'); return rapatBerubah(); }
  if (t.tagName !== 'SELECT') { if (/^(tanggal|mulai|selesai|nama|tempat)$/.test(d.r)) setTimeout(() => { if (!$('.rr :focus')) gambarRapat(); }, 0); return; }
  if (d.r === 'jenis') gantiJenisRapat(t.value); else R[d.r] = t.value;
  if (d.r === 'sifat') RR.tayang = t.value === 'Tertutup' ? 'tutup' : 'buka';
  if ((d.r === 'pimpin' || d.r === 'notulis') && t.value && !R.hadir.includes(t.value)) R.hadir.push(t.value);
  ubahRapat();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing) return;
  if (e.target.id === 'rrIsi' && !e.shiftKey) { e.preventDefault(); tambahCatatan(); } else if (e.target.id === 'cariAg') { e.preventDefault(); AR.agSendiri(); }
});
document.addEventListener('fullscreenchange', () => setTimeout(() => muatLayar($('#rrLy')), 150));

/** rapat baru: cukup jenis, tanggal, dan jam; sisanya diisi di Persiapan */
Aksi.rpTambah = async () => {
  const v = await UI.form('Rapat baru', [{ k: 'jenis', t: 'Jenis rapat', tipe: 'pilih', opsi: Object.keys(AGENDA_RAPAT), lebar: 'penuh' }, { k: 'tanggal', t: 'Tanggal', tipe: 'tanggal', wajib: 1 }, { k: 'mulai', t: 'Mulai pukul', ph: 'contoh: 14.00' }], { jenis: 'Rapat Dewan Guru', tanggal: iso(hariIni()) }, { simpan: 'Lanjut' });
  if (!v) return; const o = lengkapiRapat({ nama: v.jenis, jenis: v.jenis, tanggal: v.tanggal, waktu: v.mulai || '', hasil: [], sifat: v.jenis === 'Rapat Pembinaan Santri' ? 'Tertutup' : 'Biasa' }); o.waktu = waktuRapat(o);
  if (await prSimpan('rapat', o, 'Rapat dibuat', 'Tambah rapat')) { location.hash = `#/rapat/${o.id}/siap`; App.lencana(); }
};
