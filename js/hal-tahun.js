/* Tahun Ajaran: pintu masuk data per tahun (mulai 2023/2024) dan kunci oleh Sekjen.
   Kunci disimpan di D.arsip per semester (terkunci + kunci_isi). Selama terkunci, semua catatan bertanggal di semester itu
   hanya bisa dilihat: dijaga di Store, di tampilan (kunciTampilan), dan di basis data (supabase/schema.sql). */
const TAMPIL_TH = { semua: false };
const BAGIAN_PEM = [['roster', 'Roster MA/MTs', 'roster'], ['halaqah', 'Halaqah Tahfidz', 'halaqah'], ['cabang', 'Cabang LPP', 'cabang'], ['musyrif', 'Pengasuhan', 'asrama'], ['bu', 'Badan Usaha', 'bu']];
const ISI_TH = {
  sk: { t: 'SK', menu: '#/sk', ke: k => '#/sk/lihat/' + k.id, tgl: k => k.tgl_tetap || k.tgl_acara, judul: k => k.nama || '(tanpa nama)', ket: k => k.nomor || 'Belum bernomor', st: k => STATUS_SK[k.status] },
  surat: { t: 'Surat', menu: '#/persuratan', ke: s => `#/persuratan/${s.arah === 'keluar' ? 'lihat' : 'masuk'}/${s.id}`, tgl: s => tglDaftar(s.arah, s), judul: halSurat, ket: s => `${s.arah === 'keluar' ? 'Keluar' : 'Masuk'}, ${keSurat(s) || '–'}`, st: statusSurat },
  rapat: { t: 'Rapat', menu: '#/persuratan/rapat', ke: r => '#/persuratan/rapat/' + r.id, tgl: r => r.tanggal, judul: r => r.nama, ket: r => r.tempat || '–', st: statusRapat },
  kegiatan: { t: 'Kegiatan', menu: '#/kalender', act: 'lihatKegiatan', tgl: k => k.tanggal, judul: k => k.nama, ket: k => k.tempat || '–', st: k => D.sk.some(s => s.id === k.sk_id) ? ['Ada SK', 'ok'] : ['Tanpa SK', ''] },
  lomba: { t: 'Lomba', menu: '#/lpp/lomba', ke: l => (l.pembina || [])[0] ? '#/lpp/' + l.pembina[0] : '#/lpp/lomba', tgl: l => l.tanggal, judul: l => l.nama, ket: l => (l.pembina || []).map(nm).join(', ') || l.tingkat || '–', st: l => [l.hasil || 'Terjadwal', /^Juara/.test(l.hasil) ? 'ok' : ''] }
};
const semTahun = th => [`${th}-1`, `${th}-2`], namaTahun = th => `${th}/${+th + 1}`;
const isiTahun = (kol, th) => D[kol].filter(o => semTahun(th).includes(Hitung.semCatatan(kol, o)));
const semBerakhir = k => Hitung.semKey(k).selesai < iso(hariIni());
function keadaanTahun(th) {
  const S = semTahun(th), n = S.filter(k => Hitung.semTerkunci(k)).length, kini = Hitung.semester().key;
  return n === 2 ? ['Terkunci', 'info'] : n ? ['Sebagian terkunci', 'info'] : S.includes(kini) ? ['Berjalan', 'ok'] : ['Terbuka', ''];
}
const nPem = k => PEM_KOL.filter(x => Hitung.pem(x, k).length).length;

Hal.tahun = (th, bag = 'pemetaan') => {
  const awal = +SEM_MULAI.slice(0, 4), akhir = +Hitung.semester().key.slice(0, 4);
  if (/^\d{4}$/.test(th || '') && +th >= awal && +th <= akhir) return tahunLihat(th, bag);
  const L = []; for (let t = akhir; t >= awal; t--) L.push(t);
  return { judul: 'Tahun Ajaran', html: `${UI.hero('Tahun Ajaran', `Data dayah sejak ${namaTahun(awal)}`, { ayat: 'pemetaan' })}
  <div class="th-g">${L.map(t => { const [st, kl] = keadaanTahun(t);
    const catatan = Object.keys(ISI_TH).reduce((a, k) => a + isiTahun(k, t).length, 0), kunci = semTahun(t).every(k => Hitung.semTerkunci(k));
    return `<a class="th-k${kl === 'ok' ? ' kini' : ''}${kunci ? ' kc' : ''}" href="#/tahun/${t}"><span class="th-a">${siluetRQ()}<b>${namaTahun(t)}</b><em>${kunci ? ikon('kunci', 'kecil') : '<i></i>'}${st}</em></span>
      <span class="th-s">${semTahun(t).map(k => { const n = nPem(k), nanti = Hitung.semKey(k).mulai > iso(hariIni()); return `<span title="${n} dari ${PEM_KOL.length} bagian pemetaan terisi"><b>${k.endsWith('1') ? 'Ganjil' : 'Genap'}</b><i class="th-m" aria-hidden="true">${PEM_KOL.map((_, x) => `<u class="${x < n ? 'on' : ''}"></u>`).join('')}</i><small>${nanti ? 'nanti' : `${n}/${PEM_KOL.length}`}</small></span>`; }).join('')}</span>
      <span class="th-n">${catatan ? `<span><b>${catatan}</b> catatan</span>` : '<span>Belum ada catatan</span>'}${ikon('kanan', 'kecil')}</span></a>`; }).join('')}</div>` };
};
function tahunLihat(th, bag) {
  if (bag !== 'pemetaan' && !ISI_TH[bag]) bag = 'pemetaan';
  const S = semTahun(th), [st] = keadaanTahun(th), penuh = S.every(k => Hitung.semTerkunci(k)), lewat = S.every(semBerakhir), a = S.map(k => Hitung.arsip(k)).filter(Boolean);
  const aksi = penuh ? `<button class="btn sek" data-act="bukaKunciTahun" data-k="${S.join(',')}">${ikon('kunci', 'kecil')} Buka kunci</button>` : lewat ? `<button class="btn emas" data-act="kunciTahun" data-k="${S.filter(k => !Hitung.semTerkunci(k)).join(',')}">${ikon('kunci', 'kecil')} Kunci tahun ajaran</button>` : '';
  const ket = penuh ? `<p class="th-p">Dikunci ${fmtTgl(a.map(x => x.tanggal).sort().pop())}${a[0].dikunci_oleh ? ` oleh ${esc(a[0].dikunci_oleh)}` : ''}. Semua data tahun ini hanya bisa dilihat.</p>` : lewat ? '<p class="th-p">Lengkapi dan periksa datanya dulu. Setelah dikunci Sekjen, tahun ini hanya bisa dilihat.</p>' : '<p class="th-p">Tahun ini masih berjalan. Semester yang sudah selesai bisa dikunci lebih dulu.</p>';
  const tab = (k, t, n) => `<a href="#/tahun/${th}/${k}" aria-selected="${bag === k}">${t}${n == null ? '' : `<small>${n}</small>`}</a>`;
  const isi = bag === 'pemetaan' ? `<div class="th-d">${S.map(k => { const s = Hitung.semKey(k), kc = Hitung.semTerkunci(k), nanti = s.mulai > iso(hariIni());
      return `<section class="kartu"><div class="kartu-h"><h2>${s.nama}</h2>${kc ? UI.pil('Terkunci', 'info') : nanti ? UI.pil('Belum mulai', '') : semBerakhir(k) ? UI.pil('Terbuka', '') : UI.pil('Berjalan', 'ok')}</div><ul class="th-l">${BAGIAN_PEM.map(([kol, t, tb]) => { const n = Hitung.pem(kol, k).filter(x => kol !== 'roster' || x.guru).length; return `<li><button data-act="bukaSem" data-k="${k}" data-tab="${tb}"><b>${t}</b><small>${n ? `${n} data` : 'Belum diisi'}</small>${ikon('kanan', 'kecil')}</button></li>`; }).join('')}</ul>
      ${kc ? (penuh ? '' : `<button class="btn sek kecil" data-act="bukaKunciTahun" data-k="${k}">Buka kunci semester</button>`) : semBerakhir(k) && !lewat ? `<button class="btn sek kecil" data-act="kunciTahun" data-k="${k}">${ikon('kunci', 'kecil')} Kunci semester ini</button>` : ''}</section>`; }).join('')}</div>` : daftarTahun(bag, th, penuh);
  return { judul: 'Tahun ' + namaTahun(th), menu: 'tahun', html: `${kopNaskah('#/tahun', 'Semua tahun', 'Tahun ajaran', namaTahun(th), st, penuh ? 'arsip' : st === 'Berjalan' ? 'terbit' : 'draf', ket, aksi)}
    <div class="tabs gulir">${tab('pemetaan', 'Pemetaan tugas')}${Object.entries(ISI_TH).map(([k, x]) => tab(k, x.t, isiTahun(k, th).length)).join('')}</div>${isi}` };
}
function daftarTahun(kol, th, penuh) {
  const x = ISI_TH[kol], L = isiTahun(kol, th).sort((a, b) => String(x.tgl(b)).localeCompare(x.tgl(a))), kunci = TAMPIL_TH.semua === kol + th;
  const tambah = penuh ? '' : kol === 'sk' ? `<button class="btn sek" data-act="skTahun" data-th="${th}">${ikon('plus', 'kecil')} Buat SK ${namaTahun(th)}</button>` : `<a class="btn sek" href="${x.menu}">${ikon('plus', 'kecil')} Tambah di menu ${kol === 'kegiatan' ? 'Kalender' : kol === 'lomba' ? 'LPP' : 'Persuratan'}</a>`;
  const baris = o => { const [t, k] = x.st(o) || ['', ''], isi = `<time>${fmtTgl(x.tgl(o), 1)}</time><span><b>${esc(x.judul(o))}</b><small>${esc(x.ket(o))}</small></span>${t ? UI.pil(t, k) : ''}`;
    return `<li>${x.act ? `<button data-act="${x.act}" data-id="${o.id}">${isi}</button>` : `<a href="${x.ke(o)}">${isi}</a>`}</li>`; };
  return `<section class="kartu"><div class="kartu-h"><h2>${x.t} ${namaTahun(th)}</h2>${tambah}</div>${L.length ? `<ul class="th-b">${(kunci ? L : L.slice(0, 12)).map(baris).join('')}</ul>${!kunci && L.length > 12 ? `<button class="btn sek kecil" data-act="tahunSemua" data-k="${kol + th}">Tampilkan semua (${L.length})</button>` : ''}`
    : UI.kosong(`Belum ada ${kol === 'sk' ? 'SK' : x.t.toLowerCase()} tahun ini`, '', penuh ? {} : { ket: 'Catatan masuk ke tahun ini sesuai tanggal yang diisi.' })}</section>`;
}
Aksi.tahunSemua = el => { TAMPIL_TH.semua = el.dataset.k; App.segarkan(); };
Aksi.bukaSem = el => { Hitung.semLihat = el.dataset.k; location.hash = '#/pemetaan/' + el.dataset.tab; };
Aksi.skTahun = async el => { const k = await SKBaru({ ta: namaTahun(el.dataset.th), tgl_tetap: '' }); UISK.langkah = 1; UI.toast('Isi tanggal penetapan sesuai SK aslinya'); location.hash = '#/sk/edit/' + k.id; };

/* ---------------- kunci dan buka kunci (hanya Sekjen) ---------------- */
/** angka JP dan poin setiap SDM pada satu semester, disimpan bersama kuncinya */
function potretSemester(k) {
  const lama = Hitung.arsip(k), sm = Hitung.semKey(k), data = {};
  if (!Hitung.adaPem(k)) return lama?.data || {};
  D.sdm.filter(s => Hitung.tglMasuk(s) <= sm.selesai).forEach(s => {
    const m = Hitung.mandat(s.id, k), pp = Hitung.panitiaPoin(s.id, k); if (s.aktif === false && !m.jpBulan && !pp.n) return;
    data[s.id] = { skala: 'jp', total: bulat(m.jpBulan, 1), jp: Math.round(m.jpBulan * 6), madrasah: m.per.madrasah, tahfiz: m.per.tahfiz, lpp: m.per.lpp, panitia_n: pp.n, panitia_poin: pp.poin, tingkat: m.tanpaJP ? '' : m.tingkat,
      masa: bulat(Math.max(0, (tgl(sm.selesai) - tgl(Hitung.tglMasuk(s))) / (365.25 * 864e5)), 2) };
  });
  return data;
}
Aksi.kunciTahun = async el => {
  const K = el.dataset.k.split(',').filter(k => k && !Hitung.semTerkunci(k)), nama = K.length === 2 ? 'tahun ajaran ' + namaTahun(K[0].slice(0, 4)) : Hitung.semKey(K[0]).nama;
  const belum = K.find(k => !semBerakhir(k)); if (belum) return UI.toast(`${Hitung.semKey(belum).nama} masih berjalan. Bisa dikunci setelah ${fmtTgl(Hitung.semKey(belum).selesai)}`, 'peringatan');
  const di = (kol, f) => D[kol].filter(o => K.includes(Hitung.semCatatan(kol, o)) && f(o)).length;
  const catat = [...K.filter(k => nPem(k) < PEM_KOL.length).map(k => `Pemetaan ${Hitung.semKey(k).nama} baru terisi ${nPem(k)} dari ${PEM_KOL.length} bagian`),
    ...[[di('sk', k => k.status === 'draf'), 'SK masih draf'], [di('rapat', r => r.status !== 'sah'), 'notulen rapat belum disahkan'], [di('surat', s => !['Selesai', 'Terkirim'].includes(statusSurat(s)[0])), 'surat belum selesai']].filter(x => x[0]).map(([n, t]) => `${n} ${t}`)];
  if (!await UI.konfirmasi(`Kunci ${nama}`, `Pemetaan tugas, SK, surat, surat peringatan, rapat, kegiatan, lomba, prestasi, dan riwayat kepanitiaan di <b>${nama}</b> hanya bisa dilihat setelah ini. Tidak ada akun yang bisa mengubah, menambah, atau menghapusnya.${catat.length ? `<br><br><b>Yang belum lengkap:</b><ul class="th-c">${catat.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`, 'Kunci')) return;
  for (const k of K) {
    const a = Hitung.arsip(k), data = potretSemester(k);
    if (a && a.terkunci) await Store.put('arsip', { ...a, terkunci: false, alasan_buka: 'Diganti kunci penuh' }); // kunci lama hanya menyimpan angka JP
    await Store.put('arsip', { id: k, sem: Hitung.semKey(k).nama, terkunci: true, kunci_isi: true, tanggal: iso(hariIni()), dikunci_oleh: Store.namaSaya, data, ...(a && a.contoh ? { contoh: true } : {}) });
  }
  await Store.log('Kunci data', nama); UI.toast(nama[0].toUpperCase() + nama.slice(1) + ' terkunci'); App.segarkan(); App.lencana();
};
Aksi.bukaKunciTahun = async el => {
  const K = el.dataset.k.split(',').filter(k => Hitung.semTerkunci(k)); if (!K.length) return;
  const nama = K.length === 2 ? 'tahun ajaran ' + namaTahun(K[0].slice(0, 4)) : Hitung.semKey(K[0]).nama;
  const alasan = await UI.tanya('Buka kunci ' + nama, 'Datanya bisa diubah lagi sampai dikunci ulang. Tulis alasannya, akan tercatat bersama nama Anda:'); if (!alasan) return;
  for (const k of K) await Store.put('arsip', { ...Hitung.arsip(k), terkunci: false, kunci_isi: false, alasan_buka: alasan, dibuka: new Date().toISOString(), dibuka_oleh: Store.namaSaya });
  await Store.log('Buka kunci data', `${nama}: ${alasan}`); UI.toast('Kunci dibuka'); App.segarkan(); App.lencana();
};
Aksi.arsipSemester = el => { const k = Hitung.semLihat; el.dataset.k = k; return Hitung.semTerkunci(k) ? Aksi.bukaKunciTahun(el) : Aksi.kunciTahun(el); };

/* ---------------- tampilan hanya-lihat ---------------- */
const AKSI_KUNCI = { skTetapkan: 'sk', skBatal: 'sk', skHapusDraf: 'sk', skHapusUji: 'sk', srDisposisi: 'surat', srBeres: 'surat', srMasuk: 'surat', srUbahKeluar: 'surat', srKirim: 'surat', srDisSelesai: 'surat', srDisHapus: 'surat',
  evaluasiLomba: 'lomba', ubahLomba: 'lomba', ubahPrestasi: 'prestasi', ubahRiwayat: 'riwayat', kelolaUsulan: 'usulan', kegSK: 'kegiatan', spUbah: 'peringatan', spSerah: 'peringatan', spHapus: 'peringatan' };
const pitaKunci = k => `<div class="kunci-pita">${ikon('kunci')}<span><b>${Hitung.semKey(k).nama} sudah dikunci.</b> Data hanya bisa dilihat.</span></div>`;
/** dipanggil setiap halaman selesai digambar: membuang tombol ubah milik catatan di semester terkunci */
function kunciTampilan(isi, nama, param) {
  if (!D.arsip.some(a => a.kunci_isi && a.terkunci)) return;
  $$('[data-act][data-id]', isi).forEach(b => {
    const act = b.dataset.act, kol = act === 'prHapus' ? (b.dataset.k === 'rapat' ? 'rapat' : 'surat') : AKSI_KUNCI[act]; if (!kol) return;
    const o = D[kol].find(x => x.id === b.dataset.id); if (!o || !Hitung.kunciCatatan(kol, o)) return;
    if (act === 'ubahLomba') { b.disabled = true; b.title = 'Terkunci'; } else b.remove();
  });
  const sisip = k => { const el = $('.skv-kop,.rr', isi) || isi.firstElementChild; el && el.insertAdjacentHTML('beforebegin', pitaKunci(k)); };
  if (nama === 'pemetaan' && UIPem.tab !== 'unit' && Hitung.semTerkunci(Hitung.semLihat)) {
    isi.classList.add('hanya-lihat'); $$('[data-act=tambahKelas],[data-act=tambahItem],[data-act=ubahItem],[data-act=salinPemetaan],[data-act=imporExcel],[data-act=unduhTemplate]', isi).forEach(b => b.remove());
    $$('[data-act=selRoster]', isi).forEach(b => { b.disabled = true; });
    const alat = $('.rq-alat', isi); if (alat) alat.insertAdjacentHTML('afterend', pitaKunci(Hitung.semLihat)); return;
  }
  const [kol, id] = nama === 'sk' && param[1] ? ['sk', param[1]] : nama === 'rapat' ? ['rapat', param[0]] : nama === 'persuratan' && param[1] ? [param[0] === 'peringatan' ? 'peringatan' : /^(rapat|notulen|hadir)$/.test(param[0]) ? 'rapat' : 'surat', param[1]] : [];
  const o = kol && D[kol].find(x => x.id === id), k = o && Hitung.kunciCatatan(kol, o); if (!k) return;
  $$('a[href^="#/sk/edit/"]', isi).forEach(a => a.remove()); $$('.sk-bhy', isi).forEach(x => { if (!x.children.length) x.remove(); }); sisip(k);
}
