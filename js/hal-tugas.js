/* Pemetaan Tugas · Pendidikan & Prestasi · Capaian LPP · Kalender & Kepanitiaan */
const UIPem = { tab: 'roster', unit: 'MA', kelas: '', guru: '', hari: '' };

Hal.pemetaan = (tab) => {
  if (tab) UIPem.tab = tab;
  const tabs = [['roster', 'Roster MA/MTs', 'kalender', 'jam terisi'], ['halaqah', 'Halaqah Tahfidz', 'pendidikan', 'halaqah'], ['cabang', 'Cabang LPP', 'lpp', 'cabang'], ['asrama', 'Pengasuhan', 'sdm', 'musyrif'], ['bu', 'Badan Usaha', 'laporan', 'usaha'], ['unit', 'Unit & kepala', 'dashboard', 'unit']];
  const f = { roster: pemRoster, halaqah: pemHalaqah, cabang: pemCabang, asrama: pemAsrama, bu: pemBU, unit: pemUnit }[UIPem.tab] || pemRoster;
  const isi = { roster: Hitung.pem('roster').filter(r => r.guru).length, halaqah: Hitung.pem('halaqah').length, cabang: Hitung.pem('cabang').length, asrama: Hitung.pem('musyrif').length, bu: Hitung.pem('bu').length, unit: D.unit.length };
  return { judul: 'Pemetaan Tugas', html: `${UI.hero('Pemetaan Tugas', 'Pembagian tugas setiap SDM', { ayat: 'pemetaan',
    tabs: `<div class="tabs gulir mod">${tabs.map(([k, t, ik, sat]) => `<a href="#/pemetaan/${k}" aria-selected="${UIPem.tab === k}"><i>${ikon(ik)}</i><span>${t}<small>${isi[k]} ${sat}</small></span></a>`).join('')}</div>` })}
    <div class="rq-alat">${UI.pilihSem()}<div class="rq-aksi"><button class="btn sek kecil" data-act="unduhTemplate" data-jenis="${UIPem.tab}">${ikon('unduh', 'kecil')} Template</button><button class="btn sek kecil" data-act="imporExcel" data-jenis="${UIPem.tab}">Impor Excel</button></div></div>
    ${pemKosong()}${f()}`, setelah: () => { const b = $('.tabs.mod'), p = b && $('[aria-selected=true]', b); if (p) b.scrollLeft = p.offsetLeft - b.offsetLeft - 16; } };
};
/** Banner saat pemetaan semester yang dilihat masih kosong: tawarkan salin dari semester terakhir yang berisi. */
function pemKosong() {
  const k = Hitung.semLihat; if (Hitung.adaPem(k) || Hitung.semTerkunci(k)) return '';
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

/** Gabungkan jam berurutan dengan guru & mapel yang sama menjadi satu pertemuan (1, 2, 3 JP …). Data tetap 1 jam = 1 baris. */
function blokRoster(sel, hari, maxJam) {
  const out = [], di = j => sel.find(x => x.hari === hari && +x.jam === j && x.guru);
  for (let j = 1; j <= maxJam;) {
    const r = di(j); let n = 1;
    while (j + n <= maxJam) { const b = di(j + n); if (r ? b && b.guru === r.guru && b.mapel === r.mapel : !b) n++; else break; }
    out.push({ jam: j, n, r }); j += n;
  }
  return out;
}
const jamTeks = (j, n) => n > 1 ? `${j}–${j + n - 1}` : `${j}`;
function pemRoster() {
  const rows = Hitung.pem('roster').filter(r => r.unit === UIPem.unit), isi = rows.filter(r => r.guru);
  const kelasAll = [...new Set(rows.map(r => r.kelas))].sort();
  if (!UIPem.kelas || !kelasAll.includes(UIPem.kelas)) UIPem.kelas = kelasAll[0] || '';
  const maxJam = Math.max(8, ...rows.map(r => +r.jam || 0)), HR = HARI.slice(0, 6);
  const sel = isi.filter(r => r.kelas === UIPem.kelas), kini = HARI[(hariIni().getDay() + 6) % 7];
  if (!HR.includes(UIPem.hari)) UIPem.hari = HR.includes(kini) ? kini : 'Senin';
  const perHari = Object.fromEntries(HR.map(h => [h, blokRoster(sel, h, maxJam)]));
  const perGuru = {}; isi.forEach(r => { (perGuru[r.guru] = perGuru[r.guru] || { n: 0, mapel: new Set() }).n++; perGuru[r.guru].mapel.add(r.mapel); });
  const kls = {}; HR.forEach(h => perHari[h].forEach(b => { if (b.r) (kls[b.r.guru] = kls[b.r.guru] || []).push(b.n); }));
  const beban = Object.entries(kls).map(([id, p]) => ({ id, p, n: p.reduce((a, b) => a + b, 0) })).sort((a, b) => b.n - a.n);
  if (!kls[UIPem.guru]) UIPem.guru = '';
  const dobel = sel.filter((r, i) => sel.findIndex(x => x.hari === r.hari && +x.jam === +r.jam) !== i);
  const attr = (h, b) => `data-act="selRoster" data-hari="${h}" data-jam="${b.jam}" data-n="${b.n}"${b.r ? ` data-guru="${b.r.guru}"` : ''}`;
  const mapel = [...new Set(isi.map(r => r.mapel))].sort(), w = b => b.r ? ` w${mapel.indexOf(b.r.mapel) % 8}` : '';
  const nyala = b => b.r && b.r.guru === UIPem.guru ? ' pilih' : '';
  const saring = `<div class="ros-saring"><select data-ubah="pemUnit" aria-label="Madrasah">${['MA', 'MTS'].map(u => `<option value="${u}" ${UIPem.unit === u ? 'selected' : ''}>${u === 'MA' ? 'Madrasah Aliyah' : 'Madrasah Tsanawiyah'}</option>`).join('')}</select>
    <select data-ubah="pemKelas" aria-label="Kelas">${kelasAll.map(k => `<option ${k === UIPem.kelas ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select><button class="btn sek kecil" data-act="tambahKelas">${ikon('plus', 'kecil')} Kelas</button></div>`;
  if (!UIPem.kelas) return `<section class="kartu"><div class="kartu-h"><h2>Roster</h2>${saring}</div>${UI.kosong('Belum ada kelas', '', { ikon: 'pemetaan', ket: 'Roster menjadi dasar perhitungan JP mengajar setiap guru.', langkah: [['Tambah kelas', 'Tekan tombol Kelas di kanan atas kartu ini.'], ['Ketuk jam yang kosong', 'Pilih guru, mata pelajaran, dan lama JP.'], ['Atau impor Excel', 'Unduh template, isi, lalu unggah kembali.']] })}</section>`;
  return `${dobel.length ? `<div class="banner peringatan small"><span><b>${dobel.length} jam terisi lebih dari satu guru</b> di kelas ini: ${dobel.slice(0, 4).map(r => `${r.hari} jam ke-${r.jam} (${esc(r.mapel)}, ${esc(nm(r.guru))})`).join('; ')}${dobel.length > 4 ? '; …' : ''}. Kosongkan salah satunya.</span></div>` : ''}<div class="ros-dua"><section class="kartu ros-k">${UI.kepala(`Roster kelas ${esc(UIPem.kelas)}`, `${UIPem.unit === 'MA' ? 'Madrasah Aliyah' : 'Madrasah Tsanawiyah'}.${Hitung.semTerkunci(Hitung.semLihat) ? '' : ' Ketuk jam untuk mengisi.'}`, [[sel.length, 'JP per pekan'], [beban.length, 'guru'], [new Set(sel.map(r => r.mapel)).size, 'mapel']], saring)}
      <div class="ros" style="--jam:${maxJam}"><span class="ros-h">Jam</span>${HR.map(h => `<span class="ros-h ${h === kini ? 'kini' : ''}">${h}${h === kini ? '<em>Hari ini</em>' : ''}</span>`).join('')}
        ${Array.from({ length: maxJam }, (_, j) => `<span class="ros-j" style="grid-row:${j + 2}">${j + 1}</span>`).join('')}
        ${HR.map((h, x) => perHari[h].map(b => `<button class="rb n${Math.min(b.n, 3)}${b.r ? w(b) : ' kosong-b'}${nyala(b)}" style="grid-column:${x + 2};grid-row:${b.jam + 1}/span ${b.n}" ${attr(h, b)}>${b.r ? `<b>${esc(b.r.mapel)}</b><small>${esc(nm(b.r.guru))}</small><em>${b.n} JP</em>` : `<span>${ikon('plus', 'kecil')}Isi jam</span>`}</button>`).join('')).join('')}</div>
      <div class="ros-hp"><div class="ros-tab" role="tablist">${HR.map(h => `<button role="tab" data-act="rosHari" data-h="${h}" aria-selected="${h === UIPem.hari}">${h.slice(0, 3)}</button>`).join('')}</div>
        ${HR.map(h => `<div class="ros-hari" data-h="${h}" ${h === UIPem.hari ? '' : 'hidden'}>${perHari[h].map(b => `<button class="rl${b.r ? w(b) : ' kosong-b'}${nyala(b)}" style="--n:${Math.min(b.n, 4)}" ${attr(h, b)}><i>${jamTeks(b.jam, b.n)}</i>${b.r ? `<span><b>${esc(b.r.mapel)}</b><small>${esc(nm(b.r.guru))}</small></span><em>${b.n} JP</em>` : `<span>${ikon('plus', 'kecil')}Isi jam</span>`}</button>`).join('')}</div>`).join('')}</div></section>
    <section class="kartu ros-beban"><div class="kartu-h"><div><h2>Beban guru</h2><small class="muted">JP per pekan. Ketuk nama untuk menyorot.</small></div></div>
      ${beban.map(b => { const s = Hitung.sdm(b.id); return `<button class="gg${b.id === UIPem.guru ? ' pilih' : ''}" data-act="rosGuru" data-id="${b.id}" aria-pressed="${b.id === UIPem.guru}">${UI.foto(s || { nama: nm(b.id) }, 36)}<span><b>${esc(nm(b.id))}</b><small>${b.p.length > 1 ? b.p.join(' + ') + ' JP' : '1 pertemuan'}</small><u style="--p:${b.n / beban[0].n}"></u></span><strong>${b.n}</strong></button>`; }).join('') || '<p class="small muted">Belum ada guru di kelas ini.</p>'}</section></div>
  <section class="kartu"><div class="kartu-h"><h2>Rekap JP per guru, semua kelas ${UIPem.unit === 'MA' ? 'MA' : 'MTs'}</h2></div>
    <div class="tabel-wrap"><table class="tabel"><thead><tr><th>Guru</th><th>Mapel</th><th class="ka">JP/pekan</th><th class="ka">JP/bulan</th><th class="ka">≈ Jam/bulan</th></tr></thead><tbody>
    ${Object.entries(perGuru).sort((a, b) => b[1].n - a[1].n).map(([g, v]) => `<tr><td>${UI.namaLink(g)}</td><td class="small">${[...v.mapel].map(esc).join(', ')}</td><td class="ka">${v.n}</td><td class="ka">${v.n * 4}</td><td class="ka">${bulat(v.n * 4 * Hitung.A.jp.menit / 60, 1)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Belum ada data.</td></tr>'}
    </tbody></table></div></section>`;
}
Aksi.rosHari = el => { UIPem.hari = el.dataset.h; $$('.ros-tab button').forEach(b => b.setAttribute('aria-selected', b === el)); $$('.ros-hari').forEach(d => { d.hidden = d.dataset.h !== UIPem.hari; }); };
Aksi.rosGuru = el => { UIPem.guru = UIPem.guru === el.dataset.id ? '' : el.dataset.id;
  $$('.gg').forEach(b => { const on = b.dataset.id === UIPem.guru; b.classList.toggle('pilih', on); b.setAttribute('aria-pressed', on); });
  $$('.rb,.rl').forEach(b => b.classList.toggle('pilih', !!UIPem.guru && b.dataset.guru === UIPem.guru)); };
Aksi.pemUnit = el => { UIPem.unit = el.value; UIPem.kelas = ''; App.segarkan(); };
Aksi.pemKelas = el => { UIPem.kelas = el.value; App.segarkan(); };
Aksi.tambahKelas = async () => {
  const k = await UI.tanya('Tambah kelas', `Nama kelas di ${UIPem.unit} (contoh: X-C)`, { area: false }); if (!k) return;
  UIPem.kelas = k; await Store.put('roster', { unit: UIPem.unit, kelas: k, hari: 'Senin', jam: 1, guru: '', mapel: '(kosong)' }); App.segarkan();
};
Aksi.selRoster = async el => {
  const { hari } = el.dataset, jam = +el.dataset.jam, lebar = +el.dataset.n || 1;
  const kelas = Hitung.pem('roster').filter(x => x.unit === UIPem.unit && x.kelas === UIPem.kelas && x.hari === hari);
  const lama = el.dataset.guru ? kelas.filter(x => x.guru && +x.jam >= jam && +x.jam < jam + lebar) : [], r = lama[0];
  const batas = Math.max(8, ...kelas.map(x => +x.jam || 0)) + 2, angka = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [String(a + i), String(a + i)]);
  const v = await UI.modal(`${esc(UIPem.kelas)}, ${hari} jam ke-${jamTeks(jam, r ? lebar : 1)}`, `<form class="grid-form">${UI.field({ k: 'guru', t: 'Guru', tipe: 'pilih', opsi: UI.opsiSDM(), kosong: '— pilih —', lebar: 'penuh' }, r?.guru)}${UI.field({ k: 'mapel', t: 'Mata pelajaran', lebar: 'penuh' }, r?.mapel)}
      ${UI.field({ k: 'mulai', t: 'Mulai jam ke', tipe: 'pilih', opsi: angka(1, batas) }, String(jam))}${UI.field({ k: 'jp', t: 'Lama mengajar (JP)', tipe: 'pilih', opsi: angka(1, 6) }, String(r ? lebar : 1))}</form>`,
    { tombol: [...(r ? [{ t: 'Kosongkan', kelas: 'sek bahaya', nilai: 'hapus' }] : []), { t: 'Batal', kelas: 'sek', nilai: false }, { t: 'Simpan', aksi: m => {
      const ambil = k => $(`[name=${k}]`, m).value.trim(), guru = ambil('guru'), mapel = ambil('mapel'), mulai = +ambil('mulai'), jp = +ambil('jp');
      if (!guru || !mapel) { UI.toast('Guru & mapel wajib', 'peringatan'); return false; }
      const bentrok = kelas.find(x => x.guru && !lama.includes(x) && +x.jam >= mulai && +x.jam < mulai + jp);
      if (bentrok) { UI.toast(`Jam ke-${bentrok.jam} sudah diisi ${bentrok.mapel} (${nm(bentrok.guru)})`, 'peringatan'); return false; }
      return { guru, mapel, mulai, jp }; } }] });
  if (v === 'hapus') { for (const x of lama) await Store.del('roster', x.id); return App.segarkan(); }
  if (!v || v === true) return;
  // pakai ulang baris lama dan baris kosong di jam tujuan, sisanya dihapus
  const sedia = [...lama, ...kelas.filter(x => !x.guru && +x.jam >= v.mulai && +x.jam < v.mulai + v.jp)];
  const baru = Array.from({ length: v.jp }, (_, i) => ({ ...(sedia[i] || { unit: UIPem.unit, kelas: UIPem.kelas, hari }), jam: v.mulai + i, guru: v.guru, mapel: v.mapel }));
  await Store.putMany('roster', baru);
  for (const x of sedia.slice(v.jp)) await Store.del('roster', x.id, { langsung: 1 });
  UI.toast('Tersimpan'); App.segarkan();
};

const KOSONG_PEM = {
  halaqah: ['Belum ada halaqah', 'JP tahfidz setiap pembina dihitung dari jumlah masuk per pekan.', 'pendidikan', [['Tambah halaqah', 'Beri nama, misalnya Abu Bakar.'], ['Pilih pembina', 'Diambil dari Data SDM.'], ['Isi jumlah masuk', 'JP per bulan terhitung sendiri.']]],
  cabang: ['Belum ada cabang LPP', 'Cabang dan pelatihnya menjadi dasar Capaian LPP.', 'lpp', [['Tambah cabang', 'Misalnya Tilawah atau Kaligrafi.'], ['Pilih pembina', 'Boleh lebih dari satu orang.'], ['Isi jumlah masuk', 'JP per bulan terhitung sendiri.']]],
  bu: ['Belum ada badan usaha', 'Penanggung jawab dan petugasnya ikut tampil di Bagan Jabatan.', 'laporan', [['Tambah usaha', 'Misalnya Kantin atau Laundry.'], ['Tetapkan penanggung jawab', 'Satu orang untuk setiap usaha.'], ['Pilih petugas', 'Lengkapi dengan jam operasional.']]]
};
/** Kartu satu baris pemetaan. orang: [[id, keterangan]], fakta: [[nilai, label]]. */
function kartuPem({ judul, tanda = '', orang = [], kosong = 'Belum ditetapkan', fakta = [], ekstra = '', aksi, utama }) {
  return `<article class="kp${utama ? ' koor' : ''}">${siluetRQ()}<div class="kp-h"><h3>${judul}</h3>${tanda}</div>
    <div class="kp-o">${orang.map(([id, ket]) => `<div>${UI.foto(Hitung.sdm(id) || { nama: nm(id) }, 42)}<span>${UI.namaLink(id)}<small>${ket}</small></span></div>`).join('') || `<p class="kp-x">${kosong}</p>`}</div>${ekstra}
    <div class="kp-k">${fakta.map(([n, l]) => `<span><b>${n}</b><small>${l}</small></span>`).join('')}<button class="btn sek kecil" ${aksi}>Ubah</button></div></article>`;
}
const aksiItem = (kol, o) => `data-act="ubahItem" data-kol="${kol}" data-id="${o.id}" aria-label="Ubah ${esc(o.nama || nm(o.sdm))}"`;
const tombolTambah = (kol, t, x = '') => `<button class="btn emas kecil" data-act="tambahItem" data-kol="${kol}"${x}>${ikon('plus', 'kecil')} ${t}</button>`;
/** Lembar pemetaan: kepala berisi ringkasan, lalu kartu-kartunya. */
function lembarPem(kol, judul, ket, tambah, angka, kartu) {
  const data = Hitung.pem(kol);
  if (!data.length) { const [j, kt, ik, langkah] = KOSONG_PEM[kol];
    return `<section class="kartu"><div class="kartu-h"><h2>${judul}</h2></div>${UI.kosong(j, tombolTambah(kol, tambah), { ikon: ik, ket: kt, langkah })}</section>`; }
  return `<section class="kartu lbr">${UI.kepala(judul, ket, angka(data), tombolTambah(kol, tambah))}<div class="kp-g">${data.map(kartu).join('')}</div></section>`;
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
const jpBln = (n, k) => (+n || 0) * 4 * Hitung.A.jp[k], jumlah = (d, f) => d.reduce((a, o) => a + (+f(o) || 0), 0), orangUnik = d => new Set(d.flat().filter(Boolean)).size;
const pemHalaqah = () => lembarPem('halaqah', 'Halaqah Tahfidz', `Sekali masuk dihitung ${Hitung.A.jp.tahfiz} JP.`, 'Tambah halaqah',
  d => [[d.length, 'halaqah'], [orangUnik(d.map(o => o.pembina)), 'pembina'], [jumlah(d, o => jpBln(o.sesi_pekan, 'tahfiz')), 'JP per bulan']],
  o => kartuPem({ judul: esc(o.nama), orang: o.pembina ? [[o.pembina, 'Pembina halaqah']] : [], fakta: [[o.sesi_pekan || 0, 'masuk per pekan'], [jpBln(o.sesi_pekan, 'tahfiz'), 'JP per bulan']], aksi: aksiItem('halaqah', o) }));
const pemCabang = () => lembarPem('cabang', 'Cabang LPP', `Sekali masuk dihitung ${Hitung.A.jp.lpp} JP.`, 'Tambah cabang',
  d => [[d.length, 'cabang'], [orangUnik(d.map(o => o.pembina || [])), 'pembina'], [jumlah(d, o => jpBln(o.pertemuan_pekan, 'lpp')), 'JP per bulan']],
  o => kartuPem({ judul: esc(o.nama), orang: (o.pembina || []).map(p => [p, 'Pembina']), kosong: 'Belum ada pembina', fakta: [[o.pertemuan_pekan || 0, 'masuk per pekan'], [jpBln(o.pertemuan_pekan, 'lpp'), 'JP per bulan']], aksi: aksiItem('cabang', o) }));
const pemAsrama = () => ['Santriwan', 'Santriwati'].map(a => { const d = Hitung.pem('musyrif').filter(m => m.asrama === a).sort((x, y) => (y.peran === 'koordinator') - (x.peran === 'koordinator')), tambah = tombolTambah('musyrif', 'Tambah musyrif', ` data-asrama="${a}"`);
  if (!d.length) return `<section class="kartu"><div class="kartu-h"><h2>Asrama ${a}</h2>${tambah}</div>${UI.kosong('Belum ada musyrif ' + a.toLowerCase(), '', { ket: 'Tambahkan musyrif beserta kamar atau kelas binaannya.' })}</section>`;
  return `<section class="kartu lbr">${UI.kepala('Asrama ' + a, 'Musyrif beserta kamar atau kelas binaannya.', [[d.length, 'musyrif'], [jumlah(d, m => (m.binaan || []).length), 'binaan']], tambah)}<div class="kp-g">${d.map(m => { const k = m.peran === 'koordinator', b = m.binaan || [];
    return kartuPem({ judul: k ? 'Koordinator' : 'Musyrif', orang: [[m.sdm, `Asrama ${a}`]], utama: k, ekstra: b.length ? `<ul class="kp-c">${b.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="kp-x">Belum ada binaan</p>', fakta: [[b.length, 'binaan']], aksi: aksiItem('musyrif', m) }); }).join('')}</div></section>`; }).join('');
const pemBU = () => lembarPem('bu', 'Badan Usaha Dayah RQ', 'Kepala Badan Usaha diatur di tab Unit & kepala.', 'Tambah usaha',
  d => [[d.length, 'usaha'], [orangUnik(d.map(o => [o.pj, ...(o.anggota || [])])), 'orang bertugas']],
  o => kartuPem({ judul: esc(o.nama), orang: [...(o.pj ? [[o.pj, 'Penanggung jawab']] : []), ...(o.anggota || []).map(p => [p, 'Petugas'])], kosong: 'Penanggung jawab belum ditetapkan', fakta: [[esc(o.jam || '–'), 'jam operasional']], aksi: aksiItem('bu', o) }));
function pemUnit() {
  return `<section class="kartu lbr">${UI.kepala('Unit & kepala unit', 'Kepala unit tampil di Bagan Jabatan. Badan Usaha memakai penanggung jawab per usaha.', [[D.unit.length, 'unit'], [D.unit.filter(u => u.kepala).length, 'kepala ditetapkan']])}<div class="kp-g">
    ${D.unit.map(u => kartuPem({ judul: esc(u.nama), tanda: `<span class="kp-kd">${esc(u.kode)}</span>`, orang: u.kepala ? [[u.kepala, 'Kepala unit']] : [], kosong: u.id === 'BU' ? 'Diatur per usaha di tab Badan Usaha' : 'Kepala belum ditetapkan',
      fakta: [[u.menit ? u.menit + ' menit' : 'Jam kerja', u.satuan && u.satuan !== '—' ? 'per ' + esc(u.satuan === 'JP' ? 'JP' : u.satuan.toLowerCase()) : 'dasar waktu']], aksi: `data-act="ubahUnit" data-id="${u.id}" aria-label="Ubah unit ${esc(u.nama)}"` })).join('')}</div></section>`;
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
    ${!pres.length ? UI.kosong('Belum ada prestasi tercatat', '', { ikon: 'lpp', ket: 'Prestasi pribadi dan santri binaan ikut dihitung dalam Kesiapan Amanah.', langkah: [['Tambah prestasi', 'Pilih SDM dan nama prestasinya.'], ['Tentukan jenisnya', 'Pribadi atau membina santri.'], ['Lampirkan bukti', 'Tautan sertifikat bila ada.']] }) : `<div class="tabel-wrap"><table class="tabel"><thead><tr><th>Tanggal</th><th>Prestasi</th><th>SDM</th><th>Jenis</th><th>Tingkat</th><th></th></tr></thead><tbody>
    ${pres.map(p => `<tr><td class="small">${fmtTgl(p.tanggal, 1)}</td><td>${esc(p.nama)}${p.santri ? `<small class="blok muted">${esc(p.santri)}</small>` : ''}</td><td>${UI.namaLink(p.sdm)}</td><td>${p.jenis === 'santri' ? UI.pil('Membina santri', 'ok') : UI.pil('Pribadi', 'info')}</td><td>${esc(p.tingkat || '')}</td><td><button class="lnk" data-act="ubahPrestasi" data-id="${p.id}">Ubah</button></td></tr>`).join('') || ''}
    </tbody></table></div>`}</section>`;
  return { judul: 'Pendidikan & Prestasi', html: `${UI.hero('Pendidikan & Prestasi', 'Riwayat seluruh SDM', { ayat: 'pendidikan',
      aksi: `<button class="btn sek" data-act="imporExcel" data-jenis="${UIPend.tab === 'pendidikan' ? 'pendidikan' : 'prestasi'}">Impor Excel</button>` })}
    <div class="tabs"><a href="#/pendidikan/pendidikan" aria-selected="${UIPend.tab === 'pendidikan'}">Pendidikan</a><a href="#/pendidikan/prestasi" aria-selected="${UIPend.tab === 'prestasi'}">Prestasi</a></div>${isi}` };
};
Aksi.tambahPrestasiPilih = async () => {
  const v = await UI.form('Tambah prestasi', [{ k: 'sdm', t: 'SDM', tipe: 'pilih', opsi: UI.opsiSDM(), kosong: '— pilih —', wajib: 1, lebar: 'penuh' }, ...FIELD_PRES], { jenis: 'pribadi', tingkat: 'Kabupaten', tanggal: iso(hariIni()) });
  if (v) await simpan('prestasi', v, 'Prestasi disimpan', ['Tambah prestasi', `${nm(v.sdm)}: ${v.nama}`]);
};

/* ---------------- Capaian LPP ---------------- */
/** satu baris lomba: tanggal, nama, hasil; ditekan untuk mengubah */
const barisLomba = (l, pembina) => { const juara = /^Juara (\d)/.exec(l.hasil), perlu = ['Tidak juara', 'Harapan/finalis'].includes(l.hasil) && !l.evaluasi?.sebab, cb = D.cabang.find(c => c.id === l.cabang)?.nama;
  return `<li><button data-act="ubahLomba" data-id="${l.id}"><time>${fmtTgl(l.tanggal, 1)}</time><span><b>${esc(l.nama)}</b><small>${[cb && esc(cb), l.tingkat, l.jml_santri && l.jml_santri + ' santri'].filter(Boolean).join(', ')}${pembina ? `<br>${(l.pembina || []).map(nm).map(esc).join(', ')}` : ''}</small></span>
    <em class="${juara ? 'jr j' + juara[1] : ''}">${l.hasil}</em></button>${perlu ? `<button class="lnk" data-act="evaluasiLomba" data-id="${l.id}">Isi evaluasi</button>` : ''}</li>`; };
const UILomba = { semua: false };
Aksi.lombaSemua = () => { UILomba.semua = true; App.segarkan(); };
const indLPP = k => ({ Berhasil: 'ok', 'Aktif berlomba': 'info', 'Belum ikut lomba': 'peringatan' }[k]);
function lppPembina(id) {
  const s = Hitung.sdm(id); if (!s) return { html: UI.kosong('Pembina tidak ditemukan.', '<a class="btn sek kecil" href="#/lpp">Kembali</a>') };
  const c = Hitung.capaianPembina(id), d = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
  return { judul: s.nama, menu: 'lpp', html: `${kopNaskah('#/lpp', 'Daftar pembina', c.cabang.map(x => x.nama).join(', ') || 'Belum punya cabang semester ini', s.nama, c.indikator, { ok: 'terbit', info: 'arsip' }[indLPP(c.indikator)] || 'draf',
      `<dl class="skr-m">${d('Lomba 12 bulan', c.ikut12)}${d('Santri dikirim', c.santri)}${d('Berbuah juara', c.persen + '%')}${d('Tingkat tertinggi', c.tertinggi)}</dl>`, `<button class="btn emas" data-act="catatLomba" data-sdm="${id}">${ikon('plus', 'kecil')} Catat lomba</button><a class="btn sek" href="#/profil/${id}">Lihat profil</a>`)}
    <div class="lpp-d"><section class="kartu"><h2>Perolehan juara</h2>${medali(c, 1)}</section><section class="kartu"><h2>Riwayat lomba</h2>${c.lomba.length ? `<ul class="lb">${c.lomba.map(l => barisLomba(l)).join('')}</ul>` : '<p class="muted">Belum ada lomba.</p>'}</section></div>` };
}
Hal.lpp = (bag) => {
  if (bag && bag !== 'lomba') return lppPembina(bag);
  const pembina = [...new Set(D.cabang.flatMap(c => c.pembina || []).concat(D.lomba.flatMap(l => l.pembina || [])))].filter(id => Hitung.sdm(id)?.aktif !== false);
  const C = pembina.map(id => ({ id, c: Hitung.capaianPembina(id) })).sort((a, b) => (b.c.j1 * 3 + b.c.j2 * 2 + b.c.j3) - (a.c.j1 * 3 + a.c.j2 * 2 + a.c.j3));
  const satuTahun = new Date(hariIni()); satuTahun.setFullYear(satuTahun.getFullYear() - 1);
  const cabangDiam = D.cabang.filter(c => !D.lomba.some(l => l.cabang === c.id && tgl(l.tanggal) >= satuTahun));
  const perluEval = D.lomba.filter(l => ['Tidak juara', 'Harapan/finalis'].includes(l.hasil) && !(l.evaluasi && l.evaluasi.sebab));
  const urut = D.lomba.slice().sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)), tampil = UILomba.semua ? urut : urut.slice(0, 10);
  const html = `${UI.hero('Capaian Pembina LPP', 'Hasil lomba 12 bulan terakhir', { ayat: 'lpp', tabs: `<div class="tabs"><a href="#/lpp" aria-selected="${!bag}">Pembina<small>${C.length}</small></a><a href="#/lpp/lomba" aria-selected="${!!bag}">Semua lomba<small>${urut.length}</small></a></div>`,
      aksi: `<button class="btn emas" data-act="catatLomba">${ikon('plus', 'kecil')} Catat lomba</button><button class="btn sek" data-act="imporExcel" data-jenis="lomba">Impor Excel</button>` })}
  ${cabangDiam.length || perluEval.length ? `<div class="lpp-ctt">${perluEval.length ? `<details><summary><b>${perluEval.length}</b> lomba belum dievaluasi</summary><div>${perluEval.map(l => `<button class="lnk" data-act="evaluasiLomba" data-id="${l.id}">${esc(l.nama)}</button>`).join('')}</div></details>` : ''}${cabangDiam.length ? `<details><summary><b>${cabangDiam.length}</b> cabang belum ikut lomba 12 bulan</summary><p>${cabangDiam.map(c => esc(c.nama)).join(', ')}</p></details>` : ''}</div>` : ''}
  ${bag ? `<section class="kartu">${urut.length ? `<ul class="lb">${tampil.map(l => barisLomba(l, 1)).join('')}</ul>${tampil.length < urut.length ? `<button class="btn sek lb-l" data-act="lombaSemua">Tampilkan semua ${urut.length} lomba</button>` : ''}` : UI.kosong('Belum ada lomba', `<button class="btn" data-act="catatLomba">${ikon('plus', 'kecil')} Catat lomba</button>`, { ikon: 'lpp' })}</section>`
    : `<div class="lpp-grid">${C.map(({ id, c }) => { const s = Hitung.sdm(id); return `<a class="lpp-p" href="#/lpp/${id}">${UI.foto(s, 46)}<span class="lp-n"><b>${esc(s.nama)}</b><small>${c.cabang.map(x => esc(x.nama)).join(', ') || `${c.lomba.length} lomba`}</small></span>${UI.pil(c.indikator, indLPP(c.indikator))}${medali(c, 1)}</a>`; }).join('') || UI.kosong('Belum ada pembina LPP', '<a class="btn" href="#/pemetaan/cabang">Atur cabang LPP</a>', { ikon: 'lpp', ket: 'Capaian dihitung dari cabang dan hasil lomba santri binaan.', langkah: [['Isi cabang LPP', 'Tetapkan pembina setiap cabang.'], ['Catat lomba', 'Tanggal, tingkat, dan jumlah santri.'], ['Isi hasil', 'Medali dan indikator tampil otomatis.']] })}</div>`}`;
  return { judul: 'Capaian LPP', html };
};
const FIELD_LOMBA = () => [{ k: 'nama', t: 'Nama lomba', wajib: 1, lebar: 'penuh' }, { k: 'tanggal', t: 'Tanggal', tipe: 'tanggal', wajib: 1 }, { k: 'tingkat', t: 'Tingkat', tipe: 'pilih', opsi: TINGKAT_LOMBA },
  { k: 'cabang', t: 'Cabang', tipe: 'pilih', opsi: D.cabang.map(c => [c.id, c.nama]), kosong: '— pilih —' }, { k: 'jml_santri', t: 'Jumlah santri', tipe: 'angka' },
  { k: 'hasil', t: 'Hasil', tipe: 'pilih', opsi: HASIL_LOMBA }, { k: 'pembina', t: 'Pembina/pelatih', tipe: 'multi', opsi: UI.opsiSDM(), wajib: 1 }];
async function sinkronPrestasiLomba(l) {
  const ada = D.prestasi.filter(p => p.lomba_id === l.id);
  for (const p of ada) if (!/^Juara/.test(l.hasil) || !(l.pembina || []).includes(p.sdm)) await Store.del('prestasi', p.id, { langsung: 1 });
  if (/^Juara/.test(l.hasil)) for (const pb of l.pembina || []) {
    const p = ada.find(x => x.sdm === pb) || {}; const cb = D.cabang.find(c => c.id === l.cabang)?.nama || '';
    await Store.put('prestasi', { ...p, sdm: pb, jenis: 'santri', nama: `${l.hasil} ${cb} · ${l.nama}`.replace('  ', ' '), tingkat: l.tingkat, peringkat: l.hasil, tanggal: l.tanggal, santri: 'Santri binaan', lomba_id: l.id });
  }
}
Aksi.catatLomba = async el => {
  const v = await UI.form('Catat lomba', FIELD_LOMBA(), { tanggal: iso(hariIni()), tingkat: 'Kabupaten', hasil: 'Terjadwal', jml_santri: 1, pembina: el?.dataset.sdm ? [el.dataset.sdm] : [] }, { lebar: 'lebar' }); if (!v) return;
  if (v.cabang && !v.pembina.length) v.pembina = D.cabang.find(c => c.id === v.cabang)?.pembina || [];
  const l = await Store.put('lomba', v); await sinkronPrestasiLomba(l); UI.toast(/^Juara/.test(l.hasil) ? 'Lomba dicatat · juara otomatis masuk Prestasi' : 'Lomba dicatat'); App.segarkan();
};
Aksi.ubahLomba = async el => {
  const l = D.lomba.find(x => x.id === el.dataset.id), F = FIELD_LOMBA(); let out;
  const v = await UI.modal('Ubah lomba', `<form class="grid-form">${F.map(f => UI.field(f, l[f.k])).join('')}</form>`, { lebar: 'lebar', tombol: [{ t: 'Hapus', kelas: 'sek bahaya', nilai: 'hapus' }, { t: 'Evaluasi', kelas: 'sek', nilai: 'eval' }, { t: 'Batal', kelas: 'sek', nilai: false },
    { t: 'Simpan', aksi: m => { out = {}; F.forEach(f => out[f.k] = f.tipe === 'multi' ? $$(`[name="${f.k}"]:checked`, m).map(x => x.value) : $(`[name="${f.k}"]`, m).value.trim()); return 'ok'; } }] });
  if (v === 'hapus') { if (await UI.konfirmasi('Hapus lomba', 'Hapus lomba ini beserta prestasi otomatisnya?', 'Hapus', 1)) { const data = { ...l }; l.hasil = 'Tidak juara'; await sinkronPrestasiLomba(l); await Store.del('lomba', l.id, { data }); App.segarkan(); } return; }
  if (v === 'eval') return Aksi.evaluasiLomba(el);
  if (v === 'ok') { const n = await Store.put('lomba', { ...l, ...out }); await sinkronPrestasiLomba(n); UI.toast('Lomba disimpan'); App.segarkan(); }
};
Aksi.evaluasiLomba = async el => {
  const l = D.lomba.find(x => x.id === el.dataset.id);
  const v = await UI.form('Evaluasi · ' + esc(l.nama), [{ k: 'sebab', t: 'Kenapa belum juara?', tipe: 'area', wajib: 1 }, { k: 'rencana', t: 'Rencana perbaikan', tipe: 'area', wajib: 1 }], l.evaluasi || {});
  if (v) await simpan('lomba', { ...l, evaluasi: v }, 'Evaluasi disimpan');
};

/* ---------------- Kalender & Kepanitiaan ---------------- */
const UIKal = { bulan: null, pilih: null };
const rentangKeg = k => { const a = iso(k.tanggal), b = iso(k.selesai || k.tanggal); return [a, b < a ? a : b]; };
const warnaKeg = k => { const s = D.sk.find(x => x.id === k.sk_id); return !s || s.status === 'batal' ? 'polos' : s.status === 'draf' ? 'draf' : 'sah'; };
Hal.kalender = () => {
  const now = hariIni(), kini = iso(now); if (!UIKal.bulan) UIKal.bulan = `${now.getFullYear()}-${now.getMonth()}`;
  const [y, mo] = UIKal.bulan.split('-').map(Number);
  const awal = new Date(y, mo, 1), jmlHari = new Date(y, mo + 1, 0).getDate(), geser = (awal.getDay() + 6) % 7;
  const d0 = iso(awal), d1 = iso(new Date(y, mo, jmlHari));
  const keg = D.kegiatan.map(k => ({ k, r: rentangKeg(k) })).filter(x => x.r[1] >= d0 && x.r[0] <= d1).sort((a, b) => a.r[0].localeCompare(b.r[0]) || b.r[1].localeCompare(a.r[1]));
  if (!UIKal.pilih || UIKal.pilih < d0 || UIKal.pilih > d1) UIKal.pilih = kini >= d0 && kini <= d1 ? kini : keg[0] && keg[0].r[0] >= d0 ? keg[0].r[0] : d0;
  const pekan = Array.from({ length: Math.ceil((geser + jmlHari) / 7) }, (_, w) => Array.from({ length: 7 }, (_, i) => new Date(y, mo, w * 7 + i - geser + 1)));
  const baris = hr => { const a = iso(hr[0]), b = iso(hr[6]), jalur = [];
    const batang = keg.filter(x => x.r[1] >= a && x.r[0] <= b).map(({ k, r }) => {
      const m = r[0] < a ? 0 : hr.findIndex(h => iso(h) === r[0]), s = r[1] > b ? 6 : hr.findIndex(h => iso(h) === r[1]);
      let l = jalur.findIndex(x => x < m); if (l < 0) l = jalur.length; jalur[l] = s;
      return `<button class="kbt ${warnaKeg(k)}" style="grid-column:${m + 1}/${s + 2};grid-row:${l + 2}" data-act="kalKeg" data-id="${k.id}" data-t="${r[0] < a ? a : r[0]}" title="${esc(k.nama)}"><span>${esc(k.nama)}</span></button>`; }).join('');
    return `<div class="kw">${hr.map((h, i) => { const t = iso(h), luar = h.getMonth() !== mo, hj = hijriah(h);
      return `<button class="kh${luar ? ' luar' : ''}${t === kini ? ' kini' : ''}${t === UIKal.pilih ? ' pilih' : ''}${i === 6 ? ' ahad' : i === 4 ? ' jumat' : ''}" style="grid-column:${i + 1}" data-act="kalHari" data-t="${t}" ${luar ? 'tabindex="-1" disabled' : ''} aria-label="${fmtTgl(t)}"><b>${h.getDate()}</b><small>${hj.hari}${+hj.hari === 1 ? ` <em>${hj.bulan.length < 6 ? hj.bulan : `${hj.bulan.slice(0, 4)}<u>${hj.bulan.slice(4)}</u>`}</em>` : ''}</small></button>`; }).join('')}${batang}</div>`; };
  const ha = hijriah(awal), hb = hijriah(new Date(y, mo, jmlHari)), hTeks = ha.bulan ? (ha.bulan === hb.bulan ? `${ha.bulan} ${ha.tahun} H` : `${ha.bulan}${ha.tahun === hb.tahun ? '' : ' ' + ha.tahun} – ${hb.bulan} ${hb.tahun} H`) : '';
  const datang = D.kegiatan.filter(k => rentangKeg(k)[1] >= kini).sort((a, b) => a.tanggal.localeCompare(b.tanggal)).slice(0, 6);
  const hit = w => keg.filter(x => warnaKeg(x.k) === w).length;
  const ada12 = BULAN.map((_, i) => { const a = iso(new Date(y, i, 1)), b = iso(new Date(y, i + 1, 0)); return D.kegiatan.some(k => { const r = rentangKeg(k); return r[1] >= a && r[0] <= b; }); });
  const html = `${UI.hero('Kalender & Kepanitiaan', 'Agenda dayah', { ayat: 'kalender' })}
  <div class="kal-dua"><section class="kartu kal-k">${UI.kepala(`${BULAN[mo]} <span>${y}</span>`, hTeks, [[keg.length, 'kegiatan'], [hit('sah'), 'SK terbit', 'sah'], [hit('draf'), 'SK draf', 'draf']],
      `<button class="btn emas kecil" data-act="tambahKegiatan">${ikon('plus', 'kecil')} Tambah kegiatan</button>`)}
    <div class="kal-bl"><button class="ib" data-act="bulanKal" data-d="-1" aria-label="Bulan sebelumnya">${ikon('kiri')}</button><div>${BULAN.map((b, i) => `<button data-act="kalBulan" data-m="${i}" aria-pressed="${i === mo}"${ada12[i] ? ' class="isi"' : ''} aria-label="${b} ${y}${ada12[i] ? ', ada kegiatan' : ''}">${b.slice(0, 3)}</button>`).join('')}</div><button class="ib" data-act="bulanKal" data-d="1" aria-label="Bulan berikutnya">${ikon('kanan')}</button><button class="btn sek kecil" data-act="kalKini">Hari ini</button></div>
    <div class="kal-t"><div class="kal-n">${['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Ahad'].map(h => `<b class="hr"><span>${h}</span><i>${h === 'Ahad' ? 'Ahd' : h.slice(0, 3)}</i></b>`).join('')}</div>${pekan.map(baris).join('')}</div>
    <div class="legenda kal-lg"><span><i class="sah"></i>SK sudah terbit</span><span><i class="draf"></i>SK masih draf</span><span><i class="polos"></i>Belum ada panitia</span></div></section>
  <aside class="kal-sisi"><section class="kartu" id="kalRinci">${rinciHari()}</section>
    <section class="kartu"><div class="kartu-h"><h2>Kegiatan mendatang</h2></div>${datang.length ? `<ol class="kdt">${datang.map(kartuKegiatan).join('')}</ol>` : UI.kosong('Belum ada kegiatan mendatang', '', { ikon: 'kalender', ket: 'Kegiatan yang ditambahkan akan tampil di sini.' })}</section></aside></div>`;
  return { judul: 'Kalender', html };
};
/** Panel kanan: tanggal terpilih, kegiatan hari itu, susunan panitia, dan kesiapan SK. */
function rinciHari() {
  const t = UIKal.pilih, d = tgl(t), hj = hijriah(d), ada = D.kegiatan.filter(k => { const [a, b] = rentangKeg(k); return t >= a && t <= b; });
  return `<div class="kr-tgl">${siluetRQ()}<b>${d.getDate()}</b><div><strong>${HARI[(d.getDay() + 6) % 7]}</strong><span>${BULAN[d.getMonth()]} ${d.getFullYear()}</span><small>${hj.hari ? `${hj.hari} ${hj.bulan} ${hj.tahun} H` : ''}</small></div></div>
    ${ada.map(k => { const sk = D.sk.find(x => x.id === k.sk_id), hidup = sk && sk.status !== 'batal', cek = hidup ? skValidasi(sk) : [], ok = cek.filter(c => c.ok).length, [a, b] = rentangKeg(k);
      const org = hidup ? (sk.susunan || []).flatMap(r => [...(r.sdm || []).map(s => ({ f: Hitung.sdm(s), n: nm(s), j: r.jabatan })), ...(r.luar || []).map(n => ({ n, j: r.jabatan })), ...(r.santri || []).map(n => ({ n, j: r.jabatan + ' (santri)' }))]) : [];
      return `<article class="kr-keg"><h3>${esc(k.nama)}</h3><p class="muted">${a === b ? '' : `${fmtTgl(a, 1)} – ${fmtTgl(b, 1)}`}${k.tempat ? `${a === b ? '' : ', '}${esc(k.tempat)}` : ''}</p>
        ${hidup ? `<h4>Susunan panitia</h4><ul class="kr-org">${org.slice(0, 5).map(o => `<li>${UI.foto(o.f || { nama: o.n }, 34)}<span><b>${esc(o.n)}</b><small>${esc(o.j)}</small></span></li>`).join('') || '<li class="muted small">Belum ada nama.</li>'}</ul>${org.length > 5 ? `<p class="small muted">dan ${org.length - 5} orang lainnya</p>` : ''}
          ${sk.status === 'draf' ? `<div class="kr-siap"><span>Kelengkapan SK<b>${ok} dari ${cek.length}</b></span><i><u style="width:${Math.round(ok / cek.length * 100)}%"></u></i></div>` : `<p class="small">${UI.pil(STATUS_SK[sk.status][0], STATUS_SK[sk.status][1])} ${esc(sk.nomor || '')}</p>`}`
        : '<p class="small muted">Belum ada panitia untuk kegiatan ini.</p>'}
        <div class="kr-aksi"><button class="btn kecil" data-act="kegSK" data-id="${k.id}">${!hidup ? 'Buat SK panitia' : sk.status !== 'draf' ? 'Lihat SK' : Store.penuh ? 'Tetapkan SK' : 'Lengkapi draf SK'}</button><button class="btn sek kecil" data-act="lihatKegiatan" data-id="${k.id}">Rincian & ubah</button></div></article>`; }).join('')
      || `<p class="muted kr-kosong">Tidak ada kegiatan.</p><button class="btn sek kecil" data-act="tambahKegiatan" data-t="${t}">${ikon('plus', 'kecil')} Tambah di tanggal ini</button>`}`;
}
const kalPilih = t => { UIKal.pilih = t; $$('.kh').forEach(b => b.classList.toggle('pilih', b.dataset.t === t && !b.disabled)); $('#kalRinci').innerHTML = rinciHari(); };
Aksi.kalHari = el => kalPilih(el.dataset.t);
Aksi.kalKeg = el => { const [y, m] = UIKal.bulan.split('-').map(Number), d0 = iso(new Date(y, m, 1)); kalPilih(el.dataset.t < d0 ? d0 : el.dataset.t);
  if (innerWidth < 1000) $('#kalRinci').scrollIntoView({ behavior: gerakKurang() ? 'auto' : 'smooth', block: 'nearest' }); };
Aksi.kalKini = () => { UIKal.bulan = null; UIKal.pilih = null; App.segarkan(); };
Aksi.kegSK = async el => {
  const k = D.kegiatan.find(x => x.id === el.dataset.id), sk = D.sk.find(x => x.id === k.sk_id && x.status !== 'batal');
  if (!sk) { const baru = await SKBaru({ nama: k.nama, tgl_acara: k.tanggal, kegiatan_id: k.id }); await Store.put('kegiatan', { ...k, sk_id: baru.id }); UISK.langkah = 1; location.hash = '#/sk/edit/' + baru.id; return; }
  if (sk.status !== 'draf') { location.hash = '#/sk/lihat/' + sk.id; return; }
  UISK.langkah = Store.penuh && skValidasi(sk).every(c => c.ok) ? 3 : 1; location.hash = '#/sk/edit/' + sk.id;
};
function kartuKegiatan(k) {
  const sk = D.sk.find(x => x.id === k.sk_id); const d = Math.round((tgl(k.tanggal) - hariIni()) / 864e5);
  const w = warnaKeg(k), n = sk && w !== 'polos' ? (sk.susunan || []).reduce((a, r) => a + (r.sdm || []).length, 0) : 0, t = tgl(k.tanggal);
  return `<li class="${w}"><div class="kdt-t"><b>${t.getDate()}</b><small>${BULAN[t.getMonth()].slice(0, 3)}</small></div><div><button class="lnk" data-act="lihatKegiatan" data-id="${k.id}">${esc(k.nama)}</button>
    <small>${[esc(k.tempat || ''), d < 0 ? 'sedang berlangsung' : d === 0 ? 'hari ini' : d === 1 ? 'besok' : `${d} hari lagi`].filter(Boolean).join(', ')}</small><small class="kdt-s"><i></i>${{ sah: 'SK terbit', draf: 'SK draf', polos: 'Belum ada panitia' }[w]}${n ? `, ${n} ustadz/ah` : ''}</small></div></li>`;
}
Aksi.kalBulan = el => { UIKal.bulan = UIKal.bulan.replace(/-\d+$/, '-' + el.dataset.m); UIKal.pilih = null; App.segarkan(); };
Aksi.bulanKal = el => { let [y, m] = UIKal.bulan.split('-').map(Number); m += +el.dataset.d; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } UIKal.bulan = `${y}-${m}`; UIKal.pilih = null; App.segarkan(); };
const FIELD_KEG = [{ k: 'nama', t: 'Nama kegiatan', wajib: 1, lebar: 'penuh' }, { k: 'tanggal', t: 'Tanggal', tipe: 'tanggal', wajib: 1 }, { k: 'selesai', t: 'Sampai', tipe: 'tanggal' }, { k: 'tempat', t: 'Tempat' }, { k: 'ket', t: 'Keterangan', tipe: 'area', baris: 2 }];
Aksi.tambahKegiatan = async el => { const v = await UI.form('Tambah kegiatan', FIELD_KEG, { tanggal: el?.dataset.t || UIKal.pilih || iso(hariIni()) }); if (v && v.selesai && v.selesai < v.tanggal) v.selesai = ''; if (v) await simpan('kegiatan', v, 'Kegiatan ditambahkan'); };
Aksi.lihatKegiatan = async el => {
  const k = D.kegiatan.find(x => x.id === el.dataset.id), sk = D.sk.find(x => x.id === k.sk_id);
  const pan = sk ? (sk.susunan || []).map(r => `<tr><td>${esc(r.jabatan)}</td><td>${[...(r.sdm || []).map(UI.namaLink), ...(r.luar || []).map(esc), ...(r.santri || []).map(x => esc(x) + ' <small>(santri)</small>')].join(', ') || '–'}</td></tr>`).join('') : '';
  const v = await UI.modal(esc(k.nama), `<p>${fmtTgl(k.tanggal)}${k.selesai ? ' – ' + fmtTgl(k.selesai) : ''} · ${esc(k.tempat || '')}</p>${k.ket ? `<p>${esc(k.ket)}</p>` : ''}
    <h3 class="sub">Susunan panitia</h3>${sk ? `<p class="small">SK ${esc(sk.nomor || '(draf)')} · ${sk.status}</p><div class="tabel-wrap"><table class="tabel">${pan}</table></div>` : '<p class="muted small">Belum ada SK/panitia untuk kegiatan ini.</p>'}`, { lebar: 'lebar',
    tombol: Hitung.kunciCatatan('kegiatan', k) ? [{ t: 'Tutup', kelas: 'sek', nilai: false }, ...(sk ? [{ t: 'Lihat SK', nilai: 'lihatsk' }] : [])] : [{ t: 'Hapus', kelas: 'sek bahaya', nilai: 'hapus' }, { t: 'Ubah kegiatan', kelas: 'sek', nilai: 'ubah' }, sk ? { t: sk.status === 'draf' ? 'Ubah panitia (SK)' : 'Lihat SK', nilai: 'sk' } : { t: 'Buat SK panitia', nilai: 'buatsk' }] });
  if (v === 'ubah') { const n = await UI.form('Ubah kegiatan', FIELD_KEG, k); if (n) { await simpan('kegiatan', { ...k, ...n }, 'Kegiatan disimpan'); if (sk && sk.status === 'draf') await Store.put('sk', { ...sk, tgl_acara: n.tanggal }); } }
  if (v === 'hapus') { if (sk && sk.status !== 'draf' && !modeUji()) return UI.toast('Kegiatan dengan SK terbit tidak dapat dihapus. Batalkan SK bila perlu.', 'peringatan'); if (await UI.konfirmasi('Hapus kegiatan', 'Hapus kegiatan ini?', 'Hapus', 1)) { if (sk) await Store.hapusPaksa('sk', sk); await Store.del('kegiatan', k.id); App.segarkan(); } }
  if (v === 'lihatsk') location.hash = '#/sk/lihat/' + sk.id;
  if (v === 'sk') location.hash = sk.status === 'draf' ? '#/sk/edit/' + sk.id : '#/sk/lihat/' + sk.id;
  if (v === 'buatsk') { const baru = await SKBaru({ nama: k.nama, tgl_acara: k.tanggal, kegiatan_id: k.id }); await Store.put('kegiatan', { ...k, sk_id: baru.id }); location.hash = '#/sk/edit/' + baru.id; }
};
