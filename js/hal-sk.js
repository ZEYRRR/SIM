/* SK Kepanitiaan otomatis */
const UISK = { langkah: 1, saring: '', pilih: null, buka: new Set() };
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
  const list = D.sk.filter(k => !UISK.saring || k.status === UISK.saring).sort((a, b) => (b.status === 'draf') - (a.status === 'draf') || String(b.tgl_tetap).localeCompare(a.tgl_tetap));
  const pilih = list.find(k => k.id === UISK.pilih) || list[0];
  const akhir = Hitung.skTerakhir(hariIni().getFullYear());
  const kelompok = [['Menunggu penetapan', list.filter(k => k.status === 'draf')], ...[...new Set(list.filter(k => k.status !== 'draf').map(k => String(k.tgl_tetap || '').slice(0, 4)))].map(th => [th ? 'Tahun ' + th : 'Tanpa tanggal', list.filter(k => k.status !== 'draf' && String(k.tgl_tetap || '').slice(0, 4) === th)])].filter(x => x[1].length);
  const baris = k => { const st = STATUS_SK[k.status], [h, b] = k.tgl_tetap ? fmtTgl(k.tgl_tetap, 1).split(' ') : ['–', ''];
    return `<article class="skl-b st-${k.status}${k === pilih ? ' pilih' : ''}${k.id === UISK.pilih ? ' buka' : ''}" data-id="${k.id}" data-teks="${esc([k.nama, k.nomor, ...(k.susunan || []).flatMap(r => (r.sdm || []).map(nm))].join(' ').toLowerCase())}"><button class="skl-t" data-act="skPilih" data-id="${k.id}" aria-expanded="${k.id === UISK.pilih}"><time class="skl-i"><b>${h}</b>${b}</time><span class="grow"><b>${esc(k.nama || '(tanpa nama)')}</b><small>${esc(k.nomor || 'Nomor belum diisi')}</small><span class="skl-m">${UI.pil(st[0], st[1])}<small>${skOrang(k).n} panitia</small></span></span>${ikon('kanan', 'kecil')}</button><div class="skl-hp">${skRinci(k)}</div></article>`; };
  const html = `${UI.hero('SK Kepanitiaan', 'Penyusunan, penetapan, dan arsip SK', { ayat: 'sk',
      tabs: `<div class="tabs gulir">${[['', 'Semua'], ['draf', 'Draf'], ['terbit', 'Terbit'], ['arsip', 'Arsip SK lama'], ['batal', 'Dibatalkan']].map(([k, t]) => `<button data-act="skSaring" data-k="${k}" aria-selected="${UISK.saring === k}">${t}<small>${k ? D.sk.filter(x => x.status === k).length : D.sk.length}</small></button>`).join('')}</div>`,
      aksi: `<button class="btn emas" data-act="skBaru">${ikon('plus', 'kecil')} Buat SK baru</button>` })}
  ${list.length ? `<div class="skd-dua"><section class="kartu skl"><header class="skl-h"><h2>Buku register SK</h2>${akhir ? `<p>Nomor terakhir <b>${esc(akhir.nomor)}</b></p>` : ''}${kotakCari('Cari nama SK, nomor, tahun, atau panitia', UISK.cari)}</header>
      ${kelompok.map(([judul, isi]) => `<div class="skl-gr"><h3 class="skl-g">${judul}<span>${isi.length}</span></h3>${isi.map(baris).join("")}</div>`).join("")}<p class="skl-0" hidden>Tidak ada yang cocok.</p></section>
    <section class="kartu skr" id="skRinci">${skRinci(pilih, 1)}</section></div>` : `<section class="kartu">${UI.kosong(UISK.saring ? 'Tidak ada SK pada kelompok ini' : 'Belum ada SK kepanitiaan', UISK.saring ? '' : `<button class="btn" data-act="skBaru">${ikon('plus', 'kecil')} Buat SK pertama</button>`, { ikon: 'sk', ket: UISK.saring ? '' : 'Naskah dan lampiran disusun otomatis sesuai format dayah.', langkah: UISK.saring ? null : [['Identitas', 'Nama kepanitiaan, tanggal, dan nomornya.'], ['Susunan', 'Pilih panitia dari Data SDM.'], ['Terbitkan', 'Nomor dikunci dan SK siap dicetak.']] })}</section>`}`;
  return { judul: 'SK Kepanitiaan', html, setelah: () => { skMini(pilih); pasangCari(UISK); } };
};
/** jumlah orang dalam susunan: ustadz/ah, luar data, santri */
function skOrang(k) {
  const s = k.susunan || [], ust = new Set(s.flatMap(r => r.sdm || [])).size, luar = s.reduce((a, r) => a + (r.luar || []).length, 0), san = s.reduce((a, r) => a + (r.santri || []).length, 0);
  return { n: ust + luar + san, teks: [[ust, 'ustadz/ah'], [luar, 'dari luar'], [san, 'santri']].filter(x => x[0]).map(x => x.join(' ')).join(', ') || 'Belum ada' };
}
/** Susunan panitia: jabatan di kiri, nama di kanan. */
function skPanitia(k) {
  const isi = (k.susunan || []).filter(r => (r.sdm || []).length + (r.luar || []).length + (r.santri || []).length), kosong = (k.susunan || []).filter(r => !isi.includes(r));
  return `<section class="skp"><h3>Susunan panitia<span>${skOrang(k).teks}</span></h3>${isi.length ? `<dl>${isi.map(r => `<div><dt>${esc(r.jabatan || '(tanpa jabatan)')}</dt><dd>${(r.sdm || []).map(s => `<span>${UI.foto(Hitung.sdm(s), 28)}${esc(nm(s))}</span>`).join('')}${(r.luar || []).map(n => `<span><i>${ikon('sdm', 'kecil')}</i>${esc(n)}</span>`).join('')}${(r.santri || []).map(n => `<span><i>${ikon('sdm', 'kecil')}</i>${esc(n)}<small>santri</small></span>`).join('')}</dd></div>`).join('')}</dl>` : ''}
    ${kosong.length ? `<p class="skp-k">Belum terisi: ${kosong.map(r => esc(r.jabatan || '(tanpa jabatan)')).join(', ')}</p>` : ''}</section>`;
}
const skData = k => `<dl class="skr-m"><div><dt>Ditetapkan</dt><dd>${k.tgl_tetap ? fmtTgl(k.tgl_tetap, 1) : '–'}</dd></div><div><dt>Pelaksanaan</dt><dd>${k.tgl_acara ? fmtTgl(k.tgl_acara, 1) : '–'}</dd></div><div><dt>Tahun ajaran</dt><dd>${esc(k.ta || '–')}</dd></div><div><dt>Penanda tangan</dt><dd>${esc(k.ttd_nama || '–')}</dd></div></dl>`;
/** Rincian satu SK: tahap, ringkasan, tindakan, panitia, dan pratinjau (laptop). */
function skRinci(k, besar) {
  const st = STATUS_SK[k.status], cek = skValidasi(k).every(c => c.ok);
  const draf = k.status === 'draf', tahap = draf ? [['Disusun', 1], ['Diperiksa', cek], ['Ditetapkan', 0]] : [['Disusun', 1], ['Diperiksa', 1], [k.status === 'batal' ? 'Dibatalkan' : 'Ditetapkan', 1]];
  const kini = tahap.findIndex(x => !x[1]);
  return `${besar ? `<header class="skr-h">${siluetRQ()}<div><small>${esc(k.nomor || 'Nomor belum diisi')}</small><h2>${esc(k.nama || '(tanpa nama)')}</h2></div>${UI.pil(st[0], st[1])}</header>` : ''}
    <ol class="skr-t st-${k.status}">${tahap.map(([t, ok], i) => `<li class="${ok ? 'ok' : i === kini ? 'kini' : ''}"><i></i>${t}</li>`).join('')}</ol>
    ${k.status === 'batal' ? `<p class="skd-batal">Alasan batal: ${esc(k.alasan_batal || '')}</p>` : ''}
    ${skData(k)}
    <div class="sk-aksi">${draf ? `<button class="btn kecil" data-act="skTetapkan" data-id="${k.id}">${Store.penuh && cek ? 'Tetapkan SK' : 'Lengkapi draf'}</button><a class="btn kecil sek" href="#/sk/lihat/${k.id}">Lihat naskah</a>` : `<a class="btn kecil" href="#/sk/lihat/${k.id}">${ikon('cetak', 'kecil')} Lihat & cetak</a>`}
      ${k.status === 'arsip' || (k.status === 'terbit' && Store.penuh) ? `<a class="btn kecil sek" href="#/sk/edit/${k.id}">Ubah</a>` : ''}<button class="btn kecil sek" data-act="skContoh" data-id="${k.id}">Salin susunan</button>
      <span class="sk-bhy">${draf ? `<button data-act="skHapusDraf" data-id="${k.id}">Hapus draf</button>` : `${k.status !== 'batal' ? `<button data-act="skBatal" data-id="${k.id}">Batalkan SK</button>` : ''}${modeUji() ? `<button data-act="skHapusUji" data-id="${k.id}">Hapus</button>` : ''}`}</span></div>
    ${skPanitia(k)}
    ${besar ? `<a class="skr-p" href="#/sk/lihat/${k.id}" aria-label="Buka naskah SK"><iframe title="Pratinjau SK" tabindex="-1" scrolling="no"></iframe><span>Buka naskah lengkap</span></a>` : ''}`;
}
/** isi pratinjau kecil di panel kanan (hanya bila panelnya tampil), dipaskan ke lebar panel */
function skMini(k) {
  const f = $('#skRinci iframe'); if (!f || !k || !f.offsetWidth) return;
  f.style.transform = `scale(${f.parentElement.clientWidth / f.offsetWidth})`;
  f.onload = () => { try { f.contentDocument.documentElement.style.background = f.contentDocument.body.style.background = '#fff'; } catch (e) { } };
  f.srcdoc = Cetak.skHTML(k);
}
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
  return `<section class="skv-kop st-${k.status}">${siluetRQ()}<a class="skv-kembali" href="#/sk">${ikon('kiri', 'kecil')} Daftar SK</a>
    <div class="skv-judul"><div><small class="skv-no">${esc(k.nomor || 'Nomor belum diisi')}</small><h1>${esc(k.nama || 'SK Kepanitiaan baru')}</h1></div>
      <span class="skd-cap">${STATUS_SK[k.status][0]}</span></div>${aksi}</section>`;
}
function skLihat(id) {
  const k = D.sk.find(x => x.id === id); if (!k) return { html: UI.kosong('SK tidak ditemukan.') };
  return { judul: 'SK ' + (k.nomor || 'draf'), menu: 'sk', html: `${skKop(k, `<div class="aksi-baris"><button class="btn emas" data-act="skCetak" data-id="${k.id}">${ikon('cetak', 'kecil')} Cetak</button><button class="btn" data-act="skPDF" data-id="${k.id}">${ikon('unduh', 'kecil')} Simpan PDF</button><button class="btn sek" data-act="skUnduh" data-id="${k.id}">${ikon('unduh', 'kecil')} Unduh HTML</button>
      ${k.status !== 'batal' && (Store.penuh || k.status === 'draf' || k.status === 'arsip') ? `<a class="btn sek" href="#/sk/edit/${k.id}">Ubah</a>` : ''}</div>`)}
    ${k.status === 'batal' ? `<div class="banner bahaya">SK ini dibatalkan pada ${fmtTgl(k.tgl_batal)}. Alasan: ${esc(k.alasan_batal)}</div>` : ''}
    <div class="skv-dua"><div class="pratinjau"><iframe id="skFrame" title="Pratinjau SK"></iframe></div>
      <aside class="kartu"><h2>Ringkasan</h2>${skData(k)}${skPanitia(k)}${k.status === 'terbit' ? `<button class="btn sek sr-kabari" data-act="skWA" data-id="${k.id}">${ikon('wa', 'kecil')} Kabari panitia lewat WhatsApp</button>` : ''}${UI.jejakUbah(k)}</aside></div>`,
    setelah: () => { Cetak.paskan($('#skFrame'), Cetak.skHTML(k), 1); } };
}
Aksi.skCetak = el => Cetak.buka(Cetak.skHTML(D.sk.find(x => x.id === el.dataset.id)), true);
Aksi.skPDF = el => { const k = D.sk.find(x => x.id === el.dataset.id); return Cetak.simpanPDF(Cetak.skHTML(k), `SK ${k.nomor || 'draf'} ${k.nama}`, el); };
Aksi.skUnduh = el => { const k = D.sk.find(x => x.id === el.dataset.id); UI.unduh(`SK ${(k.nomor || 'draf').replace(/\//g, '-')} ${k.nama}.html`, Cetak.skHTML(k), 'text/html'); };

/* ---------------- editor ---------------- */
/** Isian nomor: hanya nomor urut yang diketik; kode dan bulan/tahun mengikuti tanggal penetapan. */
function skIsiNomor(k) {
  const [, blk] = Hitung.nomorSK(k.tgl_tetap, 1).split('.YTM');
  return `<label class="fld isi-nomor"><span>Nomor SK <i class="wajib">*</i></span><span class="in-no"><b>01.</b><input data-urut inputmode="numeric" maxlength="5" autocomplete="off" placeholder="000" aria-label="Nomor urut SK" value="${esc(Hitung.urutDari(k.nomor))}"><b data-ekor>.YTM${blk}</b></span><small data-ket>${skKetNomor(k)}</small></label>`;
}
function skKetNomor(k) {
  const th = (tgl(k.tgl_tetap) || hariIni()).getFullYear(), n = +Hitung.urutDari(k.nomor), akhir = Hitung.skTerakhir(th);
  const sama = n && D.sk.find(x => x.id !== k.id && String(x.nomor || '').endsWith('/' + th) && +Hitung.urutDari(x.nomor) === n);
  return sama ? `<em class="awas">Nomor urut ini sudah dipakai: ${esc(sama.nama)}</em>` : `Ketik nomor urutnya saja. ${akhir ? `Terakhir di ${th}: <b>${esc(akhir.nomor)}</b>` : `Belum ada SK bernomor di ${th}.`}`;
}
function skEditor(id) {
  const k = D.sk.find(x => x.id === id); if (!k) return { html: UI.kosong('SK tidak ditemukan.') };
  if (k.status === 'batal' || (Store.petugas && k.status === 'terbit')) return skLihat(id);
  const L = UISK.langkah, kunci = k.status !== 'draf';
  const langkah = [[1, 'Identitas'], [2, 'Susunan'], [3, kunci ? 'Simpan' : Store.petugas ? 'Periksa' : 'Terbitkan']];
  let isi = '';
  if (L === 1) isi = `<form id="skF" class="skf"><section class="kartu"><h2>Kegiatan</h2><div class="grid-form">
    ${UI.field({ k: 'nama', t: 'Nama kepanitiaan', wajib: 1, lebar: 'penuh', ph: 'contoh: Peringatan Maulid Nabi Muhammad SAW 1448 H' }, k.nama)}
    ${UI.field({ k: 'tgl_acara', t: 'Tanggal acara', tipe: 'tanggal' }, k.tgl_acara)}
    ${UI.field({ k: 'ta', t: 'Tahun ajaran' }, k.ta)}
    ${UI.field({ k: 'kegiatan_id', t: 'Hubungkan ke acara Kalender', tipe: 'pilih', opsi: D.kegiatan.map(g => [g.id, `${g.nama} (${fmtTgl(g.tanggal, 1)})`]), kosong: '— buat baru saat terbit —', lebar: 'penuh' }, k.kegiatan_id)}
    </div></section>
    <section class="kartu"><h2>Penetapan</h2><div class="grid-form">
    ${UI.field({ k: 'tgl_tetap', t: 'Tanggal ditetapkan', tipe: 'tanggal' }, k.tgl_tetap)}
    ${kunci ? `<label class="fld"><span>Nomor (terkunci)</span><input value="${esc(k.nomor)}" disabled></label>` : skIsiNomor(k)}
    ${UI.field({ k: 'tempat', t: 'Tempat penetapan', lebar: 'penuh' }, k.tempat)}
    ${UI.field({ k: 'memperhatikan', t: 'Memperhatikan (dasar rapat)', tipe: 'area', baris: 2, ph: "Berita Acara Rapat Dewan Guru Dayah Ruhul Qur'ani tanggal …" }, k.memperhatikan)}
    </div></section>
    <section class="kartu"><h2>Penanda tangan</h2><div class="grid-form">
    ${UI.field({ k: 'ttd_nama', t: 'Nama penanda tangan' }, k.ttd_nama)}
    ${UI.field({ k: 'ttd_jabatan', t: 'Jabatan penanda tangan' }, k.ttd_jabatan)}
    </div></section>
  </form>`;
  if (L === 2) isi = `<div class="sus-atas"><div><h2>Susunan panitia</h2><p>${(k.susunan || []).length} jabatan, ${skOrang(k).n} orang. Tersimpan otomatis.</p></div><span><button class="btn sek kecil" data-act="skSusunanBaku">Tambah susunan baku</button><button class="btn kecil" data-act="skTambahBaris">${ikon('plus', 'kecil')} Jabatan</button></span></div>
    <div id="skSus">${(k.susunan || []).map((r, i) => { const nl = (r.luar || []).length, ns = (r.santri || []).length, nj = (r.jobdesk || []).length;
      return `<section class="kartu sus" data-i="${i}">
      <div class="sus-h"><span class="sus-no">${i + 1}</span><input class="sus-jab" data-f="jabatan" value="${esc(r.jabatan)}" placeholder="Nama jabatan" aria-label="Nama jabatan" list="dlJab">
        <span class="sus-ak"><button class="ib" data-act="skGeser" data-i="${i}" data-d="-1" aria-label="Naik" ${i ? '' : 'disabled'}>↑</button><button class="ib" data-act="skGeser" data-i="${i}" data-d="1" aria-label="Turun" ${i < k.susunan.length - 1 ? '' : 'disabled'}>↓</button><button class="ib bahaya" data-act="skHapusBaris" data-i="${i}" aria-label="Hapus">${ikon('tutup')}</button></span></div>
      <div class="sus-o">${(r.sdm || []).map(s => `<span>${UI.foto(Hitung.sdm(s), 30)}<b>${esc(nm(s))}</b><button data-act="skHapusSDM" data-i="${i}" data-s="${s}" aria-label="Keluarkan ${esc(nm(s))}">${ikon('tutup', 'kecil')}</button></span>`).join('')}
        <select class="chip-tambah" data-ubah="skTambahSDM" data-i="${i}" aria-label="Tambah ustadz/ustadzah"><option value="">+ Pilih ustadz/ustadzah</option>${UI.opsiSDM(s => !(r.sdm || []).includes(s.id)).map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></div>
      <details class="sus-l" data-r="${r.id}" ${UISK.buka.has(r.id) ? 'open' : ''}><summary>${ikon('kanan', 'kecil')}<b>Jobdesk & nama lain</b><small>${[nj ? nj + ' jobdesk' : 'jobdesk kosong', nl && nl + ' dari luar', ns && ns + ' santri', r.pengarah && 'pengarah'].filter(Boolean).join(', ')}</small></summary>
        <label class="fld"><span>Jobdesk (satu poin per baris)</span><textarea rows="${Math.max(3, nj + 1)}" data-f="jobdesk">${esc((r.jobdesk || []).join('\n'))}</textarea></label>
        <div class="grid2 rapat"><label class="fld"><span>Nama di luar data (satu per baris)</span><textarea rows="2" data-f="luar">${esc((r.luar || []).join('\n'))}</textarea></label>
          <label class="fld"><span>Santri (satu per baris)</span><textarea rows="2" data-f="santri">${esc((r.santri || []).join('\n'))}</textarea></label></div>
        <label class="cek kecil"><input type="checkbox" data-f="pengarah" ${r.pengarah ? 'checked' : ''}> Tulis sebagai (Pengarah)</label></details></section>`; }).join('')}</div>
    <datalist id="dlJab">${SUSUNAN_BAKU.map(j => `<option>${j}</option>`)}</datalist>`;
  if (L === 3) {
    const cek = skValidasi(k);
    isi = `<div class="skv-dua"><section class="kartu sk-terbit"><h2>${kunci ? 'Simpan perubahan' : Store.petugas ? 'Periksa kelengkapan draf' : 'Terbitkan SK'}</h2>
      <ul class="syarat-l">${cek.map(c => `<li class="${c.ok ? 'ok' : ''}"><b>${c.ok ? '✓' : '–'}</b><span>${c.t}</span></li>`).join('')}</ul>
      ${kunci ? `<p>SK sudah terbit dengan nomor <b>${esc(k.nomor)}</b> (terkunci). Perubahan susunan langsung berlaku ke riwayat & mandat, dan dicatat di log.</p>`
        : `<p>Saat terbit: nomor ${k.nomor ? `<b>${esc(k.nomor)}</b> ` : ''}dikunci, nama SDM masuk riwayat kepanitiaan, dan panitia acara di Kalender ikut diperbarui (dihitung ke mandat). SK terbit tidak bisa dihapus, hanya dibatalkan.</p>
        ${Store.petugas ? `<div class="banner info small"><span>Draf tersimpan. <b>Penerbitan SK dilakukan oleh Sekjen</b>; beri tahu Sekjen bahwa draf ini ${cek.every(c => c.ok) ? 'sudah lengkap dan siap diterbitkan' : 'masih perlu dilengkapi'}.</span></div>` : ''}
        <button class="btn emas" data-act="skTerbit" data-id="${k.id}" ${cek.every(c => c.ok) ? '' : 'disabled'}>Terbitkan SK</button>`}</section>
      <div class="pratinjau"><iframe id="skFrame" title="Pratinjau"></iframe></div></div>`;
  }
  return { judul: 'Ubah SK', menu: 'sk', html: `${skKop(k)}
    <ol class="langkah">${langkah.map(([n, t]) => `<li><button data-act="skLangkah" data-n="${n}" aria-current="${L === n}" class="${n < L ? 'lewat' : ''}"><b>${n}</b><span><small>Langkah ${n}</small>${t}</span></button></li>`).join('')}</ol>${isi}
    <div class="aksi-baris akhir">${L > 1 ? `<button class="btn sek" data-act="skLangkah" data-n="${L - 1}">‹ Sebelumnya</button>` : '<span></span>'}${L < 3 ? `<button class="btn" data-act="skLangkah" data-n="${L + 1}">Berikutnya ›</button>` : ''}</div>`,
    setelah: () => {
      const simpanTunda = () => { clearTimeout(UISK._t); UISK._t = setTimeout(() => Store.put('sk', k).catch(e => UI.toast(e.message, 'bahaya')), 500); };
      const f = $('#skF'); if (f) f.addEventListener('input', e => { const el = e.target; if (el.dataset.urut !== undefined) { el.value = el.value.replace(/\D/g, ''); k.nomor = Hitung.nomorSK(k.tgl_tetap, el.value); }
        else { if (!el.name) return; k[el.name] = el.value; }
        const no = $('.isi-nomor', f);
        if (no && (el.name === 'tgl_tetap' || !el.name)) { k.nomor = Hitung.nomorSK(k.tgl_tetap, $('[data-urut]', no).value); $('[data-ekor]', no).textContent = '.YTM' + Hitung.nomorSK(k.tgl_tetap, 1).split('.YTM')[1]; $('[data-ket]', no).innerHTML = skKetNomor(k); $('.skv-no').textContent = k.nomor || 'Nomor belum diisi'; }
        simpanTunda(); });
      $$('.sus-l').forEach(d => d.addEventListener('toggle', () => UISK.buka[d.open ? 'add' : 'delete'](d.dataset.r)));
      const sus = $('#skSus'); if (sus) sus.addEventListener('input', e => { const el = e.target, f2 = el.dataset.f; if (!f2) return; const r = k.susunan[+el.closest('.sus').dataset.i];
        if (f2 === 'pengarah') r.pengarah = el.checked; else if (f2 === 'jabatan') { const lama = r.jabatan; r.jabatan = el.value; if (SK_JOBDESK[el.value] && (!r.jobdesk.length || (SK_JOBDESK[lama] || []).join() === r.jobdesk.join())) { r.jobdesk = SK_JOBDESK[el.value].slice(); const ta = el.closest('.sus').querySelector('[data-f=jobdesk]'); ta.value = r.jobdesk.join('\n'); } }
        else r[f2] = el.value.split('\n').map(x => x.trim()).filter(Boolean);
        simpanTunda(); });
      const fr = $('#skFrame'); if (fr) Cetak.paskan(fr, Cetak.skHTML(k), 1);
    } };
}
function skValidasi(k) {
  const nomor = k.nomor || '';
  const ganda = D.sk.some(x => x.id !== k.id && x.nomor && x.nomor === nomor);
  return [
    { t: 'Nama kepanitiaan terisi', ok: !!String(k.nama || '').trim() }, { t: 'Tanggal ditetapkan terisi', ok: !!k.tgl_tetap }, { t: 'Tanggal acara terisi', ok: !!k.tgl_acara },
    { t: 'Ada minimal satu jabatan berisi nama', ok: (k.susunan || []).some(r => (r.sdm || []).length + (r.luar || []).length + (r.santri || []).length > 0) },
    { t: 'Setiap jabatan punya nama jabatan', ok: (k.susunan || []).every(r => String(r.jabatan || '').trim()) },
    { t: nomor ? `Nomor ${esc(nomor)} belum dipakai SK lain` : 'Nomor SK diisi (di langkah Identitas)', ok: !!nomor && !ganda }
  ];
}
const skAktif = () => D.sk.find(x => x.id === location.hash.split('/')[3]);
Aksi.skLangkah = async el => { const k = skAktif(); if (k) await Store.put('sk', k); UISK.langkah = +el.dataset.n; App.route(); };
Aksi.skTambahBaris = async () => { const k = skAktif(); const r = barisSK(''); k.susunan.push(r); UISK.buka.add(r.id); await Store.put('sk', k); App.segarkan(); };
Aksi.skSusunanBaku = async () => { const k = skAktif(); const ada = new Set(k.susunan.map(r => r.jabatan)); SUSUNAN_BAKU.filter(j => !ada.has(j)).forEach(j => k.susunan.push(barisSK(j))); await Store.put('sk', k); UI.toast('Susunan baku ditambahkan'); App.segarkan(); };
Aksi.skGeser = async el => { const k = skAktif(), i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= k.susunan.length) return; [k.susunan[i], k.susunan[j]] = [k.susunan[j], k.susunan[i]]; await Store.put('sk', k); App.segarkan(); };
Aksi.skHapusBaris = async el => { const k = skAktif(); if (!await UI.konfirmasi('Hapus jabatan', `Hapus jabatan "${esc(k.susunan[+el.dataset.i].jabatan)}"?`, 'Hapus', 1)) return; k.susunan.splice(+el.dataset.i, 1); await Store.put('sk', k); App.segarkan(); };
Aksi.skTambahSDM = async el => { if (!el.value) return; const k = skAktif(); k.susunan[+el.dataset.i].sdm.push(el.value); await Store.put('sk', k); App.segarkan(); };
Aksi.skHapusSDM = async el => { const k = skAktif(), r = k.susunan[+el.dataset.i]; r.sdm = r.sdm.filter(x => x !== el.dataset.s); await Store.put('sk', k); App.segarkan(); };
Aksi.skTerbit = async el => {
  const k = D.sk.find(x => x.id === el.dataset.id);
  if (!skValidasi(k).every(c => c.ok)) return UI.toast('Lengkapi dulu syaratnya', 'peringatan');
  const nomor = k.nomor;
  if (!await UI.konfirmasi('Terbitkan SK', `SK <b>${esc(k.nama)}</b> akan terbit dengan nomor <b>${esc(nomor)}</b>. Nomor dikunci dan SK tidak bisa dihapus setelah terbit.`, 'Terbitkan')) return;
  let kg = D.kegiatan.find(g => g.id === k.kegiatan_id);
  if (!kg) kg = await Store.put('kegiatan', { nama: k.nama, tanggal: k.tgl_acara, tempat: '', ket: 'Dibuat dari SK ' + nomor });
  await Store.put('kegiatan', { ...kg, sk_id: k.id, tanggal: kg.tanggal || k.tgl_acara });
  await Store.put('sk', { ...k, status: 'terbit', nomor, nomor_v: 2, kegiatan_id: kg.id, terbit_pada: new Date().toISOString() });
  await Store.log('Terbitkan SK', `${nomor} ${k.nama}`);
  UI.toast('SK terbit · ' + nomor); location.hash = '#/sk/lihat/' + k.id;
};
