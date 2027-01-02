/* Pencarian semua menu (Ctrl+K) dan Tempat sampah. */

/* ---------------- pencarian ---------------- */
const Cari = {
  /** kumpulkan semua yang bisa dicari: [kelompok, ikon, daftar { judul, ket, teks, ke, siap }] */
  sumber() {
    const ada = L => (L || []).map(id => nm(id));
    const orangSK = k => (k.susunan || []).flatMap(r => [...ada(r.sdm), ...(r.luar || []), ...(r.santri || [])].map(n => [n, r.jabatan]));
    const keHari = t => () => { const d = tgl(t); UIKal.bulan = `${d.getFullYear()}-${d.getMonth()}`; UIKal.pilih = t; };
    return [
      ['Menu', 'dashboard', [...MENU.flatMap(([, it]) => it).map(([k, t]) => ({ judul: t, ke: '#/' + k, ik: k })),
        ...[['Peta Mandat', 'dashboard/peta', 'pemetaan'], ['Bagan Jabatan', 'dashboard/peta/bagan', 'sdm'], ['Kesiapan Amanah', 'dashboard/kesiapan', 'dashboard'], ['Surat keluar', 'persuratan/keluar', 'persuratan'], ['Rapat', 'persuratan/rapat', 'persuratan'], ['Tahun Ajaran', 'tahun', 'tahun'], ['Tempat sampah', 'sampah', 'pengaturan']].map(([judul, k, ik]) => ({ judul, ke: '#/' + k, ik }))]],
      ['SDM', 'sdm', D.sdm.map(s => ({ judul: s.nama, ket: [s.tugas_utama, s.aktif === false ? 'sudah keluar' : ''].filter(Boolean).join(', '), teks: [s.idrq, s.hp, s.status], ke: '#/profil/' + s.id, sdm: s }))],
      ['SK Kepanitiaan', 'sk', D.sk.map(k => ({ judul: k.nama || '(tanpa nama)', ket: [k.nomor || 'Belum bernomor', STATUS_SK[k.status][0]].join(', '), orang: orangSK(k), ke: '#/sk/lihat/' + k.id, urut: k.tgl_tetap }))],
      ['Surat', 'persuratan', D.surat.map(s => ({ judul: halSurat(s), ket: [s.arah === 'masuk' ? 'Dari ' + (keSurat(s) || '–') : 'Kepada ' + (keSurat(s) || '–'), s.nomor].filter(Boolean).join(', '), orang: (s.disposisi || []).map(x => [nm(x.sdm), 'disposisi']), teks: [s.isi], ke: `#/persuratan/${s.arah === 'masuk' ? 'masuk' : 'lihat'}/${s.id}`, urut: s.tgl_terima || s.tanggal }))],
      ['Rapat', 'sdm', D.rapat.map(r => ({ judul: r.nama, ket: [r.tanggal && fmtTgl(r.tanggal, 1), r.tempat].filter(Boolean).join(', '), orang: ada(r.hadir).map(n => [n, 'peserta']), teks: [...(r.agenda || []), ...(r.hasil || [])], ke: '#/persuratan/rapat/' + r.id, urut: r.tanggal }))],
      ['Kalender', 'kalender', D.kegiatan.map(k => ({ judul: k.nama, ket: k.tanggal ? fmtTgl(k.tanggal, 1) : 'Tanpa tanggal', teks: [k.tempat, k.ket], ke: '#/kalender', siap: k.tanggal && keHari(k.tanggal), urut: k.tanggal }))],
      ['Tugas tambahan', 'pemetaan', D.tugas.map(t => ({ judul: t.nama, ket: nm(t.sdm), ke: '#/profil/' + t.sdm }))],
      ['Lomba', 'lpp', D.lomba.map(l => ({ judul: l.nama, ket: l.hasil || '', orang: ada(l.pembina).map(n => [n, 'pembina']), ke: '#/lpp/lomba', urut: l.tanggal }))]
    ];
  },
  tandai(t, kata) {
    if (!kata.length) return esc(t);
    const re = new RegExp('(' + kata.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'ig');
    return String(t).split(re).map((x, i) => i % 2 ? `<mark>${esc(x)}</mark>` : esc(x)).join('');
  },
  hasil(q) {
    const kata = q.trim().toLowerCase().split(/\s+/).filter(Boolean), cocok = t => { t = String(t || '').toLowerCase(); return kata.every(k => t.includes(k)); };
    if (!kata.length) return [['Menu', this._s[0][2].slice(0, 10).map(o => ({ ...o, i: o.ik })), 0]];
    return this._s.map(([j, ik, L]) => {
      const m = L.map(o => {
        const orang = (o.orang || []).find(([n]) => cocok(n));
        const nilai = cocok(o.judul) ? (o.judul.toLowerCase().startsWith(kata[0]) ? 3 : 2) : orang || cocok([o.judul, o.ket, ...(o.teks || []), ...(o.orang || []).map(x => x[0])].join(' ')) ? 1 : 0;
        return nilai && { ...o, i: o.ik || ik, nilai, ket: orang && nilai === 1 ? `${orang[0]}: ${orang[1]}` : o.ket };
      }).filter(Boolean).sort((a, b) => b.nilai - a.nilai || String(b.urut || '').localeCompare(String(a.urut || '')));
      return [j, m.slice(0, 6), m.length - 6];
    }).filter(x => x[1].length);
  },
  buka() {
    if ($('.cr-bg')) return;
    this._s = this.sumber();
    const m = document.createElement('div'); m.className = 'modal-bg cr-bg';
    m.innerHTML = `<div class="cr" role="dialog" aria-modal="true" aria-label="Cari di semua menu"><div class="cr-h">${ikon('cari')}<input type="search" id="crIsi" placeholder="Cari nama, SK, surat, rapat…" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="crHasil" aria-label="Cari di semua menu"><button class="ib" data-x aria-label="Tutup">${ikon('tutup')}</button></div><div class="cr-l" id="crHasil" role="listbox"></div></div>`;
    document.body.appendChild(m); document.body.classList.add('ada-modal');
    const isi = $('#crIsi', m), kotak = $('#crHasil', m); let L = [], n = 0;
    const tutup = () => { m.classList.add('pergi'); setTimeout(() => { m.remove(); if (!$('.modal-bg')) document.body.classList.remove('ada-modal'); }, 200); };
    const pilih = k => { const b = $$('.cr-b', kotak); if (!b.length) return; n = (k + b.length) % b.length; b.forEach((x, i) => x.setAttribute('aria-selected', i === n)); isi.setAttribute('aria-activedescendant', 'cr' + n); b[n].scrollIntoView({ block: 'nearest' }); };
    const gambar = () => {
      const kata = isi.value.trim().split(/\s+/).filter(Boolean), h = this.hasil(isi.value); L = h.flatMap(x => x[1]); let i = 0;
      kotak.innerHTML = h.map(([j, m, sisa]) => `<div class="cr-g" role="group" aria-label="${j}"><h4>${j}</h4>${m.map(o => `<a class="cr-b" role="option" id="cr${i}" data-n="${i++}" href="${o.ke}" tabindex="-1">${o.sdm ? UI.foto(o.sdm, 34) : `<i>${ikon(o.i)}</i>`}<span><b>${this.tandai(o.judul, kata)}</b>${o.ket ? `<small>${this.tandai(o.ket, kata)}</small>` : ''}</span></a>`).join('')}${sisa > 0 ? `<p>${sisa} lagi. Tambahkan kata supaya lebih tepat.</p>` : ''}</div>`).join('') || `<div class="cr-0"><b>Tidak ditemukan</b><span>Coba sebagian nama saja, atau nomor suratnya.</span></div>`;
      kotak.scrollTop = 0; pilih(0);
    };
    const masuk = k => { const o = L[k]; if (!o) return; if (o.siap) o.siap(); tutup(); if (location.hash === o.ke) App.route(); else location.hash = o.ke; };
    isi.addEventListener('input', gambar);
    m.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pilih(n + (e.key === 'ArrowDown' ? 1 : -1)); }
      else if (e.key === 'Enter' && e.target === isi) { e.preventDefault(); masuk(n); }
      else if (e.key === 'Tab') { e.preventDefault(); isi.focus(); }
    });
    m.addEventListener('click', e => {
      if (e.target === m || e.target.closest('[data-x]')) return tutup();
      const b = e.target.closest('.cr-b'); if (b) { e.preventDefault(); masuk(+b.dataset.n); }
    });
    gambar(); isi.focus();
  }
};
Aksi.bukaCari = () => Cari.buka();
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k' && Store.siap && $('#isi')) { e.preventDefault(); if (!$('.modal-bg') && !$('.tur')) Cari.buka(); } });

/* ---------------- tempat sampah ---------------- */
const NAMA_KOL = { unit: 'Unit', sdm: 'SDM', pendidikan: 'Pendidikan', tugas: 'Tugas tambahan', piket: 'Piket', riwayat: 'Riwayat', roster: 'Jadwal mengajar', halaqah: 'Halaqah', cabang: 'Cabang LPP', musyrif: 'Pengasuhan', bu: 'Badan usaha', kegiatan: 'Kegiatan', sk: 'SK', prestasi: 'Prestasi', lomba: 'Lomba', usulan: 'Usulan amanah', arsip: 'Arsip semester', surat: 'Surat', rapat: 'Rapat', peringatan: 'Surat peringatan' };
const UTAMA_KOL = ['sdm', 'lomba', 'sk', 'kegiatan', 'surat', 'rapat', 'peringatan'];
/** nama yang ditampilkan di tempat sampah (dibuat saat dihapus, selagi datanya masih lengkap) */
function judulSampah(kol, o) {
  const orang = o.sdm || o.guru, s = kol === 'surat' ? halSurat(o) : kol === 'peringatan' ? judulSP(o) : o.nama || o.kegiatan || o.jabatan || o.mapel || o.jenjang || o.lembaga || NAMA_KOL[kol] || kol;
  return orang && kol !== 'sdm' && !Array.isArray(orang) ? `${s} (${nm(orang)})` : String(s);
}
/** isi sampah dikelompokkan per sekali hapus */
function grupSampah() {
  const G = new Map(); D.sampah.forEach(x => { const k = x.grup || x.id; if (!G.has(k)) G.set(k, []); G.get(k).push(x); });
  return [...G].map(([id, L]) => {
    const hapus = L.filter(x => !x.ubah), u = UTAMA_KOL.map(k => hapus.find(x => x.kol === k)).find(Boolean) || hapus[0] || L[0];
    return { id, L, u, n: hapus.length, waktu: L.map(x => x.dihapus).sort().pop(), sisa: Math.max(0, Math.ceil(HARI_SAMPAH - (Date.now() - new Date(L[0].dihapus)) / 864e5)) };
  }).sort((a, b) => b.waktu.localeCompare(a.waktu));
}
Hal.sampah = () => {
  const G = grupSampah();
  return { judul: 'Tempat sampah', menu: 'pengaturan', html: `${UI.hero('Tempat sampah', `Data terhapus disimpan ${HARI_SAMPAH} hari`, { ayat: 'sk', aksi: G.length ? `<button class="btn sek" data-act="sampahKosongkan">${ikon('tutup', 'kecil')} Kosongkan</button>` : '' })}
    <section class="kartu smp">${G.map(g => { const jenis = NAMA_KOL[g.u.kol] || g.u.kol, banyak = g.n > 1 && !UTAMA_KOL.includes(g.u.kol);
      return `<article class="smp-b"><i>${ikon({ sdm: 'sdm', sk: 'sk', surat: 'persuratan', rapat: 'persuratan', kegiatan: 'kalender', lomba: 'lpp', prestasi: 'lpp' }[g.u.kol] || 'pemetaan')}</i>
        <div><b>${esc(banyak ? `${g.n} data ${jenis}` : g.u.judul)}</b><p>${banyak ? esc(g.u.judul) + ' dan lainnya' : jenis + (g.n > 1 ? `, bersama ${g.n - 1} data terkait` : '')}</p><small>Dihapus ${esc(g.u.oleh || '–')}, ${new Date(g.waktu).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}. <span class="${g.sisa <= 5 ? 'bahaya-t' : ''}">Sisa ${g.sisa} hari</span></small></div>
        <span class="smp-t"><button class="btn kecil" data-act="sampahPulih" data-id="${g.id}">Kembalikan</button><button class="btn kecil sek bahaya" data-act="sampahBuang" data-id="${g.id}">Hapus</button></span></article>`; }).join('')
      || UI.kosong('Tempat sampah kosong', '', { ket: `Data yang dihapus akan muncul di sini dan bisa dikembalikan selama ${HARI_SAMPAH} hari.` })}</section>` };
};
Aksi.sampahPulih = async el => {
  const g = grupSampah().find(x => x.id === el.dataset.id); if (!g) return App.segarkan();
  const hapus = g.L.filter(x => !x.ubah), ada = new Set(hapus.filter(x => x.kol === 'sdm').map(x => x.data.id));
  const yatim = hapus.find(x => MILIK_SDM[x.kol] && x.data[MILIK_SDM[x.kol]] && !ada.has(x.data[MILIK_SDM[x.kol]]) && !Hitung.sdm(x.data[MILIK_SDM[x.kol]]));
  if (yatim) return UI.toast('Kembalikan dulu data SDM pemiliknya', 'peringatan');
  try { hapus.forEach(x => Store.jaga(x.kol, x.data)); } catch (e) { return UI.toast(e.message, 'peringatan'); }
  let lewat = 0;
  const kols = [...new Set(hapus.map(x => x.kol))].sort((a, b) => (b === 'sdm') - (a === 'sdm'));
  try {
    for (const kol of kols) {
      const L = hapus.filter(x => x.kol === kol && !D[kol].some(o => o.id === x.data.id)).map(x => PEM_KOL.includes(kol) ? { ...x.data, sem: x.data.sem || SEM_AWAL } : { ...x.data });
      if (L.length) await Store.putMany(kol, L);
      for (const o of L) {
        if (kol === 'lomba') await sinkronPrestasiLomba(o);
        if (kol === 'sk') { const kg = D.kegiatan.find(k => k.id === o.kegiatan_id && !k.sk_id); if (kg) await Store.put('kegiatan', { ...kg, sk_id: o.id }); }
      }
    }
    // catatan lain yang ikut berubah saat penghapusan: dikembalikan hanya bila belum diubah lagi sesudahnya
    for (const x of g.L.filter(x => x.ubah)) { const o = D[x.kol].find(o => o.id === x.data.id); if (o && o.diubah === x.cap) await Store.put(x.kol, { ...x.data }); else lewat++; }
    await Store.delMany('sampah', g.L.map(x => x.id));
  } catch (e) { UI.toast('Belum semuanya kembali: ' + (e.message || e), 'bahaya'); return App.segarkan(); }
  await Store.log('Kembalikan dari sampah', g.u.judul);
  UI.toast(lewat ? `Dikembalikan. ${lewat} data terkait sudah diubah, periksa lagi` : 'Data dikembalikan', lewat ? 'peringatan' : 'ok'); App.segarkan(); App.lencana();
};
Aksi.sampahBuang = async el => {
  const g = grupSampah().find(x => x.id === el.dataset.id); if (!g) return App.segarkan();
  if (!await UI.konfirmasi('Hapus selamanya', `<b>${esc(g.u.judul)}</b> tidak akan bisa dikembalikan lagi.`, 'Hapus selamanya', 1)) return;
  await Store.delMany('sampah', g.L.map(x => x.id)); await Store.log('Hapus selamanya', g.u.judul); App.segarkan();
};
Aksi.sampahKosongkan = async () => {
  const n = grupSampah().length;
  if (!await UI.konfirmasi('Kosongkan tempat sampah', `Semua isi (${n}) dihapus selamanya dan tidak bisa dikembalikan lagi.`, 'Kosongkan', 1)) return;
  await Store.delMany('sampah', D.sampah.map(x => x.id)); await Store.log('Kosongkan tempat sampah', `${n} penghapusan`); App.segarkan();
};
