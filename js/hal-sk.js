/* SK Kepanitiaan otomatis */
const UISK = { langkah: 1, saring: '', pilih: null };
const STATUS_SK = { draf: ['Draf', 'peringatan'], terbit: ['Terbit', 'ok'], arsip: ['Arsip SK lama', 'info'], batal: ['Dibatalkan', 'bahaya'] };

async function SKBaru(awal = {}) {
  const P = D.meta.pengaturan;
  const sk = { status: 'draf', nomor: '', nama: '', ta: Hitung.semester().ta, tgl_tetap: iso(hariIni()), tgl_acara: '', kegiatan_id: '', tempat: P.kota || 'Aceh Barat',
    memperhatikan: '', ttd_jabatan: P.jabatan_pimpinan, ttd_nama: P.ttd_sk,
    susunan: ['Pembina', 'Penanggung Jawab', 'Ketua Panitia', 'Sekretaris', 'Bendahara'].map(j => barisSK(j)), ...awal };
  return Store.put('sk', sk);
}
const barisSK = (jabatan = '', isi = {}) => ({ id: uid('r'), jabatan, sdm: [], luar: [], santri: [], pengarah: jabatan === 'Pembina', jobdesk: (SK_JOBDESK[jabatan] || []).slice(), ...isi });

Hal.sk = (mode, id) => {
  if (mode === 'edit') return skEditor(id);
  if (mode === 'lihat') return skLihat(id);
  const list = D.sk.filter(k => !UISK.saring || k.status === UISK.saring).sort((a, b) => String(b.tgl_tetap).localeCompare(a.tgl_tetap));
  const pilih = list.find(k => k.id === UISK.pilih) || list[0];
  const html = `${UI.hero('SK Kepanitiaan', 'Penyusunan, penetapan, dan arsip SK', { ayat: 'sk',
      tabs: `<div class="tabs gulir">${[['', 'Semua'], ['draf', 'Draf'], ['terbit', 'Terbit'], ['arsip', 'Arsip SK lama'], ['batal', 'Dibatalkan']].map(([k, t]) => `<button data-act="skSaring" data-k="${k}" aria-selected="${UISK.saring === k}">${t}<small>${k ? D.sk.filter(x => x.status === k).length : D.sk.length}</small></button>`).join('')}</div>`,
      aksi: `<button class="btn emas" data-act="skBaru">${ikon('plus', 'kecil')} Buat SK baru</button>` })}
  ${list.length ? `<div class="skd-dua"><section class="kartu skl">${list.map(k => { const st = STATUS_SK[k.status], n = new Set((k.susunan || []).flatMap(r => r.sdm || [])).size;
    return `<article class="skl-b${k === pilih ? ' pilih' : ''}${k.id === UISK.pilih ? ' buka' : ''}" data-id="${k.id}"><button class="skl-t" data-act="skPilih" data-id="${k.id}" aria-expanded="${k.id === UISK.pilih}"><span class="skl-i">${ikon('sk')}</span><span class="grow"><b>${esc(k.nama || '(tanpa nama)')}</b><small>${esc(k.nomor || 'Nomor otomatis saat terbit')}</small><small>${fmtTgl(k.tgl_tetap, 1)}, ${n} ustadz/ah</small></span>${UI.pil(st[0], st[1])}</button><div class="skl-hp">${skRinci(k)}</div></article>`; }).join('')}
      <p class="skl-no">Nomor SK berikutnya<b>${esc(Hitung.nomorSK(iso(hariIni())))}</b></p></section>
    <section class="kartu skr" id="skRinci">${skRinci(pilih, 1)}</section></div>` : `<section class="kartu">${UI.kosong(UISK.saring ? 'Tidak ada SK pada kelompok ini' : 'Belum ada SK kepanitiaan', UISK.saring ? '' : `<button class="btn" data-act="skBaru">${ikon('plus', 'kecil')} Buat SK pertama</button>`, { ikon: 'sk', ket: UISK.saring ? '' : 'Naskah, lampiran, dan nomor SK disusun otomatis sesuai format dayah.', langkah: UISK.saring ? null : [['Identitas', 'Nama kepanitiaan dan tanggalnya.'], ['Susunan', 'Pilih panitia dari Data SDM.'], ['Terbitkan', 'Nomor dikunci dan SK siap dicetak.']] })}</section>`}`;
  return { judul: 'SK Kepanitiaan', html, setelah: () => skMini(pilih) };
};
/** Rincian satu SK: tahap, ringkasan, tindakan, dan pratinjau (laptop). */
function skRinci(k, besar) {
  const st = STATUS_SK[k.status], cek = skValidasi(k).every(c => c.ok), ust = new Set((k.susunan || []).flatMap(r => r.sdm || [])).size, san = (k.susunan || []).reduce((a, r) => a + (r.santri || []).length, 0);
  const draf = k.status === 'draf', tahap = draf ? [['Disusun', 1], ['Diperiksa', cek], ['Menunggu penetapan', 0]] : [['Disusun', 1], ['Diperiksa', 1], [k.status === 'batal' ? 'Dibatalkan' : 'Ditetapkan', 1]];
  const kini = tahap.findIndex(x => !x[1]);
  return `${besar ? `<div class="skr-h"><div><h2>${esc(k.nama || '(tanpa nama)')}</h2><small class="muted">${esc(k.nomor || 'Nomor otomatis saat terbit')}</small></div>${UI.pil(st[0], st[1])}</div>` : ''}
    <ol class="skr-t">${tahap.map(([t, ok], i) => `<li class="${ok ? 'ok' : i === kini ? 'kini' : ''}"><i></i>${t}</li>`).join('')}</ol>
    <dl class="skr-m"><div><dt>Ditetapkan</dt><dd>${k.tgl_tetap ? fmtTgl(k.tgl_tetap, 1) : '–'}</dd></div><div><dt>Pelaksanaan</dt><dd>${k.tgl_acara ? fmtTgl(k.tgl_acara, 1) : '–'}</dd></div><div><dt>Tahun ajaran</dt><dd>${esc(k.ta || '–')}</dd></div><div><dt>Panitia</dt><dd>${ust} ustadz/ah${san ? `, ${san} santri` : ''}</dd></div></dl>
    ${k.status === 'batal' ? `<p class="skd-batal">Alasan batal: ${esc(k.alasan_batal || '')}</p>` : ''}
    <div class="sk-aksi">${draf ? `<button class="btn kecil" data-act="skTetapkan" data-id="${k.id}">${Store.penuh && cek ? 'Tetapkan SK' : 'Lengkapi draf'}</button><a class="btn kecil sek" href="#/sk/lihat/${k.id}">Lihat</a>` : `<a class="btn kecil" href="#/sk/lihat/${k.id}">Lihat & cetak</a>`}
      ${k.status === 'arsip' || (k.status === 'terbit' && Store.penuh) ? `<a class="btn kecil sek" href="#/sk/edit/${k.id}">Ubah</a>` : ''}<button class="btn kecil sek" data-act="skContoh" data-id="${k.id}">Salin susunan</button>
      ${draf ? `<button class="btn kecil sek bahaya" data-act="skHapusDraf" data-id="${k.id}">Hapus draf</button>` : `${k.status !== 'batal' ? `<button class="btn kecil sek bahaya" data-act="skBatal" data-id="${k.id}">Batalkan</button>` : ''}${modeUji() ? `<button class="btn kecil sek bahaya" data-act="skHapusUji" data-id="${k.id}">Hapus</button>` : ''}`}</div>
    ${besar ? '<div class="skr-p"><iframe title="Pratinjau SK" tabindex="-1" scrolling="no"></iframe></div>' : ''}`;
}
/** isi pratinjau kecil di panel kanan (hanya bila panelnya tampil) */
function skMini(k) { const f = $('#skRinci iframe'); if (f && k && f.offsetWidth) f.srcdoc = Cetak.skHTML(k); }
Aksi.skPilih = el => {
  const id = el.dataset.id, tutup = innerWidth < 1000 && UISK.pilih === id; UISK.pilih = tutup ? null : id;
  $$('.skl-b').forEach(b => { const on = b.dataset.id === UISK.pilih; b.classList.toggle('pilih', tutup ? b.dataset.id === id : on); b.classList.toggle('buka', on); $('.skl-t', b).setAttribute('aria-expanded', on); });
  const k = D.sk.find(x => x.id === id); $('#skRinci').innerHTML = skRinci(k, 1); skMini(k);
};
Aksi.skTetapkan = el => { const k = D.sk.find(x => x.id === el.dataset.id); UISK.langkah = Store.penuh && skValidasi(k).every(c => c.ok) ? 3 : 1; location.hash = '#/sk/edit/' + k.id; };
Aksi.skSaring = el => { UISK.saring = el.dataset.k; UISK.pilih = null; App.segarkan(); };
Aksi.skBaru = async () => { const k = await SKBaru(); UISK.langkah = 1; location.hash = '#/sk/edit/' + k.id; };
Aksi.skContoh = async el => {
  const src = D.sk.find(x => x.id === el.dataset.id);
  const k = await SKBaru({ nama: src.nama.replace(/\d{4}(\/\d{4})?/g, '').trim() + ' ', memperhatikan: '', susunan: src.susunan.map(r => barisSK(r.jabatan, { pengarah: r.pengarah, jobdesk: (r.jobdesk || []).slice() })) });
  UISK.langkah = 1; UI.toast('Susunan & jobdesk disalin, nama dikosongkan'); location.hash = '#/sk/edit/' + k.id;
};
Aksi.skHapusDraf = async el => { if (await UI.konfirmasi('Hapus draf', 'Hapus draf SK ini?', 'Hapus', 1)) { const k = D.sk.find(x => x.id === el.dataset.id); await Store.del('sk', k.id); const kg = D.kegiatan.find(g => g.sk_id === k.id); if (kg) await Store.put('kegiatan', { ...kg, sk_id: '' }); App.segarkan(); } };
Aksi.skHapusUji = async el => {
  const k = D.sk.find(x => x.id === el.dataset.id); if (!k || !modeUji()) return;
  if (!await UI.konfirmasi('Hapus SK', `SK <b>${esc(k.nomor || k.nama)}</b> akan dihapus permanen (mode uji coba). Kegiatan di Kalender tetap ada tanpa panitia.`, 'Hapus permanen', 1)) return;
  try { await Store.hapusPaksa('sk', k); const kg = D.kegiatan.find(g => g.sk_id === k.id); if (kg) await Store.put('kegiatan', { ...kg, sk_id: '' }); }
  catch (e) { return UI.toast('Gagal menghapus: ' + (e.message || e), 'bahaya'); }
  await Store.log('Hapus SK (uji coba)', `${k.nomor || ''} ${k.nama}`); UI.toast('SK dihapus'); App.segarkan(); App.lencana();
};
Aksi.skBatal = async el => {
  const k = D.sk.find(x => x.id === el.dataset.id);
  const alasan = await UI.tanya('Batalkan SK ' + esc(k.nomor), 'SK yang dibatalkan tetap di arsip & riwayat (bertanda "dibatalkan"), tidak dihitung ke mandat/kepanitiaan, dan tidak bisa diterbitkan ulang.<br><br>Alasan pembatalan (wajib):');
  if (!alasan) return;
  await Store.put('sk', { ...k, status: 'batal', alasan_batal: alasan, tgl_batal: iso(hariIni()) });
  await Store.log('Batalkan SK', `${k.nomor} ${k.nama}: ${alasan}`); UI.toast('SK dibatalkan'); App.segarkan();
};

function skKop(k, aksi = '') {
  return `<section class="skv-kop st-${k.status}"><a class="skv-kembali" href="#/sk">${ikon('kiri', 'kecil')} Daftar SK</a>
    <div class="skv-judul"><span class="skd-ik">${ikon('sk')}</span><div><small class="mono">Surat Keputusan</small><span class="mono skv-no">${esc(k.nomor || 'Nomor otomatis saat terbit')}</span>
      <h1>${esc(k.nama || 'SK Kepanitiaan baru')}</h1><p>Ditetapkan ${fmtTgl(k.tgl_tetap, 1)}${k.tgl_acara ? ' · pelaksanaan ' + fmtTgl(k.tgl_acara, 1) : ''}${k.ta ? ' · TA ' + esc(k.ta) : ''}</p></div>
      <span class="skd-cap">${STATUS_SK[k.status][0]}</span></div>${aksi}</section>`;
}
function skLihat(id) {
  const k = D.sk.find(x => x.id === id); if (!k) return { html: UI.kosong('SK tidak ditemukan.') };
  return { judul: 'SK ' + (k.nomor || 'draf'), menu: 'sk', html: `${skKop(k, `<div class="aksi-baris"><button class="btn emas" data-act="skCetak" data-id="${k.id}">${ikon('cetak', 'kecil')} Cetak</button><button class="btn" data-act="skPDF" data-id="${k.id}">${ikon('unduh', 'kecil')} Simpan PDF</button><button class="btn sek" data-act="skUnduh" data-id="${k.id}">${ikon('unduh', 'kecil')} Unduh HTML</button>
      ${k.status !== 'batal' && (Store.penuh || k.status === 'draf' || k.status === 'arsip') ? `<a class="btn sek" href="#/sk/edit/${k.id}">Ubah</a>` : ''}</div>`)}
    ${UI.jejakUbah(k)}
    ${k.status === 'batal' ? `<div class="banner bahaya">SK ini dibatalkan pada ${fmtTgl(k.tgl_batal)}. Alasan: ${esc(k.alasan_batal)}</div>` : ''}
    <div class="pratinjau"><iframe id="skFrame" title="Pratinjau SK"></iframe></div>`,
    setelah: () => { const f = $('#skFrame'); f.srcdoc = Cetak.skHTML(k); f.onload = () => { try { f.contentDocument.documentElement.style.background = 'transparent'; f.style.height = f.contentDocument.documentElement.scrollHeight + 20 + 'px'; } catch (e) { } }; } };
}
Aksi.skCetak = el => Cetak.buka(Cetak.skHTML(D.sk.find(x => x.id === el.dataset.id)), true);
Aksi.skPDF = el => { const k = D.sk.find(x => x.id === el.dataset.id); return Cetak.simpanPDF(Cetak.skHTML(k), `SK ${k.nomor || 'draf'} ${k.nama}`, el); };
Aksi.skUnduh = el => { const k = D.sk.find(x => x.id === el.dataset.id); UI.unduh(`SK ${(k.nomor || 'draf').replace(/\//g, '-')} ${k.nama}.html`, Cetak.skHTML(k), 'text/html'); };

/* ---------------- editor ---------------- */
function skEditor(id) {
  const k = D.sk.find(x => x.id === id); if (!k) return { html: UI.kosong('SK tidak ditemukan.') };
  if (k.status === 'batal' || (Store.petugas && k.status === 'terbit')) return skLihat(id);
  const L = UISK.langkah, kunci = k.status !== 'draf';
  const langkah = [[1, 'Identitas'], [2, 'Susunan'], [3, kunci ? 'Simpan' : Store.petugas ? 'Periksa' : 'Terbitkan']];
  let isi = '';
  if (L === 1) isi = `<section class="kartu"><form class="grid-form" id="skF">
    ${UI.field({ k: 'nama', t: 'Nama kepanitiaan', wajib: 1, lebar: 'penuh', ph: 'contoh: Peringatan Maulid Nabi Muhammad SAW 1448 H' }, k.nama)}
    ${UI.field({ k: 'ta', t: 'Tahun ajaran' }, k.ta)}
    ${UI.field({ k: 'tgl_tetap', t: 'Tanggal ditetapkan', tipe: 'tanggal' }, k.tgl_tetap)}
    ${UI.field({ k: 'tgl_acara', t: 'Tanggal acara', tipe: 'tanggal' }, k.tgl_acara)}
    ${kunci ? `<label class="fld"><span>Nomor (terkunci)</span><input value="${esc(k.nomor)}" disabled></label>` : UI.field({ k: 'nomor', t: 'Nomor SK', bantu: `Kosongkan = otomatis (${Hitung.nomorSK(k.tgl_tetap)})` }, k.nomor)}
    ${UI.field({ k: 'kegiatan_id', t: 'Hubungkan ke acara Kalender', tipe: 'pilih', opsi: D.kegiatan.map(g => [g.id, `${g.nama} (${fmtTgl(g.tanggal, 1)})`]), kosong: '— buat baru saat terbit —', lebar: 'penuh' }, k.kegiatan_id)}
    ${UI.field({ k: 'tempat', t: 'Tempat penetapan' }, k.tempat)}
    ${UI.field({ k: 'memperhatikan', t: 'Memperhatikan (dasar rapat)', tipe: 'area', baris: 2, ph: "Berita Acara Rapat Dewan Guru Dayah Ruhul Qur'ani tanggal …" }, k.memperhatikan)}
    ${UI.field({ k: 'ttd_jabatan', t: 'Jabatan penanda tangan', lebar: 'penuh' }, k.ttd_jabatan)}
    ${UI.field({ k: 'ttd_nama', t: 'Nama penanda tangan' }, k.ttd_nama)}
  </form></section>`;
  if (L === 2) isi = `<div class="aksi-baris"><button class="btn sek kecil" data-act="skTambahBaris">${ikon('plus', 'kecil')} Jabatan</button><button class="btn sek kecil" data-act="skSusunanBaku">Tambah susunan baku</button></div>
    <div id="skSus">${(k.susunan || []).map((r, i) => `<section class="kartu sus" data-i="${i}">
      <div class="sus-h"><span class="sus-no">${i + 1}</span><input class="sus-jab" data-f="jabatan" value="${esc(r.jabatan)}" placeholder="Jabatan" list="dlJab">
        <label class="cek kecil"><input type="checkbox" data-f="pengarah" ${r.pengarah ? 'checked' : ''}> (Pengarah)</label>
        <span class="sus-ak"><button class="ib" data-act="skGeser" data-i="${i}" data-d="-1" aria-label="Naik">↑</button><button class="ib" data-act="skGeser" data-i="${i}" data-d="1" aria-label="Turun">↓</button><button class="ib bahaya" data-act="skHapusBaris" data-i="${i}" aria-label="Hapus">${ikon('tutup')}</button></span></div>
      <div class="chips">${(r.sdm || []).map(s => `<span class="chip">${esc(nm(s))}<button data-act="skHapusSDM" data-i="${i}" data-s="${s}" aria-label="hapus">×</button></span>`).join('')}
        <select class="chip-tambah" data-ubah="skTambahSDM" data-i="${i}"><option value="">+ ustadz/ustadzah dari Data SDM</option>${UI.opsiSDM(s => !(r.sdm || []).includes(s.id)).map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></div>
      <div class="grid2 rapat"><label class="fld"><span>Nama di luar data (satu per baris)</span><textarea rows="2" data-f="luar">${esc((r.luar || []).join('\n'))}</textarea></label>
        <label class="fld"><span>Santri (satu per baris)</span><textarea rows="2" data-f="santri">${esc((r.santri || []).join('\n'))}</textarea></label></div>
      <label class="fld"><span>Jobdesk (satu poin per baris)</span><textarea rows="${Math.max(2, (r.jobdesk || []).length)}" data-f="jobdesk">${esc((r.jobdesk || []).join('\n'))}</textarea></label></section>`).join('')}</div>
    <datalist id="dlJab">${SUSUNAN_BAKU.map(j => `<option>${j}</option>`)}</datalist><p class="small muted">Tersimpan otomatis.</p>`;
  if (L === 3) {
    const cek = skValidasi(k);
    isi = `<section class="kartu"><h2>${kunci ? 'Simpan perubahan' : Store.petugas ? 'Periksa kelengkapan draf' : 'Terbitkan SK'}</h2>
      <ul class="syarat-l">${cek.map(c => `<li class="${c.ok ? 'ok' : ''}"><b>${c.ok ? '✓' : '–'}</b><span>${c.t}</span></li>`).join('')}</ul>
      ${kunci ? `<p>SK sudah terbit dengan nomor <b>${esc(k.nomor)}</b> (terkunci). Perubahan susunan langsung berlaku ke riwayat & mandat, dan dicatat di log.</p>`
        : `<p>Saat terbit: nomor dikunci${k.nomor ? '' : ` (<b>${Hitung.nomorSK(k.tgl_tetap)}</b>)`}, nama SDM masuk riwayat kepanitiaan, dan panitia acara di Kalender ikut diperbarui (dihitung ke mandat). SK terbit tidak bisa dihapus, hanya dibatalkan.</p>
        ${Store.petugas ? `<div class="banner info small"><span>Draf tersimpan. <b>Penerbitan SK dilakukan oleh Sekjen</b>; beri tahu Sekjen bahwa draf ini ${cek.every(c => c.ok) ? 'sudah lengkap dan siap diterbitkan' : 'masih perlu dilengkapi'}.</span></div>` : ''}
        <button class="btn emas" data-act="skTerbit" data-id="${k.id}" ${cek.every(c => c.ok) ? '' : 'disabled'}>Terbitkan SK</button>`}</section>
      <div class="pratinjau"><iframe id="skFrame" title="Pratinjau"></iframe></div>`;
  }
  return { judul: 'Ubah SK', menu: 'sk', html: `${skKop(k)}
    <ol class="langkah">${langkah.map(([n, t]) => `<li><button data-act="skLangkah" data-n="${n}" aria-current="${L === n}" class="${n < L ? 'lewat' : ''}"><b>${n}</b><span><small>Langkah ${n}</small>${t}</span></button></li>`).join('')}</ol>${isi}
    <div class="aksi-baris akhir">${L > 1 ? `<button class="btn sek" data-act="skLangkah" data-n="${L - 1}">‹ Sebelumnya</button>` : '<span></span>'}${L < 3 ? `<button class="btn" data-act="skLangkah" data-n="${L + 1}">Berikutnya ›</button>` : ''}</div>`,
    setelah: () => {
      const simpanTunda = () => { clearTimeout(UISK._t); UISK._t = setTimeout(() => Store.put('sk', k).catch(e => UI.toast(e.message, 'bahaya')), 500); };
      const f = $('#skF'); if (f) f.addEventListener('input', e => { const el = e.target; if (!el.name) return; k[el.name] = el.value; simpanTunda(); });
      const sus = $('#skSus'); if (sus) sus.addEventListener('input', e => { const el = e.target, f2 = el.dataset.f; if (!f2) return; const r = k.susunan[+el.closest('.sus').dataset.i];
        if (f2 === 'pengarah') r.pengarah = el.checked; else if (f2 === 'jabatan') { const lama = r.jabatan; r.jabatan = el.value; if (SK_JOBDESK[el.value] && (!r.jobdesk.length || (SK_JOBDESK[lama] || []).join() === r.jobdesk.join())) { r.jobdesk = SK_JOBDESK[el.value].slice(); const ta = el.closest('.sus').querySelector('[data-f=jobdesk]'); ta.value = r.jobdesk.join('\n'); } }
        else r[f2] = el.value.split('\n').map(x => x.trim()).filter(Boolean);
        simpanTunda(); });
      const fr = $('#skFrame'); if (fr) { fr.srcdoc = Cetak.skHTML(k); fr.onload = () => { try { fr.contentDocument.documentElement.style.background = 'transparent'; fr.style.height = fr.contentDocument.documentElement.scrollHeight + 20 + 'px'; } catch (e) { } }; }
    } };
}
function skValidasi(k) {
  const nomor = k.nomor || Hitung.nomorSK(k.tgl_tetap);
  const ganda = D.sk.some(x => x.id !== k.id && x.nomor && x.nomor === nomor);
  return [
    { t: 'Nama kepanitiaan terisi', ok: !!String(k.nama || '').trim() }, { t: 'Tanggal ditetapkan terisi', ok: !!k.tgl_tetap }, { t: 'Tanggal acara terisi', ok: !!k.tgl_acara },
    { t: 'Ada minimal satu jabatan berisi nama', ok: (k.susunan || []).some(r => (r.sdm || []).length + (r.luar || []).length + (r.santri || []).length > 0) },
    { t: 'Setiap jabatan punya nama jabatan', ok: (k.susunan || []).every(r => String(r.jabatan || '').trim()) },
    { t: `Nomor ${esc(nomor)} belum dipakai SK lain`, ok: !ganda }
  ];
}
const skAktif = () => D.sk.find(x => x.id === location.hash.split('/')[3]);
Aksi.skLangkah = async el => { const k = skAktif(); if (k) await Store.put('sk', k); UISK.langkah = +el.dataset.n; App.route(); };
Aksi.skTambahBaris = async () => { const k = skAktif(); k.susunan.push(barisSK('')); await Store.put('sk', k); App.segarkan(); };
Aksi.skSusunanBaku = async () => { const k = skAktif(); const ada = new Set(k.susunan.map(r => r.jabatan)); SUSUNAN_BAKU.filter(j => !ada.has(j)).forEach(j => k.susunan.push(barisSK(j))); await Store.put('sk', k); UI.toast('Susunan baku ditambahkan'); App.segarkan(); };
Aksi.skGeser = async el => { const k = skAktif(), i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= k.susunan.length) return; [k.susunan[i], k.susunan[j]] = [k.susunan[j], k.susunan[i]]; await Store.put('sk', k); App.segarkan(); };
Aksi.skHapusBaris = async el => { const k = skAktif(); if (!await UI.konfirmasi('Hapus jabatan', `Hapus jabatan "${esc(k.susunan[+el.dataset.i].jabatan)}"?`, 'Hapus', 1)) return; k.susunan.splice(+el.dataset.i, 1); await Store.put('sk', k); App.segarkan(); };
Aksi.skTambahSDM = async el => { if (!el.value) return; const k = skAktif(); k.susunan[+el.dataset.i].sdm.push(el.value); await Store.put('sk', k); App.segarkan(); };
Aksi.skHapusSDM = async el => { const k = skAktif(), r = k.susunan[+el.dataset.i]; r.sdm = r.sdm.filter(x => x !== el.dataset.s); await Store.put('sk', k); App.segarkan(); };
Aksi.skTerbit = async el => {
  const k = D.sk.find(x => x.id === el.dataset.id);
  if (!skValidasi(k).every(c => c.ok)) return UI.toast('Lengkapi dulu syaratnya', 'peringatan');
  const nomor = k.nomor || Hitung.nomorSK(k.tgl_tetap);
  if (!await UI.konfirmasi('Terbitkan SK', `SK <b>${esc(k.nama)}</b> akan terbit dengan nomor <b>${esc(nomor)}</b>. Nomor dikunci dan SK tidak bisa dihapus setelah terbit.`, 'Terbitkan')) return;
  let kg = D.kegiatan.find(g => g.id === k.kegiatan_id);
  if (!kg) kg = await Store.put('kegiatan', { nama: k.nama, tanggal: k.tgl_acara, tempat: '', ket: 'Dibuat dari SK ' + nomor });
  await Store.put('kegiatan', { ...kg, sk_id: k.id, tanggal: kg.tanggal || k.tgl_acara });
  await Store.put('sk', { ...k, status: 'terbit', nomor, nomor_v: 2, kegiatan_id: kg.id, terbit_pada: new Date().toISOString() });
  await Store.log('Terbitkan SK', `${nomor} ${k.nama}`);
  UI.toast('SK terbit · ' + nomor); location.hash = '#/sk/lihat/' + k.id;
};
