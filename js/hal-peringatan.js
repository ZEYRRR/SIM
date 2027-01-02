/* Surat peringatan staf: pemberitahuan indisipliner, SP 1 sampai SP 4 (susunan dan kalimat mengikuti formulir dayah).
   Data: D.peringatan, hanya untuk Sekjen. Akun petugas tidak memuatnya (Store.terapkan) dan ditolak basis data (supabase/schema.sql).
   Tanda tangan dan stempel tidak disimpan di web: suratnya dicetak lalu ditandatangani. */
const TAHAP_SP = [
  { t: 'Pemberitahuan', j: 'PEMBERITAHUAN INDISIPLINER', s: 'surat pemberitahuan tertulis' },
  { t: 'SP 1', j: 'SURAT PERINGATAN PERTAMA', s: '<b>Surat Peringatan Pertama</b>' },
  { t: 'SP 2', j: 'SURAT PERINGATAN KEDUA', s: '<b>Surat Peringatan Kedua</b>' },
  { t: 'SP 3', j: 'SURAT PERINGATAN KETIGA', s: '<b>Surat Peringatan Ketiga</b>' },
  { t: 'SP 4', j: 'SURAT PERINGATAN KEEMPAT DAN PEMANGGILAN STAF', s: '<b>Surat Peringatan Keempat dan Pemanggilan Staf</b>' }];
const TEMBUSAN_SP = ['Ketua Dewan Pembina Yayasan Tibers Meulaboh', 'Ketua Pengurus Yayasan Tibers Meulaboh', "Pimpinan Dayah Ruhul Qur'ani Meulaboh", "Sekretaris Dayah Ruhul Qur'ani Meulaboh", "Direktur Pengasuhan Dayah Ruhul Qur'ani Meulaboh", "Direktur BUMD Ruhul Qur'ani"];
const TTD_SP = 'Ust. H. Kamil Syafruddin, Lc', TEMPAT_SP = "Ruang Pimpinan Dayah Ruhul Qur'ani Meulaboh";
const UISP = { cari: '' };
const spId = id => D.peringatan.find(x => x.id === id);
const spNama = o => (Hitung.sdm(o.sdm1) || {}).nama || o.nama || '–';
/** surat seseorang dari yang terlama; kecuali = surat yang sedang dibuka */
const spRiwayat = (sdm, kecuali) => D.peringatan.filter(x => x.sdm1 === sdm && x.id !== kecuali).sort((a, b) => String(a.tanggal).localeCompare(b.tanggal) || a.tahap - b.tahap);
const spTinggi = sdm => spRiwayat(sdm).reduce((a, x) => Math.max(a, x.tahap), -1);
const nomorSP = (tanggal, urut) => { const t = String(tanggal || '').split('-'), n = String(urut || '').trim(); return n && t[1] ? `${n}/YTM-RQ/${t[1]}/${t[0]}` : ''; };
const stSP = o => o.status === 'serah' ? ['Sudah diserahkan', 'ok'] : ['Draf', 'peringatan'];
const judulSP = o => `${TAHAP_SP[o.tahap].t} ${spNama(o)}`;
/** unit staf ditebak dari pemetaan semester berjalan; selalu bisa diubah di formulir */
function unitStaf(id) {
  const bu = Hitung.pem('bu').find(b => b.pj === id || (b.anggota || []).includes(id)); if (bu) return `Badan Usaha Milik Dayah (${bu.nama})`;
  const r = Hitung.pem('roster').find(x => x.guru === id); if (r) return r.unit === 'MTS' ? 'Madrasah Tsanawiyah' : 'Madrasah Aliyah';
  if (Hitung.pem('halaqah').some(h => JSON.stringify(h).includes(`"${id}"`))) return 'Tahfidz';
  return Hitung.pem('musyrif').some(m => m.sdm === id) ? 'Pengasuhan' : '';
}

Hal.peringatan = id => {
  if (!Store.penuh) return { judul: 'Peringatan', menu: 'persuratan', html: UI.kosong('Hanya untuk Sekjen', '<a class="btn sek kecil" href="#/persuratan">Ke Persuratan</a>') };
  if (id) return spLihat(id);
  const list = D.peringatan.slice().sort((a, b) => String(b.tanggal).localeCompare(a.tanggal));
  const kotak = o => ({ ke: '#/persuratan/peringatan/' + o.id, tgl: o.tanggal, judul: spNama(o), ket: TAHAP_SP[o.tahap].t + (o.unit ? ', ' + o.unit : ''), nomor: o.nomor || 'Belum bernomor', st: stSP(o), ik: 'persuratan', teks: [spNama(o), TAHAP_SP[o.tahap].t, o.nomor, o.unit, o.catatan] });
  const tombol = `<button class="btn emas" data-act="spBuat">${ikon('plus', 'kecil')} Buat surat peringatan</button>`;
  return { judul: 'Peringatan', menu: 'persuratan', setelah: () => { pasangCari(UISP); const b = $('.tabs.gulir'), a = b && $('[aria-selected=true]', b); if (a) b.scrollLeft = a.offsetLeft - b.offsetLeft - 16; }, html: `${UI.hero('Persuratan', 'Surat dan rapat dayah', { ayat: 'keputusan', tabs: tabSurat('peringatan'), aksi: tombol })}
  ${list.length ? `<div class="amp-alat">${kotakCari('Cari nama atau tahap', UISP.cari)}<p>Hanya Sekjen yang bisa membuka bagian ini.</p></div><div class="amp-rak">${['Draf', 'Sudah diserahkan'].map(u => bagianKotak(u, list.filter(o => stSP(o)[0] === u).map(kotak))).join('')}</div><p class="amp-0 kartu" hidden>Tidak ada yang cocok.</p>`
    : `<section class="kartu">${UI.kosong('Belum ada surat peringatan', tombol, { ket: 'Hanya Sekjen yang bisa membuka bagian ini.', langkah: [['Pilih stafnya', 'Tahap berikutnya ditentukan dari surat sebelumnya.'], ['Lengkapi', 'Data diri terisi dari Data SDM.'], ['Cetak', 'Ditandatangani pimpinan, lalu diserahkan.']] })}</section>`}` };
};
/** jejak lima tahap milik satu orang */
function spJejak(o) {
  const L = spRiwayat(o.sdm1);
  return `<ol class="skr-t sp-t">${TAHAP_SP.map((t, i) => { const x = i === o.tahap ? o : L.filter(y => y.tahap === i).pop();
    return `<li class="${x ? (i === o.tahap ? (o.status === 'serah' ? 'ok ini' : 'kini') : 'ok') : ''}"><i></i>${x && i !== o.tahap ? `<a href="#/persuratan/peringatan/${x.id}">${t.t}</a>` : t.t}${x ? `<small>${fmtTgl(x.tanggal, 1)}</small>` : ''}</li>`; }).join('')}</ol>`;
}
function spLihat(id) {
  const o = spId(id); if (!o) return { html: UI.kosong('Surat tidak ditemukan.', '<a class="btn sek kecil" href="#/persuratan/peringatan">Kembali ke daftar</a>') };
  const d = `data-id="${o.id}"`, serah = o.status === 'serah', lanjut = serah && o.tahap < 4 && o.tahap === spTinggi(o.sdm1);
  return halNaskah(judulSP(o), kopNaskah('#/persuratan/peringatan', 'Surat peringatan', o.nomor || 'Belum bernomor', judulSP(o), serah ? 'Diserahkan' : 'Draf', serah ? 'terbit' : 'draf',
    spJejak(o) + dlSurat([['Nama', spNama(o)], ['Unit', o.unit], ['Tanggal', fmtTgl(o.tanggal, 1)], ['Diserahkan', o.tgl_serah && fmtTgl(o.tgl_serah, 1)]]) + (o.catatan ? `<p class="sp-c"><b>Catatan, tidak dicetak:</b> ${esc(o.catatan)}</p>` : ''),
    `${tombolNaskah}${serah ? '' : `<button class="btn sek" data-act="spUbah" ${d}>Ubah</button>`}<button class="btn sek" data-act="spSerah" ${d}>${serah ? 'Jadikan draf' : 'Tandai diserahkan'}</button>${lanjut ? `<button class="btn sek" data-act="spBuat" data-sdm="${o.sdm1}">Buat ${TAHAP_SP[o.tahap + 1].t}</button>` : ''}<span class="sk-bhy"><button data-act="spHapus" ${d}>Hapus</button></span>`),
    UI.jejakUbah(o), spHTML(o), `${TAHAP_SP[o.tahap].j} ${spNama(o)}`);
}

/* ---------------- isi dan simpan ---------------- */
async function spForm(o) {
  const akhir = D.peringatan.filter(x => x.nomor && x.id !== o.id).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal) || String(b.diubah).localeCompare(a.diubah))[0];
  const v = await UI.form(`${TAHAP_SP[o.tahap].t}: ${esc(o.nama)}`, [{ k: 'ttl', t: 'Tempat, tanggal lahir', lebar: 'penuh' }, { k: 'alamat', t: 'Alamat staf', lebar: 'penuh' }, { k: 'unit', t: 'Unit', wajib: 1, lebar: 'penuh', ph: 'contoh: Badan Usaha Milik Dayah (Dapur Umum Dayah)' },
    ...(o.tahap === 4 ? [{ k: 'temu', t: 'Tanggal pertemuan', tipe: 'tanggal', wajib: 1 }, { k: 'pukul', t: 'Pukul', wajib: 1, ph: 'contoh: 09.00 WIB' }, { k: 'tempat', t: 'Tempat pertemuan', lebar: 'penuh' }] : []),
    { k: 'tanggal', t: 'Tanggal surat', tipe: 'tanggal', wajib: 1 }, { k: 'urut', t: 'Nomor urut', bantu: akhir ? `Terakhir: ${esc(akhir.nomor)}` : 'Boleh kosong selama masih draf.' },
    { k: 'catatan', t: 'Catatan pelanggaran (tidak dicetak)', tipe: 'area', baris: 2 }, { k: 'tembusan', t: 'Tembusan (satu per baris)', tipe: 'baris', baris: 6 }], o, { lebar: 'lebar' });
  if (!v) return null;
  const nomor = nomorSP(v.tanggal, v.urut), sama = nomor && D.peringatan.find(x => x.id !== o.id && x.nomor && x.urut === v.urut && x.tanggal.slice(0, 4) === v.tanggal.slice(0, 4));
  if (sama && !await UI.konfirmasi('Nomor sudah dipakai', `Nomor urut ini sudah dipakai surat <b>${esc(judulSP(sama))}</b>. Tetap dipakai?`, 'Tetap pakai')) return null;
  const n = { ...o, ...v, nomor };
  try { await Store.put('peringatan', n); } catch (e) { UI.toast('Gagal menyimpan: ' + (e.message || e), 'bahaya'); return null; }
  return n;
}
const spBuka = o => { const h = '#/persuratan/peringatan/' + o.id; if (location.hash === h) App.segarkan(); else location.hash = h; };
Aksi.spBuat = async el => {
  let sdm = el.dataset.sdm, tahap = '';
  if (!sdm) { const v = await UI.form('Buat surat peringatan', [{ k: 'sdm', t: 'Nama staf', tipe: 'pilih', opsi: UI.opsiSDM(), kosong: 'Pilih nama', wajib: 1, lebar: 'penuh' },
    { k: 'tahap', t: 'Tahap', tipe: 'pilih', opsi: [['', 'Lanjutkan dari surat sebelumnya'], ...TAHAP_SP.map((x, i) => [i, x.t])], lebar: 'penuh' }], {}, { simpan: 'Lanjut' }); if (!v) return; ({ sdm, tahap } = v); }
  const s = Hitung.sdm(sdm), tinggi = spTinggi(sdm), lanjut = Math.min(4, tinggi + 1); tahap = tahap === '' ? lanjut : +tahap;
  if (tahap > lanjut && !await UI.konfirmasi('Ada tahap yang dilewati', `<b>${esc(s.nama)}</b> belum punya ${TAHAP_SP[lanjut].t} di web. Tetap buat ${TAHAP_SP[tahap].t}?`, 'Tetap buat')) return;
  const ada = spRiwayat(sdm).filter(x => x.tahap === tahap).pop();
  if (ada && !await UI.konfirmasi(`${TAHAP_SP[tahap].t} sudah ada`, `<b>${esc(s.nama)}</b> sudah punya ${TAHAP_SP[tahap].t} tertanggal ${fmtTgl(ada.tanggal)}. Buat satu lagi?`, 'Buat lagi')) return;
  const lama = spRiwayat(sdm).pop();
  const o = await spForm({ status: 'draf', sdm1: sdm, nama: s.nama, tahap, ttl: [s.tempat_lahir, s.tgl_lahir && fmtTgl(s.tgl_lahir)].filter(Boolean).join(', '), alamat: s.alamat || '', unit: lama?.unit || unitStaf(sdm), tanggal: iso(hariIni()), tembusan: lama?.tembusan || TEMBUSAN_SP, ...(tahap === 4 ? { tempat: TEMPAT_SP } : {}) });
  if (!o) return; await Store.log('Buat surat peringatan', ''); UI.toast('Surat tersimpan'); spBuka(o);
};
Aksi.spUbah = async el => { const o = await spForm({ ...spId(el.dataset.id) }); if (o) { UI.toast('Surat tersimpan'); spBuka(o); } };
Aksi.spSerah = async el => {
  const o = spId(el.dataset.id), serah = o.status === 'serah'; if (!serah && !o.nomor) return UI.toast('Isi nomor urutnya dulu lewat tombol Ubah', 'peringatan');
  let t = ''; if (!serah) { const v = await UI.form('Tandai diserahkan', [{ k: 't', t: 'Tanggal diserahkan', tipe: 'tanggal', wajib: 1, lebar: 'penuh' }], { t: iso(hariIni()) }); if (!v) return; t = v.t; }
  await Store.put('peringatan', { ...o, status: serah ? 'draf' : 'serah', tgl_serah: t }); UI.toast(serah ? 'Surat kembali menjadi draf' : 'Ditandai sudah diserahkan'); App.segarkan();
};
Aksi.spHapus = async el => {
  const o = spId(el.dataset.id); if (!await UI.konfirmasi('Hapus surat peringatan', `<b>${esc(judulSP(o))}</b> akan dihapus. Masih bisa dikembalikan dari Tempat sampah selama 30 hari.`, 'Hapus', 1)) return;
  await Store.del('peringatan', o.id); await Store.log('Hapus surat peringatan', ''); UI.toast('Dihapus'); location.hash = '#/persuratan/peringatan';
};

/* ---------------- naskah ---------------- */
function spHTML(o) {
  const T = TAHAP_SP[o.tahap], dayah = 'Dayah Ruhul Qur’ani', p = t => `<p class="in">${t}</p>`, kv = L => `<table class="spk">${L.map(([a, b]) => `<tr><td>${a}</td><td>:</td><td>${esc(b) || ''}</td></tr>`).join('')}</table>`;
  const awasi = 'Sebagai konsekuensi dari peringatan ini, maka staf yang dimaksud mendapatkan perhatian dan pengawasan dengan memberikan laporan kerja setiap seminggu sekali kepada Kepala Unit yang bersangkutan';
  const isi = [`${p(`Telah melakukan tindakan indisipliner sehingga diberikan ${T.s} ini agar dapat memperbaiki kualitas dan etos kerja yang telah ditetapkan baik secara tertulis maupun tertuang secara lisan di dalam internal unit tersebut.`)}`,
    o.tahap === 1 ? p(awasi + '.') : '',
    o.tahap === 2 || o.tahap === 3 ? p(`${awasi} serta menyampaikan dua surat yaitu <b>Surat Permohonan Maaf</b> dan <b>Surat Pernyataan Komitmen Kerja</b> yang ditujukan kepada Pimpinan ${dayah} Meulaboh.`) : '',
    o.tahap === 3 ? p('Staf yang dimaksud mendapatkan pertimbangan khusus oleh Pimpinan Dayah untuk kembali masuk ke dalam masa uji coba selama satu bulan kerja.') : '',
    o.tahap === 4 ? `${p(`Sebagai konsekuensi dari peringatan ini, maka staf yang dimaksud diundang menghadiri pertemuan tertutup dengan Pimpinan ${dayah} pada:`)}${kv([['Hari/Tanggal', o.temu ? hariTgl(o.temu) : ''], ['Pukul', o.pukul], ['Tempat', o.tempat]])}${p('Staf yang dimaksud mendapatkan <b>Pertimbangan Akhir</b> oleh Pimpinan Dayah terkait penetapan atau pemutusan hubungan kerja bagi staf yang dimaksud.')}` : ''].join('');
  return Cetak.dok(`${T.j} · ${spNama(o)}`, `<section class="hal sprt">${Cetak.kop()}<div class="tengah spj"><b>${T.j}</b><br>Nomor : ${o.nomor ? esc(o.nomor) : nomorSP(o.tanggal, '.........')}</div>
    ${p('Dengan hormat,')}${p(`Berdasarkan hasil amatan dan evaluasi kinerja harian, Pimpinan ${dayah} Meulaboh menyampaikan bahwa:`)}${kv([['Nama', spNama(o)], ['Tempat Tanggal Lahir', o.ttl], ['Alamat Staf', o.alamat], ['Unit', o.unit]])}${isi}<div class="spd">${p('Demikian, atas perhatian dan kerja sama, kami mengucapkan terima kasih.')}</div>
    <div class="ttd"><div>Aceh Barat, ${fmtTgl(o.tanggal)}<br>Pimpinan,<div class="spt"></div><b>${esc(D.meta.pengaturan.ttd_peringatan || TTD_SP)}</b></div></div>${(o.tembusan || []).length ? `<div class="spm">Tembusan:<ol>${o.tembusan.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}</section>`,
    { css: `.sprt{font-family:Arial,"Liberation Sans",Helvetica,sans-serif;font-size:11pt;line-height:1.35}.spj{margin:4px 0 18px}.spj b{text-decoration:underline}.sprt p.in{margin:0;text-indent:12.7mm;text-align:justify}.spk{width:auto;margin:12px 0 12px 2mm}.spk td{padding:2px 0;vertical-align:top}.spk td:first-child{width:44mm}.spk td:nth-child(2){width:5mm}.spd{margin-top:14px}.sprt .ttd{margin-top:18px}.spt{height:27mm}.spm{margin-top:14px;font-size:9.5pt;break-inside:avoid}.spm ol{margin:2px 0 0;padding-left:18px}` });
}
