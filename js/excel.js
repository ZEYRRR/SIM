/* Template, impor Excel, cadangan & pemulihan. Pustaka SheetJS dimuat saat dibutuhkan. */
const XLSX_URL = 'js/vendor/xlsx.full.min.js?v=0.18.5'; // disimpan di repo (lihat js/vendor/README.txt)
const muatXLSX = () => UI.muatSkrip(XLSX_URL);

const TEMPLATE = {
  sdm: { nama: 'Daftar SDM', kolom: ['id_rq', 'nama*', 'jk* (L/P)', 'tempat_lahir', 'tgl_lahir (YYYY-MM-DD)', 'alamat', 'hp', 'tahun_masuk*', 'tgl_masuk', 'asal (dayah/luar)', 'golongan* (pengasuh/kepengasuhan/pendidik/kependidikan)', 'status* (Tetap/Tidak Tetap/Musiman)', 'tugas_utama'],
    contoh: ['', 'Ustadz Contoh, S.Pd.', 'L', 'Meulaboh', '1990-05-12', 'Gampong Ujong Baroh', '081234567890', 2020, '2020-07-15', 'luar', 'pendidik', 'Tidak Tetap', 'Guru bidang studi Geografi'] },
  pendidikan: { nama: 'Pendidikan', kolom: ['nama_sdm* (atau ID RQ)', 'jenjang* (SMA/D3/S1/S2/S3)', 'jurusan', 'kampus', 'tahun_lulus'], contoh: ['RQ_2020_01', 'S1', 'Pendidikan Geografi', 'Universitas Teuku Umar', 2019] },
  roster: { nama: 'Jadwal MA/MTs', kolom: ['unit* (MA/MTS)', 'kelas*', 'hari* (Senin..Sabtu)', 'jam_ke*', 'guru* (nama atau ID RQ)', 'mapel*'], contoh: ['MA', 'X-A', 'Senin', 1, 'RQ_2020_01', 'Geografi'], ganti: 1 },
  halaqah: { nama: 'Halaqah Tahfidz', kolom: ['nama_halaqah*', 'pembina* (nama atau ID RQ)', 'masuk_per_pekan* (sekali masuk = 3 JP)'], contoh: ['Abu Bakar', 'RQ_2014_01', 6], ganti: 1 },
  cabang: { nama: 'Cabang LPP', kolom: ['nama_cabang*', 'pembina (pisahkan dengan ;)', 'masuk_per_pekan (sekali masuk = 2 JP)'], contoh: ['Tilawah', 'RQ_2020_01; RQ_2018_02', 2], ganti: 1 },
  musyrif: { nama: 'Binaan asrama', kolom: ['asrama* (Santriwan/Santriwati)', 'musyrif* (nama atau ID RQ)', 'peran (koordinator/anggota)', 'binaan (pisahkan dengan ;)', 'visit_per_pekan (tidak dihitung, boleh kosong)'], contoh: ['Santriwan', 'RQ_2012_01', 'koordinator', 'Kamar Al-Fatih; Kelas X-A', 3], ganti: 1 },
  bu: { nama: 'Badan Usaha', kolom: ['nama_usaha*', 'penanggung_jawab', 'petugas (pisahkan dengan ;)', 'jam_operasional'], contoh: ['Kantin', 'RQ_2018_02', 'RQ_2016_02', '06.30–21.00'], ganti: 1 },
  tugas: { nama: 'Tugas tambahan + SK', kolom: ['nama_sdm*', 'tugas*', 'no_sk', 'tautan_sk', 'mulai* (YYYY-MM-DD)', 'selesai'], contoh: ['RQ_2016_01', 'Waka Kesiswaan MA', '05/SK-TT/RQ/VII/2025', '', '2025-07-14', '2027-06-30'] },
  riwayat: { nama: 'Riwayat lama (panitia/jabatan)', kolom: ['nama_sdm*', 'jenis* (panitia/jabatan/prestasi/lain)', 'kegiatan', 'jabatan', 'tanggal*', 'sampai', 'no_sk', 'tautan_bukti', 'keterangan'], contoh: ['RQ_2016_01', 'panitia', 'Maulid Nabi 2018', 'Ketua Panitia', '2018-11-20', '', '03/SK-PAN/RQ/2018', '', ''] },
  prestasi: { nama: 'Prestasi', kolom: ['nama_sdm*', 'prestasi*', 'jenis (pribadi/santri)', 'peringkat', 'tingkat (Dayah/Kabupaten/Provinsi/Nasional/Internasional)', 'tanggal*', 'nama_santri', 'tautan_bukti'], contoh: ['RQ_2015_01', 'Guru Berprestasi', 'pribadi', 'Juara 2', 'Kabupaten', '2023-11-25', '', ''] },
  lomba: { nama: 'Lomba LPP', kolom: ['nama_lomba*', 'tanggal*', 'tingkat', 'cabang (nama)', 'pembina (pisahkan dengan ;)', 'jumlah_santri', 'hasil (Juara 1/Juara 2/Juara 3/Harapan/finalis/Tidak juara/Terjadwal)'], contoh: ['MTQ Kabupaten 2026', '2026-03-12', 'Kabupaten', 'Tilawah', 'RQ_2020_02', 2, 'Juara 1'] },
  piket: { nama: 'Guru piket', kolom: ['nama_sdm*', 'hari* (pisahkan dengan ;)', 'unit', 'sejak*', 'sampai', 'keterangan'], contoh: ['RQ_2016_01', 'Senin; Kamis', 'MA', '2025-07-14', '', ''] }
};
const PETA_TAB = { asrama: 'musyrif', unit: 'sdm' };

Aksi.unduhTemplate = async el => {
  const j = PETA_TAB[el.dataset.jenis] || el.dataset.jenis, t = TEMPLATE[j]; await muatXLSX();
  const wb = XLSX.utils.book_new(); const ws = XLSX.utils.aoa_to_sheet([t.kolom, t.contoh]);
  ws['!cols'] = t.kolom.map(k => ({ wch: Math.max(14, Math.min(40, k.length + 2)) }));
  XLSX.utils.book_append_sheet(wb, ws, 'data');
  const p = XLSX.utils.aoa_to_sheet([['Petunjuk'], ['Kolom bertanda * wajib diisi.'], ['Tanggal ditulis YYYY-MM-DD (contoh 2025-07-14).'], ['SDM dapat ditulis dengan nama lengkap persis atau ID RQ (contoh RQ_2020_01).'], ['Hapus baris contoh sebelum mengimpor.'], t.ganti ? ['Impor data ini MENGGANTI seluruh data jenis ini yang ada sekarang.'] : ['Data yang sudah ada (nama sama) akan diperbarui.']]);
  XLSX.utils.book_append_sheet(wb, p, 'petunjuk');
  XLSX.writeFile(wb, `Template SIM-SDM - ${t.nama}.xlsx`);
};

function cariSDM(v) {
  const x = String(v || '').trim().toLowerCase(); if (!x) return null;
  return D.sdm.find(s => String(s.idrq || '').toLowerCase() === x) || D.sdm.find(s => s.nama.toLowerCase() === x)
    || D.sdm.find(s => s.nama.toLowerCase().replace(/^(tgk\.|ustadzah|ustadz|bapak|ibu|saudara)\s+/, '').startsWith(x.replace(/^(tgk\.|ustadzah|ustadz|bapak|ibu|saudara)\s+/, '')));
}
const daftar = v => String(v || '').split(/[;\n]/).map(x => x.trim()).filter(Boolean);
const tglX = v => { if (v instanceof Date) return iso(v); const s = String(v || '').trim(); if (/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(s)) { const [d, m, y] = s.split(/[/-]/); return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`; } return s; };

Aksi.imporExcel = async el => {
  const j = PETA_TAB[el.dataset.jenis] || el.dataset.jenis, t = TEMPLATE[j];
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.xls,.csv';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      await muatXLSX();
      const wb = XLSX.read(await f.arrayBuffer(), { cellDates: true });
      const ws = wb.Sheets.data || wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }).slice(1).filter(r => r.some(c => String(c).trim() !== ''));
      await prosesImpor(j, t, rows);
    } catch (e) { UI.toast('Impor gagal: ' + e.message, 'bahaya'); }
  };
  inp.click();
};

async function prosesImpor(j, t, rows) {
  const galat = [], hasil = [], peringatan = [];
  const S = (v, i, kol) => { const s = cariSDM(v); if (!s) galat.push(`Baris ${i + 2}: ${kol} "${v}" tidak ditemukan di Data SDM`); return s?.id; };
  rows.forEach((r, i) => {
    const wajib = t.kolom.map((k, ci) => k.includes('*') && String(r[ci] ?? '').trim() === '' ? k.split(' ')[0].replace('*', '') : null).filter(Boolean);
    if (wajib.length) return galat.push(`Baris ${i + 2}: kolom wajib kosong (${wajib.join(', ')})`);
    if (j === 'sdm') {
      const ada = D.sdm.find(s => (r[0] && s.idrq === String(r[0]).trim()) || s.nama.toLowerCase() === String(r[1]).trim().toLowerCase());
      const o = { ...(ada || { aktif: true, status_riwayat: [] }), nama: String(r[1]).trim(), jk: String(r[2]).trim().toUpperCase().startsWith('P') ? 'P' : 'L', tempat_lahir: r[3], tgl_lahir: tglX(r[4]), alamat: r[5], hp: String(r[6]),
        tahun_masuk: +r[7], tgl_masuk: tglX(r[8]), asal: String(r[9]).toLowerCase().includes('dayah') ? 'dayah' : 'luar', golongan: String(r[10]).trim().toLowerCase(), status: String(r[11]).trim(), tugas_utama: r[12], contoh: false };
      if (!GOLONGAN[o.golongan]) return galat.push(`Baris ${i + 2}: golongan "${r[10]}" tidak dikenal`);
      if (!STATUS_SDM.includes(o.status)) return galat.push(`Baris ${i + 2}: status "${r[11]}" tidak dikenal`);
      if (ada && +ada.tahun_masuk !== +o.tahun_masuk) peringatan.push(`${o.nama}: tahun masuk ${ada.tahun_masuk} → ${o.tahun_masuk}`);
      if (!o.idrq) o.idrq = String(r[0] || '').trim() || null;
      hasil.push(o);
    }
    if (j === 'pendidikan') { const sd = S(r[0], i, 'SDM'); if (sd) hasil.push({ ...(D.pendidikan.find(p => p.sdm === sd && p.jenjang === r[1]) || {}), sdm: sd, jenjang: String(r[1]).toUpperCase(), jurusan: r[2], kampus: r[3], tahun_lulus: +r[4] || '' }); }
    if (j === 'roster') { const g = S(r[4], i, 'guru'); if (g) hasil.push({ unit: String(r[0]).toUpperCase() === 'MTS' ? 'MTS' : 'MA', kelas: String(r[1]).trim(), hari: String(r[2]).trim(), jam: +r[3], guru: g, mapel: String(r[5]).trim() }); }
    if (j === 'halaqah') { const g = S(r[1], i, 'pembina'); if (g) hasil.push({ nama: String(r[0]), pembina: g, sesi_pekan: +r[2] || 0 }); }
    if (j === 'cabang') hasil.push({ nama: String(r[0]), pembina: daftar(r[1]).map(x => S(x, i, 'pembina')).filter(Boolean), pertemuan_pekan: +r[2] || 0 });
    if (j === 'musyrif') { const g = S(r[1], i, 'musyrif'); if (g) hasil.push({ asrama: /wati/i.test(r[0]) ? 'Santriwati' : 'Santriwan', sdm: g, peran: /koor/i.test(r[2]) ? 'koordinator' : 'anggota', binaan: daftar(r[3]), visit_pekan: +r[4] || 0 }); }
    if (j === 'bu') hasil.push({ nama: String(r[0]), pj: r[1] ? S(r[1], i, 'PJ') || null : null, anggota: daftar(r[2]).map(x => S(x, i, 'petugas')).filter(Boolean), jam: r[3] });
    if (j === 'tugas') { const sd = S(r[0], i, 'SDM'); if (sd) hasil.push({ sdm: sd, nama: String(r[1]), no_sk: r[2], bukti: r[3], mulai: tglX(r[4]), selesai: tglX(r[5]) }); }
    if (j === 'riwayat') { const sd = S(r[0], i, 'SDM'); if (sd) hasil.push({ sdm: sd, jenis: String(r[1]).toLowerCase(), kegiatan: r[2], jabatan: r[3], tanggal: tglX(r[4]), sampai: tglX(r[5]), no_sk: r[6], bukti: r[7], ket: r[8] }); }
    if (j === 'prestasi') { const sd = S(r[0], i, 'SDM'); if (sd) hasil.push({ sdm: sd, nama: String(r[1]), jenis: /santri/i.test(r[2]) ? 'santri' : 'pribadi', peringkat: r[3], tingkat: r[4], tanggal: tglX(r[5]), santri: r[6], bukti: r[7] }); }
    if (j === 'lomba') { const cb = D.cabang.find(c => c.nama.toLowerCase() === String(r[3]).trim().toLowerCase()); hasil.push({ nama: String(r[0]), tanggal: tglX(r[1]), tingkat: r[2] || 'Kabupaten', cabang: cb?.id || '', pembina: daftar(r[4]).map(x => S(x, i, 'pembina')).filter(Boolean).concat(!r[4] && cb ? cb.pembina : []), jml_santri: +r[5] || 0, hasil: r[6] || 'Terjadwal' }); }
    if (j === 'piket') { const sd = S(r[0], i, 'SDM'); if (sd) hasil.push({ sdm: sd, hari: daftar(r[1]), unit: r[2], sejak: tglX(r[3]), sampai: tglX(r[4]), ket: r[5] }); }
  });
  const pem = PEM_KOL.includes(j), namaSem = Hitung.semKey(Hitung.semLihat).nama, lama = pem ? Hitung.pem(j) : D[j];
  const ok = await UI.modal(`Impor ${t.nama}`, `<p><b>${hasil.length}</b> baris siap diimpor${pem ? ` ke semester <b>${namaSem}</b>` : ''}${t.ganti ? ` dan akan <b>mengganti</b> ${lama.length} data ${t.nama} ${pem ? 'semester itu' : 'yang ada'}` : ''}.${pem ? ' Semester lain tidak berubah.' : ''}</p>
    ${peringatan.length ? `<div class="banner peringatan"><div><b>Perhatian: tahun masuk SDM yang sudah ada akan berubah</b><ul>${peringatan.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div></div>` : ''}
    ${galat.length ? `<div class="banner bahaya"><div><b>${galat.length} baris dilewati:</b><ul>${galat.slice(0, 30).map(g => `<li>${esc(g)}</li>`).join('')}</ul></div></div>` : ''}`,
    { tombol: [{ t: 'Batal', kelas: 'sek', nilai: false }, { t: peringatan.length ? 'Saya mengerti, impor' : 'Impor', nilai: true }] });
  if (!ok || !hasil.length) return;
  if (t.ganti) for (const o of lama.slice()) await Store.del(j, o.id);
  if (j === 'sdm') hasil.forEach((o, i) => { if (!o.idrq) o.idrq = Hitung.idRQ(o.tahun_masuk, hasil.slice(0, i)); });
  await Store.putMany(j, hasil);
  if (j === 'lomba') for (const l of hasil) await sinkronPrestasiLomba(l);
  await Store.log('Impor Excel', `${t.nama}: ${hasil.length} baris`); UI.toast(`${hasil.length} baris diimpor`); App.segarkan();
}

/* ---------------- cadangan ---------------- */
Aksi.cadangkan = async el => {
  const isi = Store.ekspor(), tgl = iso(hariIni());
  if (el.dataset.f === 'json') UI.unduh(`Cadangan SIM-SDM ${tgl}.json`, JSON.stringify(isi));
  else {
    await muatXLSX(); const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['id', '_json'], ...Object.entries(isi.meta).map(([k, v]) => [k, JSON.stringify(v)])]), 'meta');
    KOLEKSI.forEach(k => {
      const list = isi[k]; const kol = [...new Set(list.flatMap(o => Object.keys(o).filter(x => x !== 'foto' && typeof o[x] !== 'object')))];
      const aoa = [[...kol, '_json'], ...list.map(o => [...kol.map(c => o[c] ?? ''), JSON.stringify(o).slice(0, 32000)])];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), k);
    });
    XLSX.writeFile(wb, `Cadangan SIM-SDM ${tgl}.xlsx`);
  }
  if (Store.penuh) await Store.putMeta('pengaturan', { ...D.meta.pengaturan, cadangan_terakhir: new Date().toISOString() });
  await Store.log('Cadangkan data', el.dataset.f.toUpperCase()); UI.toast('Cadangan diunduh'); App.segarkan();
};
Aksi.pulihkan = async el => {
  const f = el.files[0]; if (!f) return; el.value = '';
  let isi;
  try {
    if (/\.json$/i.test(f.name)) isi = JSON.parse(await f.text());
    else {
      await muatXLSX(); const wb = XLSX.read(await f.arrayBuffer()); isi = { meta: {} };
      const baca = n => wb.Sheets[n] ? XLSX.utils.sheet_to_json(wb.Sheets[n], { defval: '' }) : [];
      baca('meta').forEach(r => isi.meta[r.id] = JSON.parse(r._json));
      KOLEKSI.forEach(k => isi[k] = baca(k).map(r => JSON.parse(r._json)));
    }
    if (!isi.meta || !Array.isArray(isi.sdm)) throw new Error('Berkas bukan cadangan SIM-SDM');
  } catch (e) { return UI.toast('Berkas tidak dapat dibaca: ' + e.message, 'bahaya'); }
  const n = KOLEKSI.reduce((a, k) => a + (isi[k] || []).length, 0);
  if (!await UI.konfirmasi('Pulihkan data', `Berkas berisi <b>${n}</b> catatan (${(isi.sdm || []).length} SDM), dibuat ${isi.dibuat ? fmtTgl(isi.dibuat) : '–'}. Data dengan ID yang sama akan ditimpa. Lanjutkan?`, 'Pulihkan')) return;
  try { await Store.pulihkan(isi); await Store.log('Pulihkan data', `${n} catatan dari ${f.name}`); UI.toast('Data dipulihkan'); App.bangunShell(); App.route(); }
  catch (e) { UI.toast('Pemulihan gagal: ' + e.message, 'bahaya'); }
};
Aksi.eksporSDM = async () => {
  await muatXLSX(); const t = TEMPLATE.sdm;
  const aoa = [t.kolom, ...D.sdm.map(s => [s.idrq, s.nama, s.jk, s.tempat_lahir, s.tgl_lahir, s.alamat, s.hp, s.tahun_masuk, s.tgl_masuk, s.asal, s.golongan, s.status, s.tugas_utama])];
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'data'); XLSX.writeFile(wb, `Data SDM ${iso(hariIni())}.xlsx`);
};
