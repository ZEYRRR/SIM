/* Laporan · Keputusan Sekjen · Pengaturan */
Hal.laporan = () => {
  const aktif = D.sdm.slice().sort((a, b) => a.nama.localeCompare(b.nama));
  const html = `${UI.hero('Laporan', 'Dokumen berkop RQ, siap dicetak atau disimpan sebagai PDF untuk diserahkan kepada Pimpinan.', { eyebrow: 'Lainnya', ayat: 'dashboard' })}
  <div class="lap-grid">
    <section class="kartu lap"><h2>Rekap JP & kepanitiaan seluruh SDM</h2><p class="small muted">Urut dari JP/bulan tertinggi: madrasah, tahfidz, LPP, predikat, poin panitia, masa kerja · ${Hitung.semester().nama}.</p><button class="btn" data-act="unduhRekap">${ikon('cetak', 'kecil')} Buka rekap</button></section>
    <section class="kartu lap"><h2>Profil / riwayat lengkap per SDM</h2><p class="small muted">Untuk lampiran usulan naik pangkat atau amanah.</p>
      <select id="lapSDM">${aktif.map(s => `<option value="${s.id}">${esc(s.nama)}${s.aktif === false ? ' (keluar)' : ''}</option>`).join('')}</select>
      <div class="aksi-baris"><button class="btn sek" data-act="lapProfil">Profil ringkas</button><button class="btn" data-act="lapRiwayat">Riwayat lengkap</button></div></section>
    <section class="kartu lap"><h2>Catatan keputusan Sekjen</h2><p class="small muted">Daftar keputusan beserta status & komentar.</p><button class="btn" data-act="cetakKeputusan">${ikon('cetak', 'kecil')} Buka catatan</button></section>
  </div>
  <section class="kartu"><div class="kartu-h"><h2>Surat usulan amanah</h2><button class="btn sek kecil" data-act="cetakDaftarUsulan">${ikon('cetak', 'kecil')} Daftar surat</button></div>
    <div class="tabel-wrap"><table class="tabel"><thead><tr><th>Nomor</th><th>Tanggal</th><th>Nama</th><th>Usulan</th><th>Status</th><th></th></tr></thead><tbody>
    ${D.usulan.slice().sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)).map(u => `<tr><td class="mono small">${esc(u.nomor || '–')}</td><td class="small">${fmtTgl(u.tanggal, 1)}</td><td>${UI.namaLink(u.sdm)}</td><td>${esc(u.amanah)}<small class="blok muted">${esc(u.jenis)}</small></td><td>${statusUsulan(u)}</td>
      <td class="ka"><button class="lnk" data-act="cetakUsulan" data-id="${u.id}">Cetak</button> <button class="lnk" data-act="kelolaUsulan" data-id="${u.id}">Kelola</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Belum ada usulan.</td></tr>'}
    </tbody></table></div></section>`;
  return { judul: 'Laporan', html };
};
Aksi.lapProfil = () => Cetak.riwayat($('#lapSDM').value, true);
Aksi.lapRiwayat = () => Cetak.riwayat($('#lapSDM').value);
Aksi.cetakKeputusan = () => Cetak.keputusan();
Aksi.cetakDaftarUsulan = () => Cetak.daftarUsulan();
Aksi.cetakUsulan = el => Cetak.usulan(el.dataset.id);

/* ---------------- Keputusan Sekjen ---------------- */
Hal.keputusan = () => {
  if (!D.keputusan.length) D.keputusan = [];
  const kel = ['Sudah diputuskan', 'Mandat & amanah', 'Struktur SDM', 'Persiapan'];
  const lain = [...new Set(D.keputusan.map(k => k.kelompok))].filter(k => !kel.includes(k));
  const html = `${UI.hero('Keputusan Sekjen', 'Catat keputusan: Setuju · Tunda · Ubah, beserta komentar. Bisa diunduh sebagai catatan resmi berkop.', { eyebrow: 'Lainnya', ayat: 'keputusan',
      aksi: `<button class="btn emas" data-act="tambahKeputusan">${ikon('plus', 'kecil')} Pokok keputusan</button><button class="btn sek" data-act="cetakKeputusan">${ikon('unduh', 'kecil')} Unduh catatan</button>` })}
  ${D.keputusan.length ? '' : `<div class="banner info">Daftar keputusan kosong. <button class="lnk" data-act="isiKeputusanBawaan">Isi daftar bawaan</button></div>`}
  ${kel.concat(lain).map(g => { const l = D.keputusan.filter(k => k.kelompok === g); if (!l.length) return '';
    return `<section class="kartu"><div class="kartu-h"><h2>${esc(g)}</h2><small class="muted">${l.filter(k => k.status).length}/${l.length} diputuskan</small></div>
      ${l.map(k => `<div class="kpt st-${k.status || 'belum'}"><div class="kpt-i"><b>${esc(k.judul)}</b><p class="small">${esc(k.isi)}</p>
        <textarea class="kpt-k" data-kpt="${k.id}" rows="1" placeholder="Komentar Sekjen…">${esc(k.komentar || '')}</textarea></div>
        <div class="kpt-s">${[['setuju', 'Setuju'], ['tunda', 'Tunda'], ['ubah', 'Ubah']].map(([s, t]) => `<button class="sb sb-${s}" aria-pressed="${k.status === s}" data-act="statusKeputusan" data-id="${k.id}" data-s="${s}">${t}</button>`).join('')}</div></div>`).join('')}</section>`; }).join('')}
  <section class="kartu"><h2>Daftar audit kekurangan</h2><ol class="audit">${Keputusan.audit.map(a => `<li>${esc(a)}</li>`).join('')}</ol></section>`;
  return { judul: 'Keputusan Sekjen', html, setelah: () => $$('.kpt-k').forEach(t => t.addEventListener('change', async () => {
    const k = D.keputusan.find(x => x.id === t.dataset.kpt); k.komentar = t.value.trim(); await Store.put('keputusan', k); UI.toast('Komentar disimpan'); })) };
};
Aksi.statusKeputusan = async el => {
  const k = D.keputusan.find(x => x.id === el.dataset.id); k.status = k.status === el.dataset.s ? '' : el.dataset.s;
  await simpan('keputusan', k, 'Status keputusan disimpan', ['Keputusan', `${k.judul}: ${k.status || 'belum'}`]);
};
Aksi.tambahKeputusan = async () => {
  const v = await UI.form('Pokok keputusan baru', [{ k: 'kelompok', t: 'Kelompok', tipe: 'pilih', opsi: ['Sudah diputuskan', 'Mandat & amanah', 'Struktur SDM', 'Persiapan'] }, { k: 'judul', t: 'Pokok', wajib: 1, lebar: 'penuh' }, { k: 'isi', t: 'Uraian', tipe: 'area' }]);
  if (v) await simpan('keputusan', { ...v, status: '', komentar: '' });
};
Aksi.isiKeputusanBawaan = async () => { await Store.putMany('keputusan', Keputusan.bawaan()); App.segarkan(); };

/* ---------------- Pengaturan ---------------- */
Hal.pengaturan = () => {
  const P = D.meta.pengaturan, A = Hitung.A;
  const log = D.log.slice().sort((a, b) => String(b.waktu).localeCompare(a.waktu)).slice(0, 80);
  const contoh = KOLEKSI.reduce((n, k) => n + D[k].filter(x => x.contoh).length, 0);
  const uji = modeUji(), jml = KOLEKSI.filter(k => k !== 'unit' && k !== 'keputusan').reduce((n, k) => n + D[k].length, 0);
  const html = `${UI.hero('Pengaturan', 'Identitas & kop dokumen, aturan mandat, cadangan data, impor Excel, dan catatan aktivitas.', { eyebrow: 'Lainnya' })}
  <section class="kartu uji-k ${uji ? 'nyala' : ''}"><div class="kartu-h"><h2>Mode uji coba</h2><span class="pil ${uji ? 'peringatan' : 'ok'}">${uji ? 'Aktif' : 'Mati · mode resmi'}</span></div>
    ${uji ? `<p class="small">Selama uji coba bersama Sekjen, data <b>boleh dihapus permanen</b>: SDM (tombol <b>Hapus SDM</b> di profil), SK yang sudah terbit, kegiatan, dan seluruh isi basis data. Saat ini tersimpan <b>${jml}</b> catatan.</p>
    <div class="aksi-baris"><button class="btn sek bahaya" data-act="ujiKosongkan">${ikon('tutup', 'kecil')} Kosongkan semua data</button><button class="btn sek" data-act="ujiIsiContoh">Isi data contoh untuk latihan</button><button class="btn" data-act="ujiAlih">Selesai uji coba · matikan</button></div>
    <p class="small muted">Kosongkan tidak menghapus pengaturan, unit, daftar keputusan, dan akun masuk.</p>`
    : `<p class="small">Data berjalan dalam mode resmi: SDM yang keluar ditandai keluar/mutasi (riwayat tersimpan) dan SK terbit hanya bisa dibatalkan.</p><div class="aksi-baris"><button class="btn sek" data-act="ujiAlih">Nyalakan lagi mode uji coba</button></div>`}</section>
  <div class="grid2">
  <section class="kartu"><div class="kartu-h"><h2>Identitas & kop</h2><button class="btn kecil" data-act="ubahIdentitasLembaga">Ubah</button></div>
    <dl class="dl"><dt>Lembaga</dt><dd>${esc(P.nama)}</dd><dt>Yayasan</dt><dd>${esc(P.yayasan)}</dd><dt>Pimpinan</dt><dd>${esc(P.pimpinan)}<small class="blok muted">${esc(P.jabatan_pimpinan)} · TTD SK: ${esc(P.ttd_sk)}</small></dd>
      <dt>Sekjen</dt><dd>${P.sekjen ? esc(P.sekjen) : '<span class="pil peringatan">belum diisi</span> <button class="lnk" data-act="ubahIdentitasLembaga">Isi sekarang</button>'}</dd><dt>NPSN</dt><dd>MA ${esc(P.npsn_ma)} · MTs ${esc(P.npsn_mts)}</dd><dt>Alamat</dt><dd>${esc(P.alamat || '–')}</dd>
      <dt>Kontak</dt><dd>${esc(P.telepon || '–')} · ${esc(P.email || '–')}</dd><dt>Izin operasional</dt><dd>${esc(P.izin || '–')}</dd></dl></section>
  <section class="kartu"><h2>Aturan JP & amanah</h2>
    <p class="small">1 JP = ${A.jp.menit} menit · sekali masuk: madrasah ${A.jp.madrasah}, tahfidz ${A.jp.tahfiz}, LPP ${A.jp.lpp} JP · predikat (JP/bulan) A ≥ ${A.batas_jp.a}, B ≥ ${A.batas_jp.b}, C ≥ ${A.batas_jp.c}, D ≥ ${A.batas_jp.d} · poin panitia ${A.poin.ketua}/${A.poin.koord}/${A.poin.anggota} · syarat khidmat ${A.syarat.khidmat} th, ${A.syarat.pendidikan}, predikat min. ${A.syarat.tingkat}.</p>
    <div class="aksi-baris"><button class="btn sek" data-act="aturMandat">JP, batas & poin</button><button class="btn sek" data-act="aturSyarat">Syarat kesiapan</button></div>
    <h3 class="sub">Status sistem</h3>
    <p class="small">${Store.mode === 'cloud' ? `Tersambung ke Supabase sebagai <b>${esc(Store.user?.email || '')}</b>.` : 'Mode pengembangan lokal.'}</p>
    ${contoh ? `<div class="banner peringatan small"><span>Masih ada ${contoh} catatan data contoh lama di basis data. <button class="lnk bahaya" data-act="hapusContoh">Hapus semua data contoh</button></span></div>` : ''}</section>
  </div>
  <div class="grid2">
  <section class="kartu"><h2>Cadangan data</h2>
    <p class="small">Terakhir dicadangkan: <b>${P.cadangan_terakhir ? fmtTgl(P.cadangan_terakhir) : 'belum pernah'}</b>. Disarankan sebulan sekali; simpan berkasnya di Google Drive.</p>
    <div class="aksi-baris"><button class="btn" data-act="cadangkan" data-f="json">${ikon('unduh', 'kecil')} Cadangkan (JSON)</button><button class="btn sek" data-act="cadangkan" data-f="xlsx">${ikon('unduh', 'kecil')} Cadangkan (Excel)</button>
      <label class="btn sek">Pulihkan…<input type="file" accept=".json,.xlsx" data-ubah="pulihkan" hidden></label></div></section>
  <section class="kartu"><h2>Impor data asli (Excel)</h2><p class="small">Unduh template, isi di Excel/Google Sheets (kolom bertanda * wajib), lalu impor.</p>
    <div class="tpl">${Object.entries(TEMPLATE).map(([k, t]) => `<div><b>${t.nama}</b><span><button class="lnk" data-act="unduhTemplate" data-jenis="${k}">Template</button> · <button class="lnk" data-act="imporExcel" data-jenis="${k}">Impor</button></span></div>`).join('')}</div></section>
  </div>
  <section class="kartu"><div class="kartu-h"><h2>Tampilan</h2>${Pasang.terpasang ? '<span class="pil ok">Terpasang sebagai aplikasi</span>' : `<button class="btn kecil emas" data-act="pasangApp">${ikon('unduh', 'kecil')} Pasang aplikasi</button>`}</div>
    <p class="small muted">Pilih mode tampilan untuk perangkat ini. <b>Otomatis</b> mengikuti pengaturan terang/gelap HP atau tablet.</p>
    <div class="tema-pilih">${[['', 'Otomatis', 'lainnya'], ['terang', 'Terang', 'matahari'], ['gelap', 'Gelap', 'bulan']].map(([v, t, i]) => `<button class="tp-b" data-act="gantiTema" data-tema="${v}" data-tema-pilih aria-pressed="${Tema.pilihan() === v}"><span class="tp-pra tp-${v || 'auto'}"><i></i><i></i><i></i></span><span>${ikon(i, 'kecil')} ${t}</span></button>`).join('')}</div></section>
  <section class="kartu" id="kartuAkses"><div class="kartu-h"><h2>Akun & akses web</h2>${Store.mode === 'cloud' ? `<button class="btn kecil emas" data-act="tambahAkses">${ikon('plus', 'kecil')} Tambah akun</button>` : ''}</div>
    <p class="small muted">Hanya akun di daftar ini yang dapat membuka data SIM-SDM. Setiap akun masuk dengan <b>email + kata sandi</b>.</p>
    <div id="daftarAkses">${Store.mode === 'cloud' ? '<p class="small muted">Memuat daftar akun…</p>' : '<p class="small">Mode contoh tidak memakai akun. Sambungkan Supabase lebih dulu.</p>'}</div></section>
  <section class="kartu"><div class="kartu-h"><h2>Catatan aktivitas Sekjen</h2><small class="muted">${D.log.length} catatan${Store.mode === 'cloud' ? ` · ${Store.HARI_LOG} hari terakhir` : ''}</small></div>
    <div class="tabel-wrap"><table class="tabel"><thead><tr><th>Waktu</th><th>Aktivitas</th><th>Keterangan</th></tr></thead><tbody>
    ${log.map(l => `<tr><td class="small mono">${new Date(l.waktu).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</td><td>${esc(l.aksi)}</td><td class="small">${esc(l.ket)}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">Belum ada aktivitas.</td></tr>'}
    </tbody></table></div></section>`;
  return { judul: 'Pengaturan', html, setelah: muatDaftarAkses };
};

async function muatDaftarAkses() {
  const el = $('#daftarAkses'); if (!el || Store.mode !== 'cloud') return;
  try {
    const list = await Store.aksesDaftar();
    const saya = String(Store.user?.email || '').toLowerCase();
    el.innerHTML = `<div class="akses-l">${list.map(a => `<div class="akses-b">${UI.foto({ nama: a.email }, 38)}
      <div class="grow"><b>${esc(a.email)}</b>${a.email.toLowerCase() === saya ? ' ' + UI.pil('Anda', 'emas') : ''}
        <small class="blok muted">${a.ada_akun ? (a.terakhir_masuk ? 'Terakhir masuk ' + new Date(a.terakhir_masuk).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : 'Belum pernah masuk') : 'Akun belum dibuat · tekan Atur sandi'}</small></div>
      <span class="aksi-kecil"><button class="lnk" data-act="sandiAkses" data-email="${esc(a.email)}">Atur sandi</button>
        ${a.email.toLowerCase() !== saya ? `<button class="lnk bahaya" data-act="cabutAkses" data-email="${esc(a.email)}">Cabut</button>` : ''}</span></div>`).join('')}</div>`;
  } catch (e) {
    el.innerHTML = `<div class="banner peringatan small">Daftar akun belum bisa dimuat. Jalankan ulang <code>supabase/schema.sql</code> versi terbaru di SQL Editor. <small>(${esc(e.message)})</small></div>`;
  }
}
Aksi.tambahAkses = async () => {
  const v = await UI.form('Tambah akun untuk akses web', [
    { k: 'email', t: 'Alamat email', wajib: 1, lebar: 'penuh', ph: 'nama@gmail.com' },
    { k: 'sandi', t: 'Kata sandi (min. 8 karakter)', wajib: 1, lebar: 'penuh', bantu: 'Berikan kata sandi ini kepada pemilik akun. Kata sandi dapat diganti kapan saja lewat tombol Atur sandi.' },
    { t: 'Akun ini akan dapat membuka <b>seluruh data SIM-SDM</b> (setara Sekjen). Berikan hanya kepada orang yang berwenang.', tipe: 'info' }]);
  if (!v) return;
  const email = v.email.toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return UI.toast('Alamat email tidak valid', 'peringatan');
  if (!v.sandi || v.sandi.length < 8) return UI.toast('Kata sandi minimal 8 karakter', 'peringatan');
  await Store.aksesTambah(email, v.sandi);
  await Store.log('Tambah akun akses', email);
  UI.toast('Akses diberikan kepada ' + email); App.segarkan();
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
    { k: 'izin', t: 'Nomor izin operasional' }, { k: 'kota', t: 'Kota penetapan' }], P, { lebar: 'lebar' });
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
    { t: 'Semua SDM, riwayat, pendidikan, pemetaan tugas, kegiatan, SK, lomba, prestasi, usulan, arsip semester, dan catatan aktivitas akan <b>dihapus permanen</b>. Pengaturan, unit, daftar keputusan, dan akun masuk tetap ada.', tipe: 'info' },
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
  for (const k of KOLEKSI) for (const o of D[k].filter(x => x.contoh)) {
    try { if (k === 'arsip' && o.terkunci) await Store.put('arsip', { ...o, terkunci: false, alasan_buka: 'Hapus data contoh' }); await Store.del(k, o.id); n++; } catch (e) { console.warn(e); }
  }
  for (const u of D.unit) if (u.kepala && !Hitung.sdm(u.kepala)) await Store.put('unit', { ...u, kepala: null });
  await Store.log('Hapus data contoh', n + ' catatan'); UI.toast(n + ' catatan contoh dihapus'); App.segarkan();
};
