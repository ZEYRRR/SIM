/* Persuratan: agenda surat masuk (dengan disposisi), pembuat surat keluar, dan rapat (undangan, daftar hadir, notulen).
   Data: D.surat {arah:'masuk'|'keluar'} dan D.rapat. Nomor urut surat keluar diketik manual, sama seperti SK. */
const UISurat = { cari: '' };
const SIFAT_SURAT = ['Biasa', 'Penting', 'Segera', 'Rahasia'];
const hariTgl = t => { const d = tgl(t); return d ? `${HARI[(d.getDay() + 6) % 7]}, ${fmtTgl(t)}` : '–'; };
const rentangTeks = (a, b) => !b || b === a ? hariTgl(a) : `${hariTgl(a)} s.d. ${hariTgl(b)}`;
const waUrl = (hp, teks) => { let n = String(hp || '').replace(/\D/g, ''); if (n.startsWith('0')) n = '62' + n.slice(1); return `https://wa.me/${n}?text=${encodeURIComponent(teks)}`; };
const paragraf = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean).map(x => `<p style="text-align:justify">${esc(x)}</p>`).join('');

/* ---------------- jenis surat keluar ---------------- */
const F_KEPADA = { k: 'kepada', t: 'Kepada (satu per baris)', tipe: 'baris', baris: 2, wajib: 1 };
const F_SDM1 = () => ({ k: 'sdm1', t: 'Nama ustadz/ustadzah', tipe: 'pilih', opsi: UI.opsiSDM(), kosong: 'Pilih nama', wajib: 1, lebar: 'penuh' });
/** nama pimpinan di semua surat selain SK */
const TTD_PIMPINAN = 'Ust. H. Kamil Syafruddin, Lc', namaPimpinan = () => D.meta.pengaturan.ttd_surat || TTD_PIMPINAN;
const TEMBUSAN_PB = ['Yth. Direktur Pengasuhan', "Yth. Kepala MA Ruhul Qur'ani", "Yth. Kepala MTs Ruhul Qur'ani"];
const JENIS_SURAT = {
  pemberitahuan: { t: 'Pemberitahuan', ik: 'laporan', ket: 'Kebijakan atau aturan dari pimpinan', bebas: 1,
    awal: () => ({ hal: 'Pemberitahuan tentang ', sifat: 'Penting', lampiran: '-', ttd: 'pimpinan', tembusan: TEMBUSAN_PB, penutup: 'Demikian pemberitahuan ini kami sampaikan. Atas pengertian dan kerja sama, kami mengucapkan terima kasih.' }),
    f: () => [{ k: 'hal', t: 'Hal', tipe: 'area', baris: 2, wajib: 1 }, { k: 'sifat', t: 'Sifat', tipe: 'pilih', opsi: SIFAT_SURAT }, { k: 'lampiran', t: 'Lampiran', ph: '-' },
      { k: 'pertimbangan', t: 'Hasil pertimbangan pimpinan terkait', tipe: 'area', baris: 3, wajib: 1, bantu: 'Cukup isinya. Di surat menjadi: "Berdasarkan hasil pertimbangan Pimpinan terkait (isian ini), maka Pimpinan menyampaikan kebijakan sebagai berikut:"' },
      { k: 'butir', t: 'Kebijakan (satu per baris, nomornya otomatis)', tipe: 'baris', baris: 4, wajib: 1 }, { k: 'penutup', t: 'Kalimat penutup', tipe: 'area', baris: 2 }, { k: 'tembusan', t: 'Tembusan (satu per baris, boleh kosong)', tipe: 'baris', baris: 3 }],
    hal: v => v.hal, ke: v => 'Umum' },
  undangan: { t: 'Undangan', ik: 'kalender', ket: 'Rapat atau acara', f: () => [F_KEPADA, { k: 'acara', t: 'Acara', wajib: 1, lebar: 'penuh', ph: 'contoh: Rapat Dewan Guru' }, { k: 'mulai', t: 'Tanggal acara', tipe: 'tanggal', wajib: 1 }, { k: 'waktu', t: 'Waktu', ph: 'contoh: 14.00 WIB s.d. selesai' }, { k: 'tempat', t: 'Tempat', lebar: 'penuh' }, { k: 'isi', t: 'Catatan tambahan', tipe: 'area', baris: 2 }],
    hal: v => 'Undangan ' + v.acara, ke: v => (v.kepada || []).join(', ') },
  tugas: { t: 'Surat tugas', ik: 'pemetaan', ket: 'Menugaskan satu orang atau lebih', f: () => [{ k: 'sdm', t: 'Yang ditugaskan', tipe: 'multi', opsi: UI.opsiSDM(), wajib: 1 }, { k: 'perlu', t: 'Untuk keperluan', tipe: 'area', baris: 2, wajib: 1 }, { k: 'mulai', t: 'Mulai tanggal', tipe: 'tanggal', wajib: 1 }, { k: 'sampai', t: 'Sampai tanggal', tipe: 'tanggal' }, { k: 'tempat', t: 'Tempat', lebar: 'penuh' }],
    hal: v => 'Surat tugas: ' + v.perlu, ke: v => (v.sdm || []).map(nm).join(', ') },
  aktif: { t: 'Keterangan aktif', ik: 'sdm', ket: 'Masih berkhidmat di dayah', f: () => [F_SDM1(), { k: 'perlu', t: 'Dipergunakan untuk', lebar: 'penuh', wajib: 1, ph: 'contoh: persyaratan sertifikasi guru' }],
    hal: v => 'Surat keterangan aktif', ke: v => nm(v.sdm1) },
  izin: { t: 'Surat izin', ik: 'kunci', ket: 'Izin meninggalkan tugas', f: () => [F_SDM1(), { k: 'perlu', t: 'Alasan izin', lebar: 'penuh', wajib: 1 }, { k: 'mulai', t: 'Mulai tanggal', tipe: 'tanggal', wajib: 1 }, { k: 'sampai', t: 'Sampai tanggal', tipe: 'tanggal' }],
    hal: v => 'Surat izin: ' + v.perlu, ke: v => nm(v.sdm1) },
  edaran: { t: 'Edaran', ik: 'laporan', ket: 'Pengumuman untuk banyak orang', f: () => [F_KEPADA, { k: 'perihal', t: 'Perihal', wajib: 1, lebar: 'penuh' }, { k: 'isi', t: 'Isi edaran (satu paragraf per baris)', tipe: 'area', baris: 6, wajib: 1 }],
    hal: v => v.perihal, ke: v => (v.kepada || []).join(', ') },
  umum: { t: 'Surat umum', ik: 'persuratan', ket: 'Isi ditulis sendiri', f: () => [F_KEPADA, { k: 'perihal', t: 'Perihal', wajib: 1, lebar: 'penuh' }, { k: 'lampiran', t: 'Lampiran', ph: '-' }, { k: 'isi', t: 'Isi surat (satu paragraf per baris)', tipe: 'area', baris: 6, wajib: 1 }],
    hal: v => v.perihal, ke: v => (v.kepada || []).join(', ') }
};
const halSurat = s => s.arah === 'keluar' ? JENIS_SURAT[s.jenis].hal(s) : s.perihal;
const keSurat = s => s.arah === 'keluar' ? JENIS_SURAT[s.jenis].ke(s) : s.pihak;

/* ---------------- nomor ---------------- */
/** keterangan di bawah isian nomor surat keluar */
function ketNomorSurat(tanggal, urut, kecuali) {
  const th = (tgl(tanggal) || hariIni()).getFullYear(), n = +String(urut || '').replace(/\D/g, ''), ku = x => String(x.nomor || '').endsWith('/' + th) ? +Hitung.urutDari(x.nomor) : 0;
  const surat = D.surat.filter(x => x.arah === 'keluar' && x.id !== kecuali), sama = n && surat.find(x => ku(x) === n), sk = n && D.sk.find(x => ku(x) === n);
  if (sama) return `<em class="awas">Nomor urut ini sudah dipakai surat: ${esc(halSurat(sama))}</em>`;
  if (sk) return `<em class="awas">Nomor urut ini sama dengan SK: ${esc(sk.nama)}</em>`;
  const akhir = surat.filter(ku).sort((a, b) => ku(b) - ku(a))[0];
  return `Boleh dikosongkan selama masih draf. ${akhir ? `Terakhir di ${th}: <b>${esc(akhir.nomor)}</b>` : `Belum ada surat keluar bernomor di ${th}.`}`;
}
document.addEventListener('input', e => {
  const f = e.target.closest('.modal form'), no = f && $('.isi-nomor', f); if (!no || !['tanggal', 'urut'].includes(e.target.name)) return;
  const i = $('[name=urut]', no), t = $('[name=tanggal]', f).value; i.value = i.value.replace(/\D/g, '');
  $('[data-ekor]', no).textContent = '.YTM' + Hitung.nomorSK(t, 1).split('.YTM')[1]; $('[data-ket]', no).innerHTML = ketNomorSurat(t, i.value, no.dataset.id);
});

/* ---------------- status ---------------- */
const beresSurat = s => !!s.selesai || ((s.disposisi || []).length > 0 && s.disposisi.every(x => x.selesai));
const lewatDisposisi = x => !x.selesai && x.batas && x.batas < iso(hariIni());
function statusSurat(s) {
  if (s.arah === 'keluar') return s.status === 'terkirim' ? ['Terkirim', 'ok'] : ['Draf', 'peringatan'];
  if (beresSurat(s)) return ['Selesai', 'ok'];
  if ((s.disposisi || []).some(lewatDisposisi)) return ['Lewat batas', 'bahaya'];
  return (s.disposisi || []).length ? ['Diproses', 'info'] : ['Belum diproses', 'peringatan'];
}
const statusRapat = r => r.status === 'sah' ? ['Notulen sah', 'ok'] : r.status === 'ajukan' ? ['Menunggu pengesahan', 'peringatan'] : (r.p || []).length ? ['Sedang dicatat', 'info'] : (r.hasil || []).length ? ['Notulen lengkap', 'ok'] : r.tanggal >= iso(hariIni()) ? ['Akan datang', 'info'] : ['Belum ada notulen', 'peringatan'];
/** dipakai Dashboard ("Perlu perhatian") */
function pengingatSurat() {
  const out = [];
  D.surat.filter(s => s.arah === 'masuk' && !beresSurat(s)).forEach(s => {
    const st = statusSurat(s)[0], go = '#/persuratan/masuk/' + s.id;
    if (st === 'Lewat batas') out.unshift({ jenis: 'persuratan', t: `Disposisi lewat batas: ${s.perihal}`, go });
    else if (st === 'Belum diproses') out.push({ jenis: 'persuratan', t: `Surat dari ${s.pihak} belum ditindaklanjuti: ${s.perihal}`, go });
  });
  D.rapat.filter(r => !Hitung.kunciCatatan('rapat', r)).forEach(r => {
    const st = statusRapat(r)[0], [t, h] = { 'Menunggu pengesahan': ['Notulen menunggu pengesahan', 'sah'], 'Belum ada notulen': ['Notulen belum diisi', 'tulis'], 'Sedang dicatat': ['Notulen belum diajukan', 'tutup'] }[st] || [];
    if (t && (st !== 'Sedang dicatat' || r.tanggal < iso(hariIni()))) out.push({ jenis: 'persuratan', t: `${t}: ${r.nama}`, go: `#/rapat/${r.id}/${h}` });
  });
  return out;
}

/* ---------------- kotak amplop (dipakai juga di SK) ----------------
   Setiap SK/surat/rapat = satu amplop. Ditekan: tutupnya membuka, lalu masuk ke halaman khususnya. */
const BATAS_KOTAK = 8;
const kotakCari = (ph, isi) => `<label class="skl-c">${ikon('cari', 'kecil')}<input type="search" id="prCari" placeholder="${ph}" aria-label="${ph}" value="${esc(isi || '')}"></label>`;
function kotakSurat({ ke, tgl: t, judul, ket, nomor, st, ik, teks }, i) {
  return `<a class="amp n-${st[1]}${i >= BATAS_KOTAK ? ' lebih' : ''}" href="${ke}" data-act="bukaAmplop" data-teks="${esc(teks.join(' ').toLowerCase())}">
    <span class="amp-atas" aria-hidden="true"><i class="amp-kertas"></i><svg class="amp-tutup" viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 0H100L54 36Q50 39 46 36Z"/></svg><i class="amp-segel">${ikon(ik)}</i></span>
    <span class="amp-isi"><b>${esc(judul)}</b><small>${esc(ket)}</small><small class="amp-no">${esc(nomor)}</small></span>
    <span class="amp-kaki"><time>${t ? fmtTgl(t, 1) : 'Tanpa tanggal'}</time>${UI.pil(st[0], st[1])}</span></a>`;
}
const bagianKotak = (judul, isi) => isi.length ? `<section class="amp-b" style="--n:${Math.min(isi.length, BATAS_KOTAK)}"><h2>${judul}<span>${isi.length}</span></h2><div class="amp-g">${isi.map(kotakSurat).join('')}</div>${isi.length > BATAS_KOTAK ? `<button class="btn sek kecil amp-semua" data-act="kotakSemua">Lihat semua (${isi.length})</button>` : ''}</section>` : '';
Aksi.kotakSemua = el => { el.closest('.amp-b').classList.add('semua'); el.remove(); };
Aksi.bukaAmplop = el => {
  const ke = el.getAttribute('href'); if (el.classList.contains('membuka')) return;
  if (gerakKurang()) { location.hash = ke; return; }
  el.classList.add('membuka'); el.closest('.utama').classList.add('ada-amplop');
  setTimeout(() => { $('.utama')?.classList.remove('ada-amplop'); el.classList.remove('membuka'); location.hash = ke; }, 430);
};
function pasangCari(ui) {
  const c = $('#prCari'); if (!c) return;
  const saring = () => {
    ui.cari = c.value; const kata = c.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
    $$('.amp-b').forEach(g => { let ada = 0; $$('.amp', g).forEach(b => { b.hidden = !kata.every(k => b.dataset.teks.includes(k)); if (!b.hidden) ada++; }); g.hidden = !ada; g.classList.toggle('mencari', kata.length > 0); n += ada; });
    const o = $('.amp-0'); if (o) o.hidden = !!n;
  };
  c.addEventListener('input', saring); if (c.value) saring();
}

/* ---------------- halaman ---------------- */
const TAB_SURAT = { masuk: ['Surat masuk', 'srMasuk', 'Catat surat'], keluar: ['Surat keluar', 'srPilihJenis', 'Buat surat'], rapat: ['Rapat', 'rpTambah', 'Tambah rapat'] };
const isiTab = tab => tab === 'rapat' ? D.rapat : D.surat.filter(s => s.arah === tab);
const tglDaftar = (tab, o) => (tab === 'masuk' ? o.tgl_terima || o.tanggal : o.tanggal) || '';
const tabSurat = tab => `<div class="tabs gulir">${Object.entries(TAB_SURAT).map(([k, [t]]) => `<a href="#/persuratan/${k}" aria-selected="${k === tab}">${t}<small>${isiTab(k).length}</small></a>`).join('')}${Store.penuh ? `<a href="#/persuratan/peringatan" aria-selected="${tab === 'peringatan'}">Peringatan<small>${D.peringatan.length}</small></a>` : ''}</div>`;
Hal.persuratan = (tab = 'masuk', id) => {
  if (tab === 'peringatan') return Hal.peringatan(id);
  if (tab === 'lihat') return srLihat(id);
  if (tab === 'notulen' || tab === 'hadir') return rpLihat(id, tab);
  if (!TAB_SURAT[tab]) tab = 'masuk';
  if (id) return tab === 'keluar' ? srLihat(id) : prLihat(tab, id);
  if (UISurat.tab !== tab) Object.assign(UISurat, { tab, cari: '' });
  const list = isiTab(tab).slice().sort((a, b) => tglDaftar(tab, b).localeCompare(tglDaftar(tab, a)) || String(b.id).localeCompare(a.id));
  const [, act, tombol] = TAB_SURAT[tab], rapat = tab === 'rapat', status = o => rapat ? statusRapat(o) : statusSurat(o);
  const kotak = o => {
    const judul = rapat ? o.nama : halSurat(o), ket = rapat ? [o.waktu, o.tempat].filter(Boolean).join(', ') || 'Waktu belum diisi' : keSurat(o) || '–';
    const nomor = rapat ? `${(o.hadir || []).length + (o.tamu || []).length} peserta` : o.nomor || 'Belum bernomor';
    return { ke: `#/persuratan/${tab === 'keluar' ? 'lihat' : tab}/${o.id}`, tgl: tglDaftar(tab, o), judul, ket, nomor, st: status(o), ik: rapat ? 'sdm' : tab === 'keluar' ? JENIS_SURAT[o.jenis].ik : 'persuratan', teks: [judul, ket, nomor, o.sifat, rapat ? o.jenis : o.jenis && JENIS_SURAT[o.jenis].t] };
  };
  const URUT = { masuk: ['Lewat batas', 'Belum diproses', 'Diproses', 'Selesai'], keluar: ['Draf', 'Terkirim'], rapat: ['Menunggu pengesahan', 'Sedang dicatat', 'Belum ada notulen', 'Akan datang', 'Notulen sah', 'Notulen lengkap'] }[tab];
  const KOSONG = { masuk: ['Belum ada surat masuk', 'Catat setiap surat yang diterima, lalu teruskan ke orang yang menanganinya.'], keluar: ['Belum ada surat keluar', 'Pilih jenis suratnya. Kop, nama, dan jabatan terisi sendiri dari Data SDM.'], rapat: ['Belum ada rapat', 'Dari satu rapat bisa dibuat undangan, daftar hadir, notulen, dan SK.'] }[tab];
  const html = `${UI.hero('Persuratan', 'Surat dan rapat dayah', { ayat: 'keputusan',
    tabs: tabSurat(tab),
    aksi: `<button class="btn emas" data-act="${act}">${ikon('plus', 'kecil')} ${tombol}</button>` })}
  ${list.length ? `<div class="amp-alat">${kotakCari(rapat ? 'Cari rapat' : 'Cari surat', UISurat.cari)}${rapat ? '' : `<button class="btn sek" data-act="srBuku" data-k="${tab}">${ikon('cetak', 'kecil')} Cetak agenda</button>`}</div>
      <div class="amp-rak">${URUT.map(u => bagianKotak(u, list.filter(o => status(o)[0] === u).map(kotak))).join('')}</div><p class="amp-0 kartu" hidden>Tidak ada yang cocok.</p>` : `<section class="kartu">${UI.kosong(KOSONG[0], `<button class="btn" data-act="${act}">${ikon('plus', 'kecil')} ${tombol}</button>`, { ket: KOSONG[1] })}</section>`}`;
  return { judul: 'Persuratan', html, setelah: () => pasangCari(UISurat) };
};
const dlSurat = L => `<dl class="skr-m">${L.map(([t, v]) => `<div><dt>${t}</dt><dd>${esc(v || '–')}</dd></div>`).join('')}</dl>`;
/** halaman khusus satu surat masuk atau satu rapat */
function prLihat(tab, id) {
  const o = isiTab(tab).find(x => x.id === id); if (!o) return { html: UI.kosong('Data tidak ditemukan.', `<a class="btn sek kecil" href="#/persuratan/${tab}">Kembali ke daftar</a>`) };
  const rapat = tab === 'rapat', st = rapat ? statusRapat(o) : statusSurat(o), d = `data-id="${o.id}"`, L = o.disposisi || [];
  const hapus = `<span class="sk-bhy"><button data-act="prHapus" data-k="${tab}" ${d}>Hapus</button></span>`;
  const orang = rapat ? [...(o.hadir || []).map(s => `<span>${UI.foto(Hitung.sdm(s), 28)}${esc(nm(s))}</span>`), ...(o.tamu || []).map(n => `<span><i>${ikon('sdm', 'kecil')}</i>${esc(n)}<small>tamu</small></span>`)] : [];
  const daftar = (j, L) => (L || []).length ? `<section class="kartu skp"><h3>${j}</h3><ol class="sr-ol">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>` : '';
  const data = rapat ? dlSurat([['Tanggal', fmtTgl(o.tanggal, 1)], ['Waktu', o.waktu], ['Tempat', o.tempat], ['Pemimpin rapat', o.pimpin ? nm(o.pimpin) : '']])
    : dlSurat([['Dari', o.pihak], ['Sifat', o.sifat], ['Tanggal surat', o.tanggal && fmtTgl(o.tanggal, 1)], ['Diterima', o.tgl_terima && fmtTgl(o.tgl_terima, 1)]]);
  const aksi = rapat ? `<a class="btn emas" href="#/rapat/${o.id}/${o.status === 'sah' || o.status === 'ajukan' ? 'sah' : (o.agenda || []).length && o.tanggal <= iso(hariIni()) ? 'tulis' : 'siap'}">Buka ruang rapat</a>${(o.hasil || []).length || (o.p || []).length ? `<a class="btn sek" href="#/persuratan/notulen/${o.id}">${ikon('cetak', 'kecil')} Notulen</a>` : ''}<a class="btn sek" href="#/persuratan/hadir/${o.id}">Daftar hadir</a><button class="btn sek" data-act="rpUndangan" ${d}>Buat undangan</button><button class="btn sek" data-act="rpSK" ${d}>Buat SK</button>${o.status === 'sah' && !Store.penuh ? '' : hapus}`
    : `<button class="btn emas" data-act="srDisposisi" ${d}>${ikon('plus', 'kecil')} Disposisi</button><button class="btn sek" data-act="srBalas" ${d}>Buat balasan</button>${L.length ? '' : `<button class="btn sek" data-act="srBeres" ${d}>${o.selesai ? 'Buka lagi' : 'Tandai selesai'}</button>`}${/^https?:\/\//i.test(o.tautan || '') ? `<a class="btn sek" href="${esc(o.tautan)}" target="_blank" rel="noopener">Buka berkas</a>` : ''}<button class="btn sek" data-act="srMasuk" ${d}>Ubah</button>${hapus}`;
  const isi = rapat ? `${daftar('Agenda', o.agenda)}${daftar('Hasil rapat', o.hasil)}<section class="kartu skp"><h3>Peserta<span>${orang.length ? orang.length + ' orang' : 'Belum diisi'}</span></h3><div class="sr-org">${orang.join('')}</div></section>`
    : `${o.isi ? `<section class="kartu skp"><h3>Ringkasan isi</h3><p class="sr-isi">${esc(o.isi)}</p></section>` : ''}<section class="kartu skp"><h3>Disposisi<span>${L.length ? `${L.filter(x => x.selesai).length} dari ${L.length} selesai` : 'Belum ada'}</span></h3>${L.map(x => `<article class="sr-dis ${x.selesai ? 'ok' : lewatDisposisi(x) ? 'lewat' : ''}">${UI.foto(Hitung.sdm(x.sdm), 34)}<div><b>${esc(nm(x.sdm))}</b><p>${esc(x.instruksi)}</p><small>${x.selesai ? 'Selesai ' + fmtTgl(x.selesai, 1) : x.batas ? (lewatDisposisi(x) ? 'Lewat batas ' : 'Batas ') + fmtTgl(x.batas, 1) : 'Tanpa batas waktu'}</small></div>
      <span class="sr-tb"><button class="btn kecil ${x.selesai ? 'sek' : ''}" data-act="srDisSelesai" ${d} data-x="${x.id}">${x.selesai ? 'Buka lagi' : 'Selesai'}</button><a class="ib" target="_blank" rel="noopener" aria-label="Kirim lewat WhatsApp" href="${esc(waUrl((Hitung.sdm(x.sdm) || {}).hp, teksDisposisi(o, x)))}">${ikon('wa')}</a><button class="ib bahaya" data-act="srDisHapus" ${d} data-x="${x.id}" aria-label="Hapus disposisi">${ikon('tutup')}</button></span></article>`).join('')}</section>`;
  const judul = rapat ? o.nama : halSurat(o), kelas = { ok: 'terbit', bahaya: 'batal', info: 'arsip' }[st[1]] || 'draf';
  return { judul, menu: 'persuratan', html: `${kopNaskah('#/persuratan/' + tab, TAB_SURAT[tab][0], rapat ? hariTgl(o.tanggal) : o.nomor || 'Belum bernomor', judul, st[0], kelas, data, aksi)}<div class="pr-isi">${isi}</div>${UI.jejakUbah(o)}` };
}
const teksDisposisi = (s, x) => `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nDisposisi surat dari ${s.pihak}\nPerihal: ${s.perihal}\n\nMohon: ${x.instruksi}${x.batas ? `\nBatas waktu: ${hariTgl(x.batas)}` : ''}\n\nJazakumullahu khairan.\nSekretariat Dayah Ruhul Qur'ani`;

/* ---------------- simpan ---------------- */
async function prSimpan(kol, o, pesan, log) {
  try { await Store.put(kol, o); } catch (e) { UI.toast('Gagal menyimpan: ' + (e.message || e), 'bahaya'); return false; }
  if (log) await Store.log(log, kol === 'rapat' ? o.nama : halSurat(o));
  UI.toast(pesan); return true;
}
const prBuka = (tab, id) => { const h = '#/persuratan/' + (id ? (tab === 'keluar' ? 'lihat' : tab) + '/' + id : tab); if (location.hash === h) App.segarkan(); else location.hash = h; App.lencana(); };
const suratId = el => D.surat.find(x => x.id === el.dataset.id), rapatId = el => D.rapat.find(x => x.id === el.dataset.id);

Aksi.srMasuk = async el => {
  const s = suratId(el);
  const v = await UI.form(s ? 'Ubah surat masuk' : 'Catat surat masuk', [
    { k: 'pihak', t: 'Dari (pengirim)', wajib: 1, lebar: 'penuh', ph: 'contoh: Kemenag Kabupaten Aceh Barat' }, { k: 'perihal', t: 'Perihal', wajib: 1, lebar: 'penuh' },
    { k: 'nomor', t: 'Nomor surat pengirim' }, { k: 'sifat', t: 'Sifat', tipe: 'pilih', opsi: SIFAT_SURAT }, { k: 'tanggal', t: 'Tanggal surat', tipe: 'tanggal' }, { k: 'tgl_terima', t: 'Tanggal diterima', tipe: 'tanggal', wajib: 1 },
    { k: 'isi', t: 'Ringkasan isi', tipe: 'area', baris: 2 }, { k: 'tautan', t: 'Tautan foto/berkas', tipe: 'url', lebar: 'penuh', bantu: 'Boleh kosong. Contoh: tautan Google Drive.' }],
    s || { sifat: 'Biasa', tgl_terima: iso(hariIni()) }, { lebar: 'lebar' });
  if (!v) return; const o = { disposisi: [], ...(s || {}), ...v, arah: 'masuk' };
  if (await prSimpan('surat', o, 'Surat masuk tersimpan', s ? '' : 'Catat surat masuk')) prBuka('masuk', o.id);
};
Aksi.srDisposisi = async el => {
  const s = suratId(el);
  const v = await UI.form('Disposisi: ' + esc(s.perihal), [{ k: 'sdm', t: 'Diteruskan kepada', tipe: 'multi', opsi: UI.opsiSDM(), wajib: 1 }, { k: 'instruksi', t: 'Instruksi', tipe: 'area', baris: 2, wajib: 1, }, { k: 'batas', t: 'Batas waktu', tipe: 'tanggal' }], { instruksi: 'Untuk ditindaklanjuti' }, { simpan: 'Teruskan', lebar: 'lebar' });
  if (!v) return; const o = { ...s, selesai: '', disposisi: [...(s.disposisi || []), ...v.sdm.map(sdm => ({ id: uid('d'), sdm, instruksi: v.instruksi, batas: v.batas, selesai: '' }))] };
  if (await prSimpan('surat', o, `Diteruskan ke ${v.sdm.length} orang`, 'Disposisi surat')) prBuka('masuk', o.id);
};
const ubahDis = async (el, f, pesan) => { const s = suratId(el), o = { ...s, disposisi: f(s.disposisi || [], el.dataset.x) }; if (await prSimpan('surat', o, pesan)) prBuka('masuk', o.id); };
Aksi.srDisSelesai = el => ubahDis(el, (L, id) => L.map(x => x.id === id ? { ...x, selesai: x.selesai ? '' : iso(hariIni()) } : x), 'Disposisi diperbarui');
Aksi.srDisHapus = async el => { if (await UI.konfirmasi('Hapus disposisi', 'Disposisi ini akan dihapus dari surat.', 'Hapus', 1)) return ubahDis(el, (L, id) => L.filter(x => x.id !== id), 'Disposisi dihapus'); };
Aksi.srBeres = async el => { const s = suratId(el), o = { ...s, selesai: s.selesai ? '' : iso(hariIni()) }; if (await prSimpan('surat', o, o.selesai ? 'Surat ditandai selesai' : 'Surat dibuka lagi')) prBuka('masuk', o.id); };
Aksi.prHapus = async el => {
  const kol = el.dataset.k === 'rapat' ? 'rapat' : 'surat', o = D[kol].find(x => x.id === el.dataset.id), nama = kol === 'rapat' ? o.nama : halSurat(o);
  if (!await UI.konfirmasi(kol === 'rapat' ? 'Hapus rapat' : 'Hapus surat', `<b>${esc(nama)}</b>${o.nomor ? ` (${esc(o.nomor)})` : ''} akan dihapus. Masih bisa dikembalikan dari Tempat sampah selama 30 hari.`, 'Hapus', 1)) return;
  try { await Store.del(kol, o.id); } catch (e) { return UI.toast('Gagal menghapus: ' + (e.message || e), 'bahaya'); }
  await Store.log(kol === 'rapat' ? 'Hapus rapat' : 'Hapus surat', nama); UI.toast('Dihapus'); prBuka(el.dataset.k, null);
};

/* surat keluar */
Aksi.srPilihJenis = () => { UI.modal('Buat surat', `<div class="sr-jenis">${Object.entries(JENIS_SURAT).map(([k, j]) => `<button data-act="srBuat" data-j="${k}" data-x>${ikon(j.ik)}<span><b>${j.t}</b><small>${j.ket}</small></span></button>`).join('')}</div>`); };
async function formKeluar(jenis, awal = {}, s) {
  const J = JENIS_SURAT[jenis];
  const v = await UI.form(s ? 'Ubah ' + J.t.toLowerCase() : J.t, [...J.f(), { k: 'tanggal', t: 'Tanggal surat', tipe: 'tanggal', wajib: 1 }, J.bebas ? { k: 'nomor', t: 'Nomor surat', ph: 'contoh: 13.360/YTM-RQ/03/2025', bantu: 'Diketik lengkap. Boleh kosong, nanti tercetak titik-titik.' } : { k: 'urut', t: 'Nomor surat', tipe: 'nomor', id: s ? s.id : '', tanggal: s ? s.tanggal : awal.tanggal },
    { k: 'ttd', t: 'Penanda tangan', tipe: 'pilih', opsi: [['sekjen', 'Sekretaris Jenderal'], ['pimpinan', 'Pimpinan']], lebar: 'penuh' }], { tanggal: iso(hariIni()), ttd: 'sekjen', ...(J.awal ? J.awal() : {}), ...awal, ...(s ? { ...s, urut: Hitung.urutDari(s.nomor) } : {}) }, { lebar: 'lebar' });
  if (!v) return null;
  if (v.sampai && v.sampai < v.mulai) { UI.toast('Tanggal selesai lebih awal dari tanggal mulai, jadi tidak dipakai', 'peringatan'); v.sampai = ''; }
  const { urut, ...isi } = v, nomor = J.bebas ? v.nomor : Hitung.nomorSK(v.tanggal, urut), o = { status: 'draf', ...(s || {}), ...isi, arah: 'keluar', jenis, nomor };
  if (o.status === 'terkirim' && !nomor) o.status = 'draf';
  return await prSimpan('surat', o, 'Surat tersimpan', s ? '' : 'Buat surat keluar') ? o : null;
}
const buatKeluar = async (jenis, awal) => { const o = await formKeluar(jenis, awal); if (o) location.hash = '#/persuratan/lihat/' + o.id; };
Aksi.srBuat = el => buatKeluar(el.dataset.j);
Aksi.srBalas = el => { const s = suratId(el); return buatKeluar('umum', { kepada: [s.pihak], perihal: 'Balasan ' + s.perihal, isi: `Menindaklanjuti surat ${s.pihak}${s.nomor ? ` nomor ${s.nomor}` : ''}${s.tanggal ? ` tanggal ${fmtTgl(s.tanggal)}` : ''} perihal ${s.perihal}, dengan ini kami sampaikan bahwa …` }); };
Aksi.srSalin = el => { const { id, nomor, status, tanggal, diubah, diubah_oleh, contoh, ...isi } = suratId(el); return buatKeluar(isi.jenis, isi); };
Aksi.srUbahKeluar = async el => { const s = suratId(el), o = await formKeluar(s.jenis, {}, s); if (o) prBuka('keluar', o.id); };
Aksi.srKirim = async el => {
  const s = suratId(el); if (s.status !== 'terkirim' && !s.nomor) return UI.toast('Isi nomornya dulu lewat tombol Ubah', 'peringatan');
  const o = { ...s, status: s.status === 'terkirim' ? 'draf' : 'terkirim' }; if (await prSimpan('surat', o, o.status === 'terkirim' ? 'Surat ditandai terkirim' : 'Surat kembali menjadi draf')) prBuka('keluar', o.id);
};

/* rapat */
Aksi.rpUndangan = el => { const r = rapatId(el); return buatKeluar('undangan', { kepada: [...(r.hadir || []).map(nm), ...(r.tamu || [])], acara: r.nama, mulai: r.tanggal, waktu: r.waktu, tempat: r.tempat, isi: (r.agenda || []).length ? 'Agenda: ' + r.agenda.join('; ') + '.' : '' }); };
Aksi.rpSK = async el => { const r = rapatId(el), k = await SKBaru({ memperhatikan: `Berita Acara ${r.nama} Dayah Ruhul Qur'ani tanggal ${fmtTgl(r.tanggal)}` }); UISK.langkah = 1; UI.toast('Dasar rapat sudah terisi di "Memperhatikan"'); location.hash = '#/sk/edit/' + k.id; };

/* ---------------- naskah ---------------- */
const ttdSurat = s => { const P = D.meta.pengaturan, pim = s.ttd === 'pimpinan';
  return `<div class="ttd"><div>${esc(P.kota)}, ${fmtTgl(s.tanggal)}<br>${pim ? esc(P.jabatan_pimpinan) : 'Sekretaris Jenderal'},<div class="sp"></div><b class="garis">${esc(pim ? namaPimpinan() : P.sekjen) || '...................................'}</b></div></div>`; };
const SALAM = `<p><i>Assalamu'alaikum warahmatullahi wabarakatuh.</i></p>`, WASSALAM = `<p><i>Wassalamu'alaikum warahmatullahi wabarakatuh.</i></p>`;
const tabelKV = L => `<table class="kv" style="margin:8px 0 8px 18px;width:auto">${L.filter(x => x[1]).map(([a, b]) => `<tr><td style="width:150px">${a}</td><td>: ${esc(b)}</td></tr>`).join('')}</table>`;
/** pemberitahuan pimpinan: susunan dan huruf mengikuti surat dayah (Arial, tanggal sebaris nomor, tembusan di bawah) */
function pemberitahuanHTML(s) {
  const P = D.meta.pengaturan, pim = s.ttd === 'pimpinan', th = String(s.tanggal || '').split('-'), kecil = t => String(t || '').trim().replace(/^terkait\s+/i, '').replace(/[\s.,:;]+$/, ''), daftar = L => `<ol>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
  const brs = (a, b, c = '') => `<tr><td>${a}</td><td>:</td><td>${b}</td>${c}</tr>`;
  return Cetak.dok(`Pemberitahuan ${s.nomor || 'draf'} · ${s.hal.slice(0, 60)}`, `<section class="hal pbr">${Cetak.kop()}<table class="pbk">${brs('Nomor', s.nomor ? esc(s.nomor) : `........../YTM-RQ/${th[1]}/${th[0]}`, `<td class="pbt">Meulaboh, ${fmtTgl(s.tanggal)}</td>`)}${brs('Sifat', esc(s.sifat || 'Biasa'), '<td></td>')}${brs('Lampiran', esc(s.lampiran || '-'), '<td></td>')}<tr><td>Hal</td><td>:</td><td colspan="2">${esc(s.hal)}</td></tr></table>
    ${SALAM}<p class="pbh">Dengan hormat,</p><p>Berdasarkan hasil pertimbangan Pimpinan terkait ${esc(kecil(s.pertimbangan))}, maka Pimpinan menyampaikan kebijakan sebagai berikut:</p>${daftar(s.butir || [])}${paragraf(s.penutup)}${WASSALAM}
    <div class="ttd"><div>${pim ? 'Pimpinan' : 'Sekretaris Jenderal'},<div class="pbs"></div><b>${esc(pim ? namaPimpinan() : P.sekjen) || '...................................'}</b></div></div>${(s.tembusan || []).length ? `<div class="pbm"><b>Tembusan</b>:${daftar(s.tembusan)}</div>` : ''}</section>`,
    { css: '.pbr{font-family:Arial,"Liberation Sans",Helvetica,sans-serif;font-size:11pt;line-height:1.4}.pbr p{margin:0 0 12px;text-align:justify}.pbr .pbh{margin:0}.pbk{margin:16px 0 14px}.pbk td{padding:1px 0;vertical-align:top}.pbk td:first-child{width:20mm}.pbk td:nth-child(2){width:5mm}.pbk .pbt{width:60mm;text-align:right;white-space:nowrap}.pbr ol{margin:0 0 14px;padding-left:11mm}.pbr li{padding-left:2mm;margin-bottom:2px;text-align:justify}.pbr .ttd{margin-top:20px}.pbs{height:27mm}.pbm{margin-top:24px;font-size:10pt;break-inside:avoid}.pbm ol{margin:4px 0 0}' });
}
function suratHTML(s) {
  if (s.jenis === 'pemberitahuan') return pemberitahuanHTML(s);
  const P = D.meta.pengaturan, no = esc(s.nomor || '……'), o = Hitung.sdm(s.sdm1) || {};
  const judul = t => `<div class="tengah" style="margin:6px 0 16px"><b style="font-size:13.5pt;text-decoration:underline">${t}</b><br>Nomor: ${no}</div>`;
  const kepala = lamp => `<table class="kv" style="width:75%"><tr><td style="width:90px">Nomor</td><td>: ${no}</td></tr><tr><td>Lampiran</td><td>: ${esc(lamp || '-')}</td></tr><tr><td>Hal</td><td>: <b>${esc(halSurat(s))}</b></td></tr></table>
    <p style="margin-top:14px">Kepada Yth.<br>${(s.kepada || []).length > 1 ? `<span style="display:block">${s.kepada.map((x, i) => `${i + 1}. ${esc(x)}`).join('<br>')}</span>` : `<b>${esc((s.kepada || [''])[0])}</b><br>`}di tempat</p>`;
  const org = `Yang bertanda tangan di bawah ini, ${s.ttd === 'pimpinan' ? esc(P.jabatan_pimpinan) : `Sekretaris Jenderal ${esc(P.nama)}`},`;
  const diri = tabelKV([['Nama', o.nama], ['ID RQ', o.idrq], ['Tempat, tanggal lahir', [o.tempat_lahir, o.tgl_lahir && fmtTgl(o.tgl_lahir)].filter(Boolean).join(', ')], ['Tugas', o.tugas_utama]]);
  const isi = {
    undangan: () => `${kepala()}${SALAM}<p style="text-align:justify">Dengan memohon taufik Allah ﷻ, kami mengundang Bapak/Ibu/Ustadz/Ustadzah untuk menghadiri <b>${esc(s.acara)}</b> yang insya Allah dilaksanakan pada:</p>${tabelKV([['Hari, tanggal', hariTgl(s.mulai)], ['Waktu', s.waktu], ['Tempat', s.tempat]])}${paragraf(s.isi)}<p style="text-align:justify">Demikian undangan ini kami sampaikan. Atas perhatian dan kehadirannya, kami ucapkan <i>jazakumullahu khairan</i>.</p>${WASSALAM}`,
    tugas: () => `${judul('SURAT TUGAS')}<p style="text-align:justify">${org} dengan ini menugaskan:</p><table class="tb"><thead><tr><th style="width:7%">No</th><th>Nama</th><th>Tugas di dayah</th></tr></thead><tbody>${(s.sdm || []).map((x, i) => `<tr><td class="tengah">${i + 1}</td><td>${esc(nm(x))}</td><td>${esc((Hitung.sdm(x) || {}).tugas_utama || '')}</td></tr>`).join('')}</tbody></table><p>untuk melaksanakan tugas berikut:</p>${tabelKV([['Keperluan', s.perlu], ['Waktu', rentangTeks(s.mulai, s.sampai)], ['Tempat', s.tempat]])}<p style="text-align:justify">Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.</p>`,
    aktif: () => `${judul('SURAT KETERANGAN AKTIF')}<p>${org} menerangkan bahwa:</p>${diri}<p style="text-align:justify">adalah benar masih aktif berkhidmat di ${esc(P.nama)} sejak ${o.id ? fmtTgl(Hitung.tglMasuk(o)) : '……'} sampai surat ini diterbitkan.</p><p style="text-align:justify">Surat keterangan ini dibuat untuk dipergunakan sebagai ${esc(s.perlu)}.</p>`,
    izin: () => `${judul('SURAT IZIN')}<p>${org} memberikan izin kepada:</p>${diri}<p>untuk meninggalkan tugas dengan keterangan:</p>${tabelKV([['Alasan', s.perlu], ['Waktu', rentangTeks(s.mulai, s.sampai)]])}<p style="text-align:justify">Demikian surat izin ini diberikan untuk dipergunakan sebagaimana mestinya.</p>`,
    edaran: () => `${judul('SURAT EDARAN')}<p class="tengah" style="margin-top:-8px"><b>${esc(s.perihal)}</b></p><p>Kepada Yth. ${esc((s.kepada || []).join(', '))}</p>${SALAM}${paragraf(s.isi)}<p>Demikian edaran ini disampaikan untuk diperhatikan dan dilaksanakan.</p>${WASSALAM}`,
    umum: () => `${kepala(s.lampiran)}${SALAM}${paragraf(s.isi)}<p style="text-align:justify">Demikian surat ini kami sampaikan. Atas perhatiannya, kami ucapkan <i>jazakumullahu khairan</i>.</p>${WASSALAM}`
  }[s.jenis]();
  return Cetak.dok(`${JENIS_SURAT[s.jenis].t} ${s.nomor || 'draf'} · ${keSurat(s).slice(0, 60)}`, `<section class="hal">${Cetak.kop()}${isi}${ttdSurat(s)}</section>`);
}
function rapatHTML(r, mode) {
  const P = D.meta.pengaturan, L = [...(r.hadir || []).map(x => [nm(x), (Hitung.sdm(x) || {}).tugas_utama || '']), ...(r.tamu || []).map(x => [x, 'Tamu'])];
  const kv = tabelKV([['Rapat', r.nama], ['Hari, tanggal', hariTgl(r.tanggal)], ['Waktu', r.waktu], ['Tempat', r.tempat], ['Pemimpin rapat', r.pimpin ? nm(r.pimpin) : '']]), ol = x => `<ol style="margin:4px 0 10px;padding-left:22px">${x.map(y => `<li style="margin-bottom:4px;text-align:justify">${esc(y)}</li>`).join('')}</ol>`;
  const judul = t => `<div class="tengah" style="margin:4px 0 12px"><b style="font-size:13.5pt">${t}</b></div>`;
  const ttd = `<div class="ttd2"><div>Pemimpin rapat,<div class="sp"></div><b class="garis">${r.pimpin ? esc(nm(r.pimpin)) : '...................................'}</b></div><div>${esc(P.kota)}, ${fmtTgl(r.tanggal)}<br>Notulis,<div class="sp"></div><b class="garis">${r.notulis ? esc(nm(r.notulis)) : '...................................'}</b></div></div>`;
  const kosong = mode === 'hadir' ? Math.max(0, 15 - L.length) : 0;
  const isi = mode === 'hadir' ? `${judul('DAFTAR HADIR')}${kv}<table class="tb"><thead><tr><th style="width:6%">No</th><th>Nama</th><th>Jabatan / tugas</th><th style="width:26%">Tanda tangan</th></tr></thead><tbody>${[...L, ...Array(kosong).fill(['', ''])].map(([a, b], i) => `<tr style="height:30px"><td class="tengah">${i + 1}</td><td>${esc(a)}</td><td>${esc(b)}</td><td style="text-align:${i % 2 ? 'center' : 'left'}">${i + 1}.</td></tr>`).join('')}</tbody></table>`
    : `${judul('NOTULEN RAPAT')}${kv}${(r.agenda || []).length ? `<div class="sub">Agenda</div>${ol(r.agenda)}` : ''}<div class="sub">Hasil dan keputusan rapat</div>${ol(r.hasil || [])}<div class="sub">Peserta (${L.length} orang)</div><p style="text-align:justify;margin-top:0">${L.map(x => esc(x[0])).join('; ') || '-'}</p>${ttd}`;
  return Cetak.dok(`${mode === 'hadir' ? 'Daftar hadir' : 'Notulen'} · ${r.nama} ${r.tanggal}`, `<section class="hal">${Cetak.kop()}${isi}</section>`);
}
const kopNaskah = (kembali, teks, kecil, judul, cap, kelas, data, aksi) => `<section class="skv-kop st-${kelas}">${siluetRQ()}<a class="skv-kembali" href="${kembali}">${ikon('kiri', 'kecil')} ${teks}</a><div class="skv-judul"><div><small class="skv-no">${esc(kecil)}</small><h1>${esc(judul)}</h1></div>${cap ? `<span class="skd-cap">${cap}</span>` : ''}</div>${data}<div class="aksi-baris">${aksi}</div></section>`;
const tombolNaskah = `<button class="btn emas" data-act="nkCetak">${ikon('cetak', 'kecil')} Cetak</button><button class="btn" data-act="nkPDF">${ikon('unduh', 'kecil')} Simpan PDF</button>`;
const halNaskah = (judul, kop, jejak, html, nama) => { UISurat.naskah = [html, nama]; return { judul, menu: 'persuratan', html: `${kop}<div class="pratinjau"><iframe id="skFrame" title="Pratinjau"></iframe></div>${jejak}`, setelah: () => { const f = $('#skFrame'); if (f) Cetak.paskan(f, html, 1); } }; };
Aksi.nkCetak = () => Cetak.buka(UISurat.naskah[0], true);
Aksi.nkPDF = el => Cetak.simpanPDF(UISurat.naskah[0], UISurat.naskah[1], el);
function srLihat(id) {
  const s = D.surat.find(x => x.id === id && x.arah === 'keluar'); if (!s) return { html: UI.kosong('Surat tidak ditemukan.') };
  const st = statusSurat(s), d = `data-id="${s.id}"`;
  return halNaskah(halSurat(s), kopNaskah('#/persuratan/keluar', 'Surat keluar', s.nomor || 'Belum bernomor', halSurat(s), st[0], s.status === 'terkirim' ? 'terbit' : 'draf', dlSurat([['Jenis', JENIS_SURAT[s.jenis].t], ['Tanggal', fmtTgl(s.tanggal, 1)], ['Kepada / nama', keSurat(s)], ['Penanda tangan', s.ttd === 'pimpinan' ? 'Pimpinan' : 'Sekretaris Jenderal']]), `${tombolNaskah}<button class="btn sek" data-act="srUbahKeluar" ${d}>Ubah</button><button class="btn sek" data-act="srKirim" ${d}>${s.status === 'terkirim' ? 'Jadikan draf' : 'Tandai terkirim'}</button><button class="btn sek" data-act="srSalin" ${d}>Salin</button><span class="sk-bhy"><button data-act="prHapus" data-k="keluar" ${d}>Hapus</button></span>`),
    UI.jejakUbah(s), suratHTML(s), `${JENIS_SURAT[s.jenis].t} ${s.nomor || 'draf'} ${keSurat(s).slice(0, 50)}`);
}
function rpLihat(id, mode) {
  const r = D.rapat.find(x => x.id === id); if (!r) return { html: UI.kosong('Rapat tidak ditemukan.') };
  return halNaskah(r.nama, kopNaskah('#/persuratan/rapat/' + r.id, 'Kembali ke rapat', mode === 'hadir' ? 'Daftar hadir' : 'Notulen rapat', r.nama, '', 'terbit', dlSurat([['Tanggal', fmtTgl(r.tanggal, 1)], ['Waktu', r.waktu], ['Tempat', r.tempat], ['Peserta', `${(r.hadir || []).length + (r.tamu || []).length} orang`]]), tombolNaskah + (mode === 'hadir' ? '' : `<a class="btn sek" href="#/rapat/${r.id}/${r.status === 'sah' ? 'sah' : 'tulis'}">Buka ruang rapat</a>`)),
    UI.jejakUbah(r), mode !== 'hadir' && r.p ? notulenHTML(r) : rapatHTML(r, mode), `${mode === 'hadir' ? 'Daftar hadir' : 'Notulen'} ${r.nama} ${r.tanggal}`);
}
Aksi.srBuku = async el => {
  const arah = el.dataset.k, semua = isiTab(arah), thn = [...new Set(semua.map(s => tglDaftar(arah, s).slice(0, 4)).filter(Boolean))].sort().reverse();
  const v = thn.length > 1 ? await UI.form('Cetak buku agenda', [{ k: 'th', t: 'Tahun', tipe: 'pilih', opsi: thn, lebar: 'penuh' }], { th: thn[0] }, { simpan: 'Buka' }) : { th: thn[0] }; if (!v) return;
  const L = semua.filter(s => tglDaftar(arah, s).startsWith(v.th)).sort((a, b) => tglDaftar(arah, a).localeCompare(tglDaftar(arah, b))), m = arah === 'masuk';
  Cetak.buka(Cetak.dok(`Buku agenda surat ${arah} ${v.th}`, `<section class="hal lamp">${Cetak.kop()}<div class="tengah" style="margin-bottom:10px"><b style="font-size:13pt">BUKU AGENDA SURAT ${arah.toUpperCase()}</b><br>Tahun ${v.th}</div>
    <table class="tb"><thead><tr><th style="width:5%">No</th><th>${m ? 'Diterima' : 'Tanggal'}</th><th>Nomor surat</th>${m ? '<th>Tanggal surat</th>' : '<th>Jenis</th>'}<th>${m ? 'Dari' : 'Kepada / nama'}</th><th>Perihal</th><th>${m ? 'Disposisi' : 'Status'}</th></tr></thead><tbody>
    ${L.map((s, i) => `<tr><td class="tengah">${i + 1}</td><td>${fmtTgl(tglDaftar(arah, s), 1)}</td><td>${esc(s.nomor || '-')}</td><td>${m ? (s.tanggal ? fmtTgl(s.tanggal, 1) : '-') : JENIS_SURAT[s.jenis].t}</td><td>${esc(keSurat(s))}</td><td>${esc(halSurat(s))}</td><td>${m ? (s.disposisi || []).map(x => esc(nm(x.sdm))).join(', ') || '-' : statusSurat(s)[0]}</td></tr>`).join('')}</tbody></table>${Cetak.ttdSekjen()}</section>`));
};

/* ---------------- kabari panitia SK lewat WhatsApp ---------------- */
Aksi.skWA = el => {
  const k = D.sk.find(x => x.id === el.dataset.id), L = (k.susunan || []).flatMap(r => (r.sdm || []).map(s => [Hitung.sdm(s), r])).filter(x => x[0]);
  UI.modal('Kabari panitia', `<p class="small muted">Tekan nama untuk membuka WhatsApp dengan pesan yang sudah terisi. Pesan baru terkirim setelah Anda menekan kirim di WhatsApp.</p><div class="sr-wa">${L.map(([s, r]) => {
    const t = `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nYth. ${s.nama}\n\nBerdasarkan SK Nomor ${k.nomor}, Ustadz/Ustadzah ditetapkan sebagai *${r.jabatan}* pada kepanitiaan *${k.nama}*${k.tgl_acara ? `, yang insya Allah dilaksanakan pada ${hariTgl(k.tgl_acara)}` : ''}.${(r.jobdesk || []).length ? `\n\nTugas:\n${r.jobdesk.map(x => '- ' + x).join('\n')}` : ''}\n\nJazakumullahu khairan.\nSekretariat Dayah Ruhul Qur'ani`;
    return `<a href="${esc(waUrl(s.hp, t))}" target="_blank" rel="noopener">${UI.foto(s, 36)}<span><b>${esc(s.nama)}</b><small>${esc(r.jabatan)}${s.hp ? '' : ' · nomor HP belum diisi, pilih kontak sendiri'}</small></span>${ikon('wa')}</a>`; }).join('') || '<p>Belum ada ustadz/ah dalam susunan.</p>'}</div>`);
};

/* ---------------- kirim SK ke grup acara ----------------
   Di HP: PDF dan kalimat dibagikan bersama lewat menu berbagi. Di laptop: PDF terunduh, WhatsApp terbuka dengan kalimatnya. */
const KABAR_SK = { umum: 'Pengumuman', ingat: 'Pengingat', ubah: 'Perubahan susunan', akhir: 'Ucapan terima kasih' };
function teksGrup(k, jenis) {
  const kg = D.kegiatan.find(g => g.sk_id === k.id || g.id === k.kegiatan_id) || {}, mulai = kg.tanggal || k.tgl_acara, selesai = kg.selesai || mulai;
  const kapan = mulai ? hariTgl(mulai) + (selesai > mulai ? ` s.d. ${hariTgl(selesai)}` : '') : '', tempat = kg.tempat ? ` di ${kg.tempat}` : '';
  const inti = (k.susunan || []).filter(r => /^(ketua|sekretaris|bendahara)/i.test(r.jabatan || '')).map(r => [r.jabatan, [...(r.sdm || []).map(nm), ...(r.luar || []), ...(r.santri || [])].join(', ')]).filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`).join('\n');
  const sisa = mulai ? Math.round((tgl(mulai) - tgl(iso(hariIni()))) / 864e5) : null, lagi = sisa === 0 ? 'hari ini' : sisa === 1 ? 'besok' : sisa > 1 ? `${sisa} hari lagi` : '';
  const isi = {
    umum: `Alhamdulillah, SK kepanitiaan telah terbit dengan Nomor ${k.nomor}.${kapan ? ` Acara insya Allah dilaksanakan pada ${kapan}${tempat}.` : ''}${inti ? `\n\n${inti}` : ''}\n\nSusunan lengkap dan tugas setiap bagian ada pada SK terlampir. Mohon dibaca dan dijalankan dengan penuh amanah.`,
    ingat: `Mengingatkan kembali bahwa acara insya Allah dilaksanakan ${lagi ? `*${lagi}*` : 'dalam waktu dekat'}${kapan ? `, ${kapan}${tempat}` : ''}.\n\nMohon setiap bagian memeriksa kembali persiapannya sesuai tugas pada SK Nomor ${k.nomor}, dan segera menyampaikan kepada ketua panitia bila ada kendala.`,
    ubah: `Terdapat perubahan pada susunan panitia. Susunan yang berlaku adalah yang tercantum pada SK Nomor ${k.nomor} terlampir.${inti ? `\n\n${inti}` : ''}\n\nMohon diperiksa kembali nama dan tugas masing-masing.`,
    akhir: `Alhamdulillah, acara telah selesai dilaksanakan. Kami mengucapkan terima kasih atas khidmat seluruh panitia. Semoga Allah menerimanya sebagai amal saleh.\n\nMohon setiap bagian menyerahkan laporan dan dokumentasi kepada sekretaris panitia.`
  }[jenis];
  return `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nYth. Ustadz/Ustadzah panitia\n*${k.nama}*\n\n${isi}\n\nJazakumullahu khairan.\nSekretariat Jenderal Dayah Ruhul Qur'ani`;
}
Aksi.skGrup = el => {
  const k = D.sk.find(x => x.id === el.dataset.id), kg = D.kegiatan.find(g => g.sk_id === k.id || g.id === k.kegiatan_id) || {}, kini = iso(hariIni());
  const acara = kg.tanggal || k.tgl_acara, pekan = iso(new Date(+hariIni() + 7 * 864e5)), nama = `SK ${k.nomor} ${k.nama}`.replace(/[\\/:*?"<>|]/g, '-').trim() + '.pdf';
  let jenis = !acara ? 'umum' : (kg.selesai || acara) < kini ? 'akhir' : acara <= pekan ? 'ingat' : 'umum', pdf = null, m;
  const teks = {}, pakai = () => jenis !== 'akhir' && $('#grLampir', m).checked, bagi = f => matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] });
  UI.modal('Kirim ke grup', `<div class="gr-j" role="group" aria-label="Jenis pesan">${Object.entries(KABAR_SK).map(([j, t]) => `<button type="button" data-gr="${j}">${t}</button>`).join('')}</div>
    <label class="fld penuh"><span>Isi pesan, boleh diubah</span><textarea id="grTeks" rows="13"></textarea></label>
    <label class="gr-l" id="grL"><input type="checkbox" id="grLampir" checked><span>${ikon('sk')}</span><div><b>Lampirkan PDF SK</b><small id="grPdf">Menyiapkan PDF</small></div></label>`,
    { lebar: 'lebar', tombol: [{ t: 'Salin pesan', kelas: 'sek', aksi: async () => { await navigator.clipboard.writeText($('#grTeks', m).value); UI.toast('Pesan disalin'); return false; } }, { t: 'Pilih grup WhatsApp', aksi: async () => {
      const isi = $('#grTeks', m).value.trim(); if (!isi) { UI.toast('Pesan masih kosong', 'peringatan'); return false; }
      if (pakai() && !pdf) { UI.toast('PDF belum siap. Tunggu sebentar atau lepas lampirannya.', 'peringatan'); return false; }
      if (pakai() && bagi(pdf)) { // salinan pesan disiapkan karena sebagian WhatsApp hanya menerima berkasnya
        navigator.clipboard?.writeText(isi).catch(() => { });
        try { await navigator.share({ files: [pdf], text: isi }); } catch (e) { if (e.name === 'AbortError') return false; throw e; }
        UI.toast('Bila pesannya tidak ikut, tempel saja: sudah tersalin'); return true;
      }
      window.open('https://wa.me/?text=' + encodeURIComponent(isi), '_blank', 'noopener');
      if (pakai()) { UI.unduh(nama, pdf, 'application/pdf'); UI.toast('PDF terunduh. Lampirkan di grup setelah pesan terkirim.'); }
      return true;
    } }] });
  m = $$('.modal-bg').pop();
  const pasang = j => { jenis = j; $('#grTeks', m).value = teks[j] ?? teksGrup(k, j); $$('[data-gr]', m).forEach(b => b.setAttribute('aria-pressed', b.dataset.gr === j)); $('#grL', m).hidden = j === 'akhir'; };
  $$('[data-gr]', m).forEach(b => b.onclick = () => pasang(b.dataset.gr)); $('#grTeks', m).oninput = e => { teks[jenis] = e.target.value; }; pasang(jenis);
  Cetak.pdf(Cetak.skHTML(k)).then(b => { pdf = new File([b], nama, { type: 'application/pdf' }); $('#grPdf', m).textContent = `Siap, ${Math.max(1, Math.round(b.size / 1024))} KB`; })
    .catch(e => { $('#grPdf', m).textContent = 'PDF gagal dibuat. Pesan tetap bisa dikirim tanpa lampiran.'; $('#grLampir', m).checked = false; console.warn('PDF', e); });
};
