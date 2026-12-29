/* Pemetaan Tugas · Pendidikan & Prestasi · Capaian LPP · Kalender & Kepanitiaan */
const UIPem = { tab: 'roster', unit: 'MA', kelas: '' };

Hal.pemetaan = (tab) => {
  if (tab) UIPem.tab = tab;
  const tabs = [['roster', 'Roster MA/MTs'], ['halaqah', 'Halaqah Tahfidz'], ['cabang', 'Cabang LPP'], ['asrama', 'Pengasuhan'], ['bu', 'Badan Usaha'], ['unit', 'Unit & kepala']];
  const f = { roster: pemRoster, halaqah: pemHalaqah, cabang: pemCabang, asrama: pemAsrama, bu: pemBU, unit: pemUnit }[UIPem.tab] || pemRoster;
  return { judul: 'Pemetaan Tugas', html: `${UI.hero('Pemetaan Tugas', 'Sumber perhitungan JP dan mandat. Semua dapat diubah Sekjen atau diunggah lewat Excel.', { eyebrow: 'Sumber daya', ayat: 'pemetaan',
    aksi: `<button class="btn sek" data-act="imporExcel" data-jenis="${UIPem.tab}">Impor Excel</button><button class="btn sek" data-act="unduhTemplate" data-jenis="${UIPem.tab}">${ikon('unduh', 'kecil')} Template</button>` })}
    ${UI.pilihSem()}${pemKosong()}
    <div class="tabs gulir">${tabs.map(([k, t]) => `<a href="#/pemetaan/${k}" aria-selected="${UIPem.tab === k}">${t}</a>`).join('')}</div>${f()}` };
};
/** Banner saat pemetaan semester yang dilihat masih kosong: tawarkan salin dari semester terakhir yang berisi. */
function pemKosong() {
  const k = Hitung.semLihat; if (Hitung.adaPem(k)) return '';
  const dari = Hitung.semesterTersedia().find(x => x < k && Hitung.adaPem(x));
  return `<div class="banner peringatan"><span>Pemetaan tugas <b>${Hitung.semKey(k).nama}</b> masih kosong, sehingga JP semester ini 0.${dari ? ` Salin dari <b>${Hitung.semKey(dari).nama}</b> lalu sesuaikan yang berubah, atau impor dari Excel.` : ' Isi langsung atau impor dari Excel.'}</span>
    ${dari ? `<button class="btn kecil emas" data-act="salinPemetaan" data-dari="${dari}">Salin dari ${Hitung.semKey(dari).pendek}</button>` : ''}</div>`;
}
Aksi.gantiSem = el => { Hitung.semLihat = el.value; App.segarkan(); };
Aksi.semGeser = el => { if (el.dataset.ke) { Hitung.semLihat = el.dataset.ke; App.segarkan(); } };
Aksi.semKini = () => { Hitung.semLihat = null; App.segarkan(); };
Aksi.salinPemetaan = async el => {
  const dari = el.dataset.dari, ke = Hitung.semLihat, nDari = Hitung.semKey(dari).nama, nKe = Hitung.semKey(ke).nama;
  const jml = PEM_KOL.map(k => [k, Hitung.pem(k, dari).length]).filter(x => x[1]);
  const NAMA = { roster: 'sel roster', halaqah: 'halaqah', cabang: 'cabang LPP', musyrif: 'musyrif', bu: 'badan usaha' };
  if (!await UI.konfirmasi('Salin pemetaan tugas', `Pemetaan <b>${nDari}</b> (${jml.map(([k, n]) => `${n} ${NAMA[k]}`).join(', ')}) disalin ke <b>${nKe}</b>. Data ${nDari} tetap utuh; setelah disalin, ubah yang berbeda di semester baru.`, 'Salin')) return;
  for (const [k] of jml) {
    if (Hitung.pem(k, ke).length) continue;
    await Store.putMany(k, Hitung.pem(k, dari).map(o => { const b = { ...o, sem: ke }; delete b.id; delete b.diubah; delete b.diubah_oleh; return b; }));
  }
  await Store.log('Salin pemetaan tugas', `${nDari} → ${nKe}`); UI.toast('Pemetaan disalin ke ' + nKe); App.segarkan(); App.lencana && App.lencana();
};

function pemRoster() {
  const rows = Hitung.pem('roster').filter(r => r.unit === UIPem.unit);
  const kelasAll = [...new Set(rows.map(r => r.kelas))].sort();
  if (!UIPem.kelas || !kelasAll.includes(UIPem.kelas)) UIPem.kelas = kelasAll[0] || '';
  const maxJam = Math.max(8, ...rows.map(r => +r.jam || 0));
  const sel = rows.filter(r => r.kelas === UIPem.kelas);
  const perGuru = {}; rows.forEach(r => { (perGuru[r.guru] = perGuru[r.guru] || { n: 0, mapel: new Set() }).n++; perGuru[r.guru].mapel.add(r.mapel); });
  return `<div class="saring"><select data-ubah="pemUnit">${['MA', 'MTS'].map(u => `<option value="${u}" ${UIPem.unit === u ? 'selected' : ''}>${u === 'MA' ? 'Madrasah Aliyah' : 'Madrasah Tsanawiyah'}</option>`).join('')}</select>
    <select data-ubah="pemKelas">${kelasAll.map(k => `<option ${k === UIPem.kelas ? 'selected' : ''}>${k}</option>`).join('')}</select>
    <button class="btn sek kecil" data-act="tambahKelas">+ Kelas</button></div>
  ${UIPem.kelas ? `<section class="kartu"><div class="kartu-h"><h2>Roster kelas ${esc(UIPem.kelas)}</h2><small class="muted">Ketuk sel untuk mengisi guru & mapel · 1 sel = 1 JP/pekan</small></div>
    <div class="gulir-x"><table class="roster"><thead><tr><th>Jam</th>${HARI.slice(0, 6).map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>
    ${Array.from({ length: maxJam }, (_, j) => `<tr><th>${j + 1}</th>${HARI.slice(0, 6).map(h => { const r = sel.find(x => x.hari === h && +x.jam === j + 1);
      return `<td data-act="selRoster" data-hari="${h}" data-jam="${j + 1}" role="button" tabindex="0" class="${r ? 'isi' : ''}">${r ? `<b>${esc(r.mapel)}</b><small>${esc(nm(r.guru))}</small>` : '+'}</td>`; }).join('')}</tr>`).join('')}
    </tbody></table></div></section>` : UI.kosong('Belum ada kelas. Tambah kelas atau impor roster dari Excel.')}
  <section class="kartu"><div class="kartu-h"><h2>Rekap JP per guru · ${UIPem.unit === 'MA' ? 'MA' : 'MTs'}</h2></div>
    <div class="tabel-wrap"><table class="tabel"><thead><tr><th>Guru</th><th>Mapel</th><th class="ka">JP/pekan</th><th class="ka">JP/bulan</th><th class="ka">≈ Jam/bulan</th></tr></thead><tbody>
    ${Object.entries(perGuru).sort((a, b) => b[1].n - a[1].n).map(([g, v]) => `<tr><td>${UI.namaLink(g)}</td><td class="small">${[...v.mapel].map(esc).join(', ')}</td><td class="ka">${v.n}</td><td class="ka">${v.n * 4}</td><td class="ka">${bulat(v.n * 4 * Hitung.A.jp.menit / 60, 1)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Belum ada data.</td></tr>'}
    </tbody></table></div></section>`;
}
Aksi.pemUnit = el => { UIPem.unit = el.value; UIPem.kelas = ''; App.segarkan(); };
Aksi.pemKelas = el => { UIPem.kelas = el.value; App.segarkan(); };
Aksi.tambahKelas = async () => {
  const k = await UI.tanya('Tambah kelas', `Nama kelas di ${UIPem.unit} (contoh: X-C)`, { area: false }); if (!k) return;
  UIPem.kelas = k; await Store.put('roster', { unit: UIPem.unit, kelas: k, hari: 'Senin', jam: 1, guru: '', mapel: '(kosong)' }); App.segarkan();
};
Aksi.selRoster = async el => {
  const { hari, jam } = el.dataset; const r = Hitung.pem('roster').find(x => x.unit === UIPem.unit && x.kelas === UIPem.kelas && x.hari === hari && +x.jam === +jam);
  const v = await UI.modal(`${UIPem.kelas} · ${hari} jam ke-${jam}`, `<form class="grid-form">${UI.field({ k: 'guru', t: 'Guru', tipe: 'pilih', opsi: UI.opsiSDM(), kosong: '— pilih —' }, r?.guru)}${UI.field({ k: 'mapel', t: 'Mata pelajaran' }, r?.mapel === '(kosong)' ? '' : r?.mapel)}</form>`,
    { tombol: [...(r ? [{ t: 'Kosongkan', kelas: 'sek bahaya', nilai: 'hapus' }] : []), { t: 'Batal', kelas: 'sek', nilai: false }, { t: 'Simpan', aksi: m => { const g = $('[name=guru]', m).value, mp = $('[name=mapel]', m).value.trim(); if (!g || !mp) { UI.toast('Guru & mapel wajib', 'peringatan'); return false; } return { guru: g, mapel: mp }; } }] });
  if (v === 'hapus') { await Store.del('roster', r.id); return App.segarkan(); }
  if (!v || v === true) return;
  await simpan('roster', { ...(r || { unit: UIPem.unit, kelas: UIPem.kelas, hari, jam: +jam }), ...v });
};

function tabelSederhana(kol, cols, aksiTambah, judul) {
  return `<section class="kartu"><div class="kartu-h"><h2>${judul}</h2><button class="btn kecil" data-act="${aksiTambah}">${ikon('plus', 'kecil')} Tambah</button></div>
    <div class="tabel-wrap"><table class="tabel"><thead><tr>${cols.map(c => `<th>${c[0]}</th>`).join('')}<th></th></tr></thead><tbody>
    ${Hitung.pem(kol).map(o => `<tr>${cols.map(c => `<td>${c[1](o)}</td>`).join('')}<td class="ka"><button class="lnk" data-act="ubahItem" data-kol="${kol}" data-id="${o.id}">Ubah</button></td></tr>`).join('') || `<tr><td colspan="${cols.length + 1}" class="muted">Belum ada data.</td></tr>`}
    </tbody></table></div></section>`;
}
const FIELD_ITEM = {
  halaqah: () => [{ k: 'nama', t: 'Nama halaqah', wajib: 1 }, { k: 'pembina', t: 'Pembina', tipe: 'pilih', opsi: UI.opsiSDM(), kosong: '— pilih —', wajib: 1 }, { k: 'sesi_pekan', t: 'Berapa kali masuk per pekan', tipe: 'angka', wajib: 1 }],
  cabang: () => [{ k: 'nama', t: 'Nama cabang', wajib: 1 }, { k: 'pertemuan_pekan', t: 'Berapa kali masuk per pekan', tipe: 'angka' }, { k: 'pembina', t: 'Pembina/pelatih', tipe: 'multi', opsi: UI.opsiSDM() }],
  musyrif: () => [{ k: 'asrama', t: 'Asrama', tipe: 'pilih', opsi: ['Santriwan', 'Santriwati'], wajib: 1 }, { k: 'sdm', t: 'Musyrif/ah', tipe: 'pilih', opsi: UI.opsiSDM(), kosong: '— pilih —', wajib: 1 },
    { k: 'peran', t: 'Peran', tipe: 'pilih', opsi: [['koordinator', 'Koordinator'], ['anggota', 'Anggota']] },
    { k: 'binaan', t: 'Kamar/kelas binaan', tipe: 'baris', bantu: 'Satu per baris, sesuai kesepakatan' }],
  bu: () => [{ k: 'nama', t: 'Nama usaha', wajib: 1 }, { k: 'jam', t: 'Jam operasional' }, { k: 'pj', t: 'Penanggung jawab', tipe: 'pilih', opsi: UI.opsiSDM(), kosong: '— belum ada —' },
    { k: 'anggota', t: 'Petugas', tipe: 'multi', opsi: UI.opsiSDM() }]
};
const pemHalaqah = () => tabelSederhana('halaqah', [['Halaqah', o => esc(o.nama)], ['Pembina', o => UI.namaLink(o.pembina)], ['Masuk/pekan', o => o.sesi_pekan], ['JP/bulan', o => (+o.sesi_pekan || 0) * 4 * Hitung.A.jp.tahfiz]], 'tambahItem" data-kol="halaqah', `Halaqah Tahfidz · sekali masuk = ${Hitung.A.jp.tahfiz} JP`);
const pemCabang = () => tabelSederhana('cabang', [['Cabang', o => esc(o.nama)], ['Pembina/pelatih', o => (o.pembina || []).map(UI.namaLink).join(', ') || '<span class="pil peringatan">belum ada</span>'], ['Masuk/pekan', o => o.pertemuan_pekan || 0], ['JP/bulan', o => (+o.pertemuan_pekan || 0) * 4 * Hitung.A.jp.lpp]], 'tambahItem" data-kol="cabang', `Cabang LPP · sekali masuk = ${Hitung.A.jp.lpp} JP`);
const pemAsrama = () => ['Santriwan', 'Santriwati'].map(a => `<section class="kartu"><div class="kartu-h"><h2>Asrama ${a}</h2><button class="btn kecil" data-act="tambahItem" data-kol="musyrif" data-asrama="${a}">${ikon('plus', 'kecil')} Musyrif</button></div>
  <div class="tabel-wrap"><table class="tabel"><thead><tr><th>Musyrif/ah</th><th>Peran</th><th>Binaan</th><th></th></tr></thead><tbody>
  ${Hitung.pem('musyrif').filter(m => m.asrama === a).sort((x, y) => (x.peran === 'koordinator' ? -1 : 1)).map(m => `<tr><td>${UI.namaLink(m.sdm)}</td><td>${m.peran === 'koordinator' ? UI.pil('Koordinator', 'emas') : 'Anggota'}</td><td class="small">${(m.binaan || []).map(esc).join(', ') || '–'}</td><td class="ka"><button class="lnk" data-act="ubahItem" data-kol="musyrif" data-id="${m.id}">Ubah</button></td></tr>`).join('') || '<tr><td colspan="4" class="muted">Belum ada.</td></tr>'}
  </tbody></table></div></section>`).join('');
const pemBU = () => tabelSederhana('bu', [['Usaha', o => esc(o.nama)], ['Penanggung jawab', o => o.pj ? UI.namaLink(o.pj) : '<span class="pil peringatan">belum ditetapkan</span>'], ['Petugas', o => (o.anggota || []).map(UI.namaLink).join(', ') || '–'], ['Jam', o => esc(o.jam || '')]], 'tambahItem" data-kol="bu', 'Badan Usaha Dayah RQ') +
  `<p class="small muted">Kepala Badan Usaha (setara kepala unit) diatur di tab Unit & kepala; PJ tiap usaha di tabel ini. Keduanya tampil di Bagan Jabatan.</p>`;
function pemUnit() {
  return `<section class="kartu"><div class="kartu-h"><h2>Unit & kepala unit</h2></div><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Kode</th><th>Unit</th><th>Satuan jadwal</th><th>Durasi</th><th>Kepala / PJ</th><th></th></tr></thead><tbody>
    ${D.unit.map(u => `<tr><td class="mono">${u.kode}</td><td>${esc(u.nama)}</td><td>${esc(u.satuan)}</td><td>${u.menit ? u.menit + ' menit' : 'jam kerja'}</td><td>${u.kepala ? UI.namaLink(u.kepala) : '<span class="muted">–</span>'}</td><td class="ka"><button class="lnk" data-act="ubahUnit" data-id="${u.id}">Ubah</button></td></tr>`).join('')}
    </tbody></table></div><p class="small muted">BU tidak memiliki kepala unit; penanggung jawab ditetapkan per usaha.</p></section>`;
}
Aksi.ubahUnit = async el => {
  const u = D.unit.find(x => x.id === el.dataset.id);
  const v = await UI.form('Ubah unit ' + u.kode, [{ k: 'nama', t: 'Nama unit', wajib: 1, lebar: 'penuh' }, { k: 'satuan', t: 'Satuan jadwal' }, { k: 'menit', t: 'Durasi 1 satuan (menit)', tipe: 'angka' },
    ...(u.id === 'BU' ? [] : [{ k: 'kepala', t: 'Kepala unit', tipe: 'pilih', opsi: UI.opsiSDM(), kosong: '— belum ada —', lebar: 'penuh' }])], u);
  if (v) await simpan('unit', { ...u, ...v }, 'Unit disimpan', ['Ubah unit', `${u.kode}: kepala ${nm(v.kepala)}`]);
};
Aksi.tambahItem = async el => {
  const kol = el.dataset.kol; const v = await UI.form('Tambah', FIELD_ITEM[kol](), { asrama: el.dataset.asrama, peran: 'anggota' }); if (!v) return;
  await simpan(kol, v, 'Ditambahkan', ['Ubah pemetaan', `${kol}: ${v.nama || nm(v.sdm)}`]);
};
Aksi.ubahItem = async el => {
  const kol = el.dataset.kol, o = D[kol].find(x => x.id === el.dataset.id), F = FIELD_ITEM[kol]();
  let out = null;
  const v = await UI.modal('Ubah', `<form class="grid-form">${F.map(f => UI.field(f, o[f.k])).join('')}</form>`, { tombol: [{ t: 'Hapus', kelas: 'sek bahaya', nilai: 'hapus' }, { t: 'Batal', kelas: 'sek', nilai: false },
    { t: 'Simpan', aksi: m => { out = {}; for (const f of F) { out[f.k] = f.tipe === 'multi' ? $$(`[name="${f.k}"]:checked`, m).map(x => x.value) : f.tipe === 'baris' ? $(`[name="${f.k}"]`, m).value.split('\n').map(x => x.trim()).filter(Boolean) : $(`[name="${f.k}"]`, m).value.trim(); if (f.tipe === 'angka') out[f.k] = +out[f.k] || 0; } return 'ok'; } }] });
  if (v === 'hapus') { if (await UI.konfirmasi('Hapus', 'Hapus data ini dari pemetaan?', 'Hapus', 1)) { await Store.del(kol, o.id); await Store.log('Ubah pemetaan', `hapus ${kol} ${o.nama || nm(o.sdm)}`); App.segarkan(); } return; }
  if (v === 'ok') await simpan(kol, { ...o, ...out }, 'Disimpan', ['Ubah pemetaan', `${kol}: ${out.nama || nm(out.sdm)}`]);
};

/* ---------------- Pendidikan & Prestasi ---------------- */
const UIPend = { tab: 'pendidikan' };
Hal.pendidikan = (tab) => {
  if (tab) UIPend.tab = tab;
  const aktif = Hitung.aktif();
  const tinggi = {}; aktif.forEach(s => tinggi[s.id] = Hitung.pendidikanTertinggi(s.id));
  const hit = JENJANG.map(j => [j, aktif.filter(s => tinggi[s.id]?.jenjang === j).length]);
  const kosong = aktif.filter(s => !tinggi[s.id]).length;
  const pres = D.prestasi.slice().sort((a, b) => String(b.tanggal).localeCompare(a.tanggal));
  const isi = UIPend.tab === 'pendidikan' ? `<div class="statgrid">${hit.map(([j, n]) => `<div class="stat"><span>${j}</span><b>${n}</b></div>`).join('')}<div class="stat peringatan"><span>Belum diisi</span><b>${kosong}</b></div></div>
    <section class="kartu"><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Nama</th><th>Tertinggi</th><th>Jurusan</th><th>Kampus</th><th>Lulus</th></tr></thead><tbody>
    ${aktif.sort((a, b) => JENJANG.indexOf(tinggi[b.id]?.jenjang) - JENJANG.indexOf(tinggi[a.id]?.jenjang)).map(s => { const p = tinggi[s.id]; return `<tr><td>${UI.namaLink(s.id)}</td><td>${p ? `<b>${p.jenjang}</b>` : '<span class="pil peringatan">belum</span>'}</td><td>${esc(p?.jurusan || '')}</td><td class="small">${esc(p?.kampus || '')}</td><td>${p?.tahun_lulus || ''}</td></tr>`; }).join('')}
    </tbody></table></div></section>`
    : `<section class="kartu"><div class="kartu-h"><h2>Prestasi pribadi & santri binaan</h2><button class="btn kecil" data-act="tambahPrestasiPilih">${ikon('plus', 'kecil')} Prestasi</button></div>
    <div class="tabel-wrap"><table class="tabel"><thead><tr><th>Tanggal</th><th>Prestasi</th><th>SDM</th><th>Jenis</th><th>Tingkat</th><th></th></tr></thead><tbody>
    ${pres.map(p => `<tr><td class="small">${fmtTgl(p.tanggal, 1)}</td><td>${esc(p.nama)}${p.santri ? `<small class="blok muted">${esc(p.santri)}</small>` : ''}</td><td>${UI.namaLink(p.sdm)}</td><td>${p.jenis === 'santri' ? UI.pil('Membina santri', 'ok') : UI.pil('Pribadi', 'info')}</td><td>${esc(p.tingkat || '')}</td><td><button class="lnk" data-act="ubahPrestasi" data-id="${p.id}">Ubah</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Belum ada.</td></tr>'}
    </tbody></table></div></section>`;
  return { judul: 'Pendidikan & Prestasi', html: `${UI.hero('Pendidikan & Prestasi', 'Data pendidikan semua SDM, prestasi pribadi, dan prestasi santri binaan.', { eyebrow: 'Sumber daya', ayat: 'pendidikan',
      aksi: `<button class="btn sek" data-act="imporExcel" data-jenis="${UIPend.tab === 'pendidikan' ? 'pendidikan' : 'prestasi'}">Impor Excel</button>` })}
    <div class="tabs"><a href="#/pendidikan/pendidikan" aria-selected="${UIPend.tab === 'pendidikan'}">Pendidikan</a><a href="#/pendidikan/prestasi" aria-selected="${UIPend.tab === 'prestasi'}">Prestasi</a></div>${isi}` };
};
Aksi.tambahPrestasiPilih = async () => {
  const v = await UI.form('Tambah prestasi', [{ k: 'sdm', t: 'SDM', tipe: 'pilih', opsi: UI.opsiSDM(), kosong: '— pilih —', wajib: 1, lebar: 'penuh' }, ...FIELD_PRES], { jenis: 'pribadi', tingkat: 'Kabupaten', tanggal: iso(hariIni()) });
  if (v) await simpan('prestasi', v, 'Prestasi disimpan', ['Tambah prestasi', `${nm(v.sdm)}: ${v.nama}`]);
};

/* ---------------- Capaian LPP ---------------- */
Hal.lpp = () => {
  const pembina = [...new Set(D.cabang.flatMap(c => c.pembina || []).concat(D.lomba.flatMap(l => l.pembina || [])))].filter(id => Hitung.sdm(id)?.aktif !== false);
  const C = pembina.map(id => ({ id, c: Hitung.capaianPembina(id) })).sort((a, b) => (b.c.j1 * 3 + b.c.j2 * 2 + b.c.j3) - (a.c.j1 * 3 + a.c.j2 * 2 + a.c.j3));
  const satuTahun = new Date(hariIni()); satuTahun.setFullYear(satuTahun.getFullYear() - 1);
  const cabangDiam = D.cabang.filter(c => !D.lomba.some(l => l.cabang === c.id && tgl(l.tanggal) >= satuTahun));
  const perluEval = D.lomba.filter(l => ['Tidak juara', 'Harapan/finalis'].includes(l.hasil) && !(l.evaluasi && l.evaluasi.sebab));
  const ind = k => ({ Berhasil: 'ok', 'Aktif berlomba': 'info', 'Belum ikut lomba': 'peringatan' }[k]);
  const html = `${UI.hero('Capaian Pembina LPP', 'Indikator, bukan nilai: Berhasil · Aktif berlomba · Belum ikut lomba (12 bulan terakhir).', { eyebrow: 'Sumber daya', ayat: 'lpp',
      aksi: `<button class="btn emas" data-act="catatLomba">${ikon('plus', 'kecil')} Catat lomba</button><button class="btn sek" data-act="imporExcel" data-jenis="lomba">Impor Excel</button>` })}
  ${cabangDiam.length || perluEval.length ? `<div class="banner peringatan"><div>${cabangDiam.length ? `<b>Cabang belum ikut lomba 12 bulan:</b> ${cabangDiam.map(c => esc(c.nama)).join(', ')}.<br>` : ''}
    ${perluEval.length ? `<b>${perluEval.length} lomba belum juara belum dievaluasi:</b> ${perluEval.slice(0, 4).map(l => `<button class="lnk" data-act="evaluasiLomba" data-id="${l.id}">${esc(l.nama)}</button>`).join(', ')}` : ''}</div></div>` : ''}
  <div class="lpp-grid">${C.map(({ id, c }) => { const s = Hitung.sdm(id); return `<article class="kartu lpp-k anim"><div class="kartu-h">${UI.foto(s, 40)}<div class="grow"><a class="nmlink" href="#/profil/${id}">${esc(s.nama)}</a><small class="blok muted">${c.cabang.map(x => esc(x.nama)).join(', ') || '–'}</small><span class="lpp-ind">${UI.pil(c.indikator, ind(c.indikator))}</span></div></div>
    ${medali(c)}<ul class="lomba-mini">${c.lomba.slice(0, 4).map(l => `<li><button class="lnk" data-act="ubahLomba" data-id="${l.id}">${esc(l.nama)}</button><small>${fmtTgl(l.tanggal, 1)} · ${l.tingkat} · <b>${l.hasil}</b>${l.evaluasi?.sebab ? ' · dievaluasi' : ''}</small></li>`).join('') || '<li class="muted">Belum ada lomba.</li>'}</ul></article>`; }).join('') || UI.kosong('Belum ada pembina LPP. Atur di Pemetaan Tugas → Cabang LPP.')}</div>
  <section class="kartu"><div class="kartu-h"><h2>Semua lomba</h2></div><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Tanggal</th><th>Lomba</th><th>Cabang</th><th>Tingkat</th><th>Santri</th><th>Hasil</th><th></th></tr></thead><tbody>
    ${D.lomba.slice().sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)).map(l => `<tr><td class="small">${fmtTgl(l.tanggal, 1)}</td><td>${esc(l.nama)}<small class="blok muted">${(l.pembina || []).map(nm).map(esc).join(', ')}</small></td><td>${esc(D.cabang.find(c => c.id === l.cabang)?.nama || '')}</td><td>${l.tingkat}</td><td>${l.jml_santri || ''}</td>
      <td>${/^Juara/.test(l.hasil) ? UI.pil(l.hasil, 'emas') : l.hasil === 'Terjadwal' ? UI.pil(l.hasil, 'info') : esc(l.hasil)}</td><td class="ka"><button class="lnk" data-act="ubahLomba" data-id="${l.id}">Ubah</button></td></tr>`).join('') || '<tr><td colspan="7" class="muted">Belum ada.</td></tr>'}
  </tbody></table></div></section>`;
  return { judul: 'Capaian LPP', html };
};
const FIELD_LOMBA = () => [{ k: 'nama', t: 'Nama lomba', wajib: 1, lebar: 'penuh' }, { k: 'tanggal', t: 'Tanggal', tipe: 'tanggal', wajib: 1 }, { k: 'tingkat', t: 'Tingkat', tipe: 'pilih', opsi: TINGKAT_LOMBA },
  { k: 'cabang', t: 'Cabang', tipe: 'pilih', opsi: D.cabang.map(c => [c.id, c.nama]), kosong: '— pilih —' }, { k: 'jml_santri', t: 'Jumlah santri', tipe: 'angka' },
  { k: 'hasil', t: 'Hasil', tipe: 'pilih', opsi: HASIL_LOMBA }, { k: 'pembina', t: 'Pembina/pelatih', tipe: 'multi', opsi: UI.opsiSDM(), wajib: 1 }];
async function sinkronPrestasiLomba(l) {
  const ada = D.prestasi.filter(p => p.lomba_id === l.id);
  for (const p of ada) if (!/^Juara/.test(l.hasil) || !(l.pembina || []).includes(p.sdm)) await Store.del('prestasi', p.id);
  if (/^Juara/.test(l.hasil)) for (const pb of l.pembina || []) {
    const p = ada.find(x => x.sdm === pb) || {}; const cb = D.cabang.find(c => c.id === l.cabang)?.nama || '';
    await Store.put('prestasi', { ...p, sdm: pb, jenis: 'santri', nama: `${l.hasil} ${cb} · ${l.nama}`.replace('  ', ' '), tingkat: l.tingkat, peringkat: l.hasil, tanggal: l.tanggal, santri: 'Santri binaan', lomba_id: l.id });
  }
}
Aksi.catatLomba = async () => {
  const v = await UI.form('Catat lomba', FIELD_LOMBA(), { tanggal: iso(hariIni()), tingkat: 'Kabupaten', hasil: 'Terjadwal', jml_santri: 1 }, { lebar: 'lebar' }); if (!v) return;
  if (v.cabang && !v.pembina.length) v.pembina = D.cabang.find(c => c.id === v.cabang)?.pembina || [];
  const l = await Store.put('lomba', v); await sinkronPrestasiLomba(l); UI.toast(/^Juara/.test(l.hasil) ? 'Lomba dicatat · juara otomatis masuk Prestasi' : 'Lomba dicatat'); App.segarkan();
};
Aksi.ubahLomba = async el => {
  const l = D.lomba.find(x => x.id === el.dataset.id), F = FIELD_LOMBA(); let out;
  const v = await UI.modal('Ubah lomba', `<form class="grid-form">${F.map(f => UI.field(f, l[f.k])).join('')}</form>`, { lebar: 'lebar', tombol: [{ t: 'Hapus', kelas: 'sek bahaya', nilai: 'hapus' }, { t: 'Evaluasi', kelas: 'sek', nilai: 'eval' }, { t: 'Batal', kelas: 'sek', nilai: false },
    { t: 'Simpan', aksi: m => { out = {}; F.forEach(f => out[f.k] = f.tipe === 'multi' ? $$(`[name="${f.k}"]:checked`, m).map(x => x.value) : $(`[name="${f.k}"]`, m).value.trim()); return 'ok'; } }] });
  if (v === 'hapus') { if (await UI.konfirmasi('Hapus lomba', 'Hapus lomba ini beserta prestasi otomatisnya?', 'Hapus', 1)) { l.hasil = 'Tidak juara'; await sinkronPrestasiLomba(l); await Store.del('lomba', l.id); App.segarkan(); } return; }
  if (v === 'eval') return Aksi.evaluasiLomba(el);
  if (v === 'ok') { const n = await Store.put('lomba', { ...l, ...out }); await sinkronPrestasiLomba(n); UI.toast('Lomba disimpan'); App.segarkan(); }
};
Aksi.evaluasiLomba = async el => {
  const l = D.lomba.find(x => x.id === el.dataset.id);
  const v = await UI.form('Evaluasi · ' + esc(l.nama), [{ k: 'sebab', t: 'Kenapa belum juara?', tipe: 'area', wajib: 1 }, { k: 'rencana', t: 'Rencana perbaikan', tipe: 'area', wajib: 1 }], l.evaluasi || {});
  if (v) await simpan('lomba', { ...l, evaluasi: v }, 'Evaluasi disimpan');
};

/* ---------------- Kalender & Kepanitiaan ---------------- */
const UIKal = { bulan: null };
Hal.kalender = () => {
  const now = hariIni(); if (!UIKal.bulan) UIKal.bulan = `${now.getFullYear()}-${now.getMonth()}`;
  const [y, mo] = UIKal.bulan.split('-').map(Number);
  const awal = new Date(y, mo, 1), jmlHari = new Date(y, mo + 1, 0).getDate(), geser = (awal.getDay() + 6) % 7;
  const keg = D.kegiatan.filter(k => { const a = tgl(k.tanggal), b = tgl(k.selesai || k.tanggal); return b >= awal && a <= new Date(y, mo, jmlHari); });
  const pada = d => keg.filter(k => { const a = iso(k.tanggal), b = k.selesai || k.tanggal; const x = iso(new Date(y, mo, d)); return x >= a && x <= b; });
  const datang = D.kegiatan.filter(k => tgl(k.tanggal) >= now).sort((a, b) => a.tanggal.localeCompare(b.tanggal)).slice(0, 6);
  const html = `${UI.hero('Kalender & Kepanitiaan', 'Kegiatan dayah dan susunan panitianya. Panitia tersambung dua arah dengan SK Kepanitiaan.', { eyebrow: 'Sumber daya', ayat: 'kalender',
      aksi: `<button class="btn emas" data-act="tambahKegiatan">${ikon('plus', 'kecil')} Kegiatan</button>` })}
  ${Hitung.pengingat().filter(p => p.jenis === 'kegiatan').map(p => `<div class="banner info small">${esc(p.t)}</div>`).join('')}
  <div class="grid2 kal-l">
  <section class="kartu"><div class="kartu-h"><button class="ib" data-act="bulanKal" data-d="-1">${ikon('kiri')}</button><h2>${BULAN[mo]} ${y}</h2><button class="ib" data-act="bulanKal" data-d="1">${ikon('kanan')}</button></div>
    <div class="kal">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Ahd'].map(h => `<b>${h}</b>`).join('')}${'<span></span>'.repeat(geser)}
    ${Array.from({ length: jmlHari }, (_, i) => { const d = i + 1, k = pada(d), ini = iso(new Date(y, mo, d)) === iso(now);
      return `<span class="kal-d ${ini ? 'ini' : ''} ${k.length ? 'ada' : ''}">${d}${k.slice(0, 2).map(x => `<a href="javascript:void 0" data-act="lihatKegiatan" data-id="${x.id}" class="kal-e" title="${esc(x.nama)}">${esc(x.nama)}</a>`).join('')}</span>`; }).join('')}</div></section>
  <section class="kartu"><div class="kartu-h"><h2>Kegiatan mendatang</h2></div>
    ${datang.map(k => kartuKegiatan(k)).join('') || UI.kosong('Belum ada kegiatan mendatang.')}
    <h3 class="sub">Bulan ini</h3>${keg.filter(k => !datang.includes(k)).map(k => kartuKegiatan(k)).join('') || '<p class="small muted">–</p>'}</section></div>`;
  return { judul: 'Kalender', html };
};
function kartuKegiatan(k) {
  const sk = D.sk.find(x => x.id === k.sk_id); const d = Math.round((tgl(k.tanggal) - hariIni()) / 864e5);
  const jml = sk ? (sk.susunan || []).reduce((a, r) => a + (r.sdm || []).length, 0) : 0;
  return `<div class="keg"><div class="keg-t"><b>${tgl(k.tanggal).getDate()}</b><small>${BULAN[tgl(k.tanggal).getMonth()].slice(0, 3)}</small></div><div class="grow"><button class="lnk tebal" data-act="lihatKegiatan" data-id="${k.id}">${esc(k.nama)}</button>
    <small class="blok muted">${esc(k.tempat || '')}${d >= 0 && d <= 7 ? ` · <b class="peringatan-t">${d === 0 ? 'hari ini' : 'H-' + d}</b>` : ''}</small>
    <small class="blok">${sk ? `${UI.pil('SK ' + ({ draf: 'draf', terbit: 'terbit', arsip: 'arsip', batal: 'dibatalkan' }[sk.status]), sk.status === 'batal' ? 'bahaya' : sk.status === 'draf' ? 'peringatan' : 'ok')} ${jml} ustadz/ah` : '<span class="muted">belum ada panitia</span>'}</small></div></div>`;
}
Aksi.bulanKal = el => { let [y, m] = UIKal.bulan.split('-').map(Number); m += +el.dataset.d; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } UIKal.bulan = `${y}-${m}`; App.segarkan(); };
const FIELD_KEG = [{ k: 'nama', t: 'Nama kegiatan', wajib: 1, lebar: 'penuh' }, { k: 'tanggal', t: 'Tanggal', tipe: 'tanggal', wajib: 1 }, { k: 'selesai', t: 'Sampai', tipe: 'tanggal' }, { k: 'tempat', t: 'Tempat' }, { k: 'ket', t: 'Keterangan', tipe: 'area', baris: 2 }];
Aksi.tambahKegiatan = async () => { const v = await UI.form('Tambah kegiatan', FIELD_KEG, { tanggal: iso(hariIni()) }); if (v) await simpan('kegiatan', v, 'Kegiatan ditambahkan'); };
Aksi.lihatKegiatan = async el => {
  const k = D.kegiatan.find(x => x.id === el.dataset.id), sk = D.sk.find(x => x.id === k.sk_id);
  const pan = sk ? (sk.susunan || []).map(r => `<tr><td>${esc(r.jabatan)}</td><td>${[...(r.sdm || []).map(UI.namaLink), ...(r.luar || []).map(esc), ...(r.santri || []).map(x => esc(x) + ' <small>(santri)</small>')].join(', ') || '–'}</td></tr>`).join('') : '';
  const v = await UI.modal(esc(k.nama), `<p>${fmtTgl(k.tanggal)}${k.selesai ? ' – ' + fmtTgl(k.selesai) : ''} · ${esc(k.tempat || '')}</p>${k.ket ? `<p>${esc(k.ket)}</p>` : ''}
    <h3 class="sub">Susunan panitia</h3>${sk ? `<p class="small">SK ${esc(sk.nomor || '(draf)')} · ${sk.status}</p><div class="tabel-wrap"><table class="tabel">${pan}</table></div>` : '<p class="muted small">Belum ada SK/panitia untuk kegiatan ini.</p>'}`, { lebar: 'lebar',
    tombol: [{ t: 'Hapus', kelas: 'sek bahaya', nilai: 'hapus' }, { t: 'Ubah kegiatan', kelas: 'sek', nilai: 'ubah' }, sk ? { t: sk.status === 'draf' ? 'Ubah panitia (SK)' : 'Lihat SK', nilai: 'sk' } : { t: 'Buat SK panitia', nilai: 'buatsk' }] });
  if (v === 'ubah') { const n = await UI.form('Ubah kegiatan', FIELD_KEG, k); if (n) { await simpan('kegiatan', { ...k, ...n }, 'Kegiatan disimpan'); if (sk && sk.status === 'draf') await Store.put('sk', { ...sk, tgl_acara: n.tanggal }); } }
  if (v === 'hapus') { if (sk && sk.status !== 'draf' && !modeUji()) return UI.toast('Kegiatan dengan SK terbit tidak dapat dihapus. Batalkan SK bila perlu.', 'peringatan'); if (await UI.konfirmasi('Hapus kegiatan', 'Hapus kegiatan ini?', 'Hapus', 1)) { if (sk) await Store.hapusPaksa('sk', sk); await Store.del('kegiatan', k.id); App.segarkan(); } }
  if (v === 'sk') location.hash = sk.status === 'draf' ? '#/sk/edit/' + sk.id : '#/sk/lihat/' + sk.id;
  if (v === 'buatsk') { const baru = await SKBaru({ nama: k.nama, tgl_acara: k.tanggal, kegiatan_id: k.id }); await Store.put('kegiatan', { ...k, sk_id: baru.id }); location.hash = '#/sk/edit/' + baru.id; }
};
