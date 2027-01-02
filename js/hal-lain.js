/* Laporan · Pengaturan */
Hal.laporan = () => {
  const aktif = D.sdm.slice().sort((a, b) => a.nama.localeCompare(b.nama));
  const html = `${UI.hero('Laporan', 'Dokumen resmi berkop', { ayat: 'dashboard' })}
  ${UI.pilihSem()}
  <div class="lap-grid">
    <section class="kartu lap"><h2>Rekap JP & kepanitiaan</h2><p class="small muted">Seluruh SDM, <b>${Hitung.semKey(Hitung.semLihat).nama}</b>.</p><button class="btn" data-act="unduhRekap">${ikon('cetak', 'kecil')} Buka rekap</button></section>
    <section class="kartu lap"><h2>Rekap kinerja</h2><p class="small muted">JP, predikat, dan poin panitia dari waktu ke waktu.</p>
      <div class="aksi-baris"><select id="lapRentang" aria-label="Rentang">${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${n === 2 ? 'selected' : ''}>${n} tahun terakhir</option>`).join('')}</select>
        <select id="lapMode" aria-label="Tampilan"><option value="sem">Per semester</option><option value="ta">Per tahun ajaran</option></select></div>
      <button class="btn" data-act="unduhKinerja">${ikon('cetak', 'kecil')} Buka rekap</button></section>
    <section class="kartu lap"><h2>Profil SDM</h2><p class="small muted">Untuk lampiran usulan.</p>
      <select id="lapSDM">${aktif.map(s => `<option value="${s.id}">${esc(s.nama)}${s.aktif === false ? ' (keluar)' : ''}</option>`).join('')}</select>
      <div class="aksi-baris"><button class="btn sek" data-act="lapProfil">Profil ringkas</button><button class="btn" data-act="lapRiwayat">Riwayat lengkap</button></div></section>
  </div>
  <section class="kartu"><div class="kartu-h"><h2>Surat usulan amanah</h2><button class="btn sek kecil" data-act="cetakDaftarUsulan">${ikon('cetak', 'kecil')} Daftar surat</button></div>
    <div class="tabel-wrap"><table class="tabel"><thead><tr><th>Nomor</th><th>Tanggal</th><th>Nama</th><th>Usulan</th><th>Status</th><th></th></tr></thead><tbody>
    ${D.usulan.slice().sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)).map(u => `<tr><td class="mono small">${esc(u.nomor || '–')}</td><td class="small">${fmtTgl(u.tanggal, 1)}</td><td>${UI.namaLink(u.sdm)}</td><td>${esc(u.amanah)}<small class="blok muted">${esc(u.jenis)}</small></td><td>${statusUsulan(u)}</td>
      <td class="ka"><button class="lnk" data-act="cetakUsulan" data-id="${u.id}">Cetak</button> <button class="lnk" data-act="kelolaUsulan" data-id="${u.id}">Kelola</button></td></tr>`).join('') || `<tr><td colspan="6">${UI.kosong('Belum ada surat usulan', '<a class="btn sek kecil" href="#/dashboard/kesiapan">Buka Kesiapan Amanah</a>', { ikon: 'laporan', ket: 'Surat dibuat dari tombol Usulkan pada halaman Kesiapan Amanah.' })}</td></tr>`}
    </tbody></table></div></section>`;
  return { judul: 'Laporan', html };
};
Aksi.unduhKinerja = () => Cetak.rekapKinerja(+$('#lapRentang').value, $('#lapMode').value);
Aksi.alihTenang = () => {
  let on = false; try { on = localStorage.getItem('rq-tenang') !== '1'; localStorage.setItem('rq-tenang', on ? '1' : '0'); } catch (e) { }
  document.documentElement.classList.toggle('tenang', on); UI.toast(on ? 'Animasi dikurangi di perangkat ini' : 'Animasi kembali normal'); App.segarkan();
};
Aksi.lapProfil = () => Cetak.riwayat($('#lapSDM').value, true);
Aksi.lapRiwayat = () => Cetak.riwayat($('#lapSDM').value);
Aksi.cetakDaftarUsulan = () => Cetak.daftarUsulan();
Aksi.cetakUsulan = el => Cetak.usulan(el.dataset.id);


/* ---------------- Pengaturan ---------------- */
Hal.pengaturan = () => {
  const P = D.meta.pengaturan, A = Hitung.A;
  const log = D.log.slice().sort((a, b) => String(b.waktu).localeCompare(a.waktu)).slice(0, 80);
  const contoh = KOLEKSI.reduce((n, k) => n + D[k].filter(x => x.contoh).length, 0);
  const uji = modeUji(), jml = KOLEKSI.filter(k => k !== 'unit' && k !== 'keputusan' && k !== 'sampah').reduce((n, k) => n + D[k].length, 0);
  const html = `${UI.hero('Pengaturan', 'Identitas, aturan, cadangan, dan akun', { ayat: 'sk', })}
  ${Store.petugas ? `<section class="kartu peran-k"><div class="kartu-h"><h2>Akun Anda</h2>${UI.pil('Petugas input', 'info')}</div>
    <p class="small">Masuk sebagai <b>${esc(Store.namaSaya)}</b>${Store.namaAkun && Store.user?.email ? ` (${esc(Store.user.email)})` : ''}. Petugas dapat <b>menambah, mengubah, dan menghapus</b> data SDM, pemetaan tugas, kegiatan, prestasi, lomba, dan draf SK, serta impor Excel.</p>
    <p class="small muted">Yang tetap dilakukan Sekjen: menerbitkan/membatalkan SK, aturan JP & predikat, usulan amanah, mengunci tahun ajaran, identitas lembaga, pulihkan cadangan, dan pengelolaan akun. Setiap perubahan Anda tercatat atas nama Anda.</p></section>` : ''}
  <section class="kartu uji-k ${uji ? 'nyala' : ''}" data-sekjen><div class="kartu-h"><h2>Mode uji coba</h2><span class="pil ${uji ? 'peringatan' : 'ok'}">${uji ? 'Aktif' : 'Mati · mode resmi'}</span></div>
    ${uji ? `<p class="small">Semua data, termasuk SK terbit, <b>boleh dihapus permanen</b>. Tersimpan <b>${jml}</b> catatan.</p>
    <div class="aksi-baris"><button class="btn sek bahaya" data-act="ujiKosongkan">${ikon('tutup', 'kecil')} Kosongkan semua data</button><button class="btn sek" data-act="ujiIsiContoh">Isi data contoh</button><button class="btn" data-act="ujiAlih">Matikan uji coba</button></div>
    <p class="small muted">Pengaturan, unit, bagan jabatan, dan akun tidak ikut terhapus.</p>`
    : `<p class="small">Riwayat SDM tetap tersimpan dan SK terbit hanya bisa dibatalkan.</p><div class="aksi-baris"><button class="btn sek" data-act="ujiAlih">Nyalakan lagi mode uji coba</button></div>`}</section>
  <div class="grid2">
  <section class="kartu"><div class="kartu-h"><h2>Identitas & kop</h2><button class="btn kecil" data-act="ubahIdentitasLembaga">Ubah</button></div>
    <dl class="dl"><dt>Lembaga</dt><dd>${esc(P.nama)}</dd><dt>Yayasan</dt><dd>${esc(P.yayasan)}</dd><dt>Pimpinan</dt><dd>${esc(P.pimpinan)}<small class="blok muted">${esc(P.jabatan_pimpinan)} · TTD SK: ${esc(P.ttd_sk)}</small></dd>
      <dt>Sekjen</dt><dd>${P.sekjen ? esc(P.sekjen) : '<span class="pil peringatan">belum diisi</span> <button class="lnk" data-act="ubahIdentitasLembaga">Isi sekarang</button>'}</dd><dt>NPSN</dt><dd>MA ${esc(P.npsn_ma)} · MTs ${esc(P.npsn_mts)}</dd><dt>Alamat</dt><dd>${esc(P.alamat || '–')}</dd>
      <dt>Kontak</dt><dd>${esc(P.telepon || '–')} · ${esc(P.email || '–')}</dd><dt>Izin operasional</dt><dd>${esc(P.izin || '–')}</dd><dt>Kop surat</dt><dd>NSP ${esc(P.kop_nsp || KOP_SURAT.kop_nsp)}<small class="blok muted">${esc(P.kop_hp || KOP_SURAT.kop_hp)} · ${esc(P.kop_email || KOP_SURAT.kop_email)}</small></dd></dl></section>
  <section class="kartu"><h2>Aturan JP & amanah</h2>
    <dl class="dl"><dt>1 JP</dt><dd>${A.jp.menit} menit</dd><dt>Sekali masuk</dt><dd>Madrasah ${A.jp.madrasah}, tahfidz ${A.jp.tahfiz}, LPP ${A.jp.lpp} JP</dd><dt>JP per bulan</dt><dd>A ≥ ${A.batas_jp.a}, B ≥ ${A.batas_jp.b}, C ≥ ${A.batas_jp.c}, D ≥ ${A.batas_jp.d}</dd><dt>Poin panitia</dt><dd>Pimpinan ${A.poin.ketua}, koordinator ${A.poin.koord}, anggota ${A.poin.anggota}</dd><dt>Syarat amanah</dt><dd>${A.syarat.khidmat} tahun, ${A.syarat.pendidikan}, predikat ${A.syarat.tingkat}</dd></dl>
    <div class="aksi-baris"><button class="btn sek" data-act="aturMandat">JP, batas & poin</button><button class="btn sek" data-act="aturSyarat">Syarat kesiapan</button></div>
    <h3 class="sub">Status sistem</h3>
    <p class="small">${Store.mode === 'cloud' ? `Tersambung ke Supabase sebagai <b>${esc(Store.user?.email || '')}</b>.` : 'Mode pengembangan lokal.'}</p>
    ${contoh ? `<div class="banner peringatan small"><span>Masih ada ${contoh} catatan data contoh lama di basis data. <button class="lnk bahaya" data-act="hapusContoh">Hapus semua data contoh</button></span></div>` : ''}</section>
  </div>
  <div class="grid2">
  <section class="kartu"><h2>Cadangan data</h2>
    <p class="small">Terakhir dicadangkan: <b>${P.cadangan_terakhir ? fmtTgl(P.cadangan_terakhir) : 'belum pernah'}</b>. Sebaiknya sebulan sekali.</p>
    <div class="aksi-baris"><button class="btn" data-act="cadangkan" data-f="json">${ikon('unduh', 'kecil')} Cadangkan (JSON)</button><button class="btn sek" data-act="cadangkan" data-f="xlsx">${ikon('unduh', 'kecil')} Cadangkan (Excel)</button>
      <label class="btn sek" data-sekjen>Pulihkan…<input type="file" accept=".json,.xlsx" data-ubah="pulihkan" hidden></label></div></section>
  <section class="kartu"><h2>Impor Excel</h2><p class="small">Unduh template, isi (kolom * wajib), lalu impor.</p>
    <div class="tpl">${Object.entries(TEMPLATE).map(([k, t]) => `<div><b>${t.nama}</b><span><button class="lnk" data-act="unduhTemplate" data-jenis="${k}">Template</button> · <button class="lnk" data-act="imporExcel" data-jenis="${k}">Impor</button></span></div>`).join('')}</div></section>
  </div>
  <section class="kartu"><div class="kartu-h"><h2>Tempat sampah</h2><a class="btn kecil sek" href="#/sampah">Buka${D.sampah.length ? ` (${grupSampah().length})` : ''}</a></div>
    <p class="small">Data yang dihapus disimpan ${HARI_SAMPAH} hari dan bisa dikembalikan.</p></section>
  <section class="kartu"><div class="kartu-h"><h2>Tampilan</h2>${Pasang.terpasang ? '<span class="pil ok">Terpasang sebagai aplikasi</span>' : `<button class="btn kecil emas" data-act="pasangApp">${ikon('unduh', 'kecil')} Pasang aplikasi</button>`}</div>
    <div class="aksi-baris" style="margin:0 0 10px"><button class="btn sek kecil" data-act="mulaiTur">${ikon('bintang', 'kecil')} Tur aplikasi</button>${UI.tombolTenang()}</div>
    <p class="small muted"><b>Otomatis</b> mengikuti pengaturan perangkat.</p>
    <div class="tema-pilih">${[['', 'Otomatis', 'lainnya'], ['terang', 'Terang', 'matahari'], ['gelap', 'Gelap', 'bulan']].map(([v, t, i]) => `<button class="tp-b" data-act="gantiTema" data-tema="${v}" data-tema-pilih aria-pressed="${Tema.pilihan() === v}"><span class="tp-pra tp-${v || 'auto'}"><i></i><i></i><i></i></span><span>${ikon(i, 'kecil')} ${t}</span></button>`).join('')}</div></section>
  <section class="kartu" id="kartuAkses" data-sekjen><div class="kartu-h"><h2>Akun & akses web</h2>${Store.mode === 'cloud' ? `<button class="btn kecil emas" data-act="tambahAkses">${ikon('plus', 'kecil')} Tambah akun</button>` : ''}</div>
    <p class="small muted"><b>Sekjen</b>: akses penuh. <b>Petugas input</b>: mengisi data, tanpa menerbitkan SK, mengubah aturan, atau mengelola akun.</p>
    <div id="daftarAkses">${Store.mode === 'cloud' ? '<p class="small muted">Memuat daftar akun…</p>' : '<p class="small">Mode contoh tidak memakai akun. Sambungkan Supabase lebih dulu.</p>'}</div></section>
  <section class="kartu"><div class="kartu-h"><h2>Catatan aktivitas</h2><small class="muted">${D.log.length} catatan${Store.mode === 'cloud' ? ` · ${Store.HARI_LOG} hari terakhir` : ''}</small></div>
    <div class="tabel-wrap"><table class="tabel"><thead><tr><th>Waktu</th><th>Oleh</th><th>Aktivitas</th><th>Keterangan</th></tr></thead><tbody>
    ${log.map(l => `<tr><td class="small mono">${new Date(l.waktu).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</td><td class="small">${esc(l.oleh || '–')}${l.peran === 'petugas' ? '<small class="blok muted">petugas</small>' : ''}</td><td>${esc(l.aksi)}</td><td class="small">${esc(l.ket)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Belum ada aktivitas.</td></tr>'}
    </tbody></table></div></section>`;
  return { judul: 'Pengaturan', html, setelah: muatDaftarAkses };
};

async function muatDaftarAkses() {
  const el = $('#daftarAkses'); if (!el || Store.mode !== 'cloud') return;
  try {
    const list = await Store.aksesDaftar();
    const saya = String(Store.user?.email || '').toLowerCase();
    el.innerHTML = `${Store.skemaLama ? '<div class="banner peringatan small">Peran <b>Petugas input</b> belum aktif. Jalankan ulang <code>supabase/schema.sql</code> terbaru di SQL Editor Supabase.</div>' : ''}<div class="akses-l">${list.map(a => `<div class="akses-b">${UI.foto({ nama: a.nama || a.email }, 38)}
      <div class="grow"><b>${esc(a.nama || a.email)}</b> ${a.peran === 'petugas' ? UI.pil('Petugas input', 'info') : UI.pil('Sekjen · penuh', 'ok')}${a.email.toLowerCase() === saya ? ' ' + UI.pil('Anda', 'emas') : ''}${a.nama ? `<small class="blok muted">${esc(a.email)}</small>` : ''}
        <small class="blok muted">${a.ada_akun ? (a.terakhir_masuk ? 'Terakhir masuk ' + new Date(a.terakhir_masuk).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : 'Belum pernah masuk') : 'Akun belum dibuat · tekan Atur sandi'}</small></div>
      <span class="aksi-kecil">${Store.skemaLama ? '' : `<button class="lnk" data-act="ubahAkses" data-email="${esc(a.email)}" data-nama="${esc(a.nama || '')}" data-peran="${a.peran || 'sekjen'}">Ubah</button>`}<button class="lnk" data-act="sandiAkses" data-email="${esc(a.email)}">Atur sandi</button>
        ${a.email.toLowerCase() !== saya ? `<button class="lnk bahaya" data-act="cabutAkses" data-email="${esc(a.email)}">Cabut</button>` : ''}</span></div>`).join('')}</div>`;
  } catch (e) {
    el.innerHTML = `<div class="banner peringatan small">Daftar akun belum bisa dimuat. Jalankan ulang <code>supabase/schema.sql</code> versi terbaru di SQL Editor. <small>(${esc(e.message)})</small></div>`;
  }
}
const OPSI_PERAN = [['petugas', 'Petugas input (staf Sekjen)'], ['sekjen', 'Sekjen · akses penuh']];
Aksi.tambahAkses = async () => {
  const v = await UI.form('Tambah akun untuk akses web', [
    { k: 'nama', t: 'Nama lengkap', lebar: 'penuh', ph: 'contoh: Tgk. Ahmad', bantu: 'Ditampilkan di catatan aktivitas dan tanda “diubah oleh”.' },
    { k: 'email', t: 'Alamat email', wajib: 1, lebar: 'penuh', ph: 'nama@gmail.com' },
    { k: 'sandi', t: 'Kata sandi (min. 8 karakter)', wajib: 1, lebar: 'penuh', bantu: 'Berikan kata sandi ini kepada pemilik akun. Kata sandi dapat diganti kapan saja lewat tombol Atur sandi.' },
    ...(Store.skemaLama ? [{ t: 'Akun ini akan dapat membuka <b>seluruh data SIM-SDM</b> (setara Sekjen). Untuk peran Petugas input, jalankan dulu <code>supabase/schema.sql</code> terbaru.', tipe: 'info' }]
      : [{ k: 'peran', t: 'Peran', tipe: 'pilih', opsi: OPSI_PERAN, lebar: 'penuh', bantu: 'Petugas input dapat menambah, mengubah, dan menghapus data, tetapi tidak dapat menerbitkan/membatalkan SK, mengubah aturan JP, mengelola usulan & arsip semester, atau mengelola akun.' }])], { peran: 'petugas' });
  if (!v) return;
  const email = v.email.toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return UI.toast('Alamat email tidak valid', 'peringatan');
  if (!v.sandi || v.sandi.length < 8) return UI.toast('Kata sandi minimal 8 karakter', 'peringatan');
  await Store.aksesTambah(email, v.sandi, v.nama || '', v.peran || 'petugas');
  await Store.log('Tambah akun akses', `${v.nama ? v.nama + ' · ' : ''}${email} (${v.peran === 'sekjen' ? 'Sekjen' : 'Petugas input'})`);
  UI.toast('Akses diberikan kepada ' + (v.nama || email)); App.segarkan();
};
Aksi.ubahAkses = async el => {
  const email = el.dataset.email;
  const v = await UI.form('Ubah akun · ' + esc(email), [{ k: 'nama', t: 'Nama lengkap', lebar: 'penuh' }, { k: 'peran', t: 'Peran', tipe: 'pilih', opsi: OPSI_PERAN, lebar: 'penuh' }],
    { nama: el.dataset.nama, peran: el.dataset.peran });
  if (!v) return;
  await Store.aksesUbah(email, v.nama || '', v.peran); await Store.log('Ubah akun akses', `${email}: ${v.nama || '–'} · ${v.peran === 'sekjen' ? 'Sekjen' : 'Petugas input'}`);
  UI.toast('Akun diperbarui'); App.segarkan();
};
Aksi.sandiAkses = async el => {
  const email = el.dataset.email;
  const v = await UI.form('Atur kata sandi · ' + esc(email), [{ k: 'sandi', t: 'Kata sandi baru (min. 8 karakter)', wajib: 1, lebar: 'penuh' }]);
  if (!v) return; if (v.sandi.length < 8) return UI.toast('Kata sandi minimal 8 karakter', 'peringatan');
  await Store.aksesTambah(email, v.sandi); await Store.log('Atur kata sandi akun', email); UI.toast('Kata sandi diperbarui');
};
Aksi.cabutAkses = async el => {
  const email = el.dataset.email;
  if (!await UI.konfirmasi('Cabut akses', `Akun <b>${esc(email)}</b> tidak akan dapat membuka data SIM-SDM lagi. Lanjutkan?`, 'Cabut akses', 1)) return;
  await Store.aksesCabut(email); await Store.log('Cabut akses akun', email); UI.toast('Akses dicabut'); App.segarkan();
};
Aksi.ubahIdentitasLembaga = async () => {
  const P = D.meta.pengaturan;
  const v = await UI.form('Identitas & kop', [{ k: 'nama', t: 'Nama lembaga', lebar: 'penuh' }, { k: 'yayasan', t: 'Yayasan', lebar: 'penuh' }, { k: 'pimpinan', t: 'Pimpinan (nama + gelar)', lebar: 'penuh' },
    { k: 'jabatan_pimpinan', t: 'Jabatan pimpinan', lebar: 'penuh' }, { k: 'ttd_sk', t: 'Nama penanda tangan SK (huruf besar)' }, { k: 'sekjen', t: 'Nama lengkap Sekjen (dengan gelar)', ph: 'contoh: Tgk. Muhammad ..., S.Pd.' },
    { k: 'npsn_ma', t: 'NPSN MA' }, { k: 'npsn_mts', t: 'NPSN MTs' }, { k: 'alamat', t: 'Alamat', tipe: 'area', baris: 2 }, { k: 'telepon', t: 'Telepon' }, { k: 'email', t: 'Email lembaga' },
    { k: 'izin', t: 'Nomor izin operasional' }, { k: 'kota', t: 'Kota penetapan' },
    { k: 'ttd_pemberitahuan', t: 'Nama penanda tangan surat pemberitahuan', lebar: 'penuh' }, { k: 'ttd_peringatan', t: 'Nama penanda tangan surat peringatan', lebar: 'penuh' }, { k: 'kop_nsp', t: 'Kop surat: NSP' }, { k: 'kop_hp', t: 'Kop surat: hotline' }, { k: 'kop_web', t: 'Kop surat: website' }, { k: 'kop_email', t: 'Kop surat: email' }, { k: 'kop_alamat', t: 'Kop surat: alamat', lebar: 'penuh' }], { ttd_pemberitahuan: TTD_PIMPINAN, ttd_peringatan: TTD_SP, ...KOP_SURAT, ...P }, { lebar: 'lebar' });
  if (!v) return; await Store.putMeta('pengaturan', { ...P, ...v }); await Store.log('Ubah identitas lembaga', ''); UI.toast('Identitas disimpan'); App.bangunShell(); App.route();
};
Aksi.ujiAlih = async () => {
  const nyala = !modeUji();
  if (!nyala && !await UI.konfirmasi('Selesai uji coba', 'Mode resmi akan aktif: SDM tidak bisa dihapus (hanya ditandai keluar/mutasi) dan SK terbit hanya bisa dibatalkan. Bila masih ada data latihan, kosongkan dulu sebelum mematikan.', 'Matikan mode uji coba')) return;
  await Store.putMeta('pengaturan', { ...D.meta.pengaturan, mode_uji: nyala });
  await Store.log(nyala ? 'Nyalakan mode uji coba' : 'Matikan mode uji coba', '');
  UI.toast(nyala ? 'Mode uji coba aktif' : 'Mode resmi aktif'); App.bangunShell(); App.route();
};
Aksi.ujiKosongkan = async () => {
  const v = await UI.form('Kosongkan semua data', [
    { t: 'Semua SDM, riwayat, pendidikan, pemetaan tugas, kegiatan, SK, surat, surat peringatan, rapat, lomba, prestasi, usulan, arsip semester, catatan aktivitas, dan isi Tempat sampah akan <b>dihapus permanen</b>. Pengaturan, unit, daftar keputusan, dan akun masuk tetap ada.', tipe: 'info' },
    { k: 'kata', t: 'Ketik HAPUS untuk melanjutkan', wajib: 1, lebar: 'penuh' }]);
  if (!v) return;
  if (String(v.kata).trim().toUpperCase() !== 'HAPUS') return UI.toast('Belum dikosongkan: ketik HAPUS', 'peringatan');
  try { await Store.kosongkan(KOLEKSI.filter(k => k !== 'unit' && k !== 'keputusan')); }
  catch (e) { UI.toast('Gagal mengosongkan: ' + (e.message || e), 'bahaya'); if (Store.mode === 'cloud') await Store.muatCloud(); return App.segarkan(); }
  await Store.log('Kosongkan data (uji coba)', ''); UI.toast('Semua data dikosongkan'); App.segarkan(); App.lencana();
};
Aksi.ujiIsiContoh = async () => {
  if (!await UI.konfirmasi('Isi data contoh', 'Sekitar 25 SDM contoh beserta riwayat, roster, SK, dan lomba akan ditambahkan untuk latihan. Pengaturan & nama Sekjen tidak berubah. Data contoh bisa dihapus lagi kapan saja.', 'Isi data contoh')) return;
  const isi = DataContoh.buat(); delete isi.meta;
  try { await Store.pulihkan(isi); } catch (e) { return UI.toast('Gagal: ' + (e.message || e), 'bahaya'); }
  await Store.log('Isi data contoh (uji coba)', ''); UI.toast('Data contoh ditambahkan'); App.segarkan(); App.lencana();
};
Aksi.hapusContoh = async () => {
  if (!await UI.konfirmasi('Hapus data contoh', 'Semua catatan bertanda <b>data contoh</b> (SDM, riwayat, arsip, SK, lomba, dll.) akan dihapus permanen. Data yang Anda masukkan sendiri tidak terhapus. Sebaiknya cadangkan dulu.', 'Hapus data contoh', 1)) return;
  let n = 0;
  for (const k of ['arsip', ...KOLEKSI.filter(x => x !== 'arsip')]) for (const o of D[k].filter(x => x.contoh)) { // kunci dilepas lebih dulu
    try { if (k === 'arsip' && o.terkunci) await Store.put('arsip', { ...o, terkunci: false, alasan_buka: 'Hapus data contoh' }); await Store.del(k, o.id, { langsung: 1 }); n++; } catch (e) { console.warn(e); }
  }
  for (const u of D.unit) if (u.kepala && !Hitung.sdm(u.kepala)) await Store.put('unit', { ...u, kepala: null });
  await Store.log('Hapus data contoh', n + ' catatan'); UI.toast(n + ' catatan contoh dihapus'); App.segarkan();
};
