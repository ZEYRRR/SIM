/* Data SDM & Profil SDM */
const UISdm = { q: '', gol: '', status: '', aktif: 'aktif' };
const UIProf = { saring: 'semua', semuaTahun: false };

Hal.sdm = () => {
  const M = Hitung.semuaMandat();
  let list = D.sdm.filter(s => UISdm.aktif === 'semua' || (UISdm.aktif === 'aktif' ? s.aktif !== false : s.aktif === false))
    .filter(s => (!UISdm.gol || s.golongan === UISdm.gol) && (!UISdm.status || s.status === UISdm.status))
    .filter(s => !UISdm.q || `${s.nama} ${s.idrq} ${s.tugas_utama}`.toLowerCase().includes(UISdm.q.toLowerCase()))
    .sort((a, b) => a.nama.localeCompare(b.nama));
  const html = `${UI.hero('Data SDM', `${Hitung.aktif().length} SDM aktif · ${D.sdm.filter(s => s.aktif === false).length} keluar/mutasi (riwayat tetap tersimpan).`, { eyebrow: 'Sumber daya', ayat: 'sdm',
      aksi: `<button class="btn emas" data-act="tambahSDM">${ikon('plus', 'kecil')} Tambah SDM</button><button class="btn sek" data-act="imporExcel" data-jenis="sdm">Impor Excel</button><button class="btn sek" data-act="eksporSDM">${ikon('unduh', 'kecil')} Ekspor</button>` })}
  <div class="saring">
    <label class="cari">${ikon('cari', 'kecil')}<input type="search" id="cariSDM" placeholder="Cari nama, ID RQ, tugas…" value="${esc(UISdm.q)}"></label>
    <select data-ubah="sdmStatus"><option value="">Semua status</option>${STATUS_SDM.map(s => `<option ${UISdm.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
    <select data-ubah="sdmAktif">${[['aktif', 'Aktif'], ['keluar', 'Keluar/mutasi'], ['semua', 'Semua']].map(([k, t]) => `<option value="${k}" ${UISdm.aktif === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
  </div>
  <div class="sdm-gol">${Object.entries(GOLONGAN).map(([k, g]) => `<button class="sg g-${k}" data-act="sdmGolPilih" data-k="${k}" aria-pressed="${UISdm.gol === k}"><b>${Hitung.aktif().filter(s => s.golongan === k).length}</b><span>${g.nama}<small>${g.ket}</small></span></button>`).join('')}</div>
  <div class="sdm-info"><span>Menampilkan <b>${list.length}</b> SDM${UISdm.gol ? ` · ${GOLONGAN[UISdm.gol].nama}` : ''} · urut nama</span>${UISdm.gol || UISdm.status || UISdm.q || UISdm.aktif !== 'aktif' ? '<button class="lnk" data-act="sdmReset">Hapus saringan</button>' : ''}</div>
  <div class="sdm-grid" id="sdmGrid">${list.map(s => { const m = M[s.id], keluar = s.aktif === false;
    const mandat = keluar ? `<b class="bahaya-t">Keluar</b><em>${esc(s.keluar?.jenis || '')}</em>` : m ? (m.tanpaJP ? '<b>Tanpa JP</b><em>tidak mengajar</em>' : `${UI.tingkat(m.tingkat)}<em>${Math.round(m.jpBulan)} JP/bln</em>`) : '<b>–</b>';
    return `<a class="sdm-k g-${s.golongan} ${keluar ? 'keluar' : ''}" href="#/profil/${s.id}">
      <div class="sdk-atas"><span>${esc(GOLONGAN[s.golongan]?.nama || '–')}</span><span class="mono">${esc(s.idrq || '')}</span></div>
      <div class="sdk-badan">${UI.foto(s, 52)}<div><b>${esc(s.nama)}</b><small>${esc(s.tugas_utama || '—')}</small></div></div>
      <div class="sdk-kaki"><span><small>Status</small><b class="st-${String(s.status).replace(/\s/g, '')}">${esc(s.status || '–')}</b></span>
        <span><small>Masa khidmat</small><b>${Hitung.teksKhidmat(s)}</b><em>sejak ${esc(s.tahun_masuk || '–')}</em></span>
        <span><small>JP</small>${mandat}</span></div></a>`; }).join('') || UI.kosong('Tidak ada SDM yang cocok.')}</div>`;
  return { judul: 'Data SDM', html, setelah: () => { const c = $('#cariSDM'); c.oninput = () => { UISdm.q = c.value; clearTimeout(c._t); c._t = setTimeout(() => { App.segarkan(); const n = $('#cariSDM'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); }; } };
};
Aksi.sdmGol = el => { UISdm.gol = el.value; App.segarkan(); };
Aksi.sdmGolPilih = el => { UISdm.gol = UISdm.gol === el.dataset.k ? '' : el.dataset.k; App.segarkan(); };
Aksi.sdmReset = () => { Object.assign(UISdm, { q: '', gol: '', status: '', aktif: 'aktif' }); App.segarkan(); };
Aksi.sdmStatus = el => { UISdm.status = el.value; App.segarkan(); };
Aksi.sdmAktif = el => { UISdm.aktif = el.value; App.segarkan(); };

const FIELD_SDM = () => [
  { k: 'nama', t: 'Nama lengkap + gelar', wajib: 1, lebar: 'penuh' },
  { k: 'jk', t: 'Jenis kelamin', tipe: 'pilih', opsi: [['L', 'Laki-laki'], ['P', 'Perempuan']], wajib: 1 },
  { k: 'tahun_masuk', t: 'Tahun masuk', tipe: 'angka', wajib: 1 },
  { k: 'tgl_masuk', t: 'Tanggal mulai khidmat', tipe: 'tanggal', bantu: 'Boleh kosong (dianggap 1 Juli tahun masuk)' },
  { k: 'asal', t: 'Asal', tipe: 'pilih', opsi: [['dayah', 'Dayah (alumni)'], ['luar', 'Luar dayah']] },
  { k: 'golongan', t: 'Golongan', tipe: 'pilih', opsi: Object.entries(GOLONGAN).map(([k, g]) => [k, g.nama]), wajib: 1 },
  { k: 'status', t: 'Status SDM', tipe: 'pilih', opsi: STATUS_SDM, wajib: 1 },
  { k: 'tugas_utama', t: 'Tugas utama', lebar: 'penuh', ph: 'contoh: Guru Tetap bidang studi Geografi' },
  { k: 'tempat_lahir', t: 'Tempat lahir' }, { k: 'tgl_lahir', t: 'Tanggal lahir', tipe: 'tanggal' },
  { k: 'hp', t: 'Nomor HP / WhatsApp', tipe: 'tel' }, { k: 'alamat', t: 'Alamat', tipe: 'area', baris: 2 }
];
Aksi.tambahSDM = async () => {
  const v = await UI.form('Tambah SDM', FIELD_SDM(), { tahun_masuk: hariIni().getFullYear(), jk: 'L', golongan: 'pendidik', status: 'Tidak Tetap', asal: 'luar' }, { lebar: 'lebar' });
  if (!v) return;
  const s = { ...v, idrq: Hitung.idRQ(v.tahun_masuk), aktif: true, status_riwayat: [] };
  if (v.status === 'Tetap') s.status_riwayat.push({ tanggal: v.tgl_masuk || `${v.tahun_masuk}-07-01`, status: 'Tetap' });
  await Store.put('sdm', s); await Store.log('Tambah SDM', `${s.idrq} ${s.nama}`); UI.toast('SDM ditambahkan · ' + s.idrq); location.hash = '#/profil/' + s.id;
};
Aksi.ubahIdentitas = async el => {
  const s = Hitung.sdm(el.dataset.id);
  const v = await UI.form('Ubah identitas', [{ k: 'idrq', t: 'ID RQ', wajib: 1 }, ...FIELD_SDM()], s, { lebar: 'lebar' });
  if (!v) return;
  if (+v.tahun_masuk !== +s.tahun_masuk && !await UI.konfirmasi('Tahun masuk berubah', `Tahun masuk diubah dari <b>${s.tahun_masuk}</b> menjadi <b>${v.tahun_masuk}</b>. Masa khidmat & riwayat semester ikut berubah. Lanjutkan?`)) return;
  const lamaStatus = s.status;
  Object.assign(s, v);
  if (lamaStatus !== v.status) (s.status_riwayat = s.status_riwayat || []).push({ tanggal: iso(hariIni()), status: v.status, ket: `Dari ${lamaStatus}` });
  await simpan('sdm', s, 'Identitas disimpan', ['Ubah identitas SDM', s.nama]);
};

/* ---------------- Profil ---------------- */
Hal.profil = (id) => {
  const s = Hitung.sdm(id);
  if (!s) return { html: UI.kosong('SDM tidak ditemukan.', '<a class="btn" href="#/sdm">Kembali ke Data SDM</a>') };
  const m = Hitung.mandat(s.id), k = Hitung.kesiapan(s.id), pend = Hitung.pendidikanTertinggi(s.id);
  const panitia = Hitung.panitiaSDM(s.id).filter(p => !p.batal);
  const ppSem = Hitung.panitiaPoin(s.id), smKini = Hitung.semester();
  const pres = Hitung.prestasiSDM(s.id);
  const urut = D.sdm.filter(x => x.aktif !== false || x.id === s.id).sort((a, b) => a.nama.localeCompare(b.nama));
  const i = urut.findIndex(x => x.id === s.id), prev = urut[(i - 1 + urut.length) % urut.length], next = urut[(i + 1) % urut.length];
  const tugasAll = D.tugas.filter(t => t.sdm === s.id).sort((a, b) => String(b.mulai).localeCompare(a.mulai));
  const seri = Hitung.seriSemester(s.id, 0);
  const tJP = Hitung.trenJP(seri);
  const pnt = seri.map(x => x.panitia.n); const tP = pnt.length > 1 ? pnt[pnt.length - 1] - pnt[pnt.length - 2] : 0;
  const capai = Hitung.capaianPembina(s.id);
  const rataJP = (() => { const v = seri.filter(x => x.v).map(x => x.v.jp); return v.length ? bulat(v.reduce((a, b) => a + b, 0) / v.length) : 0; })();
  const kepalaDulu = Hitung.pernahAmanah(s.id);
  const usl = D.usulan.filter(u => u.sdm === s.id);

  const html = `
  <div class="prof-nav"><a class="ib" href="#/profil/${prev.id}" aria-label="Sebelumnya">${ikon('kiri')}</a>
    <select data-ubah="pindahProfil" aria-label="Pilih SDM">${urut.map(x => `<option value="${x.id}" ${x.id === s.id ? 'selected' : ''}>${esc(x.nama)}${x.aktif === false ? ' (keluar)' : ''}</option>`).join('')}</select>
    <a class="ib" href="#/profil/${next.id}" aria-label="Berikutnya">${ikon('kanan')}</a></div>
  <section class="hero prof-hero anim">${UI.ornamen()}<div class="ph">
    <label class="ph-foto" title="Ketuk untuk unggah foto">${UI.foto(s, 76)}<input type="file" accept="image/*" data-ubah="unggahFoto" data-id="${s.id}" hidden><span class="ph-kam">Ubah foto</span></label>
    <div class="ph-i"><span class="eyebrow mono">${esc(s.idrq || '')}</span><h1>${esc(s.nama)}</h1>
      <p>${GOLONGAN[s.golongan]?.nama || ''} · ${UI.pil(s.status, s.status === 'Tetap' ? 'ok' : 'info')} ${s.aktif === false ? UI.pil(`Keluar · ${s.keluar?.jenis || ''} · ${fmtTgl(s.keluar?.tanggal, 1)}`, 'bahaya') : ''}</p>
      <p class="ph-tugas">${esc(s.tugas_utama || 'Tugas utama belum diisi')}</p>
      ${s.aktif === false ? '' : `<p class="ph-ringkas"><span><b>${m.tanpaJP ? 'Tanpa JP' : bulat(m.jpBulan) + ' JP'}</b>${m.tanpaJP ? 'tidak mengajar' : 'per bulan'} · ${smKini.nama}</span>
        <span><b>${ppSem.n === 1 ? 'Panitia' : ppSem.n + '×'}</b>${ppSem.n === 1 ? esc(Hitung.teksPanitia(ppSem)) : ppSem.n ? 'kepanitiaan semester ini' : 'belum ada kepanitiaan semester ini'}</span></p>`}
      <div class="chips">${Hitung.tugasAktif(s.id).map(t => `<span class="chip">${esc(t.nama)}</span>`).join('')}${D.unit.filter(u => u.kepala === s.id).map(u => `<span class="chip emas">Kepala ${esc(u.nama)}</span>`).join('')}</div></div>
    <div class="ph-skor">${UI.cincin(k.skor, 62)}<small>${k.label}</small></div></div>
    <div class="ph-aksi">
      <button class="btn kecil emas" data-act="ubahStatusTugas" data-id="${s.id}">Ubah status & tugas</button>
      <button class="btn kecil sek" data-act="cetakProfil" data-id="${s.id}">${ikon('cetak', 'kecil')} Cetak profil</button>
      ${s.aktif !== false ? `<button class="btn kecil sek" data-act="usulkan" data-id="${s.id}">Usulkan amanah</button>
      <button class="btn kecil sek" data-act="tandaiKeluar" data-id="${s.id}">Tandai keluar/mutasi</button>` : `<button class="btn kecil" data-act="aktifkanKembali" data-id="${s.id}">Aktifkan kembali</button>`}
      ${s.foto ? `<button class="btn kecil sek" data-act="hapusFoto" data-id="${s.id}">Hapus foto</button>` : ''}
      ${modeUji() ? `<button class="btn kecil sek bahaya" data-act="hapusSDM" data-id="${s.id}">${ikon('tutup', 'kecil')} Hapus SDM</button>` : ''}</div>${UI.ayatHero('sdm')}</section>

  <div class="angka5">
    <div><span>Masa khidmat</span><b>${Hitung.teksKhidmat(s)}</b><small>sejak ${fmtTgl(Hitung.tglMasuk(s), 1)}</small></div>
    <div><span>JP/bulan</span><b>${m.tanpaJP ? '–' : bulat(m.jpBulan)}</b><small>${m.tanpaJP ? 'tidak mengajar' : 'predikat ' + m.tingkat}</small></div>
    <div><span>Panitia semester ini</span><b>${ppSem.n}×</b><small>${ppSem.poin} poin · total ${panitia.length}× sejak masuk</small></div>
    <div><span>Prestasi</span><b>${pres.length}</b><small>${pres.filter(p => p.jenis === 'santri').length} membina santri</small></div>
    <div><span>Pendidikan</span><b>${pend ? pend.jenjang : '–'}</b><small>${esc(pend?.jurusan || 'belum diisi')}</small></div>
  </div>

  <div class="grid2">
    <section class="kartu"><div class="kartu-h"><h2>Identitas & kontak</h2><button class="lnk" data-act="ubahIdentitas" data-id="${s.id}">Ubah</button></div>
      <dl class="dl">
        <dt>Jenis kelamin</dt><dd>${s.jk === 'P' ? 'Perempuan' : 'Laki-laki'}</dd>
        <dt>Tempat, tgl lahir</dt><dd>${esc(s.tempat_lahir || '–')}, ${fmtTgl(s.tgl_lahir)}</dd>
        <dt>Alamat</dt><dd>${esc(s.alamat || '–')}</dd>
        <dt>Nomor HP</dt><dd>${UI.waLink(s.hp)}</dd>
        <dt>Tahun masuk</dt><dd>${s.tahun_masuk || '–'} · ${s.asal === 'dayah' ? 'asal dayah' : 'dari luar'}</dd>
        <dt>Status</dt><dd>${s.status}${(s.status_riwayat || []).length ? ` <small class="muted">(${s.status_riwayat.map(r => `${r.status} ${fmtTgl(r.tanggal, 1)}`).join('; ')})</small>` : ''}</dd>
      </dl></section>
    <section class="kartu"><div class="kartu-h"><h2>Riwayat pendidikan</h2><button class="lnk" data-act="tambahPendidikan" data-sdm="${s.id}">+ Tambah</button></div>
      <ol class="gw-mini">${D.pendidikan.filter(p => p.sdm === s.id).sort((a, b) => (+b.tahun_lulus) - (+a.tahun_lulus)).map(p => `<li><b>${p.jenjang}</b> ${esc(p.jurusan || '')}<small>${esc(p.kampus || '')} · lulus ${p.tahun_lulus || '–'}${+p.tahun_lulus >= +s.tahun_masuk ? ' · sambil berkhidmat' : ''}</small>
        <span class="aksi-kecil"><button class="lnk" data-act="ubahPendidikan" data-id="${p.id}">Ubah</button> <button class="lnk bahaya" data-act="hapusPendidikan" data-id="${p.id}">Hapus</button></span></li>`).join('') || '<li class="muted">Belum diisi.</li>'}</ol></section>
  </div>

  <section class="kartu"><div class="kartu-h"><h2>Perjalanan per semester</h2><small class="muted">sejak masuk · geser untuk melihat semester lama</small></div>
    <div class="grid2 rapat">
      <div><h3 class="sub">JP per semester <span class="tren-l ${tJP.t === 'Meningkat' ? 'naik' : tJP.t === 'Menurun' ? 'turun' : ''}">${tJP.t} ${tJP.p ? (tJP.p > 0 ? '+' : '') + tJP.p + '%' : ''}</span></h3>
        <div class="gulir-x ke-akhir">${UI.kolom(seri.map(x => ({ label: x.sem.pendek, nilai: [{ v: x.v ? x.v.jp : 0, warna: '#13306E' }], teks: x.v ? bulat(x.v.jp) : '–' })), { satuan: 'JP' })}</div>
        <small class="muted">JP mengajar madrasah, tahfidz & LPP per semester (JP/bulan × 6), 1 JP = ${Hitung.A.jp.menit} menit.</small></div>
      <div><h3 class="sub">Kepanitiaan per semester <span class="tren-l ${tP > 0 ? 'naik' : tP < 0 ? 'turun' : ''}">${tP > 0 ? '+' : ''}${tP} kegiatan</span></h3>
        <div class="gulir-x ke-akhir">${UI.kolom(seri.map(x => ({ label: x.sem.pendek, nilai: [{ v: x.panitia.pimpinan, warna: '#B8923A' }, { v: x.panitia.anggota, warna: '#3E6B2F' }], teks: x.panitia.n || '' })), { satuan: 'kegiatan' })}</div>
        <div class="legenda"><span><i style="background:#B8923A"></i>Pimpinan panitia</span><span><i style="background:#3E6B2F"></i>Anggota/seksi</span><span class="muted">SK dibatalkan tidak dihitung</span></div></div>
    </div>
    <div class="catatan-piket"><div class="kartu-h"><h3 class="sub">Catatan tambahan · Guru piket</h3><button class="lnk" data-act="tambahPiket" data-sdm="${s.id}">+ Piket</button></div>
      ${D.piket.filter(p => p.sdm === s.id).map(p => `<div class="piket-b"><span><b>${(p.hari || []).join(', ')}</b> · ${esc(p.unit || '')} · sejak ${fmtTgl(p.sejak, 1)}${p.sampai ? ' s.d. ' + fmtTgl(p.sampai, 1) : ''} ${esc(p.ket || '')}</span><span><button class="lnk" data-act="ubahPiket" data-id="${p.id}">Ubah</button> <button class="lnk bahaya" data-act="hapusPiket" data-id="${p.id}">Hapus</button></span></div>`).join('') || '<p class="small muted">Tidak ada tugas piket. Piket dihitung ke mandat, tidak ke grafik JP.</p>'}</div>
  </section>

  <section class="kartu"><div class="kartu-h"><h2>Penugasan & JP</h2>${m.tanpaJP ? UI.pil('Tanpa JP', 'info') : UI.tingkat(m.tingkat)}</div>
    <div class="mandat-besar"><b>${bulat(m.jpBulan)}</b> JP/bulan · ≈ ${bulat(m.jamBulan, 1)} jam ${m.tanpaJP ? '' : UI.batang(m, m.total)}</div>${m.tanpaJP ? '' : UI.legenda()}
    <div class="kotak-tugas"><div class="kartu-h"><h3 class="sub">Tugas tambahan & SK</h3><button class="lnk" data-act="tambahTugas" data-sdm="${s.id}">+ Tugas tambahan</button></div>
      ${tugasAll.map(t => { const st = Hitung.statusTugas(t); return `<div class="tugas-b st-${st.k}"><div><b>${esc(t.nama)}</b><small>${t.no_sk ? 'SK ' + esc(t.no_sk) : 'Tanpa SK'} ${t.bukti ? `· <a href="${esc(t.bukti)}" target="_blank" rel="noopener">berkas SK</a>` : ''} · ${fmtTgl(t.mulai, 1)} – ${t.selesai ? fmtTgl(t.selesai, 1) : 'sekarang'}</small></div>
        ${UI.pil(st.t, st.k === 'berjalan' ? 'ok' : st.k === 'segera' ? 'peringatan' : '')}<span class="aksi-kecil">${['berjalan', 'segera'].includes(st.k) ? `<button class="lnk" data-act="akhiriTugas" data-id="${t.id}">Akhiri hari ini</button>` : ''} <button class="lnk" data-act="ubahTugas" data-id="${t.id}">Ubah</button></span></div>`; }).join('') || '<p class="small muted">Belum ada tugas tambahan.</p>'}</div>
    ${tabelRincian(m)}</section>

  ${riwayatLengkap(s, seri, rataJP, kepalaDulu, panitia, pres)}

  <div class="grid2">
    ${capai.cabang.length || capai.lomba.length ? `<section class="kartu"><div class="kartu-h"><h2>Capaian pembinaan LPP</h2>${UI.pil(capai.indikator, capai.indikator === 'Berhasil' ? 'ok' : capai.indikator === 'Aktif berlomba' ? 'info' : 'peringatan')}</div>
      <p class="small">Cabang: ${capai.cabang.map(c => esc(c.nama)).join(', ') || '–'}</p>${medali(capai)}
      <ul class="lomba-mini">${capai.lomba.slice(0, 4).map(l => `<li>${esc(l.nama)} <small>${fmtTgl(l.tanggal, 1)} · ${l.tingkat} · <b>${l.hasil}</b></small></li>`).join('')}</ul></section>` : ''}
    <section class="kartu"><div class="kartu-h"><h2>Prestasi</h2><button class="lnk" data-act="tambahPrestasi" data-sdm="${s.id}">+ Prestasi</button></div>
      ${pres.length ? `<ul class="pres">${pres.sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)).map(p => `<li>${ikon('bintang', 'kecil emas')}<span>${esc(p.nama)}<small>${p.jenis === 'santri' ? 'Membina santri' : 'Pribadi'} · ${esc(p.tingkat || '')} · ${fmtTgl(p.tanggal, 1)}</small></span><button class="lnk" data-act="ubahPrestasi" data-id="${p.id}">Ubah</button></li>`).join('')}</ul>` : '<p class="muted small">Belum ada prestasi tercatat.</p>'}</section>
    <section class="kartu"><div class="kartu-h"><h2>Kesiapan amanah</h2>${UI.pil(k.label, k.kelas)}</div>
      <ul class="syarat-l">${k.syarat.map(x => `<li class="${x.ok ? 'ok' : ''}"><b>${x.ok ? '✓' : '–'}</b><span>${esc(x.t)}<small>${esc(x.ket)}</small></span></li>`).join('')}</ul>
      ${k.saran.length ? `<ul class="saran">${k.saran.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${usl.length ? `<h3 class="sub">Riwayat usulan</h3>${usl.map(u => `<div class="usl"><div><b>${esc(u.amanah)}</b><small>${esc(u.jenis)} · ${fmtTgl(u.tanggal, 1)}</small></div>${statusUsulan(u)}<button class="ib" data-act="kelolaUsulan" data-id="${u.id}">${ikon('kanan')}</button></div>`).join('')}` : ''}</section>
  </div>
  <div class="tengah"><button class="btn emas" data-act="cetakRiwayat" data-id="${s.id}">${ikon('cetak', 'kecil')} Cetak riwayat lengkap (A4 berkop)</button></div>
  ${UI.jejakUbah(s)}`;
  return { judul: s.nama, menu: 'sdm', html, setelah: () => $$('.ke-akhir').forEach(e => e.scrollLeft = e.scrollWidth) };
};
Aksi.pindahProfil = el => { location.hash = '#/profil/' + el.value; };

function medali(c) {
  return `<div class="medali"><div class="md emas"><b>${c.j1}</b><small>Juara 1</small></div><div class="md perak"><b>${c.j2}</b><small>Juara 2</small></div><div class="md perunggu"><b>${c.j3}</b><small>Juara 3</small></div></div>
    <div class="lpp-angka"><span><b>${c.ikut12}</b> lomba 12 bln</span><span><b>${c.santri}</b> santri dikirim</span><span><b>${c.persen}%</b> berbuah juara</span><span>Tertinggi: <b>${c.tertinggi}</b></span></div>`;
}

const JENIS_PERISTIWA = {
  mulai: ['Mulai khidmat', '#13306E', '◆'], status: ['Status', '#3E6B2F', '★'], jabatan: ['Jabatan & amanah', '#B8923A', '▲'], 'jabatan-selesai': ['Selesai amanah', '#8A7A5A', '▽'],
  naik: ['Naik predikat mandat', '#6B4C8A', '↑'], panitia: ['Kepanitiaan', '#3E6B2F', '●'], prestasi: ['Prestasi', '#D94137', '✦'], pendidikan: ['Pendidikan', '#3F5E6B', '▣'],
  usulan: ['Usulan amanah', '#C98A00', '✉'], keluar: ['Keluar/mutasi', '#B42F26', '■'], lain: ['Lainnya', '#7D6253', '•']
};
const SARING_RIWAYAT = { semua: null, jabatan: ['jabatan', 'jabatan-selesai', 'naik', 'usulan'], panitia: ['panitia'], prestasi: ['prestasi'], pendidikan: ['pendidikan'], status: ['mulai', 'status', 'keluar'] };

function riwayatLengkap(s, seri, rataJP, amanah, panitia, pres) {
  const ev = Hitung.peristiwa(s.id).filter(e => !SARING_RIWAYAT[UIProf.saring] || SARING_RIWAYAT[UIProf.saring].includes(e.jenis));
  const perTA = {}; ev.forEach(e => (perTA[Hitung.tahunAjaran(e.tanggal)] = perTA[Hitung.tahunAjaran(e.tanggal)] || []).push(e));
  const tas = Object.keys(perTA).sort().reverse();
  const tampil = UIProf.semuaTahun ? tas : tas.slice(0, 3);
  const semInfo = (ta, g) => { const t0 = +ta.slice(0, 4); const x = seri.find(z => z.key === `${t0}-${g}`); return x ? `${g === 1 ? 'Ganjil' : 'Genap'} ${x.v ? bulat(x.v.jp) + ' JP' : '– JP'} · ${x.panitia.n} panitia` : ''; };
  return `<section class="kartu"><div class="kartu-h"><h2>Riwayat lengkap sejak masuk</h2><button class="btn kecil sek" data-act="tambahRiwayat" data-sdm="${s.id}">+ Riwayat lama</button></div>
    <div class="ring-riw">
      <div><span>Tahun masuk</span><b>${s.tahun_masuk}</b><small>${Hitung.teksKhidmat(s)}</small></div>
      <div><span>Semester</span><b>${seri.length}</b></div>
      <div><span>Amanah dipegang</span><b>${amanah.length}</b></div>
      <div><span>Panitia</span><b>${panitia.length}</b><small>${panitia.filter(p => p.pimpinan).length} pimpinan</small></div>
      <div><span>Prestasi</span><b>${pres.length}</b></div>
      <div><span>Rata-rata JP</span><b>${rataJP}</b><small>per semester</small></div></div>
    <div class="tabs kecil">${[['semua', 'Semua'], ['jabatan', 'Jabatan & mandat'], ['panitia', 'Kepanitiaan'], ['prestasi', 'Prestasi'], ['pendidikan', 'Pendidikan'], ['status', 'Status']].map(([k, t]) => `<button data-act="saringRiwayat" data-k="${k}" aria-selected="${UIProf.saring === k}">${t}</button>`).join('')}</div>
    <div class="gw">${tampil.map(ta => `<div class="gw-ta"><div class="gw-th"><b>${ta}</b><small>${[semInfo(ta, 1), semInfo(ta, 2)].filter(Boolean).join(' · ')}</small></div>
      ${perTA[ta].map(e => { const j = JENIS_PERISTIWA[e.jenis] || JENIS_PERISTIWA.lain;
        return `<div class="gw-e ${e.batal ? 'batal' : ''}" style="--w:${j[1]}"><span class="gw-i">${j[2]}</span><div><b>${esc(e.judul)}</b><small>${fmtTgl(e.tanggal)} ${e.ket ? '· ' + esc(e.ket) : ''}</small>
          <span class="tanda">${e.batal ? UI.pil('dibatalkan', 'bahaya') : ''}${e.bukti ? UI.pil('Terverifikasi', 'ok') : UI.pil('Tanpa bukti', 'peringatan')}${e.contoh ? UI.pil('Data contoh') : ''}
          ${e.skId ? `<a class="lnk" href="#/sk/lihat/${e.skId}">lihat SK</a>` : ''}${e.link ? `<a class="lnk" href="${esc(e.link)}" target="_blank" rel="noopener">bukti</a>` : ''}
          ${e.riwayatId ? `<button class="lnk" data-act="ubahRiwayat" data-id="${e.riwayatId}">ubah</button>` : ''}</span></div></div>`; }).join('')}</div>`).join('') || '<p class="muted">Belum ada peristiwa.</p>'}</div>
    ${tas.length > 3 ? `<div class="tengah"><button class="btn sek kecil" data-act="semuaTahun">${UIProf.semuaTahun ? 'Tampilkan 3 tahun terakhir' : `Tampilkan semua (${tas.length} tahun ajaran)`}</button></div>` : ''}</section>`;
}
Aksi.saringRiwayat = el => { UIProf.saring = el.dataset.k; App.segarkan(); };
Aksi.semuaTahun = () => { UIProf.semuaTahun = !UIProf.semuaTahun; App.segarkan(); };

/* ---------- foto ---------- */
Aksi.unggahFoto = async el => {
  const f = el.files[0]; if (!f) return;
  const s = Hitung.sdm(el.dataset.id); s.foto = await UI.kompresFoto(f, 40);
  await simpan('sdm', s, `Foto disimpan (${Math.round(s.foto.length * .75 / 1024)} KB)`);
};
Aksi.hapusFoto = async el => { const s = Hitung.sdm(el.dataset.id); if (!await UI.konfirmasi('Hapus foto', 'Hapus foto ' + esc(s.nama) + '?', 'Hapus', 1)) return; delete s.foto; await simpan('sdm', s, 'Foto dihapus'); };

/* ---------- status & tugas ---------- */
Aksi.ubahStatusTugas = async el => {
  const s = Hitung.sdm(el.dataset.id);
  const v = await UI.form('Ubah status & tugas', [
    { k: 'status', t: 'Status SDM', tipe: 'pilih', opsi: STATUS_SDM }, { k: 'golongan', t: 'Golongan', tipe: 'pilih', opsi: Object.entries(GOLONGAN).map(([k, g]) => [k, g.nama]) },
    { k: 'tugas_utama', t: 'Tugas utama', lebar: 'penuh' }, { k: 'no_sk', t: 'Nomor SK perubahan status (bila ada)', lebar: 'penuh' },
    { t: 'Tugas tambahan dikelola di bagian <b>Penugasan & mandat</b> di profil ini.', tipe: 'info' }], s);
  if (!v) return;
  if (v.status !== s.status) (s.status_riwayat = s.status_riwayat || []).push({ tanggal: iso(hariIni()), status: v.status, no_sk: v.no_sk, ket: `Dari ${s.status}` });
  const lama = `${s.status}/${s.tugas_utama}`;
  s.status = v.status; s.golongan = v.golongan; s.tugas_utama = v.tugas_utama;
  await simpan('sdm', s, 'Status & tugas disimpan', ['Ubah status/tugas', `${s.nama}: ${lama} → ${s.status}/${s.tugas_utama}`]);
};
const FIELD_TUGAS = [{ k: 'nama', t: 'Nama tugas tambahan', wajib: 1, lebar: 'penuh', ph: 'contoh: Waka Kurikulum' }, { k: 'no_sk', t: 'Nomor SK' }, { k: 'bukti', t: 'Tautan berkas SK', tipe: 'url', ph: 'https://drive.google.com/…' },
  { k: 'mulai', t: 'Tanggal mulai', tipe: 'tanggal', wajib: 1 }, { k: 'selesai', t: 'Tanggal selesai', tipe: 'tanggal' }];
Aksi.tambahTugas = async el => {
  const v = await UI.form('Tambah tugas tambahan', FIELD_TUGAS, { mulai: iso(hariIni()) }); if (!v) return;
  await simpan('tugas', { sdm: el.dataset.sdm, ...v }, 'Tugas tambahan ditambahkan', ['Tambah tugas tambahan', `${nm(el.dataset.sdm)}: ${v.nama}`]);
};
Aksi.ubahTugas = async el => {
  const t = D.tugas.find(x => x.id === el.dataset.id);
  const v = await UI.modal('Ubah tugas tambahan', `<form class="grid-form">${FIELD_TUGAS.map(f => UI.field(f, t[f.k])).join('')}</form>`, { tombol: [
    { t: 'Hapus', kelas: 'bahaya sek', nilai: 'hapus' }, { t: 'Batal', kelas: 'sek', nilai: false },
    { t: 'Simpan', aksi: m => { const o = {}; FIELD_TUGAS.forEach(f => o[f.k] = $(`[name="${f.k}"]`, m).value.trim()); if (!o.nama || !o.mulai) { UI.toast('Nama & tanggal mulai wajib', 'peringatan'); return false; } return o; } }] });
  if (v === 'hapus') { if (await UI.konfirmasi('Hapus tugas', 'Hapus catatan tugas ini? Bila tugas sudah selesai, lebih baik gunakan tanggal selesai agar riwayat tetap ada.', 'Hapus', 1)) { await Store.del('tugas', t.id); await Store.log('Hapus tugas tambahan', `${nm(t.sdm)}: ${t.nama}`); App.segarkan(); } return; }
  if (!v || v === true) return;
  await simpan('tugas', { ...t, ...v }, 'Tugas disimpan', ['Ubah tugas tambahan', `${nm(t.sdm)}: ${v.nama}`]);
};
Aksi.akhiriTugas = async el => {
  const t = D.tugas.find(x => x.id === el.dataset.id);
  if (!await UI.konfirmasi('Akhiri tugas', `Akhiri tugas <b>${esc(t.nama)}</b> per hari ini (${fmtTgl(iso(hariIni()))})? Riwayatnya tetap tersimpan.`, 'Akhiri hari ini')) return;
  const d = hariIni(); d.setDate(d.getDate() - 1);
  await simpan('tugas', { ...t, selesai: iso(d) }, 'Tugas diakhiri', ['Akhiri tugas tambahan', `${nm(t.sdm)}: ${t.nama}`]);
};

/* ---------- pendidikan ---------- */
const FIELD_PEND = [{ k: 'jenjang', t: 'Jenjang', tipe: 'pilih', opsi: JENJANG, wajib: 1 }, { k: 'tahun_lulus', t: 'Tahun lulus', tipe: 'angka' }, { k: 'jurusan', t: 'Jurusan', lebar: 'penuh' }, { k: 'kampus', t: 'Kampus / sekolah', lebar: 'penuh' }];
Aksi.tambahPendidikan = async el => { const v = await UI.form('Tambah pendidikan', FIELD_PEND, { jenjang: 'S1' }); if (v) await simpan('pendidikan', { sdm: el.dataset.sdm, ...v }); };
Aksi.ubahPendidikan = async el => { const p = D.pendidikan.find(x => x.id === el.dataset.id); const v = await UI.form('Ubah pendidikan', FIELD_PEND, p); if (v) await simpan('pendidikan', { ...p, ...v }); };
Aksi.hapusPendidikan = async el => { if (await UI.konfirmasi('Hapus', 'Hapus data pendidikan ini?', 'Hapus', 1)) { await Store.del('pendidikan', el.dataset.id); App.segarkan(); } };

/* ---------- piket ---------- */
const FIELD_PIKET = [{ k: 'hari', t: 'Hari piket', tipe: 'multi', opsi: HARI, wajib: 1 }, { k: 'unit', t: 'Unit', tipe: 'pilih', opsi: ['MA', 'MTS', 'THF', 'PGS', 'MNB'] },
  { k: 'sejak', t: 'Sejak tanggal', tipe: 'tanggal', wajib: 1 }, { k: 'sampai', t: 'Sampai (kosong = masih)', tipe: 'tanggal' }, { k: 'ket', t: 'Keterangan', lebar: 'penuh' }];
Aksi.tambahPiket = async el => { const v = await UI.form('Tambah tugas piket', FIELD_PIKET, { sejak: iso(hariIni()) }); if (v) await simpan('piket', { sdm: el.dataset.sdm, ...v }, 'Piket disimpan', ['Ubah piket', `${nm(el.dataset.sdm)}: ${v.hari.join(', ')}`]); };
Aksi.ubahPiket = async el => { const p = D.piket.find(x => x.id === el.dataset.id); const v = await UI.form('Ubah tugas piket', FIELD_PIKET, p); if (v) await simpan('piket', { ...p, ...v }, 'Piket disimpan', ['Ubah piket', `${nm(p.sdm)}: ${v.hari.join(', ')}`]); };
Aksi.hapusPiket = async el => { const p = D.piket.find(x => x.id === el.dataset.id); if (await UI.konfirmasi('Hapus piket', 'Hapus catatan piket ini? (Untuk mengakhiri, lebih baik isi tanggal "sampai")', 'Hapus', 1)) { await Store.del('piket', p.id); await Store.log('Hapus piket', nm(p.sdm)); App.segarkan(); } };

/* ---------- prestasi ---------- */
const FIELD_PRES = [{ k: 'nama', t: 'Nama prestasi', wajib: 1, lebar: 'penuh' }, { k: 'jenis', t: 'Jenis', tipe: 'pilih', opsi: [['pribadi', 'Prestasi pribadi'], ['santri', 'Membina santri berprestasi']] },
  { k: 'peringkat', t: 'Peringkat', ph: 'Juara 1 / Terbaik' }, { k: 'tingkat', t: 'Tingkat', tipe: 'pilih', opsi: TINGKAT_LOMBA }, { k: 'tanggal', t: 'Tanggal', tipe: 'tanggal', wajib: 1 },
  { k: 'santri', t: 'Nama santri (bila membina)' }, { k: 'bukti', t: 'Tautan bukti/sertifikat', tipe: 'url', lebar: 'penuh' }];
Aksi.tambahPrestasi = async el => { const v = await UI.form('Tambah prestasi', FIELD_PRES, { jenis: 'pribadi', tingkat: 'Kabupaten', tanggal: iso(hariIni()) }); if (v) await simpan('prestasi', { sdm: el.dataset.sdm, ...v }, 'Prestasi disimpan', ['Tambah prestasi', `${nm(el.dataset.sdm)}: ${v.nama}`]); };
Aksi.ubahPrestasi = async el => {
  const p = D.prestasi.find(x => x.id === el.dataset.id);
  const v = await UI.modal('Ubah prestasi', `<form class="grid-form">${FIELD_PRES.map(f => UI.field(f, p[f.k])).join('')}</form>`, { tombol: [{ t: 'Hapus', kelas: 'bahaya sek', nilai: 'hapus' }, { t: 'Batal', kelas: 'sek', nilai: false },
    { t: 'Simpan', aksi: m => { const o = {}; FIELD_PRES.forEach(f => o[f.k] = $(`[name="${f.k}"]`, m).value.trim()); return o; } }] });
  if (v === 'hapus') { if (await UI.konfirmasi('Hapus', 'Hapus prestasi ini?', 'Hapus', 1)) { await Store.del('prestasi', p.id); App.segarkan(); } return; }
  if (v && v !== true) await simpan('prestasi', { ...p, ...v });
};

/* ---------- riwayat lama ---------- */
const FIELD_RIW = [{ k: 'jenis', t: 'Jenis', tipe: 'pilih', opsi: [['panitia', 'Kepanitiaan'], ['jabatan', 'Jabatan / amanah'], ['prestasi', 'Prestasi'], ['lain', 'Lainnya']], wajib: 1 },
  { k: 'tanggal', t: 'Tanggal', tipe: 'tanggal', wajib: 1 }, { k: 'kegiatan', t: 'Kegiatan', lebar: 'penuh', ph: 'contoh: Peringatan Maulid Nabi 2018' },
  { k: 'jabatan', t: 'Jabatan', ph: 'contoh: Ketua Panitia / Waka Kesiswaan' }, { k: 'sampai', t: 'Sampai (untuk jabatan)', tipe: 'tanggal' },
  { k: 'no_sk', t: 'Nomor SK / surat' }, { k: 'bukti', t: 'Tautan bukti', tipe: 'url' }, { k: 'ket', t: 'Keterangan', tipe: 'area', baris: 2 }];
Aksi.tambahRiwayat = async el => {
  const v = await UI.form('Tambah riwayat lama', FIELD_RIW, { jenis: 'panitia' }); if (!v) return;
  if (!v.kegiatan && !v.jabatan) return UI.toast('Isi kegiatan atau jabatan', 'peringatan');
  await simpan('riwayat', { sdm: el.dataset.sdm, ...v }, 'Riwayat ditambahkan', ['Tambah riwayat', `${nm(el.dataset.sdm)}: ${v.kegiatan || v.jabatan}`]);
};
Aksi.ubahRiwayat = async el => {
  const r = D.riwayat.find(x => x.id === el.dataset.id);
  const v = await UI.modal('Ubah riwayat', `<form class="grid-form">${FIELD_RIW.map(f => UI.field(f, r[f.k])).join('')}</form>`, { tombol: [{ t: 'Hapus', kelas: 'bahaya sek', nilai: 'hapus' }, { t: 'Batal', kelas: 'sek', nilai: false },
    { t: 'Simpan', aksi: m => { const o = {}; FIELD_RIW.forEach(f => o[f.k] = $(`[name="${f.k}"]`, m).value.trim()); return o; } }] });
  if (v === 'hapus') { if (await UI.konfirmasi('Hapus riwayat', 'Hapus riwayat ini?', 'Hapus', 1)) { await Store.del('riwayat', r.id); await Store.log('Hapus riwayat', `${nm(r.sdm)}: ${r.kegiatan || r.jabatan}`); App.segarkan(); } return; }
  if (v && v !== true) await simpan('riwayat', { ...r, ...v, contoh: false }, 'Riwayat disimpan', ['Ubah riwayat', `${nm(r.sdm)}: ${v.kegiatan || v.jabatan}`]);
};

/* ---------- keluar / aktif kembali ---------- */
/* Mode uji coba: hapus SDM permanen beserta data miliknya; namanya dicabut dari pemetaan, panitia, dan lomba. */
const MILIK_SDM = { pendidikan: 'sdm', tugas: 'sdm', piket: 'sdm', riwayat: 'sdm', prestasi: 'sdm', usulan: 'sdm', musyrif: 'sdm', roster: 'guru' };
Aksi.hapusSDM = async el => {
  const s = Hitung.sdm(el.dataset.id); if (!s || !modeUji()) return;
  if (!await UI.konfirmasi('Hapus SDM', `<b>${esc(s.nama)}</b> akan dihapus permanen beserta riwayat, pendidikan, prestasi, tugas, dan jadwalnya. Namanya juga dicabut dari halaqah, cabang LPP, Badan Usaha, lomba, dan susunan panitia SK.<br><br>Hanya untuk masa uji coba. Lanjutkan?`, 'Hapus permanen', 1)) return;
  const id = s.id;
  const bersih = v => Array.isArray(v) ? v.filter(x => x !== id).map(bersih) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === id ? '' : bersih(x)])) : v;
  try {
    for (const k of KOLEKSI) {
      if (k === 'sdm' || k === 'arsip' || k === 'log') continue;
      for (const o of D[k].slice()) {
        if (MILIK_SDM[k] && o[MILIK_SDM[k]] === id) { await Store.del(k, o.id); continue; }
        const j = JSON.stringify(o); if (!j.includes(`"${id}"`)) continue;
        await Store.put(k, bersih(o));
      }
    }
    await Store.del('sdm', id);
  } catch (e) { return UI.toast('Gagal menghapus: ' + (e.message || e), 'bahaya'); }
  await Store.log('Hapus SDM (uji coba)', s.nama);
  UI.toast(s.nama + ' dihapus'); location.hash = '#/sdm';
};
Aksi.tandaiKeluar = async el => {
  const s = Hitung.sdm(el.dataset.id);
  const v = await UI.form(`Tandai keluar/mutasi · ${esc(s.nama)}`, [{ k: 'jenis', t: 'Jenis', tipe: 'pilih', opsi: JENIS_KELUAR, wajib: 1 }, { k: 'tanggal', t: 'Tanggal', tipe: 'tanggal', wajib: 1, nilai: iso(hariIni()) },
    { k: 'no_sk', t: 'Nomor SK' }, { k: 'ket', t: 'Keterangan', tipe: 'area' }, { t: 'SDM disembunyikan dari dashboard, tetapi seluruh riwayatnya tetap tersimpan dan bisa diaktifkan kembali.', tipe: 'info' }]);
  if (!v) return;
  s.aktif = false; s.keluar = v;
  await Store.put('sdm', s); await Store.log('SDM keluar', `${s.nama}: ${v.jenis}`); UI.toast('SDM ditandai keluar'); App.segarkan();
};
Aksi.aktifkanKembali = async el => {
  const s = Hitung.sdm(el.dataset.id);
  if (!await UI.konfirmasi('Aktifkan kembali', `Aktifkan kembali ${esc(s.nama)}? Catatan keluar disimpan dalam riwayat status.`, 'Aktifkan')) return;
  (s.status_riwayat = s.status_riwayat || []).push({ tanggal: s.keluar?.tanggal, status: 'Keluar', ket: `${s.keluar?.jenis || ''} ${s.keluar?.ket || ''}`.trim(), no_sk: s.keluar?.no_sk });
  (s.status_riwayat).push({ tanggal: iso(hariIni()), status: 'Aktif kembali', ket: '' });
  s.aktif = true; s.keluar_lama = [...(s.keluar_lama || []), s.keluar]; delete s.keluar;
  await Store.put('sdm', s); await Store.log('SDM aktif kembali', s.nama); UI.toast('SDM aktif kembali'); App.segarkan();
};
Aksi.cetakProfil = el => Cetak.riwayat(el.dataset.id, true);
Aksi.cetakRiwayat = el => Cetak.riwayat(el.dataset.id);
