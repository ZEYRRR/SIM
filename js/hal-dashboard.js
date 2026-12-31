/* Dashboard: Ringkasan · Peta Mandat · Kesiapan Amanah */
const UIPeta = { gol: '', tingkat: '', kat: '', bag: 'jp', sem: '' };
const UIKes = { label: '', gol: '' };

Hal.dashboard = (tab, bag) => {
  if (tab) UIState.tabDash = tab;
  const t = UIState.tabDash;
  const tabs = [['ringkasan', 'Ringkasan'], ['peta', 'Peta Mandat'], ['kesiapan', 'Kesiapan Amanah']];
  const isi = t === 'peta' ? petaMandat(bag) : t === 'kesiapan' ? kesiapanAmanah() : ringkasan();
  const bar = `<div class="tabs" role="tablist">${tabs.map(([k, n]) => `<a role="tab" href="#/dashboard/${k}" aria-selected="${k === t}">${n}</a>`).join('')}</div>`;
  // kepala halaman selalu paling atas, disusul tab dashboard
  let kepala = ''; const badan = isi.html.replace(/<section class="rqh[\s\S]*?<\/section>/, x => { kepala = x; return ''; });
  return { judul: 'Dashboard', menu: 'dashboard', html: `${kepala}${bar}${badan}`, setelah: isi.setelah };
};

function sapaan() {
  let hijri = '';
  try { hijri = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).replace(/ H$/, '') + ' H'; } catch (e) { }
  const P = D.meta.pengaturan, nama = Store.petugas ? Store.namaSaya : P.sekjen;
  const jam = new Date().getHours(), waktu = jam < 4 ? 'malam' : jam < 11 ? 'pagi' : jam < 15 ? 'siang' : jam < 18 ? 'sore' : 'malam';
  return UI.hero("Assalamu'alaikum", `Selamat ${waktu}, ${esc(nama || 'Sekretaris Jenderal')} · ${Hitung.semester().nama}${Store.petugas || P.sekjen ? '' : ` <a href="#/pengaturan">Isi nama Sekjen</a>`}
    <small><span id="jam" class="jam">--.--</span> · ${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${hijri ? ' · ' + hijri : ''}<span id="cuaca" class="cuaca">Memuat cuaca…</span></small>`,
    { ayat: AYAT_DASH[UIState.ayatIdx], ganti: true, kelas: 'sapaan waktu-' + waktu });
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

/** Daftar persiapan: tampil selama data dasar belum lengkap, hilang sendiri setelah semuanya terisi. */
function persiapan() {
  const aktif = Hitung.aktif(), kini = Hitung.semester().key, nPem = PEM_KOL.filter(k => Hitung.pem(k, kini).length).length, pend = aktif.filter(s => Hitung.pendidikanTertinggi(s.id)).length;
  const L = [
    ['Identitas Sekjen', D.meta.pengaturan.sekjen ? 'Sudah diisi' : 'Nama belum diisi', !!D.meta.pengaturan.sekjen, '#/pengaturan'],
    ['Data SDM', aktif.length ? `${aktif.length} SDM aktif` : 'Tambah atau impor Excel', aktif.length > 0, '#/sdm'],
    ['Riwayat pendidikan', `${pend} dari ${aktif.length} SDM terisi`, aktif.length > 0 && pend === aktif.length, '#/pendidikan'],
    ['Pemetaan tugas', `${nPem} dari ${PEM_KOL.length} bagian terisi`, nPem === PEM_KOL.length, '#/pemetaan'],
    ['Kalender kegiatan', D.kegiatan.length ? `${D.kegiatan.length} kegiatan` : 'Belum ada kegiatan', D.kegiatan.length > 0, '#/kalender'],
    ['SK kepanitiaan', D.sk.length ? `${D.sk.length} SK` : 'Belum ada SK', D.sk.length > 0, '#/sk']];
  const n = L.filter(x => x[2]).length; if (L.length - n < 2) return '';
  return `<section class="kartu siap-k"><div class="kartu-h"><div><h2>Persiapan data</h2><small class="muted">${n} dari ${L.length} bagian lengkap</small></div><span class="siap-b" role="img" aria-label="${n} dari ${L.length} lengkap"><u style="width:${n / L.length * 100}%"></u></span></div>
    <div class="siap-g">${L.map(([t, k, ok, ke], i) => `<a href="${ke}" class="${ok ? 'beres' : ''}"><i>${ok ? ikon('cek') : i + 1}</i><span><b>${t}</b><small>${k}</small></span></a>`).join('')}</div></section>`;
}
const ikonGerbang = k => `<i class="st-ik" aria-hidden="true">${ikon(k)}</i>`;
Aksi.bukaAgenda = el => { const k = D.kegiatan.find(x => x.id === el.dataset.id), d = tgl(k.tanggal); UIKal.bulan = `${d.getFullYear()}-${d.getMonth()}`; UIKal.pilih = iso(k.tanggal); location.hash = '#/kalender'; };
function ringkasan() {
  const aktif = Hitung.aktif(), M = Hitung.semuaMandat();
  const kes = {}; aktif.forEach(s => kes[s.id] = Hitung.kesiapan(s.id));
  const nonMusim = aktif.filter(s => s.status !== 'Musiman');
  const siap = nonMusim.filter(s => kes[s.id].skor >= 5);
  const pari = aktif.filter(s => M[s.id].tingkat === 'A');
  const pari2 = pari.filter(s => !M[s.id].tanpaJP);
  const draf = D.sk.filter(k => k.status === 'draf');
  const top = aktif.filter(s => !M[s.id].tanpaJP).sort((a, b) => M[b.id].total - M[a.id].total).slice(0, 10);
  const maks = Math.max(...top.map(s => M[s.id].total), 1);
  const kandidat = nonMusim.filter(s => kes[s.id].skor >= 4).sort((a, b) => kes[b.id].skor - kes[a.id].skor || M[b.id].total - M[a.id].total).slice(0, 6);
  const tren = aktif.map(s => ({ s, t: Hitung.tren(s.id) }));
  const naik = tren.filter(x => x.t.arah === 'naik').sort((a, b) => b.t.persen - a.t.persen).slice(0, 5);
  const turun = tren.filter(x => x.t.arah === 'turun').sort((a, b) => a.t.persen - b.t.persen).slice(0, 5);
  const usulan = D.usulan.filter(u => ['diusulkan', 'disetujui', 'ditunda'].includes(u.status));
  const agenda = D.kegiatan.filter(k => tgl(k.selesai || k.tanggal) >= hariIni()).sort((a, b) => a.tanggal.localeCompare(b.tanggal)).slice(0, 3);
  const perhatian = [...draf.map(k => ({ jenis: 'sk', t: `${k.nama || 'Draf SK'}: SK masih draf, menunggu ${skValidasi(k).every(c => c.ok) ? 'penetapan' : 'dilengkapi'}`, go: '#/sk/edit/' + k.id })), ...pengingatSurat(), ...Hitung.pengingat().filter(p => p.jenis !== 'kegiatan')];
  const barisTren = ({ s, t }) => `<a class="tren-b" href="#/profil/${s.id}">${UI.foto(s, 32)}<span class="tb-n">${esc(s.nama)}<small>${M[s.id].tingkat} · ${bulat(M[s.id].total)} JP/bulan</small></span>${UI.spark(Hitung.seriSemester(s.id, 6).map(x => x.v ? x.v.total : null), { warna: t.arah === 'naik' ? 'var(--ok)' : 'var(--bad)' })}<b class="${t.arah}">${t.persen > 0 ? '+' : ''}${t.persen}%</b></a>`;
  const golHit = Object.keys(GOLONGAN).map(g => [g, aktif.filter(s => s.golongan === g)]);
  const html = `${sapaan()}
  <div class="statgrid">
    <a class="stat" href="#/sdm">${ikonGerbang('sdm')}<span>SDM aktif</span><b>${aktif.length}</b><small>${D.sdm.length - aktif.length} keluar atau mutasi</small></a>
    <a class="stat" href="#/dashboard/kesiapan">${ikonGerbang('lpp')}<span>Siap menerima amanah</span><b>${siap.length}</b><small>skor kesiapan 5/5</small></a>
    <a class="stat" href="#/dashboard/peta">${ikonGerbang('pemetaan')}<span>Beban tugas tinggi</span><b>${pari2.length}</b><small>Predikat A, ${Hitung.A.batas_jp.a} JP ke atas</small></a>
    <a class="stat ${draf.length ? "sorot" : ""}" href="#/sk">${ikonGerbang('sk')}<span>SK menunggu penetapan</span><b>${draf.length}</b><small>${esc(draf[0]?.nama || 'Tidak ada draf SK')}</small></a>
  </div>
  ${persiapan()}
  <div class="grid2 dash-agenda">
    <section class="kartu"><div class="kartu-h"><h2>Agenda terdekat</h2><a class="lnk" href="#/kalender">Kalender ›</a></div>
      ${agenda.map(k => { const d = tgl(k.tanggal), hj = hijriah(d), s = Math.round((d - hariIni()) / 864e5), sk = D.sk.find(x => x.id === k.sk_id && x.status !== 'batal');
        return `<button class="ag" data-act="bukaAgenda" data-id="${k.id}"><span class="ag-t"><b>${d.getDate()}</b><small>${BULAN[d.getMonth()].slice(0, 3)}</small></span><span class="grow"><b>${esc(k.nama)}</b><small>${HARI[(d.getDay() + 6) % 7]}${hj.hari ? `, ${hj.hari} ${hj.bulan} ${hj.tahun} H` : ''}</small><small>${sk ? 'SK ' + STATUS_SK[sk.status][0].toLowerCase() : 'Belum ada panitia'}</small></span><em class="${s <= 7 ? 'dekat' : ''}">${s < 0 ? 'Berlangsung' : s === 0 ? 'Hari ini' : s === 1 ? 'Besok' : s + ' hari lagi'}</em></button>`; }).join('') || UI.kosong('Belum ada kegiatan mendatang', '<a class="btn sek kecil" href="#/kalender">Buka kalender</a>', { ikon: 'kalender' })}</section>
    <section class="kartu"><div class="kartu-h"><h2>Perlu perhatian</h2>${perhatian.length ? `<small class="muted">${perhatian.length} hal</small>` : ''}</div>
      ${perhatian.slice(0, 5).map(p => `<a class="ph-b" href="${p.go}"><span class="ph-t ${p.jenis}">${ikon({ sk: 'sk', cadangan: 'unduh', tugas: 'pemetaan', persuratan: 'persuratan' }[p.jenis] || 'kalender')}</span><span class="grow">${esc(p.t)}</span>${ikon('kanan', 'kecil')}</a>`).join('') || '<p class="ph-beres"><b>Semua tertib.</b> Tidak ada hal yang perlu ditindaklanjuti saat ini.</p>'}</section>
  </div>
  <div class="grid2">
    <section class="kartu anim"><div class="kartu-h"><h2>Beban tugas tertinggi</h2><a class="lnk" href="#/dashboard/peta">Peta Mandat ›</a></div>${top.length ? '' : UI.kosong('JP semester ini masih kosong', '<a class="btn sek kecil" href="#/pemetaan">Isi pemetaan tugas</a>', { ikon: 'pemetaan', ket: 'Beban tugas dihitung dari roster, halaqah, dan cabang LPP.' })}
      ${top.map(s => `<a class="pm-b mini" href="#/profil/${s.id}"><span class="pm-n">${esc(s.nama)}</span>${UI.batang(M[s.id], maks)}<span class="pm-v">${bulat(M[s.id].total)}</span></a>`).join('')}${top.length ? UI.legenda() : ''}</section>
    <section class="kartu anim"><div class="kartu-h"><h2>Kandidat amanah</h2><a class="lnk" href="#/dashboard/kesiapan">Semua ›</a></div>
      ${kandidat.length ? kandidat.map(s => { const k = kes[s.id]; return `<div class="kand">${UI.foto(s, 42)}<div class="kand-i"><a href="#/profil/${s.id}" class="nmlink">${esc(s.nama)}</a>
        <small>${UI.pil(s.status)} ${UI.pil(k.label, k.kelas)}</small><small class="muted">${esc(k.saran[0] || '')}</small></div><button class="btn kecil" data-act="usulkan" data-id="${s.id}">Usulkan</button></div>`; }).join('') : UI.kosong('Belum ada kandidat', '', { ikon: 'lpp', ket: 'SDM dengan skor kesiapan 4 ke atas akan tampil di sini.' })}</section>
  </div>
  <div class="grid2">
    <section class="kartu anim"><div class="kartu-h"><h2>Perkembangan JP</h2><small class="muted">dibanding rata-rata 2 semester sebelumnya</small></div>
      ${naik.length || turun.length ? `<h3 class="sub ok">Meningkat</h3>${naik.length ? naik.map(barisTren).join('') : '<p class="muted small">Tidak ada.</p>'}
      <h3 class="sub bahaya">Menurun</h3>${turun.length ? turun.map(barisTren).join('') : '<p class="muted small">Tidak ada.</p>'}` : UI.kosong('Belum ada perubahan JP', '', { ikon: 'dashboard', ket: 'Perbandingan muncul setelah pemetaan terisi lebih dari satu semester.' })}</section>
    <section class="kartu anim"><div class="kartu-h"><h2>Usulan amanah berjalan</h2><a class="lnk" href="#/laporan">Daftar surat ›</a></div>
      ${usulan.length ? usulan.map(u => `<div class="usl"><div><a class="nmlink" href="#/profil/${u.sdm}">${esc(nm(u.sdm))}</a><small>${esc(u.jenis)} · ${esc(u.amanah)}</small></div>${statusUsulan(u)}<button class="ib" data-act="kelolaUsulan" data-id="${u.id}" aria-label="Kelola">${ikon('kanan')}</button></div>`).join('') : UI.kosong('Belum ada usulan berjalan', '', { ikon: 'laporan', ket: 'Usulan yang diajukan ke Pimpinan akan tampil di sini.' })}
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

/* ---------------- Peta Mandat: 4 bagian ---------------- */
const BAGIAN_PETA = [['jp', 'JP Mengajar'], ['panitia', 'Kepanitiaan'], ['masa', 'Masa Kerja'], ['bagan', 'Bagan Jabatan']];
const WARNA_PERAN = { ketua: 'var(--k-jabatan,#85CED1)', koord: 'var(--k-jadwal,#23696C)', anggota: 'var(--k-panitia,#12966A)' };

function petaMandat(bag) {
  if (bag && BAGIAN_PETA.some(b => b[0] === bag)) UIPeta.bag = bag;
  const b = UIPeta.bag || 'jp';
  const isi = { jp: petaJP, panitia: petaPanitia, masa: petaMasa, bagan: petaBagan }[b]();
  return { html: `${b === 'jp' || b === 'panitia' ? UI.pilihSem() : ''}<div class="tabs kecil peta-bag" role="tablist">${BAGIAN_PETA.map(([k, t]) => `<a role="tab" href="#/dashboard/peta/${k}" aria-selected="${k === b}">${t}</a>`).join('')}</div>${isi.html}`, setelah: isi.setelah };
}

/* 1 · JP di madrasah, tahfidz & LPP — urut JP terbanyak per bulan */
function petaJP() {
  const M = Hitung.semuaMandat(), A = Hitung.A, J = A.jp;
  const kat = UIPeta.kat || '';
  const nilai = s => kat ? M[s.id].per[kat] : M[s.id].jpBulan;
  let semua = Hitung.aktif().filter(s => !UIPeta.gol || s.golongan === UIPeta.gol);
  const tanpa = semua.filter(s => M[s.id].tanpaJP);
  const mengajar = semua.filter(s => !M[s.id].tanpaJP);
  const hitungTk = {}; TINGKAT.forEach(t => hitungTk[t] = mengajar.filter(s => M[s.id].tingkat === t).length);
  let list = mengajar.filter(s => nilai(s) > 0);
  if (UIPeta.tingkat && UIPeta.tingkat !== 'jkt') list = list.filter(s => M[s.id].tingkat === UIPeta.tingkat);
  list.sort((a, b) => nilai(b) - nilai(a) || a.nama.localeCompare(b.nama));
  const trenC = {}; list.forEach(s => trenC[s.id] = Hitung.tren(s.id));
  const maks = Math.max(1, ...list.map(s => M[s.id].jpBulan));
  const kini = Hitung.semKey(Hitung.semLihat), ars = Hitung.arsip(kini.key);
  const totalKat = k => mengajar.reduce((a, s) => a + M[s.id].per[k], 0);
  const html = `${UI.hero('Peta Mandat', `Beban mengajar tiap SDM, ${kini.nama}`, { ayat: 'peta',
      aksi: `<button class="btn emas" data-act="arsipSemester">${ikon('kunci', 'kecil')} ${ars && ars.terkunci ? 'Semester terkunci' : 'Arsipkan & kunci semester'}</button><button class="btn sek" data-act="unduhRekap">${ikon('unduh', 'kecil')} Unduh rekap</button>` })}
  <div class="tkgrid">${TINGKAT.slice().reverse().map(t => `<button class="tkk tkk-${t.toLowerCase()} ${UIPeta.tingkat === t ? 'on' : ''}" data-act="petaTingkat" data-t="${t}"><span>Predikat ${t}</span><b>${hitungTk[t]}</b><small>${KET_PREDIKAT[t]} · ${Hitung.rentang(t)} JP</small></button>`).join('')}
    <button class="tkk tkk-jkt ${UIPeta.tingkat === 'jkt' ? 'on' : ''}" data-act="petaTingkat" data-t="jkt"><span>Tanpa JP</span><b>${tanpa.length}</b><small>tidak mengajar</small></button></div>
  <div class="saring">
    <select data-ubah="petaKat" aria-label="Sumber JP"><option value="">Semua JP (madrasah + tahfidz + LPP)</option>${Object.entries(KAT).map(([k, v]) => `<option value="${k}" ${kat === k ? 'selected' : ''}>${v.nama} · ${bulat(totalKat(k))} JP/bln</option>`).join('')}</select>
    <select data-ubah="petaGol" aria-label="Golongan"><option value="">Semua golongan</option>${Object.entries(GOLONGAN).map(([k, g]) => `<option value="${k}" ${UIPeta.gol === k ? 'selected' : ''}>${g.nama}</option>`).join('')}</select>
    <button class="btn sek kecil" data-act="aturMandat">Atur JP & batas</button>
  </div>
  <div class="banner info small"><b>1 JP = ${J.menit} menit.</b> Sekali masuk: guru madrasah ${J.madrasah} JP (1 sel roster = 1 JP), tahfidz ${J.tahfiz} JP, LPP ${J.lpp} JP. JP/bulan = JP per pekan × 4. Visit asrama tidak dihitung.</div>
  ${UIPeta.tingkat === 'jkt' ? '' : `<section class="kartu">${UI.legenda()}
    <div class="pm-list">${list.map((s, i) => { const m = M[s.id], tr = trenC[s.id];
      return `<div class="pm-b" data-act="rincianMandat" data-id="${s.id}" role="button" tabindex="0">${UI.foto(s, 34)}<span class="pm-n"><b>${i + 1}. ${esc(s.nama)}</b><small>${Object.keys(KAT).filter(k => m.per[k]).map(k => `${KAT[k].nama.split(' ')[0]} ${bulat(m.per[k])}`).join(' · ')}</small></span>
        ${UI.batang(m, maks)}
        <span class="pm-sp">${UI.spark(Hitung.seriSemester(s.id, 6).map(x => x.v ? x.v.total : null))}<small class="${tr.arah}">${tr.arah === 'baru' ? 'baru' : (tr.persen > 0 ? '+' : '') + tr.persen + '%'}</small></span>
        <span class="pm-v"><b>${bulat(nilai(s))}</b><small>JP/bln</small></span>${UI.tingkat(m.tingkat)}</div>`; }).join('') || UI.kosong('Tidak ada SDM pada saringan ini.')}</div></section>`}
  ${(!UIPeta.tingkat || UIPeta.tingkat === 'jkt') && tanpa.length ? `<section class="kartu"><div class="kartu-h"><h2>Tidak mengajar (tanpa JP)</h2><small class="muted">${tanpa.length} SDM · tidak dibandingkan dengan guru</small></div>
    <div class="pm-list">${tanpa.sort((a, b) => a.nama.localeCompare(b.nama)).map(s => `<div class="pm-b" data-act="rincianMandat" data-id="${s.id}" role="button" tabindex="0">${UI.foto(s, 34)}<span class="pm-n"><b>${esc(s.nama)}</b><small>${esc(s.tugas_utama || GOLONGAN[s.golongan]?.nama || '')}</small></span>
      <div class="pm-jkt">${M[s.id].amanah.length ? 'Amanah: ' + M[s.id].amanah.map(esc).join(' · ') : 'Belum ada jadwal mengajar'}</div>${UI.pil('Tanpa JP', 'info')}</div>`).join('')}</div></section>` : ''}`;
  return { html };
}
Aksi.petaGol = el => { UIPeta.gol = el.value; App.segarkan(); };
Aksi.petaKat = el => { UIPeta.kat = el.value; App.segarkan(); };
Aksi.petaTingkat = el => { UIPeta.tingkat = UIPeta.tingkat === el.dataset.t ? '' : el.dataset.t; App.segarkan(); };

/* 2 · Keaktifan kepanitiaan — poin per semester */
function petaPanitia() {
  const P = Hitung.A.poin, kini = Hitung.semKey(Hitung.semLihat);
  const pilihan = Hitung.daftarSemester('2000-01-01').slice(-6).reverse();
  const key = pilihan.includes(UIPeta.sem) ? UIPeta.sem : kini.key;
  const sm = Hitung.semKey(key);
  const aktif = Hitung.aktif().filter(s => !UIPeta.gol || s.golongan === UIPeta.gol);
  const PP = {}; aktif.forEach(s => PP[s.id] = Hitung.panitiaPoin(s.id, key));
  const ikut = aktif.filter(s => PP[s.id].n).sort((a, b) => PP[b.id].poin - PP[a.id].poin || PP[b.id].n - PP[a.id].n || a.nama.localeCompare(b.nama));
  const belum = aktif.filter(s => !PP[s.id].n);
  const maks = Math.max(1, ...ikut.map(s => PP[s.id].poin));
  const jml = k => ikut.reduce((a, s) => a + PP[s.id][k], 0);
  const html = `${UI.hero('Keaktifan Kepanitiaan', `Poin keterlibatan tiap SDM, ${sm.nama}`, { ayat: 'peta' })}
  <div class="tkgrid">
    <div class="tkk tkk-a"><span>Ketua panitia</span><b>${jml('ketua')}</b><small>${P.ketua} poin per kegiatan</small></div>
    <div class="tkk tkk-b"><span>Koordinator · Sekretaris · Bendahara · PJ</span><b>${jml('koord')}</b><small>${P.koord} poin per kegiatan</small></div>
    <div class="tkk tkk-c"><span>Anggota</span><b>${jml('anggota')}</b><small>${P.anggota} poin per kegiatan</small></div>
    <div class="tkk tkk-e"><span>Belum terlibat</span><b>${belum.length}</b><small>SDM aktif semester ini</small></div>
  </div>
  <div class="saring">
    <select data-ubah="petaSem" aria-label="Semester">${pilihan.map(k => `<option value="${k}" ${k === key ? 'selected' : ''}>${Hitung.semKey(k).nama}${k === kini.key ? ' (sekarang)' : ''}</option>`).join('')}</select>
    <select data-ubah="petaGol" aria-label="Golongan"><option value="">Semua golongan</option>${Object.entries(GOLONGAN).map(([k, g]) => `<option value="${k}" ${UIPeta.gol === k ? 'selected' : ''}>${g.nama}</option>`).join('')}</select>
    <button class="btn sek kecil" data-act="aturMandat">Atur poin</button>
  </div>
  <section class="kartu"><div class="legenda">${Object.entries(PERAN_PANITIA).map(([k, t]) => `<span><i style="background:${WARNA_PERAN[k]}"></i>${t} (${P[k]})</span>`).join('')}</div>
    <div class="pm-list">${ikut.map((s, i) => { const pp = PP[s.id];
      return `<div class="pm-b" data-act="rincianPanitia" data-id="${s.id}" data-sem="${key}" role="button" tabindex="0">${UI.foto(s, 34)}<span class="pm-n"><b>${i + 1}. ${esc(s.nama)}</b><small>${pp.n === 1 ? esc(Hitung.teksPanitia(pp)) : `${pp.n} kegiatan`}</small></span>
        ${UI.batangSeg(['ketua', 'koord', 'anggota'].map(k => ({ v: pp[k] * P[k], warna: WARNA_PERAN[k], t: `${PERAN_PANITIA[k]}: ${pp[k]}×` })), maks)}
        <span class="pm-sp"><small class="muted">${['ketua', 'koord', 'anggota'].filter(k => pp[k]).map(k => `${pp[k]} ${k === 'koord' ? 'koord.' : k}`).join(' · ')}</small></span>
        <span class="pm-v"><b>${pp.poin}</b><small>poin</small></span>${UI.pil(pp.n + '×', pp.ketua ? 'emas' : '')}</div>`; }).join('') || UI.kosong('Belum ada kepanitiaan semester ini', '<a class="btn sek kecil" href="#/sk">Buka SK Kepanitiaan</a>', { ikon: 'sk', ket: 'Poin dihitung otomatis dari SK yang sudah terbit.' })}</div></section>
  ${belum.length ? `<section class="kartu"><div class="kartu-h"><h2>Belum terlibat kepanitiaan</h2><small class="muted">${belum.length} SDM · ${sm.nama}</small></div>
    <div class="chips">${belum.sort((a, b) => a.nama.localeCompare(b.nama)).map(s => `<a class="chip" href="#/profil/${s.id}">${esc(s.nama)}</a>`).join('')}</div></section>` : ''}`;
  return { html };
}
Aksi.petaSem = el => { UIPeta.sem = el.value; App.segarkan(); };
Aksi.rincianPanitia = el => {
  const s = Hitung.sdm(el.dataset.id), pp = Hitung.panitiaPoin(s.id, el.dataset.sem);
  UI.modal(`Kepanitiaan · ${esc(s.nama)}`, `<div class="rinc-h"><b>${pp.poin}</b> poin · ${pp.n} kegiatan · ${Hitung.semKey(el.dataset.sem).nama}</div>
    <div class="tabel-wrap"><table class="tabel"><thead><tr><th>Tanggal</th><th>Agenda</th><th>Jabatan</th><th class="ka">Poin</th></tr></thead><tbody>
    ${pp.list.map(p => `<tr><td class="small">${fmtTgl(p.tanggal, 1)}</td><td>${esc(p.nama)}<br><small class="muted">${p.no_sk ? 'SK ' + esc(p.no_sk) : 'riwayat lama'}</small></td><td>${esc(p.jabatan)}</td><td class="ka">${p.poin}</td></tr>`).join('')}
    </tbody><tfoot><tr><th colspan="3">Jumlah poin</th><th class="ka">${pp.poin}</th></tr></tfoot></table></div><p><a class="btn sek" href="#/profil/${s.id}" data-x>Buka profil</a></p>`, { lebar: 'lebar' });
};

/* 3 · Masa kerja — dari yang terlama */
function petaMasa() {
  const aktif = Hitung.aktif().filter(s => !UIPeta.gol || s.golongan === UIPeta.gol)
    .sort((a, b) => String(Hitung.tglMasuk(a)).localeCompare(String(Hitung.tglMasuk(b))) || a.nama.localeCompare(b.nama));
  const masa = {}; aktif.forEach(s => masa[s.id] = Hitung.masaKhidmat(s));
  const maks = Math.max(1, ...Object.values(masa));
  const kel = [['≥ 10 tahun', x => x >= 10, 'tkk-a'], ['5–10 tahun', x => x >= 5 && x < 10, 'tkk-b'], ['2–5 tahun', x => x >= 2 && x < 5, 'tkk-c'], ['< 2 tahun', x => x < 2, 'tkk-e']];
  const rata = aktif.length ? Object.values(masa).reduce((a, b) => a + b, 0) / aktif.length : 0;
  const html = `${UI.hero('Masa Kerja', `Lama berkhidmat SDM aktif, rata-rata ${bulat(rata, 1)} tahun`, { ayat: 'peta' })}
  <div class="tkgrid">${kel.map(([t, f, c]) => `<div class="tkk ${c}"><span>${t}</span><b>${aktif.filter(s => f(masa[s.id])).length}</b><small>SDM aktif</small></div>`).join('')}</div>
  <div class="saring"><select data-ubah="petaGol" aria-label="Golongan"><option value="">Semua golongan</option>${Object.entries(GOLONGAN).map(([k, g]) => `<option value="${k}" ${UIPeta.gol === k ? 'selected' : ''}>${g.nama}</option>`).join('')}</select></div>
  <section class="kartu"><div class="pm-list">${aktif.map((s, i) => `<a class="pm-b" href="#/profil/${s.id}">${UI.foto(s, 34)}<span class="pm-n"><b>${i + 1}. ${esc(s.nama)}</b><small>${esc(s.tugas_utama || GOLONGAN[s.golongan]?.nama || '')}</small></span>
      ${UI.batangSeg([{ v: masa[s.id], warna: 'var(--k-jabatan,#85CED1)', t: Hitung.teksKhidmat(s) }], maks)}
      <span class="pm-sp"><small class="muted">sejak ${fmtTgl(Hitung.tglMasuk(s), 1)}</small></span>
      <span class="pm-v"><b>${Hitung.teksKhidmat(s).replace(/ th .*/, '')}</b><small>${/th/.test(Hitung.teksKhidmat(s)) ? 'th ' + Hitung.teksKhidmat(s).replace(/^.* th /, '') : ''}</small></span>${UI.pil(s.status, s.status === 'Tetap' ? 'ok' : 'info')}</a>`).join('') || UI.kosong('Belum ada SDM aktif.')}</div></section>`;
  return { html };
}

/* 4 · Bagan jabatan Dayah RQ — susunan dapat diubah (disimpan di meta 'struktur') */
function unitTugas(t) {
  const n = t.nama || '';
  if (/mts|tsanawiyah/i.test(n) || /\b(VII|VIII|IX)\b/.test(n)) return 'MTS';
  if (/\bMA\b|aliyah/i.test(n) || /\b(X|XI|XII)\b/.test(n)) return 'MA';
  if (/tahfi/i.test(n)) return 'THF';
  if (/asrama|pengasuh|musyrif|rayon/i.test(n)) return 'PGS';
  if (/lpp|potensi|ekskul/i.test(n)) return 'MNB';
  return '';
}
/** susunan bawaan sesuai arahan Sekjen; pemegang otomatis diambil dari data (sumber), bisa diganti manual */
const STRUKTUR_BAWAAN = () => [
  { id: 'pembina', jabatan: 'Pembina Yayasan', induk: '' },
  { id: 'pimpinan', jabatan: 'Pimpinan Dayah', induk: 'pembina' },
  { id: 'sekjen', jabatan: 'Sekretaris Jenderal', induk: 'pimpinan', sumber: 'sekjen' },
  { id: 'bendahara', jabatan: 'Bendahara', induk: 'sekjen' },
  { id: 'kamad_ma', jabatan: 'Kepala Madrasah Aliyah', induk: 'sekjen', sumber: 'unit:MA' },
  { id: 'wakur_ma', jabatan: 'Waka Kurikulum MA', induk: 'kamad_ma', sumber: 'tugas:MA:kurikulum' },
  { id: 'wali_ma', jabatan: 'Wali Kelas MA', induk: 'wakur_ma', sumber: 'walikelas:MA' },
  { id: 'kamad_mts', jabatan: 'Kepala Madrasah Tsanawiyah', induk: 'sekjen', sumber: 'unit:MTS' },
  { id: 'wakur_mts', jabatan: 'Waka Kurikulum MTs', induk: 'kamad_mts', sumber: 'tugas:MTS:kurikulum' },
  { id: 'wali_mts', jabatan: 'Wali Kelas MTs', induk: 'wakur_mts', sumber: 'walikelas:MTS' },
  { id: 'lpp', jabatan: 'Ketua LPP', induk: 'sekjen', sumber: 'unit:MNB' },
  { id: 'pengasuhan', jabatan: 'Direktur Pengasuhan', induk: 'sekjen', sumber: 'unit:PGS' },
  { id: 'sek_pengasuhan', jabatan: 'Sekretaris Pengasuhan', induk: 'pengasuhan' },
  { id: 'rayon_pa', jabatan: 'Ketua Rayon Putra', induk: 'sek_pengasuhan', sumber: 'rayon:Santriwan' },
  { id: 'rayon_pi', jabatan: 'Ketua Rayon Putri', induk: 'sek_pengasuhan', sumber: 'rayon:Santriwati' },
  { id: 'tahfidz', jabatan: 'Direktur Tahfidz', induk: 'sekjen', sumber: 'unit:THF' },
  { id: 'sarpras', jabatan: 'Sarana & Prasarana', induk: 'sekjen' },
  { id: 'bu', jabatan: 'Kepala Badan Usaha', induk: 'sekjen', sumber: 'unit:BU' },
  { id: 'bu_pj', jabatan: 'Penanggung Jawab Usaha', induk: 'bu', sumber: 'bu:pj' },
  { id: 'dapur', jabatan: 'Kepala Dapur', induk: 'sekjen' }
].map((n, i) => ({ urut: i + 1, sdm: [], nama_luar: '', ...n }));
const SUMBER_KET = s => !s ? '' : s === 'sekjen' ? 'nama Sekjen di Pengaturan' : s.startsWith('unit:') ? `kepala unit ${s.slice(5)} (Pemetaan → Unit & kepala)`
  : s.startsWith('tugas:') ? `tugas tambahan "${s.split(':')[2]}" ${s.split(':')[1]}` : s.startsWith('walikelas:') ? `tugas tambahan Wali Kelas ${s.slice(10)}`
  : s.startsWith('rayon:') ? `koordinator asrama ${s.slice(6)} (Pemetaan → Pengasuhan)` : s === 'bu:pj' ? 'PJ tiap Badan Usaha (Pemetaan → Badan Usaha)' : s;

const Struktur = {
  daftar() { const s = D.meta.struktur; return (s && Array.isArray(s.node) && s.node.length ? s.node : STRUKTUR_BAWAAN()).map(n => ({ sdm: [], ...n })); },
  anak(list, id) { return list.filter(n => (n.induk || '') === id).sort((a, b) => (+a.urut || 0) - (+b.urut || 0)); },
  turunan(list, id) { const out = []; const f = i => this.anak(list, i).forEach(n => { out.push(n.id); f(n.id); }); f(id); return out; },
  /** pemegang jabatan: manual (sdm / nama_luar) bila diisi, selain itu dari sumber data */
  pemegang(n) {
    const out = (n.sdm || []).filter(id => Hitung.sdm(id)).map(id => ({ id }));
    if (n.nama_luar) out.push({ nama: n.nama_luar });
    if (out.length || !n.sumber) return out;
    const s = n.sumber, P = D.meta.pengaturan, aktif = t => ['berjalan', 'segera'].includes(Hitung.statusTugas(t).k);
    if (s === 'sekjen') return P.sekjen ? [{ nama: P.sekjen }] : [];
    if (s.startsWith('unit:')) { const u = Hitung.unit(s.slice(5)); return u && u.kepala ? [{ id: u.kepala }] : []; }
    if (s.startsWith('tugas:')) { const [, u, kata] = s.split(':'); return D.tugas.filter(t => aktif(t) && unitTugas(t) === u && new RegExp(kata, 'i').test(t.nama)).map(t => ({ id: t.sdm })); }
    if (s.startsWith('walikelas:')) return D.tugas.filter(t => aktif(t) && /wali kelas/i.test(t.nama) && unitTugas(t) === s.slice(10))
      .sort((a, b) => a.nama.localeCompare(b.nama)).map(t => ({ id: t.sdm, ket: t.nama.replace(/wali kelas/i, 'Kelas').trim() }));
    if (s.startsWith('rayon:')) return Hitung.pem('musyrif').filter(m => m.peran === 'koordinator' && m.asrama === s.slice(6)).map(m => ({ id: m.sdm }));
    if (s === 'bu:pj') return Hitung.pem('bu').map(b => ({ id: b.pj || null, ket: b.nama }));
    return [];
  },
  async simpan(list, ket) {
    await Store.putMeta('struktur', { versi: 1, node: list }); await Store.log('Ubah bagan jabatan', ket);
    UIPeta.diamBagan = true; App.segarkan();
  }
};

function petaBagan() {
  const list = Struktur.daftar();
  const anim = !UIPeta.diamBagan; UIPeta.diamBagan = false;
  // urutan muncul: dari atas turun ke bawah (waktu tunda dalam ms)
  const LANGKAH = 420;
  const orang = (p, kecil) => { const s = p.id && Hitung.sdm(p.id);
    if (s) return `<a class="bg-o" href="#/profil/${s.id}">${UI.foto(s, kecil ? 26 : 32)}<span><b>${esc(s.nama)}</b>${p.ket ? `<small>${esc(p.ket)}</small>` : ''}</span></a>`;
    if (p.nama) return `<span class="bg-o"><span class="bg-ini">${esc(p.nama.replace(/^(dr|drs|prof|ustadz|ustadzah|tgk|h)\.?\s+/i, '').split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase())}</span><span><b>${esc(p.nama)}</b>${p.ket ? `<small>${esc(p.ket)}</small>` : ''}</span></span>`;
    return `<span class="bg-o kosong"><span><b>Belum ditetapkan</b>${p.ket ? `<small>${esc(p.ket)}</small>` : ''}</span></span>`; };
  const pemegangHTML = (n, kecil) => { const ps = Struktur.pemegang(n); return ps.length ? ps.map(p => orang(p, kecil)).join('') : orang({}, kecil); };
  const tombolUbah = n => `<button class="bg-ubah" data-act="ubahJabatan" data-id="${n.id}" aria-label="Ubah ${esc(n.jabatan)}" title="Ubah jabatan">${ikon('pena', 'kecil')}</button>`;
  // isi di dalam kartu unit: pohon menurun
  const cabang = (id, t0) => { const a = Struktur.anak(list, id); if (!a.length) return '';
    return `<ul class="bg-sub" style="--t:${t0 + 200}ms">${a.map((n, j) => { const t = t0 + 320 + j * 160;
      return `<li class="bg-li" style="--t:${t}ms"><div class="bg-sj">${tombolUbah(n)}<span class="bg-j kecil">${esc(n.jabatan)}</span>${pemegangHTML(n, 1)}</div>${cabang(n.id, t + 120)}</li>`; }).join('')}</ul>`; };
  const kartu = (n, t, kls = '') => `<div class="bg-n ${kls}" style="--t:${t}ms">${tombolUbah(n)}<span class="bg-j">${esc(n.jabatan)}</span>${pemegangHTML(n)}${cabang(n.id, t)}</div>`;
  // rantai atas (satu jabatan per tingkat), lalu kartu sejajar
  const tingkat = []; let kini = Struktur.anak(list, '');
  while (kini.length === 1 && Struktur.anak(list, kini[0].id).length) { tingkat.push(kini[0]); kini = Struktur.anak(list, kini[0].id); }
  const kelasPuncak = i => i === 0 ? 'bg-puncak' : i === 1 ? 'bg-pimpinan' : 'bg-sekjen';
  const atas = tingkat.map((n, i) => `<div class="bg-lv" style="--t:${i * LANGKAH}ms"><div class="bg-n ${kelasPuncak(i)}" style="--t:${i * LANGKAH}ms">${tombolUbah(n)}<span class="bg-j">${esc(n.jabatan)}</span>${i === 0 ? '<span class="bg-logo" aria-hidden="true"></span>' : ''}${pemegangHTML(n)}</div></div>`).join('');
  const lvUnit = tingkat.length * LANGKAH;
  const unit = kini.map((n, k) => kartu(n, lvUnit + 250 + k * 110, 'bg-unit')).join('');
  const html = `${UI.hero('Bagan Jabatan', 'Susunan jabatan dayah', { ayat: 'peta',
      aksi: `<button class="btn emas" data-act="tambahJabatan">${ikon('plus', 'kecil')} Tambah jabatan</button><button class="btn sek" data-act="putarBagan">Putar animasi</button>` })}
  <section class="kartu bagan-k"><div class="bagan ${anim ? 'anim-bagan' : ''}" id="bagan">
    ${atas}${kini.length ? `<div class="bg-lv bg-unit-lv" style="--t:${lvUnit}ms">${unit}</div>` : ''}
  </div></section>
  <p class="small muted">Pemegang jabatan terisi otomatis dari data (kepala unit, tugas tambahan, koordinator asrama, PJ Badan Usaha) selama belum diisi manual. ${D.meta.struktur ? '<button class="lnk" data-act="baganBawaan">Kembalikan susunan bawaan</button>' : ''}</p>`;
  return { html };
}
Aksi.putarBagan = () => { UIPeta.diamBagan = false; App.segarkan(); };

function formJabatan(n, list) {
  const larang = n.id ? [n.id, ...Struktur.turunan(list, n.id)] : [];
  const opsiInduk = list.filter(x => !larang.includes(x.id)).map(x => [x.id, x.jabatan]);
  return UI.form(n.id ? `Ubah jabatan · ${esc(n.jabatan)}` : 'Tambah jabatan', [
    { k: 'jabatan', t: 'Nama jabatan', wajib: 1, lebar: 'penuh', ph: 'contoh: Waka Kesiswaan MA' },
    { k: 'induk', t: 'Berada di bawah', tipe: 'pilih', opsi: opsiInduk, kosong: '— paling atas —', lebar: 'penuh' },
    { k: 'urut', t: 'Urutan (kecil = lebih kiri/atas)', tipe: 'angka' },
    { k: 'nama_luar', t: 'Nama pemegang (bila tidak ada di Data SDM)', ph: 'contoh: Pembina yayasan' },
    ...(n.sumber ? [{ t: `Pemegang otomatis dari <b>${esc(SUMBER_KET(n.sumber))}</b>. Pilih nama di bawah hanya bila ingin menggantinya.`, tipe: 'info' }] : []),
    { k: 'sdm', t: 'Pemegang dari Data SDM (boleh lebih dari satu)', tipe: 'multi', opsi: UI.opsiSDM() }
  ], { ...n, induk: n.induk || '' }, { lebar: 'lebar' });
}
Aksi.tambahJabatan = async () => {
  const list = Struktur.daftar();
  const v = await formJabatan({ induk: 'sekjen', urut: list.length + 1, sdm: [] }, list); if (!v) return;
  list.push({ id: uid('jb_'), jabatan: v.jabatan, induk: v.induk, urut: +v.urut || list.length + 1, sdm: v.sdm, nama_luar: v.nama_luar });
  await Struktur.simpan(list, 'Tambah: ' + v.jabatan); UI.toast('Jabatan ditambahkan');
};
Aksi.ubahJabatan = async el => {
  const list = Struktur.daftar(), n = list.find(x => x.id === el.dataset.id); if (!n) return;
  const pil = await UI.modal(esc(n.jabatan), `<p class="small">Di bawah: <b>${esc(list.find(x => x.id === n.induk)?.jabatan || '— paling atas —')}</b> · ${Struktur.anak(list, n.id).length} jabatan di bawahnya.</p>${n.sumber ? `<p class="small muted">Pemegang otomatis dari ${esc(SUMBER_KET(n.sumber))}.</p>` : ''}`,
    { tombol: [{ t: 'Hapus', kelas: 'sek bahaya', nilai: 'hapus' }, { t: 'Tambah di bawahnya', kelas: 'sek', nilai: 'anak' }, { t: 'Ubah', nilai: 'ubah' }] });
  if (pil === 'anak') {
    const v = await formJabatan({ induk: n.id, urut: Struktur.anak(list, n.id).length + 1, sdm: [] }, list); if (!v) return;
    list.push({ id: uid('jb_'), jabatan: v.jabatan, induk: v.induk, urut: +v.urut || 1, sdm: v.sdm, nama_luar: v.nama_luar });
    await Struktur.simpan(list, 'Tambah: ' + v.jabatan); return UI.toast('Jabatan ditambahkan');
  }
  if (pil === 'hapus') {
    const a = Struktur.anak(list, n.id);
    if (!await UI.konfirmasi('Hapus jabatan', `Hapus <b>${esc(n.jabatan)}</b> dari bagan?${a.length ? ` ${a.length} jabatan di bawahnya dipindah ke atasnya.` : ''}`, 'Hapus', 1)) return;
    a.forEach(x => x.induk = n.induk || '');
    await Struktur.simpan(list.filter(x => x.id !== n.id), 'Hapus: ' + n.jabatan); return UI.toast('Jabatan dihapus');
  }
  if (pil !== 'ubah') return;
  const v = await formJabatan(n, list); if (!v) return;
  Object.assign(n, { jabatan: v.jabatan, induk: v.induk, urut: +v.urut || 0, sdm: v.sdm, nama_luar: v.nama_luar });
  await Struktur.simpan(list, 'Ubah: ' + v.jabatan); UI.toast('Jabatan disimpan');
};
Aksi.baganBawaan = async () => {
  if (!await UI.konfirmasi('Susunan bawaan', 'Bagan dikembalikan ke susunan bawaan. Jabatan tambahan dan pemegang yang diisi manual akan hilang.', 'Kembalikan', 1)) return;
  await Struktur.simpan(STRUKTUR_BAWAAN(), 'Kembalikan susunan bawaan'); UI.toast('Susunan bawaan dipakai');
};

Aksi.rincianMandat = el => {
  const s = Hitung.sdm(el.dataset.id), m = Hitung.mandat(s.id), pp = Hitung.panitiaPoin(s.id);
  UI.modal(`Rincian JP · ${esc(s.nama)}`, `<div class="rinc-h">${m.tanpaJP ? UI.pil('Tanpa JP', 'info') : UI.tingkat(m.tingkat)} <b>${bulat(m.jpBulan)}</b> JP/bulan · ≈ ${bulat(m.jamBulan, 1)} jam</div>${m.tanpaJP ? '' : UI.batang(m, m.total) + UI.legenda()}
    ${tabelRincian(m)}
    <h3 class="sub">Amanah yang dipegang</h3><p class="small">${m.amanah.map(esc).join(' · ') || '<span class="muted">Tidak ada.</span>'}</p>
    <h3 class="sub">Kepanitiaan semester ini</h3><p class="small">${pp.n ? `${esc(Hitung.teksPanitia(pp))} · <b>${pp.poin} poin</b>` : '<span class="muted">Belum terlibat.</span>'}</p>
    <p><a class="btn sek" href="#/profil/${s.id}" data-x>Buka profil lengkap</a></p>`, { lebar: 'lebar' });
};
function tabelRincian(m) {
  return `<div class="tabel-wrap"><table class="tabel"><thead><tr><th>Mengajar</th><th>Keterangan</th><th class="ka">JP/bulan</th></tr></thead><tbody>
    ${m.rows.map(r => `<tr><td><i class="dot" style="background:${KAT[r.kat].warna}"></i>${esc(r.tugas)}</td><td class="small">${esc(r.ket)}</td><td class="ka">${bulat(r.jp)}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">Tidak ada jadwal mengajar.</td></tr>'}
    </tbody><tfoot><tr><th colspan="2">Jumlah JP per bulan (≈ ${bulat(m.jamBulan, 1)} jam)</th><th class="ka">${bulat(m.jpBulan)}</th></tr></tfoot></table></div>`;
}

Aksi.aturMandat = async () => {
  const A = JSON.parse(JSON.stringify(Hitung.A));
  const f = [
    { t: '<b>JP</b> · guru madrasah dihitung dari roster (1 sel = 1 JP, sekali masuk umumnya 2 JP)', tipe: 'info' },
    { k: 'menit', t: 'Menit per 1 JP', tipe: 'angka' }, { k: 'tahfiz', t: 'Tahfidz: JP sekali masuk', tipe: 'angka' }, { k: 'lpp', t: 'LPP: JP sekali masuk', tipe: 'angka' },
    { t: '<b>Batas predikat</b> (JP/bulan; di bawah D = predikat E)', tipe: 'info' },
    { k: 'a', t: 'Predikat A mulai', tipe: 'angka' }, { k: 'b', t: 'Predikat B mulai', tipe: 'angka' }, { k: 'c', t: 'Predikat C mulai', tipe: 'angka' }, { k: 'd', t: 'Predikat D mulai', tipe: 'angka' },
    { t: '<b>Poin kepanitiaan</b> (per kegiatan)', tipe: 'info' },
    { k: 'ketua', t: 'Ketua panitia', tipe: 'angka' }, { k: 'koord', t: 'Koordinator/Sekretaris/Bendahara/PJ', tipe: 'angka' }, { k: 'anggota', t: 'Anggota', tipe: 'angka' }
  ];
  const v = await UI.form('Aturan JP & poin', f, { menit: A.jp.menit, tahfiz: A.jp.tahfiz, lpp: A.jp.lpp, ...A.batas_jp, ...A.poin }, { lebar: 'lebar' });
  if (!v) return;
  const bt = {}; ['a', 'b', 'c', 'd'].forEach(k => bt[k] = +v[k] || 0);
  if (!(bt.a > bt.b && bt.b > bt.c && bt.c > bt.d)) return UI.toast('Batas harus berurutan: A > B > C > D', 'peringatan');
  A.batas_jp = bt;
  A.jp = { ...A.jp, menit: +v.menit || 35, tahfiz: +v.tahfiz || 0, lpp: +v.lpp || 0 };
  A.poin = { ketua: +v.ketua || 0, koord: +v.koord || 0, anggota: +v.anggota || 0 };
  await Store.putMeta('aturan', A); await Store.log('Ubah aturan JP', `1 JP ${A.jp.menit} mnt, tahfidz ${A.jp.tahfiz}, LPP ${A.jp.lpp}; batas A ${bt.a}/B ${bt.b}/C ${bt.c}/D ${bt.d}; poin ${A.poin.ketua}/${A.poin.koord}/${A.poin.anggota}`);
  UI.toast('Aturan disimpan'); App.segarkan();
};

Aksi.arsipSemester = async () => {
  const sm = Hitung.semKey(Hitung.semLihat), ada = Hitung.arsip(sm.key);
  if (ada && ada.terkunci) {
    const alasan = await UI.tanya('Buka kunci arsip ' + sm.nama, 'Arsip sudah terkunci. Tulis alasan membuka kunci (wajib, dicatat di log):');
    if (!alasan) return;
    await Store.put('arsip', { ...ada, terkunci: false, alasan_buka: alasan, dibuka: new Date().toISOString() });
    await Store.log('Buka kunci arsip', `${sm.nama}: ${alasan}`); UI.toast('Kunci arsip dibuka'); return App.segarkan();
  }
  if (!await UI.konfirmasi('Arsipkan & kunci semester', `JP, poin kepanitiaan, dan amanah seluruh SDM aktif untuk <b>${sm.nama}</b> akan disimpan dan dikunci. Setelah terkunci arsip tidak dapat ditimpa.`, 'Arsipkan & kunci')) return;
  const data = {};
  Hitung.aktif().forEach(s => { const m = Hitung.mandat(s.id), pp = Hitung.panitiaPoin(s.id);
    data[s.id] = { skala: 'jp', total: bulat(m.jpBulan, 1), jp: Math.round(m.jpBulan * 6), madrasah: m.per.madrasah, tahfiz: m.per.tahfiz, lpp: m.per.lpp,
      panitia_n: pp.n, panitia_poin: pp.poin, tingkat: m.tanpaJP ? '' : m.tingkat, amanah: m.amanah, masa: bulat(Hitung.masaKhidmat(s), 2) }; });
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
  const html = `${UI.hero('Kesiapan Amanah', 'Kelayakan naik status dan memegang jabatan', { ayat: 'kesiapan',
      aksi: `<button class="btn sek" data-act="aturSyarat">Atur syarat</button>` })}
  <div class="tkgrid">${lab.map((l, i) => `<button class="tkk ks${i} ${UIKes.label === l ? 'on' : ''}" data-act="kesLabel" data-t="${l}"><span>${l}</span><b>${n[l]}</b><small>${['skor 5/5', 'skor 4', 'skor 3', 'skor ≤ 2'][i]}</small></button>`).join('')}</div>
  <div class="saring"><select data-ubah="kesGol"><option value="">Semua golongan</option>${Object.entries(GOLONGAN).map(([k, g]) => `<option value="${k}" ${UIKes.gol === k ? 'selected' : ''}>${g.nama}</option>`).join('')}</select>
    <span class="small muted">Syarat: khidmat ≥ ${A.syarat.khidmat} th · min. ${A.syarat.pendidikan} · predikat mandat ≥ ${A.syarat.tingkat} · pernah amanah · prestasi.</span></div>
  <div class="kes-list">${list.map(s => { const k = K[s.id];
    return `<article class="kes anim">${UI.cincin(k.skor, 58)}<div class="kes-i"><div class="kes-t"><a class="nmlink" href="#/profil/${s.id}">${esc(s.nama)}</a> ${UI.pil(k.label, k.kelas)}</div>
      <small class="muted">${esc(s.tugas_utama || '')} · ${s.status} · ${M[s.id].tanpaJP ? 'Tanpa JP' : 'JP ' + M[s.id].tingkat}</small>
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
