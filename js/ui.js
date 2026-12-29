/** true bila pengguna memilih "Kurangi animasi" atau perangkat meminta gerak minimal */
const gerakKurang = () => { try { if (localStorage.getItem('rq-tenang') === '1') return true; } catch (e) { } return matchMedia('(prefers-reduced-motion: reduce)').matches; };
try { if (localStorage.getItem('rq-tenang') === '1') document.documentElement.classList.add('tenang'); } catch (e) { }
/* Komponen tampilan bersama. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nm = id => (Hitung.sdm(id) || {}).nama || '–';

/* Teks ayat — WAJIB diperiksa ustadz sebelum dipakai resmi. */
const AYAT = {
  dashboard: { ar: 'إِنَّ ٱللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا۟ ٱلْأَمَـٰنَـٰتِ إِلَىٰٓ أَهْلِهَا', id: 'Sesungguhnya Allah menyuruh kamu menyampaikan amanat kepada yang berhak menerimanya.', ref: "QS. An-Nisa' [4]: 58" },
  kesiapan: { ar: 'إِنَّ خَيْرَ مَنِ ٱسْتَـْٔجَرْتَ ٱلْقَوِىُّ ٱلْأَمِينُ', id: 'Sesungguhnya orang yang paling baik yang engkau ambil untuk bekerja ialah orang yang kuat dan dapat dipercaya.', ref: 'QS. Al-Qashash [28]: 26' },
  peta: { ar: 'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا', id: 'Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya.', ref: 'QS. Al-Baqarah [2]: 286' },
  sk: { ar: 'وَتَعَاوَنُوا۟ عَلَى ٱلْبِرِّ وَٱلتَّقْوَىٰ', id: 'Dan tolong-menolonglah kamu dalam (mengerjakan) kebajikan dan takwa.', ref: "QS. Al-Ma'idah [5]: 2" },
  sdm: { ar: 'وَٱلَّذِينَ هُمْ لِأَمَـٰنَـٰتِهِمْ وَعَهْدِهِمْ رَٰعُونَ', id: 'Dan orang-orang yang memelihara amanat-amanat dan janjinya.', ref: "QS. Al-Mu'minun [23]: 8" },
  pemetaan: { ar: 'وَقُلِ ٱعْمَلُوا۟ فَسَيَرَى ٱللَّهُ عَمَلَكُمْ وَرَسُولُهُۥ وَٱلْمُؤْمِنُونَ', id: 'Dan katakanlah, ‘Bekerjalah kamu, maka Allah akan melihat pekerjaanmu, begitu juga Rasul-Nya dan orang-orang mukmin.’', ref: 'QS. At-Taubah [9]: 105' },
  pendidikan: { ar: 'يَرْفَعِ ٱللَّهُ ٱلَّذِينَ ءَامَنُوا۟ مِنكُمْ وَٱلَّذِينَ أُوتُوا۟ ٱلْعِلْمَ دَرَجَـٰتٍ', id: 'Niscaya Allah akan mengangkat (derajat) orang-orang yang beriman di antaramu dan orang-orang yang diberi ilmu beberapa derajat.', ref: 'QS. Al-Mujadilah [58]: 11' },
  lpp: { ar: 'فَٱسْتَبِقُوا۟ ٱلْخَيْرَٰتِ', id: 'Maka berlomba-lombalah kamu dalam kebaikan.', ref: 'QS. Al-Baqarah [2]: 148' },
  kalender: { ar: 'فَإِذَا فَرَغْتَ فَٱنصَبْ', id: 'Maka apabila engkau telah selesai (dari sesuatu urusan), tetaplah bekerja keras (untuk urusan yang lain).', ref: 'QS. Al-Insyirah [94]: 7' },
  keputusan: { ar: 'وَشَاوِرْهُمْ فِى ٱلْأَمْرِ ۖ فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى ٱللَّهِ', id: 'Dan bermusyawarahlah dengan mereka dalam urusan itu. Kemudian, apabila engkau telah membulatkan tekad, maka bertawakallah kepada Allah.', ref: "QS. Ali 'Imran [3]: 159" }
};
const AYAT_DASH = ['dashboard', 'kesiapan', 'peta', 'sk', 'sdm', 'pemetaan', 'pendidikan', 'lpp', 'kalender', 'keputusan'];

const IKON = {
  dashboard: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
  sdm: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.6c2.4.2 4 1.8 4.5 4.4"/>',
  pemetaan: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  pendidikan: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
  lpp: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14l-1.5 7 5-3 5 3-1.5-7"/>',
  kalender: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  sk: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  laporan: '<path d="M5 3h14v18H5z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  keputusan: '<path d="M4 12l5 5L20 6"/>',
  pengaturan: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.6-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 14H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 9.6 3.6V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1.3z"/>',
  lainnya: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', pena: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>', cetak: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><path d="M7 14h10v7H7z"/>',
  unduh: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>', cari: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/>', tutup: '<path d="M6 6l12 12M18 6L6 18"/>', kiri: '<path d="M15 5l-7 7 7 7"/>', kanan: '<path d="M9 5l7 7-7 7"/>',
  kunci: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', keluar: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  matahari: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  bulan: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  bintang: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>'
};
const ikon = (k, c = '') => `<svg class="ik ${c}" viewBox="0 0 24 24" aria-hidden="true">${IKON[k] || IKON.lainnya}</svg>`;

/* Lambang garis emas per menu: tergambar saat halaman dibuka, lalu bergerak pelan sesuai makna menunya. */
const LAMBANG = {
  ringkasan: `<path d="M7 40h34"/><g class="lb-batang"><rect x="11" y="27" width="5" height="13" rx="1"/><rect x="21.5" y="19" width="5" height="21" rx="1"/><rect x="32" y="11" width="5" height="29" rx="1"/></g><path class="lb-tren" d="M8 23l10-7 8 4 13-12"/><circle class="lb-titik" cx="39" cy="8" r="1.8"/>`,
  peta: `<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="6"/><path d="M24 4v40M4 24h40"/><path class="lb-sapu" d="M24 24V6a18 18 0 0 1 15.6 9z"/><circle class="lb-titik" cx="33" cy="16" r="1.8"/><circle class="lb-titik t2" cx="15" cy="31" r="1.6"/>`,
  kesiapan: `<path d="M6 41h9v-8h9v-8h9v-8h9"/><path d="M6 41h36"/><path class="lb-panah" d="M14 28l20-18M27 10h7v7"/><path class="lb-bintang" d="M40 4.5l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z"/>`,
  sdm: `<g class="lb-org o1"><circle cx="24" cy="15" r="5.5"/><path d="M14.5 37c0-6.5 4.2-11 9.5-11s9.5 4.5 9.5 11"/></g><g class="lb-org o2"><circle cx="10.5" cy="20" r="3.8"/><path d="M4 35c0-5 2.8-8.3 6.5-8.3 1.4 0 2.6.4 3.6 1.2"/></g><g class="lb-org o3"><circle cx="37.5" cy="20" r="3.8"/><path d="M44 35c0-5-2.8-8.3-6.5-8.3-1.4 0-2.6.4-3.6 1.2"/></g><path d="M6 42h36"/>`,
  pemetaan: `<path d="M5 12l12-4 14 4 12-4v28l-12 4-14-4-12 4z"/><path d="M17 8v28M31 12v28"/><path class="lb-rute" d="M9 31c4-1 6-9 11-8s5 7 10 5 5-9 9-11"/><g class="lb-pin"><path d="M39 6.5c-2.5 0-4.3 1.9-4.3 4.2 0 3.2 4.3 7.3 4.3 7.3s4.3-4.1 4.3-7.3c0-2.3-1.8-4.2-4.3-4.2z"/><circle cx="39" cy="10.6" r="1.4"/></g>`,
  pendidikan: `<path d="M4 18l20-9 20 9-20 9z"/><path d="M12 22v8c0 3 5.4 5.5 12 5.5s12-2.5 12-5.5v-8"/><g class="lb-rumbai"><path d="M41 19.5v11"/><path d="M39.6 30.5h2.8l.6 4h-4z"/></g><path class="lb-kilap" d="M24 3v2.5M18.5 4.5l1 2M29.5 4.5l-1 2"/>`,
  lpp: `<path d="M15 7h18v9a9 9 0 0 1-18 0z"/><path d="M15 10H9.5c0 5 2.6 8.3 6.6 8.8M33 10h5.5c0 5-2.6 8.3-6.6 8.8"/><path d="M24 25v7M18 32h12l1.5 4h-15zM14 40h20"/><path class="lb-bintang" d="M24 10.2l1.1 2.3 2.5.3-1.8 1.8.4 2.5-2.2-1.2-2.2 1.2.4-2.5-1.8-1.8 2.5-.3z"/><path class="lb-kerlip k1" d="M6 4v4M4 6h4"/><path class="lb-kerlip k2" d="M42 25v3M40.5 26.5h3"/>`,
  kalender: `<rect x="6" y="10" width="36" height="31" rx="3.5"/><path d="M6 18h36M15 6v8M33 6v8"/><path d="M12 25h3M20 25h3M28 25h3M12 32h3M20 32h3"/><rect class="lb-hari" x="27" y="29" width="8" height="7" rx="1.5"/><path class="lb-bulan" d="M38.5 1.8a4.2 4.2 0 1 0 4.2 5.6 3.4 3.4 0 1 1-4.2-5.6z"/>`,
  sk: `<path d="M11 4h18l9 9v31H11z"/><path d="M29 4v9h9"/><path d="M16 19h12M16 24h16M16 29h9"/><g class="lb-stempel"><circle cx="31" cy="36" r="6.5"/><circle cx="31" cy="36" r="4.3"/><path d="M31 33.4l.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.8-1.6.8.3-1.8-1.3-1.2 1.8-.3z"/></g>`,
  laporan: `<path d="M17 4h22v30H17z"/><g class="lb-lembar"><path d="M9 11h22v33H9z"/><path d="M14 18h12M14 22h8"/><path class="lb-grafik" d="M14 38v-5M19 38v-9M24 38v-6"/></g>`,
  keputusan: `<path d="M24 7v33M16 41h16"/><circle cx="24" cy="6" r="1.8"/><g class="lb-neraca"><path d="M7 13h34"/><path d="M7 13l-4.5 10M7 13l4.5 10M41 13l-4.5 10M41 13l4.5 10"/><path d="M2 23a5 3.2 0 0 0 10 0zM36 23a5 3.2 0 0 0 10 0z"/></g>`,
  pengaturan: `<g class="lb-roda r1"><path d="M28.2 18.5L31.9 19.0L31.9 23.0L28.2 23.5L27.3 25.7L29.5 28.7L26.7 31.5L23.7 29.3L21.5 30.2L21.0 33.9L17.0 33.9L16.5 30.2L14.3 29.3L11.3 31.5L8.5 28.7L10.7 25.7L9.8 23.5L6.1 23.0L6.1 19.0L9.8 18.5L10.7 16.3L8.5 13.3L11.3 10.5L14.3 12.7L16.5 11.8L17.0 8.1L21.0 8.1L21.5 11.8L23.7 12.7L26.7 10.5L29.5 13.3L27.3 16.3z"/><circle cx="19" cy="21" r="4"/></g><g class="lb-roda r2"><path d="M40.1 33.1L42.8 33.4L42.8 36.6L40.1 36.9L39.3 38.5L40.3 41.0L37.5 42.6L35.9 40.4L34.1 40.4L32.5 42.6L29.7 41.0L30.7 38.5L29.9 36.9L27.2 36.6L27.2 33.4L29.9 33.1L30.7 31.5L29.7 29.0L32.5 27.4L34.1 29.6L35.9 29.6L37.5 27.4L40.3 29.0L39.3 31.5z"/><circle cx="35" cy="35" r="2.3"/></g>`
};
LAMBANG.dashboard = LAMBANG.ringkasan; LAMBANG.profil = LAMBANG.sdm;
const lambang = k => { const s = LAMBANG[k]; if (!s) return '';
  return `<span class="hero-lmb lmb-${k}" aria-hidden="true"><svg viewBox="0 0 48 48">${s.replace(/<(path|rect|circle)(?![^>]*class="lb-sapu)/g, '<$1 pathLength="1"')}</svg></span>`; };

/** Foto suasana dayah di kotak judul menu; menu lain memakai ornamen geometri. */
/** foto kotak judul: tiap halaman berbeda (dashboard memakai foto masjid, halaman masuk foto senja) */
const FOTO_HAL = { peta: 'gedung-sm.jpg', kesiapan: 'foto-saf.jpg', sdm: 'foto-santri.jpg', pemetaan: 'foto-madrasah.jpg', pendidikan: 'foto-kajian.jpg',
  lpp: 'foto-santri-dekat.jpg', kalender: 'foto-senja-kubah.jpg', sk: 'foto-madrasah-sayap.jpg', laporan: 'foto-kajian-mihrab.jpg',
  keputusan: 'foto-saf-barisan.jpg', pengaturan: 'foto-senja.jpg' };
const UI = {
  toast(pesan, jenis = 'ok') {
    const t = document.createElement('div'); t.className = 'toast ' + jenis; t.textContent = pesan;
    $('#toasts').appendChild(t); setTimeout(() => t.classList.add('pergi'), 3200); setTimeout(() => t.remove(), 3700);
  },
  modal(judul, isi, { lebar = '', tombol = [] } = {}) {
    return new Promise(res => {
      const m = document.createElement('div'); m.className = 'modal-bg';
      m.innerHTML = `<div class="modal ${lebar}" role="dialog" aria-modal="true"><div class="modal-h"><h3>${judul}</h3><button class="ib" data-x aria-label="Tutup">${ikon('tutup')}</button></div>
        <div class="modal-b">${isi}</div>${tombol.length ? `<div class="modal-f">${tombol.map((b, i) => `<button class="btn ${b.kelas || ''}" data-i="${i}">${b.t}</button>`).join('')}</div>` : ''}</div>`;
      document.body.appendChild(m); document.body.classList.add('ada-modal');
      const tutup = v => { m.classList.add('pergi'); setTimeout(() => { m.remove(); if (!$('.modal-bg')) document.body.classList.remove('ada-modal'); }, 200); res(v); };
      m.addEventListener('click', async e => {
        if (e.target === m || e.target.closest('[data-x]')) return tutup(null);
        const b = e.target.closest('[data-i]'); if (!b) return;
        const def = tombol[+b.dataset.i];
        if (def.aksi) { try { b.disabled = true; const v = await def.aksi(m); if (v === false) { b.disabled = false; return; } tutup(v ?? true); } catch (err) { b.disabled = false; UI.toast(err.message || String(err), 'bahaya'); } }
        else tutup(def.nilai ?? +b.dataset.i);
      });
      setTimeout(() => { const f = $('input,select,textarea', m); if (f && matchMedia('(min-width:700px)').matches) f.focus(); }, 60);
      UI.onModal && UI.onModal(m);
    });
  },
  async konfirmasi(judul, pesan, ya = 'Ya, lanjutkan', bahaya) {
    return !!(await UI.modal(judul, `<p>${pesan}</p>`, { tombol: [{ t: 'Batal', kelas: 'sek', nilai: false }, { t: ya, kelas: bahaya ? 'bahaya' : '', nilai: true }] }));
  },
  async tanya(judul, label, { wajib = true, nilai = '', area = true } = {}) {
    let hasil = null;
    const ok = await UI.modal(judul, `<label class="fld"><span>${label}</span>${area ? `<textarea id="tanyaIsi" rows="3">${esc(nilai)}</textarea>` : `<input id="tanyaIsi" value="${esc(nilai)}">`}</label>`,
      { tombol: [{ t: 'Batal', kelas: 'sek', nilai: false }, { t: 'Simpan', aksi: m => { hasil = $('#tanyaIsi', m).value.trim(); if (wajib && !hasil) { UI.toast('Wajib diisi', 'peringatan'); return false; } } }] });
    return ok ? hasil : null;
  },
  /** form generik: fields = [{k,t,tipe,opsi,wajib,nilai,bantu,lebar}] */
  async form(judul, fields, nilai = {}, { simpan = 'Simpan', lebar = '' } = {}) {
    const html = `<form class="grid-form" onsubmit="return false">${fields.map(f => UI.field(f, nilai[f.k])).join('')}</form>`;
    let out = null;
    const ok = await UI.modal(judul, html, { lebar, tombol: [{ t: 'Batal', kelas: 'sek', nilai: false }, { t: simpan, aksi: m => {
      const o = {};
      for (const f of fields) {
        if (f.tipe === 'info') continue;
        let v;
        if (f.tipe === 'multi') v = $$(`[name="${f.k}"]:checked`, m).map(x => x.value);
        else if (f.tipe === 'cek') v = $(`[name="${f.k}"]`, m).checked;
        else if (f.tipe === 'baris') v = $(`[name="${f.k}"]`, m).value.split('\n').map(x => x.trim()).filter(Boolean);
        else { v = $(`[name="${f.k}"]`, m).value.trim(); if (f.tipe === 'angka') v = v === '' ? '' : +v; }
        if (f.wajib && (v === '' || v == null || (Array.isArray(v) && !v.length))) { UI.toast(`${f.t} wajib diisi`, 'peringatan'); $(`[name="${f.k}"]`, m)?.focus(); return false; }
        o[f.k] = v;
      }
      out = o;
    } }] });
    return ok ? out : null;
  },
  field(f, v) {
    v = v ?? f.nilai ?? '';
    const lab = `<span>${esc(f.t)}${f.wajib ? ' <i class="wajib">*</i>' : ''}</span>`;
    const bantu = f.bantu ? `<small>${f.bantu}</small>` : '';
    const cls = `fld ${f.lebar || ''}`;
    if (f.tipe === 'info') return `<div class="fld penuh info-f">${f.t}</div>`;
    if (f.tipe === 'pilih') return `<label class="${cls}">${lab}<select name="${f.k}">${(f.kosong ? `<option value="">${f.kosong}</option>` : '') + f.opsi.map(o => { const [val, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>${bantu}</label>`;
    if (f.tipe === 'area') return `<label class="${cls} penuh">${lab}<textarea name="${f.k}" rows="${f.baris || 3}">${esc(v)}</textarea>${bantu}</label>`;
    if (f.tipe === 'baris') return `<label class="${cls} penuh">${lab}<textarea name="${f.k}" rows="${f.baris || 3}" placeholder="satu per baris">${esc((v || []).join('\n'))}</textarea>${bantu}</label>`;
    if (f.tipe === 'cek') return `<label class="${cls} cek"><input type="checkbox" name="${f.k}" ${v ? 'checked' : ''}> ${esc(f.t)}${bantu}</label>`;
    if (f.tipe === 'multi') return `<fieldset class="${cls} penuh"><legend>${esc(f.t)}</legend><div class="chips-pilih">${f.opsi.map(o => { const [val, t] = Array.isArray(o) ? o : [o, o];
      return `<label class="chip-cek"><input type="checkbox" name="${f.k}" value="${esc(val)}" ${(v || []).includes(val) ? 'checked' : ''}><span>${esc(t)}</span></label>`; }).join('')}</div>${bantu}</fieldset>`;
    const tipe = f.tipe === 'angka' ? 'number' : f.tipe === 'tanggal' ? 'date' : f.tipe === 'url' ? 'url' : f.tipe === 'tel' ? 'tel' : 'text';
    return `<label class="${cls}">${lab}<input name="${f.k}" type="${tipe}" value="${esc(v)}" ${f.tipe === 'angka' ? 'step="any" inputmode="decimal"' : ''} placeholder="${esc(f.ph || '')}">${bantu}</label>`;
  },
  opsiSDM(filter) { return D.sdm.filter(s => s.aktif !== false && (!filter || filter(s))).sort((a, b) => a.nama.localeCompare(b.nama)).map(s => [s.id, s.nama]); },

  /* ---------- tampilan kecil ---------- */
  ayat(k, gelap) {
    const a = AYAT[k]; if (!a) return '';
    return `<div class="ayat ${gelap ? 'gelap' : ''}" data-ayat="${k}"><span class="ar" lang="ar" dir="rtl">${a.ar}</span><span class="tr">“${esc(a.id)}”</span><span class="ref">${a.ref}</span>${gelap ? `<button class="ayat-ganti" aria-label="Ayat berikutnya">›</button>` : ''}</div>`;
  },
  /** ayat di dalam hero: pita kaca bergaris emas, ringkas */
  ayatHero(k, { ganti } = {}) {
    const a = AYAT[k]; if (!a) return '';
    const bintang = '<svg class="ha-bintang" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.6 4.2L19 4.9l-1.3 4.5L22 12l-4.3 2.6L19 19.1l-4.4-1.3L12 22l-2.6-4.2L5 19.1l1.3-4.5L2 12l4.3-2.6L5 4.9l4.4 1.3z"/><circle cx="12" cy="12" r="3.2"/></svg>';
    return `<figure class="hero-ayat" data-ayat="${k}">
      <p class="ha-ar" lang="ar" dir="rtl">${a.ar}</p>${bintang}
      <figcaption class="ha-tr"><span>${esc(a.id)}</span><cite>${a.ref}</cite></figcaption>
      ${ganti ? '<button class="ayat-ganti" aria-label="Ayat berikutnya" title="Ayat berikutnya">›</button>' : ''}</figure>`;
  },
  hero(judul, sub, { eyebrow = '', aksi = '', ayat = '' } = {}) {
    const lmb = lambang(App.halKini), foto = FOTO_HAL[App.halKini];
    return `<section class="hero anim ${lmb ? 'ada-lmb' : ''} ${foto ? 'ada-foto' : ''}">${foto ? `<span class="hero-foto" style="background-image:url(assets/${foto})" aria-hidden="true"></span>` : UI.ornamen()}<i class="hero-sinar" aria-hidden="true"></i><div class="hero-isi"><div class="hero-judul">${lmb}<div>${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ''}<h1>${judul}</h1>${sub ? `<p>${sub}</p>` : ''}</div></div>${aksi ? `<div class="hero-aksi">${aksi}</div>` : ''}</div>${ayat ? UI.ayatHero(ayat) : ''}</section>`;
  },
  /** Lentera di pojok kanan atas: menyala = mode gelap, padam = mode terang. */
  tombolTema() {
    const g = Tema.aktif() === 'gelap';
    return `<button class="lentera ${g ? 'nyala' : ''}" data-act="gantiTema" role="switch" aria-checked="${g}" aria-label="Mode gelap" title="${g ? 'Ketuk untuk mode terang' : 'Ketuk untuk mode gelap'}">
      <svg class="lt-svg" viewBox="0 0 32 44" aria-hidden="true">
        <defs><radialGradient id="ltApi" cx="50%" cy="60%" r="55%"><stop offset="0" stop-color="#FFF4C8"/><stop offset=".45" stop-color="#FFC54D"/><stop offset="1" stop-color="#E0701F" stop-opacity="0"/></radialGradient></defs>
        <path class="lt-rantai" d="M16 1v4"/><circle class="lt-cincin" cx="16" cy="6.5" r="2"/>
        <path class="lt-atap" d="M9 14c0-4 3.2-5.6 7-5.6S23 10 23 14z"/><path class="lt-atap" d="M7.5 14h17l-1.5 2.4h-14z"/>
        <path class="lt-kaca" d="M10 16.4h12l1.6 4.4v10.8L22 36H10l-1.6-4.4V20.8z"/>
        <path class="lt-rusuk" d="M16 16.4V36M10 16.4l-1.6 4.4M22 16.4l1.6 4.4M8.4 26.2h15.2"/>
        <ellipse class="lt-cahaya" cx="16" cy="27" rx="9" ry="11"/>
        <path class="lt-api" d="M16 22.2c1.9 2.3 2.9 3.9 2.9 5.4a2.9 2.9 0 0 1-5.8 0c0-1.5 1-3.1 2.9-5.4z"/>
        <path class="lt-alas" d="M9.4 36h13.2l-1.4 3H10.8z"/><path class="lt-alas" d="M13 39h6l-.8 2.6h-4.4z"/>
      </svg><span class="lt-teks"><b>${g ? 'Gelap' : 'Terang'}</b><small>${g ? 'lentera menyala' : 'ketuk untuk gelap'}</small></span></button>`;
  },
  ornamen() {
    return '<span class="ornamen" aria-hidden="true"></span>';
  },
  foto(s, uk = 40) {
    if (s && s.foto) return `<img class="ava" style="width:${uk}px;height:${uk}px" src="${s.foto}" alt="">`;
    const ini = String(s?.nama || '?').replace(/^(Tgk\.|Ustadzah|Ustadz|Bapak|Ibu|Saudara)\s+/i, '').split(/[\s,]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    return `<span class="ava ini ${s?.jk === 'P' ? 'p' : ''}" style="width:${uk}px;height:${uk}px;font-size:${uk * .36}px">${esc(ini)}</span>`;
  },
  namaLink(id) { const s = Hitung.sdm(id); return s ? `<a class="nmlink" href="#/profil/${s.id}">${esc(s.nama)}</a>` : '–'; },
  pil(t, k = '') { return `<span class="pil ${k}">${esc(t)}</span>`; },
  /** Kartu "Kurangi animasi" di Pengaturan → Tampilan */
  tombolTenang() {
    const on = (() => { try { return localStorage.getItem('rq-tenang') === '1'; } catch (e) { return false; } })();
    return `<button class="btn sek kecil" data-act="alihTenang" aria-pressed="${on}">${on ? '✓ ' : ''}Kurangi animasi</button>`;
  },
  /** Pemilih semester (direktori): pemetaan & JP disimpan per semester. */
  /** bilah muat tipis di atas layar (dipanggil berpasangan true/false) */
  muat(on) {
    this._nMuat = Math.max(0, (this._nMuat || 0) + (on ? 1 : -1));
    let b = document.getElementById('muat-bar');
    if (!b) { b = document.createElement('div'); b.id = 'muat-bar'; b.setAttribute('aria-hidden', 'true'); document.body.appendChild(b); }
    b.classList.toggle('on', this._nMuat > 0);
  },
  /** Pemilih semester (direktori): ‹ [daftar] › + status */
  pilihSem(tambahan = '') {
    const kini = Hitung.semester().key, k = Hitung.semLihat, daftar = Hitung.semesterTersedia(), i = daftar.indexOf(k);
    const geser = (arah, j, lbl) => { const ke = daftar[j];
      return `<button class="sem-geser" data-act="semGeser" data-ke="${ke || ''}" ${ke ? '' : 'disabled'} aria-label="${lbl}" title="${ke ? lbl + ': ' + Hitung.semKey(ke).nama : lbl}">${arah}</button>`; };
    const opsi = daftar.map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${Hitung.semKey(x).nama}${x === kini ? ' · berjalan' : x > kini ? ' · berikutnya' : ''}${Hitung.adaPem(x) ? '' : Hitung.arsip(x) ? ' (arsip)' : ' (kosong)'}</option>`).join('');
    const status = k === kini ? '<span class="pil ok">● Berjalan</span>'
      : `<span class="pil peringatan">${k > kini ? 'Semester berikutnya' : 'Semester lalu'}</span><button class="btn sek kecil" data-act="semKini">↺ Kembali ke semester berjalan</button>`;
    return `<div class="sem-bar"><span class="sem-ik" aria-hidden="true">${ikon('kalender')}</span>
      <div class="sem-isi"><small class="sem-lbl">Semester / tahun ajaran</small>
        <div class="sem-pilih">${geser('‹', i + 1, 'Semester sebelumnya')}<select data-ubah="gantiSem" aria-label="Pilih semester">${opsi}</select>${geser('›', i - 1, 'Semester berikutnya')}</div></div>
      <div class="sem-status">${status}${tambahan}</div></div>`;
  },
  /** Tanda kecil "Terakhir diubah oleh … · waktu" (diisi otomatis oleh basis data). */
  jejakUbah(o) {
    if (!o || !o.diubah) return '';
    const w = new Date(o.diubah); if (isNaN(w)) return '';
    return `<p class="jejak-ubah">${ikon('pena', 'kecil')} Terakhir diubah${o.diubah_oleh ? ` oleh <b>${esc(o.diubah_oleh)}</b>` : ''} · ${w.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>`;
  },
  tingkat(t) { return `<span class="tk tk-${String(t).toLowerCase()}" title="Predikat mandat ${t}${KET_PREDIKAT[t] ? ' · ' + KET_PREDIKAT[t] : ''}">${t}</span>`; },
  kosong(t, aksi = '') { return `<div class="kosong">${UI.ornamen()}<p>${t}</p>${aksi}</div>`; },
  waLink(hp) { if (!hp) return '–'; let n = String(hp).replace(/\D/g, ''); if (n.startsWith('0')) n = '62' + n.slice(1); return `<a href="https://wa.me/${n}" target="_blank" rel="noopener">${ikon('wa', 'kecil')} ${esc(hp)}</a>`; },

  /* ---------- grafik ---------- */
  /** batang JP bertumpuk (madrasah/tahfidz/LPP) dengan garis batas predikat */
  batang(m, maks, { tipis } = {}) {
    const B = Hitung.A.batas_jp; maks = Math.max(maks, B.a * 1.1);
    const seg = Object.keys(KAT).map(k => m.per[k] > 0 ? `<i style="width:${m.per[k] / maks * 100}%;background:${KAT[k].warna}" title="${KAT[k].nama}: ${bulat(m.per[k], 1)} JP/bulan"></i>` : '').join('');
    const garis = ['d', 'c', 'b', 'a'].map(k => `<b class="gb" style="left:${B[k] / maks * 100}%" title="Predikat ${k.toUpperCase()} mulai ${B[k]} JP/bulan"></b>`).join('');
    return `<div class="batang ${tipis ? 'tipis' : ''}"><div class="isi">${seg}</div>${garis}</div>`;
  },
  /** batang bebas: segs = [{ v, warna, t }] */
  batangSeg(segs, maks, { tipis } = {}) {
    maks = Math.max(maks, 1);
    return `<div class="batang ${tipis ? 'tipis' : ''}"><div class="isi">${segs.filter(x => x.v > 0).map(x => `<i style="width:${x.v / maks * 100}%;background:${x.warna}" title="${esc(x.t || '')}"></i>`).join('')}</div></div>`;
  },
  legenda() { return `<div class="legenda">${Object.values(KAT).map(k => `<span><i style="background:${k.warna}"></i>${k.nama}</span>`).join('')}<span><b class="gb-l"></b>Batas predikat</span></div>`; },
  spark(nilai, { w = 90, h = 26, warna = 'var(--biru)' } = {}) {
    const v = nilai.filter(x => x != null); if (v.length < 2) return `<svg class="spark" width="${w}" height="${h}"></svg>`;
    const mx = Math.max(...v), mn = Math.min(...v), rg = mx - mn || 1;
    const pts = nilai.map((x, i) => x == null ? null : [i / (nilai.length - 1) * (w - 4) + 2, h - 3 - (x - mn) / rg * (h - 6)]).filter(Boolean);
    const last = pts[pts.length - 1];
    return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline fill="none" style="stroke:${warna}" stroke-width="1.6" stroke-linejoin="round" points="${pts.map(p => p.join(',')).join(' ')}"/><circle cx="${last[0]}" cy="${last[1]}" r="2.4" style="fill:${warna}"/></svg>`;
  },
  cincin(skor, uk = 64) {
    const r = uk / 2 - 5, c = 2 * Math.PI * r, warna = skor >= 5 ? '#3E6B2F' : skor === 4 ? '#B8923A' : skor === 3 ? '#3F5E6B' : '#B42F26';
    return `<svg class="cincin" width="${uk}" height="${uk}" viewBox="0 0 ${uk} ${uk}"><circle cx="${uk / 2}" cy="${uk / 2}" r="${r}" fill="none" style="stroke:var(--cincin-latar,rgba(0,0,0,.1))" stroke-width="6"/>
      <circle cx="${uk / 2}" cy="${uk / 2}" r="${r}" fill="none" stroke="${warna}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c * skor / 5} ${c}" transform="rotate(-90 ${uk / 2} ${uk / 2})"/>
      <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-size="${uk * .28}" font-weight="700" fill="currentColor">${skor}/5</text></svg>`;
  },
  /** grafik kolom per semester; seri = [{label, nilai:[{v,warna}], teks}] */
  kolom(seri, { tinggi = 140, satuan = '' } = {}) {
    const maks = Math.max(1, ...seri.map(s => s.nilai.reduce((a, b) => a + (b.v || 0), 0)));
    return `<div class="kolom-wrap"><div class="kolom" style="height:${tinggi}px">${seri.map(s => { const tot = s.nilai.reduce((a, b) => a + (b.v || 0), 0);
      return `<div class="kol" title="${esc(s.label)}: ${s.teks ?? tot} ${satuan}"><span class="kv">${s.teks ?? (tot ? bulat(tot) : '')}</span><div class="kb">${s.nilai.map(n => n.v ? `<i style="height:${n.v / maks * 100}%;background:${n.warna}"></i>` : '').join('')}</div><span class="kl">${esc(s.label)}</span></div>`; }).join('')}</div></div>`;
  },

  /* ---------- foto ---------- */
  async kompresFoto(file, maksKB = 40) {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    const sisi = Math.min(img.width, img.height), sx = (img.width - sisi) / 2, sy = (img.height - sisi) / 2;
    let uk = 320, q = .82, url;
    for (let i = 0; i < 12; i++) {
      const c = document.createElement('canvas'); c.width = c.height = uk;
      c.getContext('2d').drawImage(img, sx, sy, sisi, sisi, 0, 0, uk, uk);
      url = c.toDataURL('image/jpeg', q);
      if (url.length * .75 / 1024 <= maksKB) break;
      if (q > .5) q -= .08; else uk = Math.round(uk * .85);
    }
    return url;
  },
  unduh(nama, isi, tipe = 'application/json') {
    const b = isi instanceof Blob ? isi : new Blob([isi], { type: tipe });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  },
  async muatSkrip(src) {
    if ($$('script').some(s => s.src === src)) return;
    await new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Gagal memuat pustaka. Periksa internet.')); document.head.appendChild(s); });
  }
};
