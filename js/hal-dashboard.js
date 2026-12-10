/* Dashboard: Ringkasan · Peta Mandat · Kesiapan Amanah */
const UIPeta = { gol: '', urut: 'tinggi', tingkat: '' };
const UIKes = { label: '', gol: '' };

Hal.dashboard = (tab) => {
  if (tab) UIState.tabDash = tab;
  const t = UIState.tabDash;
  const tabs = [['ringkasan', 'Ringkasan'], ['peta', 'Peta Mandat'], ['kesiapan', 'Kesiapan Amanah']];
  const isi = t === 'peta' ? petaMandat() : t === 'kesiapan' ? kesiapanAmanah() : ringkasan();
  return { judul: 'Dashboard', menu: 'dashboard', html: `<div class="tabs" role="tablist">${tabs.map(([k, n]) => `<a role="tab" href="#/dashboard/${k}" aria-selected="${k === t}">${n}</a>`).join('')}</div>${isi.html}`, setelah: isi.setelah };
};

function sapaan() {
  const jam = new Date().getHours();
  const waktu = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam';
  let hijri = '';
  try { hijri = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).replace(/ H$/, '') + ' H'; } catch (e) { }
  return `<section class="sapa anim"><span class="sapa-foto" aria-hidden="true"></span><div class="sapa-isi">
    <div><span class="eyebrow">${waktu}</span><h1>Assalamu'alaikum, ${esc(D.meta.pengaturan.sekjen || 'Sekjen')}</h1><p>Sekretaris Jenderal · ${Hitung.semester().nama}${D.meta.pengaturan.sekjen ? '' : ` · <a href="#/pengaturan" class="sapa-isi-nama">Isi nama Sekjen ›</a>`}</p></div>
    <div class="sapa-info"><b id="jam" class="jam">--.--</b><span>${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><span class="hijri">${hijri}</span><span id="cuaca" class="cuaca">Memuat cuaca…</span></div>
  </div>${UI.ayatHero(AYAT_DASH[UIState.ayatIdx], { ganti: true })}</section>`;
}
function jalankanJam() {
  const f = () => { const j = $('#jam'); if (!j) return clearInterval(App._jam); const d = new Date(); j.textContent = `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`; };
  clearInterval(App._jam); f(); App._jam = setInterval(f, 15000);
  muatCuaca();
}
async function muatCuaca() {
  const el = $('#cuaca'); if (!el) return;
  const KODE = { 0: 'Cerah', 1: 'Cerah berawan', 2: 'Berawan sebagian', 3: 'Berawan', 45: 'Berkabut', 48: 'Berkabut', 51: 'Gerimis', 53: 'Gerimis', 55: 'Gerimis lebat', 61: 'Hujan ringan', 63: 'Hujan', 65: 'Hujan lebat', 80: 'Hujan lokal', 81: 'Hujan lokal', 82: 'Hujan deras', 95: 'Badai petir', 96: 'Badai petir', 99: 'Badai petir' };
  try {
    let c = null; try { c = JSON.parse(sessionStorage.getItem('rq-cuaca') || 'null'); } catch (e) { }
    if (!c || Date.now() - c.t > 30 * 60e3) {
      const { lat, lon, nama } = Store.cfg.CUACA || { lat: 4.1363, lon: 96.1285, nama: 'Meulaboh' };
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=Asia%2FJakarta`);
      const j = await r.json(); c = { t: Date.now(), suhu: Math.round(j.current.temperature_2m), kode: j.current.weather_code, nama };
      try { sessionStorage.setItem('rq-cuaca', JSON.stringify(c)); } catch (e) { }
    }
    el.textContent = `${c.nama} · ${c.suhu}°C · ${KODE[c.kode] || 'Berawan'}`;
  } catch (e) { el.textContent = 'Cuaca tidak tersedia'; }
}

function ringkasan() {
  const aktif = Hitung.aktif(), M = Hitung.semuaMandat();
  const kes = {}; aktif.forEach(s => kes[s.id] = Hitung.kesiapan(s.id));
  const nonMusim = aktif.filter(s => s.status !== 'Musiman');
  const siap = nonMusim.filter(s => kes[s.id].skor >= 5);
  const pari = aktif.filter(s => M[s.id].tingkat === 'A');
  const prat = aktif.filter(s => M[s.id].tingkat === 'E' && !M[s.id].jamKerjaTetap);
  const top = aktif.slice().sort((a, b) => M[b.id].total - M[a.id].total).slice(0, 7);
  const maks = Math.max(...top.map(s => M[s.id].total), 1);
  const kandidat = nonMusim.filter(s => kes[s.id].skor >= 4).sort((a, b) => kes[b.id].skor - kes[a.id].skor || M[b.id].total - M[a.id].total).slice(0, 6);
  const tren = aktif.map(s => ({ s, t: Hitung.tren(s.id) }));
  const naik = tren.filter(x => x.t.arah === 'naik').sort((a, b) => b.t.persen - a.t.persen).slice(0, 5);
  const turun = tren.filter(x => x.t.arah === 'turun').sort((a, b) => a.t.persen - b.t.persen).slice(0, 5);
  const usulan = D.usulan.filter(u => ['diusulkan', 'disetujui', 'ditunda'].includes(u.status));
  const pengingat = Hitung.pengingat();
  const barisTren = ({ s, t }) => `<a class="tren-b" href="#/profil/${s.id}">${UI.foto(s, 32)}<span class="tb-n">${esc(s.nama)}<small>${M[s.id].tingkat} · ${bulat(M[s.id].total)} setara jam</small></span>${UI.spark(Hitung.seriSemester(s.id, 6).map(x => x.v ? x.v.total : null), { warna: t.arah === 'naik' ? 'var(--ok)' : 'var(--bad)' })}<b class="${t.arah}">${t.persen > 0 ? '+' : ''}${t.persen}%</b></a>`;
  const golHit = Object.keys(GOLONGAN).map(g => [g, aktif.filter(s => s.golongan === g)]);
  const html = `${sapaan()}
  ${pengingat.length ? `<div class="pengingat anim">${pengingat.slice(0, 5).map(p => `<a href="${p.go}" class="pg pg-${p.jenis}">${esc(p.t)}</a>`).join('')}</div>` : ''}
  <div class="statgrid">
    <a class="stat anim" href="#/sdm"><span>SDM aktif</span><b>${aktif.length}</b><small>${D.sdm.length - aktif.length} keluar/mutasi tersimpan</small></a>
    <a class="stat anim ok" href="#/dashboard/kesiapan"><span>Siap diamanahkan</span><b>${siap.length}</b><small>skor kesiapan 5/5</small></a>
    <a class="stat anim emas" href="#/dashboard/peta"><span>Predikat mandat A</span><b>${pari.length}</b><small>≥ ${Hitung.A.batas.a} setara jam/bulan</small></a>
    <a class="stat anim info" href="#/dashboard/peta"><span>Predikat mandat E</span><b>${prat.length}</b><small>&lt; ${Hitung.A.batas.d} setara jam/bulan</small></a>
  </div>
  <div class="grid2">
    <section class="kartu anim"><div class="kartu-h"><h2>Mandat tertinggi</h2><a class="lnk" href="#/dashboard/peta">Peta Mandat ›</a></div>
      ${top.map(s => `<a class="pm-b mini" href="#/profil/${s.id}"><span class="pm-n">${esc(s.nama)}</span>${UI.batang(M[s.id], maks)}<span class="pm-v">${bulat(M[s.id].total)}</span></a>`).join('')}${UI.legenda()}</section>
    <section class="kartu anim"><div class="kartu-h"><h2>Kandidat amanah</h2><a class="lnk" href="#/dashboard/kesiapan">Semua ›</a></div>
      ${kandidat.length ? kandidat.map(s => { const k = kes[s.id]; return `<div class="kand">${UI.foto(s, 42)}<div class="kand-i"><a href="#/profil/${s.id}" class="nmlink">${esc(s.nama)}</a>
        <small>${UI.pil(s.status)} ${UI.pil(k.label, k.kelas)}</small><small class="muted">${esc(k.saran[0] || '')}</small></div><button class="btn kecil" data-act="usulkan" data-id="${s.id}">Usulkan</button></div>`; }).join('') : UI.kosong('Belum ada kandidat dengan skor ≥ 4.')}</section>
  </div>
  <div class="grid2">
    <section class="kartu anim"><div class="kartu-h"><h2>Perkembangan mandat</h2><small class="muted">dibanding rata-rata 2 semester sebelumnya</small></div>
      <h3 class="sub ok">Meningkat</h3>${naik.length ? naik.map(barisTren).join('') : '<p class="muted small">Tidak ada.</p>'}
      <h3 class="sub bahaya">Menurun</h3>${turun.length ? turun.map(barisTren).join('') : '<p class="muted small">Tidak ada.</p>'}</section>
    <section class="kartu anim"><div class="kartu-h"><h2>Usulan amanah berjalan</h2><a class="lnk" href="#/laporan">Daftar surat ›</a></div>
      ${usulan.length ? usulan.map(u => `<div class="usl"><div><a class="nmlink" href="#/profil/${u.sdm}">${esc(nm(u.sdm))}</a><small>${esc(u.jenis)} · ${esc(u.amanah)}</small></div>${statusUsulan(u)}<button class="ib" data-act="kelolaUsulan" data-id="${u.id}" aria-label="Kelola">${ikon('kanan')}</button></div>`).join('') : UI.kosong('Belum ada usulan amanah berjalan.')}
      <h3 class="sub">Komposisi SDM</h3>
      <div class="komp">${golHit.map(([g, l]) => `<div class="komp-b"><span>${GOLONGAN[g].nama}</span><div class="komp-bar">${STATUS_SDM.map((st, i) => { const n = l.filter(s => s.status === st).length; return n ? `<i class="st${i}" style="flex:${n}" title="${st}: ${n}">${n}</i>` : ''; }).join('')}</div><b>${l.length}</b></div>`).join('')}</div>
      <div class="legenda">${STATUS_SDM.map((s, i) => `<span><i class="st${i}"></i>${s}</span>`).join('')}</div></section>
  </div>`;
  return { html, setelah: jalankanJam };
}

function statusUsulan(u) {
  const m = { diusulkan: ['Diusulkan ke Pimpinan', 'info'], disetujui: ['Disetujui', 'ok'], ditunda: ['Ditunda', 'peringatan'], selesai: ['Selesai (SK terbit)', 'ok'] }[u.status] || [u.status, ''];
  return UI.pil(m[0], m[1]);
}

/* ---------------- Peta Mandat ---------------- */
function petaMandat() {
  const M = Hitung.semuaMandat(), A = Hitung.A;
  let list = Hitung.aktif().filter(s => !UIPeta.gol || s.golongan === UIPeta.gol);
  const hitungTk = {}; TINGKAT.forEach(t => hitungTk[t] = list.filter(s => !M[s.id].jamKerjaTetap && M[s.id].tingkat === t).length);
  const jkt = list.filter(s => M[s.id].jamKerjaTetap);
  if (UIPeta.tingkat === 'jkt') list = jkt; else if (UIPeta.tingkat) list = list.filter(s => !M[s.id].jamKerjaTetap && M[s.id].tingkat === UIPeta.tingkat);
  else list = list.filter(s => !M[s.id].jamKerjaTetap).concat(jkt);
  const trenC = {}; list.forEach(s => trenC[s.id] = Hitung.tren(s.id));
  const urut = { tinggi: (a, b) => M[b.id].total - M[a.id].total, naik: (a, b) => trenC[b.id].persen - trenC[a.id].persen, rendah: (a, b) => M[a.id].total - M[b.id].total, nama: (a, b) => a.nama.localeCompare(b.nama) }[UIPeta.urut];
  list.sort((a, b) => (M[a.id].jamKerjaTetap - M[b.id].jamKerjaTetap) || urut(a, b));
  const maks = Math.max(1, ...list.map(s => M[s.id].total));
  const kini = Hitung.semester(), ars = Hitung.arsip(kini.key);
  const rumusNama = { a: '(a) Total: jadwal + amanah', b: '(b) Dua angka terpisah: JP & Amanah', c: `(c) Bobot jabatan diperbesar ×${A.faktor_c}` };
  const html = `${UI.hero('Peta Mandat', `Seberapa besar mandat yang dipegang setiap SDM per bulan (setara jam). ${kini.nama}.`, { eyebrow: 'Dashboard', ayat: 'peta',
      aksi: `<button class="btn emas" data-act="arsipSemester">${ikon('kunci', 'kecil')} ${ars && ars.terkunci ? 'Semester terkunci' : 'Arsipkan & kunci semester'}</button><button class="btn sek" data-act="unduhRekap">${ikon('unduh', 'kecil')} Unduh rekap</button>` })}
  <div class="tkgrid">${TINGKAT.slice().reverse().map(t => `<button class="tkk tkk-${t.toLowerCase()} ${UIPeta.tingkat === t ? 'on' : ''}" data-act="petaTingkat" data-t="${t}"><span>Predikat ${t}</span><b>${hitungTk[t]}</b><small>${KET_PREDIKAT[t]} · ${Hitung.rentang(t)}</small></button>`).join('')}
    <button class="tkk tkk-jkt ${UIPeta.tingkat === 'jkt' ? 'on' : ''}" data-act="petaTingkat" data-t="jkt"><span>Jam kerja tetap</span><b>${jkt.length}</b><small>dibandingkan terpisah</small></button></div>
  <div class="saring">
    <select data-ubah="petaGol" aria-label="Golongan"><option value="">Semua golongan</option>${Object.entries(GOLONGAN).map(([k, g]) => `<option value="${k}" ${UIPeta.gol === k ? 'selected' : ''}>${g.nama}</option>`).join('')}</select>
    <select data-ubah="petaUrut" aria-label="Urutkan">${[['tinggi', 'Mandat tertinggi'], ['naik', 'Paling meningkat'], ['rendah', 'Mandat terendah'], ['nama', 'Nama A–Z']].map(([k, t]) => `<option value="${k}" ${UIPeta.urut === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
    <button class="btn sek kecil" data-act="aturMandat">Atur bobot & batas</button>
  </div>
  <div class="banner info small"><b>Rumus aktif: ${rumusNama[A.rumus]}</b> · <span class="tunda">[Belum diputuskan]</span> rumus final menunggu keputusan Sekjen.</div>
  <section class="kartu">${UI.legenda()}
    <div class="pm-list">${list.map(s => { const m = M[s.id], tr = trenC[s.id];
      return `<div class="pm-b" data-act="rincianMandat" data-id="${s.id}" role="button" tabindex="0">${UI.foto(s, 34)}<span class="pm-n"><b>${esc(s.nama)}</b><small>${GOLONGAN[s.golongan]?.nama || ''} · ${s.status}</small></span>
        ${m.jamKerjaTetap ? `<div class="pm-jkt">Jam kerja tetap <span class="tunda">[cara ukur belum diputuskan]</span>${m.total ? ` · amanah ${bulat(m.total)}` : ''}</div>` : UI.batang(m, maks)}
        <span class="pm-sp">${UI.spark(Hitung.seriSemester(s.id, 6).map(x => x.v ? x.v.total : null))}<small class="${tr.arah}">${tr.arah === 'baru' ? 'baru' : (tr.persen > 0 ? '+' : '') + tr.persen + '%'}</small></span>
        <span class="pm-v">${A.rumus === 'b' ? `<b>${bulat(m.jpBulan)}</b><small>JP/bln</small><b>${bulat(m.amanah)}</b><small>amanah</small>` : `<b>${bulat(m.total)}</b><small>setara jam</small>`}</span>
        ${m.jamKerjaTetap ? UI.pil('Jam kerja tetap', 'info') : UI.tingkat(m.tingkat)}</div>`; }).join('') || UI.kosong('Tidak ada SDM pada saringan ini.')}</div></section>`;
  return { html };
}
Aksi.petaGol = el => { UIPeta.gol = el.value; App.segarkan(); };
Aksi.petaUrut = el => { UIPeta.urut = el.value; App.segarkan(); };
Aksi.petaTingkat = el => { UIPeta.tingkat = UIPeta.tingkat === el.dataset.t ? '' : el.dataset.t; App.segarkan(); };

Aksi.rincianMandat = el => {
  const s = Hitung.sdm(el.dataset.id), m = Hitung.mandat(s.id);
  UI.modal(`Rincian mandat · ${esc(s.nama)}`, `<div class="rinc-h">${UI.tingkat(m.tingkat)} <b>${bulat(m.total, 1)}</b> setara jam/bulan · JP ${bulat(m.jpBulan)}/bulan</div>${UI.batang(m, m.total)}${UI.legenda()}
    ${tabelRincian(m)}<p><a class="btn sek" href="#/profil/${s.id}" data-x>Buka profil lengkap</a></p>`, { lebar: 'lebar' });
};
function tabelRincian(m) {
  return `<div class="tabel-wrap"><table class="tabel"><thead><tr><th>Tugas</th><th>Keterangan</th><th class="ka">Setara jam</th></tr></thead><tbody>
    ${m.rows.map(r => `<tr><td><i class="dot" style="background:${KAT[r.kat].warna}"></i>${esc(r.tugas)}</td><td class="small">${esc(r.ket)}</td><td class="ka">${bulat(r.jam, 1)}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">Belum ada tugas tercatat.</td></tr>'}
    </tbody><tfoot><tr><th colspan="2">Total mandat per bulan</th><th class="ka">${bulat(m.total, 1)}</th></tr></tfoot></table></div>`;
}

Aksi.aturMandat = async () => {
  const A = JSON.parse(JSON.stringify(Hitung.A)), B = A.bobot;
  const f = [
    { t: '<b>Bobot setara jam per bulan</b>', tipe: 'info' },
    { k: 'kepala', t: 'Kepala unit', tipe: 'angka' }, { k: 'tambahan', t: 'Tiap tugas tambahan', tipe: 'angka' }, { k: 'binaan', t: 'Tiap kamar/kelas binaan', tipe: 'angka' },
    { k: 'pj_bu', t: 'PJ Badan Usaha', tipe: 'angka' }, { k: 'petugas_bu', t: 'Petugas Badan Usaha', tipe: 'angka' }, { k: 'piket', t: 'Tiap hari piket/pekan', tipe: 'angka' },
    { k: 'ketua', t: 'Ketua panitia (per kegiatan)', tipe: 'angka' }, { k: 'koord', t: 'Koordinator/PJ/sekretaris/bendahara', tipe: 'angka' }, { k: 'anggota', t: 'Anggota panitia', tipe: 'angka' },
    { k: 'bagi_panitia', t: 'Panitia dibagi (bulan)', tipe: 'angka' },
    { t: '<b>Batas predikat mandat</b> (setara jam/bulan; di bawah D = predikat E)', tipe: 'info' },
    { k: 'a', t: 'Predikat A mulai', tipe: 'angka' }, { k: 'b', t: 'Predikat B mulai', tipe: 'angka' }, { k: 'c', t: 'Predikat C mulai', tipe: 'angka' }, { k: 'd', t: 'Predikat D mulai', tipe: 'angka' },
    { t: '<b>Rumus</b> <span class="tunda">[Belum diputuskan]</span>', tipe: 'info' },
    { k: 'rumus', t: 'Opsi rumus', tipe: 'pilih', opsi: [['a', '(a) Total jadwal + amanah'], ['b', '(b) Dua angka: JP & Amanah'], ['c', '(c) Bobot jabatan diperbesar']], lebar: 'penuh' },
    { k: 'faktor_c', t: 'Faktor pengali opsi (c)', tipe: 'angka' }
  ];
  const v = await UI.form('Aturan mandat', f, { ...B, bagi_panitia: A.bagi_panitia, ...A.batas, rumus: A.rumus, faktor_c: A.faktor_c }, { lebar: 'lebar' });
  if (!v) return;
  Object.keys(B).forEach(k => A.bobot[k] = +v[k] || 0);
  ['a', 'b', 'c', 'd'].forEach(k => A.batas[k] = +v[k] || 0);
  if (!(A.batas.a > A.batas.b && A.batas.b > A.batas.c && A.batas.c > A.batas.d)) return UI.toast('Batas harus berurutan: A > B > C > D', 'peringatan');
  A.bagi_panitia = +v.bagi_panitia || 6; A.rumus = v.rumus; A.faktor_c = +v.faktor_c || 1.5;
  await Store.putMeta('aturan', A); await Store.log('Ubah aturan mandat', `rumus ${A.rumus}, batas A ${A.batas.a} / B ${A.batas.b} / C ${A.batas.c} / D ${A.batas.d}`);
  UI.toast('Aturan mandat disimpan'); App.segarkan();
};

Aksi.arsipSemester = async () => {
  const sm = Hitung.semester(), ada = Hitung.arsip(sm.key);
  if (ada && ada.terkunci) {
    const alasan = await UI.tanya('Buka kunci arsip ' + sm.nama, 'Arsip sudah terkunci. Tulis alasan membuka kunci (wajib, dicatat di log):');
    if (!alasan) return;
    await Store.put('arsip', { ...ada, terkunci: false, alasan_buka: alasan, dibuka: new Date().toISOString() });
    await Store.log('Buka kunci arsip', `${sm.nama}: ${alasan}`); UI.toast('Kunci arsip dibuka'); return App.segarkan();
  }
  if (!await UI.konfirmasi('Arsipkan & kunci semester', `Mandat seluruh SDM aktif untuk <b>${sm.nama}</b> akan disimpan dan dikunci. Setelah terkunci arsip tidak dapat ditimpa.`, 'Arsipkan & kunci')) return;
  const data = {};
  Hitung.aktif().forEach(s => { const m = Hitung.mandat(s.id);
    data[s.id] = { total: bulat(m.total, 1), jp: Math.round(m.jpBulan * 6), jadwal: bulat(m.per.jadwal, 1), jabatan: bulat(m.per.jabatan, 1), binaan: bulat(m.per.asrama, 1), panitia: bulat(m.per.panitia, 1), piket: bulat(m.per.piket, 1), tingkat: m.tingkat, amanah: m.rows.filter(r => r.kat !== 'jadwal').map(r => r.tugas) }; });
  await Store.put('arsip', { id: sm.key, sem: sm.nama, terkunci: true, tanggal: iso(hariIni()), data });
  await Store.log('Arsipkan semester', sm.nama); UI.toast('Semester diarsipkan & dikunci'); App.segarkan();
};
Aksi.unduhRekap = () => Cetak.rekapMandat();

/* ---------------- Kesiapan Amanah ---------------- */
function kesiapanAmanah() {
  const M = Hitung.semuaMandat(), A = Hitung.A;
  let list = Hitung.aktif().filter(s => s.status !== 'Musiman' && (!UIKes.gol || s.golongan === UIKes.gol));
  const K = {}; list.forEach(s => K[s.id] = Hitung.kesiapan(s.id));
  const lab = ['Siap diamanahkan', 'Hampir siap', 'Berkembang', 'Perlu waktu'];
  const n = {}; lab.forEach(l => n[l] = list.filter(s => K[s.id].label === l).length);
  if (UIKes.label) list = list.filter(s => K[s.id].label === UIKes.label);
  list.sort((a, b) => K[b.id].skor - K[a.id].skor || M[b.id].total - M[a.id].total);
  const html = `${UI.hero('Kesiapan Amanah', 'Siapa yang layak naik status, diberi tugas tambahan, atau jabatan. Tenaga musiman tidak ditampilkan.', { eyebrow: 'Dashboard', ayat: 'kesiapan',
      aksi: `<button class="btn sek" data-act="aturSyarat">Atur syarat</button>` })}
  <div class="tkgrid">${lab.map((l, i) => `<button class="tkk ks${i} ${UIKes.label === l ? 'on' : ''}" data-act="kesLabel" data-t="${l}"><span>${l}</span><b>${n[l]}</b><small>${['skor 5/5', 'skor 4', 'skor 3', 'skor ≤ 2'][i]}</small></button>`).join('')}</div>
  <div class="saring"><select data-ubah="kesGol"><option value="">Semua golongan</option>${Object.entries(GOLONGAN).map(([k, g]) => `<option value="${k}" ${UIKes.gol === k ? 'selected' : ''}>${g.nama}</option>`).join('')}</select>
    <span class="small muted">Syarat: khidmat ≥ ${A.syarat.khidmat} th · min. ${A.syarat.pendidikan} · predikat mandat ≥ ${A.syarat.tingkat} · pernah amanah · prestasi. <span class="tunda">[Jenjang pangkat resmi belum diputuskan]</span></span></div>
  <div class="kes-list">${list.map(s => { const k = K[s.id];
    return `<article class="kes anim">${UI.cincin(k.skor, 58)}<div class="kes-i"><div class="kes-t"><a class="nmlink" href="#/profil/${s.id}">${esc(s.nama)}</a> ${UI.pil(k.label, k.kelas)}</div>
      <small class="muted">${esc(s.tugas_utama || '')} · ${s.status} · ${M[s.id].jamKerjaTetap ? 'Jam kerja tetap' : M[s.id].tingkat}</small>
      <div class="syarat">${k.syarat.map(x => `<span class="sy ${x.ok ? 'ok' : ''}" title="${esc(x.ket)}">${x.ok ? '✓' : '–'} ${esc(x.t)}</span>`).join('')}</div>
      ${k.saran.length ? `<ul class="saran">${k.saran.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
      <button class="btn kecil" data-act="usulkan" data-id="${s.id}">Usulkan</button></article>`; }).join('') || UI.kosong('Tidak ada SDM pada saringan ini.')}</div>`;
  return { html };
}
Aksi.kesLabel = el => { UIKes.label = UIKes.label === el.dataset.t ? '' : el.dataset.t; App.segarkan(); };
Aksi.kesGol = el => { UIKes.gol = el.value; App.segarkan(); };
Aksi.aturSyarat = async () => {
  const A = JSON.parse(JSON.stringify(Hitung.A));
  const v = await UI.form('Syarat kesiapan amanah', [
    { k: 'khidmat', t: 'Masa khidmat minimal (tahun)', tipe: 'angka' }, { k: 'pendidikan', t: 'Pendidikan minimal', tipe: 'pilih', opsi: JENJANG },
    { k: 'tingkat', t: 'Predikat mandat minimal', tipe: 'pilih', opsi: TINGKAT.slice().reverse().map(t => [t, `${t} · ${KET_PREDIKAT[t]}`]) }], A.syarat);
  if (!v) return; A.syarat = { khidmat: +v.khidmat || 0, pendidikan: v.pendidikan, tingkat: v.tingkat };
  await Store.putMeta('aturan', A); await Store.log('Ubah syarat kesiapan', JSON.stringify(A.syarat)); UI.toast('Syarat disimpan'); App.segarkan();
};

/* ---------------- Usulan amanah ---------------- */
const JENIS_USULAN = ['Naik status menjadi SDM Tetap', 'Tugas tambahan', 'Jabatan struktural', 'Pelimpahan/pemindahan tugas'];
Aksi.usulkan = async el => {
  const s = Hitung.sdm(el.dataset.id), k = Hitung.kesiapan(s.id);
  const v = await UI.form(`Usulkan amanah · ${esc(s.nama)}`, [
    { t: `Skor kesiapan <b>${k.skor}/5</b> (${k.label}). ${k.saran.map(esc).join(' · ')}`, tipe: 'info' },
    { k: 'jenis', t: 'Jenis usulan', tipe: 'pilih', opsi: JENIS_USULAN, wajib: 1, lebar: 'penuh', nilai: s.status === 'Tidak Tetap' ? JENIS_USULAN[0] : JENIS_USULAN[1] },
    { k: 'amanah', t: 'Amanah yang diusulkan', wajib: 1, lebar: 'penuh', ph: 'contoh: Waka Kesiswaan MA' },
    { k: 'alasan', t: 'Alasan Sekjen', tipe: 'area', wajib: 1 }, { k: 'tanggal', t: 'Tanggal usulan', tipe: 'tanggal', nilai: iso(hariIni()) }]);
  if (!v) return;
  const u = { sdm: s.id, ...v, status: 'diusulkan', nomor: Hitung.nomorUsulan(v.tanggal), syarat: k.syarat.map(x => ({ t: x.t, ok: x.ok, ket: x.ket })), skor: k.skor, riwayat: [{ t: new Date().toISOString(), s: 'diusulkan' }] };
  await Store.put('usulan', u); await Store.log('Usulan amanah', `${s.nama}: ${v.amanah}`);
  UI.toast('Usulan tersimpan · ' + u.nomor); App.segarkan();
  if (await UI.konfirmasi('Cetak surat usulan?', `Surat Usulan Amanah nomor <b>${u.nomor}</b> siap dicetak untuk diserahkan ke Pimpinan.`, 'Cetak sekarang')) Cetak.usulan(u.id);
};
Aksi.kelolaUsulan = async el => {
  const u = D.usulan.find(x => x.id === el.dataset.id);
  const v = await UI.modal(`Usulan · ${esc(nm(u.sdm))}`, `<p><b>${esc(u.jenis)}</b>: ${esc(u.amanah)}<br><small class="muted">${u.nomor || ''} · ${fmtTgl(u.tanggal)}</small></p><p>${esc(u.alasan)}</p><p>Status sekarang: ${statusUsulan(u)}</p>`,
    { tombol: [{ t: 'Cetak surat', kelas: 'sek', nilai: 'cetak' }, { t: 'Ditunda', kelas: 'sek', nilai: 'ditunda' }, { t: 'Disetujui', kelas: 'sek', nilai: 'disetujui' }, { t: 'Selesai (SK terbit)', nilai: 'selesai' }] });
  if (!v) return; if (v === 'cetak') return Cetak.usulan(u.id);
  u.status = v; (u.riwayat = u.riwayat || []).push({ t: new Date().toISOString(), s: v });
  if (v === 'selesai') {
    const s = Hitung.sdm(u.sdm);
    if (u.jenis === JENIS_USULAN[0] && s.status !== 'Tetap' && await UI.konfirmasi('Ubah status SDM', `Ubah status ${esc(s.nama)} menjadi <b>SDM Tetap</b> sekarang?`, 'Ubah status')) {
      const no = await UI.tanya('Nomor SK pengangkatan', 'Nomor SK (boleh kosong):', { wajib: false, area: false });
      s.status = 'Tetap'; (s.status_riwayat = s.status_riwayat || []).push({ tanggal: iso(hariIni()), status: 'Tetap', no_sk: no || '', ket: 'Dari usulan ' + (u.nomor || '') });
      await Store.put('sdm', s); await Store.log('Ubah status SDM', `${s.nama} → Tetap`);
    }
  }
  await simpan('usulan', u, 'Status usulan diperbarui', ['Status usulan', `${nm(u.sdm)}: ${v}`]);
};
