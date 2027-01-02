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
  cek: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  dashboard: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
  sdm: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.6c2.4.2 4 1.8 4.5 4.4"/>',
  pemetaan: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  pendidikan: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
  lpp: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14l-1.5 7 5-3 5 3-1.5-7"/>',
  kalender: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  sk: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  tahun: '<path d="M4 7h16v13H4zM3 3.5h18V7H3z"/><path d="M9.5 11h5"/>',
  persuratan: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/>',
  laporan: '<path d="M5 3h14v18H5z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  keputusan: '<path d="M4 12l5 5L20 6"/>',
  pengaturan: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.6-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 14H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 9.6 3.6V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1.3z"/>',
  lainnya: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', pena: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>', cetak: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><path d="M7 14h10v7H7z"/>',
  unduh: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>', cari: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/>', tutup: '<path d="M6 6l12 12M18 6L6 18"/>', kiri: '<path d="M15 5l-7 7 7 7"/>', kanan: '<path d="M9 5l7 7-7 7"/>',
  kunci: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', keluar: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  sdmTambah: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5M19 7v6M16 10h6"/>', skTambah: '<path d="M13 3H6v18h13v-9"/><path d="M9 13h6M9 17h4M18 3v6M15 6h6"/>',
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
  persuratan: `<rect x="6" y="12" width="36" height="25" rx="3"/><path d="M7 14l17 13 17-13"/><path d="M7 35.5l12-11M41 35.5l-12-11"/><g class="lb-lembar"><path d="M16 12V5h16v7"/><path d="M20 9h8"/></g>`,
  laporan: `<path d="M17 4h22v30H17z"/><g class="lb-lembar"><path d="M9 11h22v33H9z"/><path d="M14 18h12M14 22h8"/><path class="lb-grafik" d="M14 38v-5M19 38v-9M24 38v-6"/></g>`,
  keputusan: `<path d="M24 7v33M16 41h16"/><circle cx="24" cy="6" r="1.8"/><g class="lb-neraca"><path d="M7 13h34"/><path d="M7 13l-4.5 10M7 13l4.5 10M41 13l-4.5 10M41 13l4.5 10"/><path d="M2 23a5 3.2 0 0 0 10 0zM36 23a5 3.2 0 0 0 10 0z"/></g>`,
  pengaturan: `<g class="lb-roda r1"><path d="M28.2 18.5L31.9 19.0L31.9 23.0L28.2 23.5L27.3 25.7L29.5 28.7L26.7 31.5L23.7 29.3L21.5 30.2L21.0 33.9L17.0 33.9L16.5 30.2L14.3 29.3L11.3 31.5L8.5 28.7L10.7 25.7L9.8 23.5L6.1 23.0L6.1 19.0L9.8 18.5L10.7 16.3L8.5 13.3L11.3 10.5L14.3 12.7L16.5 11.8L17.0 8.1L21.0 8.1L21.5 11.8L23.7 12.7L26.7 10.5L29.5 13.3L27.3 16.3z"/><circle cx="19" cy="21" r="4"/></g><g class="lb-roda r2"><path d="M40.1 33.1L42.8 33.4L42.8 36.6L40.1 36.9L39.3 38.5L40.3 41.0L37.5 42.6L35.9 40.4L34.1 40.4L32.5 42.6L29.7 41.0L30.7 38.5L29.9 36.9L27.2 36.6L27.2 33.4L29.9 33.1L30.7 31.5L29.7 29.0L32.5 27.4L34.1 29.6L35.9 29.6L37.5 27.4L40.3 29.0L39.3 31.5z"/><circle cx="35" cy="35" r="2.3"/></g>`
};
/* kotak arsip: lembar data masuk, gembok di badannya */
LAMBANG.tahun = `<g class="lb-lembar"><path d="M14 15V4h20v11"/><path d="M19 8.5h10"/></g><rect x="5" y="15" width="38" height="8" rx="2"/><path d="M8.5 23v17a3 3 0 0 0 3 3h25a3 3 0 0 0 3-3V23"/><path d="M20.5 32v-2a3.5 3.5 0 0 1 7 0v2"/><rect class="lb-hari" x="18" y="32" width="12" height="7.5" rx="1.6"/>`;
LAMBANG.dashboard = LAMBANG.ringkasan; LAMBANG.profil = LAMBANG.sdm;
const lambang = k => { const s = LAMBANG[k]; if (!s) return '';
  return `<span class="hero-lmb lmb-${k}" aria-hidden="true"><svg viewBox="0 0 48 48">${s.replace(/<(path|rect|circle)(?![^>]*class="lb-sapu)/g, '<$1 pathLength="1"')}</svg></span>`; };

/** Foto di tengah kepala halaman: [berkas, posisi tegak]. */
/** saran kelayakan versi layar; naskah cetak tetap memakai kalimat lengkap dari Hitung.kesiapan */
const saranRingkas = s => String(s || '').replace('Dapat diusulkan menjadi SDM Tetap', 'Bisa diusulkan jadi Tetap').replace('Layak tugas tambahan/jabatan', 'Layak jabatan')
  .replace(/^JP sudah tinggi.*/, 'JP sudah tinggi').replace(/^JP masih sedikit.*/, 'JP masih sedikit').replace('JP terus meningkat', 'JP naik').replace(/^JP menurun.*/, 'JP menurun');
const FOTO_HAL = { persuratan: ['rq-masjid.jpg', 33], ringkasan: ['rq-masjid.jpg', 33], peta: ['rq-apel-halaman.jpg', 38], kesiapan: ['rq-apel-panggung.jpg', 62], sdm: ['rq-apel-panggung.jpg', 62], pemetaan: ['rq-apel-halaman.jpg', 38],
  pendidikan: ['foto-kajian.jpg', 45], lpp: ['foto-santri-dekat.jpg', 40], kalender: ['rq-apel-panggung.jpg', 62], sk: ['rq-masjid.jpg', 33], laporan: ['foto-madrasah.jpg', 50],
  pengaturan: ['rq-masjid.jpg', 33] };
/** Logo RQ sebagai garis vektor: badan (Ra & Qaf) dan dua nuqta. */
const LOGO_RQ = { badan: 'M286.5 901.3C317.8 899.4 348.3 893.0 375.5 882.6C377.9 881.7 381.2 880.4 382.8 879.8C390.3 876.9 408.7 868.0 417.8 862.7C429.5 856.0 447.0 844.2 454.0 838.2C455.7 836.7 458.6 834.3 460.4 832.9C472.3 823.5 491.6 802.9 503.2 787.3C509.1 779.4 519.2 764.3 521.1 760.4C521.6 759.5 523.1 756.8 524.5 754.4C529.4 745.9 535.1 733.8 539.5 722.8C540.7 719.7 542.3 715.7 543.0 714.0C550.8 694.4 558.7 661.2 561.5 635.8C561.8 633.3 562.3 629.3 562.5 627.0C562.8 624.7 563.2 620.0 563.3 616.5C563.5 613.0 563.8 607.0 564.0 603.1C564.4 594.7 564.3 573.0 563.7 566.2C563.5 563.6 563.0 557.4 562.6 552.3C562.3 547.3 561.6 540.5 561.2 537.3C560.7 534.1 560.3 530.3 560.2 528.8C560.0 527.4 559.7 524.9 559.3 523.3C559.0 521.8 558.6 519.4 558.5 518.0C558.2 514.4 556.0 502.4 554.1 493.7C553.7 491.6 552.9 487.7 552.3 485.0C551.3 479.9 550.7 478.7 549.2 478.2C547.4 477.6 548.9 476.3 519.3 504.6C515.0 508.8 509.3 514.2 506.7 516.7C504.0 519.1 498.0 524.8 493.4 529.3C488.8 533.8 482.1 540.2 478.6 543.5C469.9 551.7 469.5 552.3 470.5 557.0C470.8 558.4 471.3 562.1 471.7 565.2C472.0 568.3 472.5 572.3 472.8 574.2C473.3 577.7 473.8 583.0 474.3 591.3C474.5 594.2 474.8 598.6 475.0 601.2C475.6 608.2 475.0 636.4 474.2 639.7C474.1 640.1 473.8 643.2 473.5 646.4C472.5 658.9 469.3 676.4 465.8 688.6C453.1 733.5 431.6 767.9 397.3 798.4C380.0 813.8 352.2 830.8 331.0 839.0C328.7 839.9 325.4 841.2 323.7 841.9C317.6 844.4 300.5 849.9 296.0 850.8C294.4 851.1 290.8 852.0 288.0 852.7C278.1 855.2 261.6 857.6 244.8 859.1C237.3 859.7 212.2 859.6 206.5 858.9C203.9 858.6 199.3 858.1 196.2 857.8C193.0 857.5 188.3 857.0 185.7 856.5C183.0 856.1 180.1 855.6 179.2 855.5C165.3 853.7 136.6 845.5 122.8 839.4C121.2 838.7 118.3 837.4 116.5 836.7C114.7 835.9 109.5 833.4 105.0 831.2C83.7 820.5 64.1 806.8 45.4 789.5C25.4 770.8 48.0 803.6 69.9 825.0C100.6 855.0 137.5 876.3 181.3 889.5C201.9 895.6 227.2 900.0 250.3 901.4C254.6 901.7 281.9 901.6 286.5 901.3ZM244.8 825.6C270.5 823.2 290.0 818.5 313.0 809.1C333.6 800.6 355.2 786.9 370.0 772.8C371.6 771.4 373.6 769.5 374.6 768.7C378.2 765.6 388.8 753.6 394.4 746.2C411.7 723.3 424.4 696.4 429.8 671.2C432.0 661.2 432.9 656.2 433.3 652.7C433.5 650.9 434.1 647.2 434.5 644.5C435.5 638.4 437.2 624.9 437.5 620.8C437.6 619.2 437.9 615.5 438.2 612.7C438.8 606.9 438.7 592.2 438.1 584.5C437.9 582.1 437.5 577.8 437.3 574.8C437.1 571.9 436.7 568.2 436.5 566.7C436.2 565.1 435.6 561.0 435.2 557.5C432.8 539.1 425.4 512.0 418.3 495.7C417.4 493.6 415.9 490.3 415.1 488.3C392.0 435.1 347.8 396.8 302.5 390.9C237.6 382.3 179.5 427.8 150.0 510.4C143.8 527.8 138.2 554.0 136.5 574.0C136.2 577.2 135.8 581.0 135.6 582.3C133.3 599.9 137.6 657.5 141.6 663.0C143.4 665.4 132.6 665.1 245.8 665.4C352.1 665.6 349.4 665.6 350.5 667.1C352.6 670.1 343.5 688.9 333.4 702.5C319.6 721.0 293.5 738.5 270.5 744.8C261.5 747.2 259.4 747.7 254.7 748.7C251.8 749.2 247.2 749.9 244.5 750.2C241.8 750.4 238.1 750.8 236.4 751.0C232.4 751.4 223.2 751.4 218.4 751.0C208.9 750.1 204.3 749.6 202.2 749.1C200.9 748.8 198.1 748.3 196.0 747.8C165.5 741.5 134.2 722.0 115.8 697.8C96.1 672.0 87.6 647.1 83.6 604.2C82.2 588.1 82.2 561.2 83.7 548.2C84.4 541.7 85.7 532.0 86.2 529.3C86.5 527.8 87.0 524.8 87.3 522.7C90.1 506.3 99.4 475.1 106.2 459.5C107.0 457.5 108.5 454.1 109.3 452.0C114.9 438.5 126.0 415.6 135.8 397.3C137.5 394.1 140.8 387.8 143.2 383.3C145.6 378.8 149.8 371.1 152.6 366.2C155.3 361.2 158.4 355.5 159.5 353.5C160.5 351.6 162.0 349.0 162.7 347.8C163.4 346.6 164.6 344.4 165.4 342.9C166.1 341.4 167.4 339.0 168.2 337.7C177.6 321.1 193.8 287.2 201.5 268.2C207.3 253.7 214.5 232.5 217.1 221.7C217.6 219.7 218.5 216.1 219.2 213.7C222.4 201.3 225.7 180.9 227.3 163.7C228.4 152.4 228.1 121.3 226.8 110.7C226.5 108.4 226.1 104.8 225.8 102.7C225.4 99.1 225.2 97.4 223.8 89.3C221.8 77.3 219.2 65.7 214.8 50.4C211.1 37.6 201.0 10.8 199.2 9.4C197.5 8.0 197.3 10.2 198.3 18.2C199.4 26.5 200.3 35.8 200.7 42.3C200.9 45.7 201.2 51.0 201.4 54.0C201.8 60.2 201.4 70.4 200.0 88.2C197.4 120.0 185.4 165.3 171.7 194.5C170.9 196.2 169.5 199.3 168.6 201.5C164.1 212.4 149.1 240.3 138.4 257.7C132.8 266.7 131.0 269.5 121.3 284.2C112.6 297.2 108.6 303.0 100.1 314.8C98.5 317.0 95.2 321.8 92.7 325.3C90.3 328.9 87.8 332.4 87.2 333.2C85.3 335.5 73.8 352.6 68.2 361.5C41.1 404.2 24.7 441.1 13.5 484.7C9.5 500.1 5.3 525.3 4.6 538.2C4.5 541.3 4.1 545.7 3.8 548.0C3.0 554.0 3.0 589.9 3.8 596.8C4.1 599.4 4.5 604.3 4.7 607.7C4.9 611.1 5.3 616.1 5.7 618.8C6.0 621.6 6.5 625.6 6.8 627.7C9.3 646.8 14.6 671.0 18.7 681.3C19.2 682.7 20.4 686.0 21.3 688.6C35.3 728.4 68.3 769.7 102.7 790.5C104.4 791.6 106.5 792.9 107.3 793.4C112.9 797.3 127.7 804.8 138.7 809.4C150.9 814.4 170.3 820.1 182.7 822.2C184.4 822.5 186.8 822.9 187.9 823.2C190.9 823.9 203.2 825.3 210.0 825.7C213.2 825.9 215.9 826.1 216.0 826.2C216.4 826.6 239.5 826.0 244.8 825.6ZM226.5 592.5C224.7 591.9 223.8 590.7 223.4 588.6C218.8 563.4 222.2 538.3 233.3 516.0C236.4 509.8 241.1 502.9 245.4 498.3C246.4 497.3 248.8 494.7 250.8 492.5C255.3 487.7 261.0 482.8 268.8 477.0C275.7 472.0 279.0 468.9 281.4 465.4C283.9 461.7 285.0 461.7 287.5 465.4C290.5 469.7 293.3 472.4 299.7 476.9C309.7 484.0 318.6 492.5 327.3 503.4C332.2 509.5 338.7 522.5 341.2 530.8C341.8 532.9 342.8 536.3 343.4 538.5C344.1 540.7 344.7 543.4 344.8 544.5C345.0 545.6 345.3 548.2 345.7 550.3C347.2 559.6 347.1 575.0 345.5 584.8C344.6 590.0 344.3 590.9 342.5 592.1C341.3 593.1 229.0 593.4 226.5 592.5Z',
  nuqta: ['M303.3 356.5C304.2 356.0 346.7 313.6 347.9 311.9C349.0 310.4 348.9 308.7 347.6 307.1C344.6 303.6 302.5 261.9 301.4 261.5C298.9 260.4 297.7 261.5 266.9 292.8C252.2 307.8 252.3 307.7 253.2 310.0C253.7 311.2 297.3 355.2 299.2 356.4C300.4 357.1 302.0 357.2 303.3 356.5Z', 'M301.6 256.2C303.1 255.4 346.5 211.6 347.0 210.4C347.8 208.3 348.0 208.5 323.7 184.3C299.5 160.0 299.7 160.2 297.6 161.0C296.3 161.5 252.2 205.4 251.6 206.7C250.7 209.0 250.1 208.3 275.1 233.3C300.6 258.8 299.1 257.5 301.6 256.2Z'] };
const logoRQ = (c = '') => `<svg class="logo-rq ${c}" viewBox="0 0 566 904" aria-hidden="true"><path fill-rule="evenodd" d="${LOGO_RQ.badan}"/>${LOGO_RQ.nuqta.map(n => `<path class="nq" d="${n}"/>`).join('')}</svg>`;
/** Siluet logo RQ (satu gambar dipakai bersama lewat <use>) untuk sudut kartu. */
const siluetRQ = () => '<svg class="siluet" viewBox="0 0 566 904" aria-hidden="true"><use href="#rq-siluet"/></svg>';
/** Lengkung kubah dari ruang kosong huruf Qaf, dipakai sebagai bingkai inisial. */
document.addEventListener('DOMContentLoaded', () => document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="gerbang" clipPathUnits="objectBoundingBox"><path d="${GERBANG}"/></clipPath><symbol id="rq-siluet" viewBox="0 0 566 904"><path fill-rule="evenodd" d="${LOGO_RQ.badan}"/>${LOGO_RQ.nuqta.map(n => `<path d="${n}"/>`).join('')}</symbol></svg>`));
const GERBANG = 'M.028 1Q0 .894 0 .788C0 .47 .206 .273 .381 .152C.437 .114 .484 .068 .5 0C.516 .068 .563 .114 .619 .152C.794 .273 1 .47 1 .788Q1 .894 .972 1Z';
/** Tanggal Hijriah (Ummul Qura): { hari, bulan, tahun } */
const _hij = (() => { try { return new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return null; } })();
const hijriah = t => { const o = { hari: '', bulan: '', tahun: '' }; if (!_hij) return o;
  _hij.formatToParts(t).forEach(p => { if (p.type === 'day') o.hari = p.value; if (p.type === 'month') o.bulan = p.value; if (p.type === 'year') o.tahun = p.value.replace(/\D/g, ''); }); return o; };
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
    if (f.tipe === 'nomor') return `<label class="${cls} isi-nomor penuh" data-id="${esc(f.id || '')}">${lab}<span class="in-no"><b>01.</b><input name="${f.k}" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="000" aria-label="Nomor urut" value="${esc(v)}"><b data-ekor>.YTM${Hitung.nomorSK(f.tanggal, 1).split('.YTM')[1]}</b></span><small data-ket>${ketNomorSurat(f.tanggal, v, f.id)}</small></label>`;
    const tipe = f.tipe === 'angka' ? 'number' : f.tipe === 'tanggal' ? 'date' : f.tipe === 'url' ? 'url' : f.tipe === 'tel' ? 'tel' : 'text';
    return `<label class="${cls}">${lab}<input name="${f.k}" type="${tipe}" value="${esc(v)}" ${f.tipe === 'angka' ? 'step="any" inputmode="decimal"' : ''} placeholder="${esc(f.ph || '')}">${bantu}</label>`;
  },
  opsiSDM(filter) { return D.sdm.filter(s => s.aktif !== false && (!filter || filter(s))).sort((a, b) => a.nama.localeCompare(b.nama)).map(s => [s.id, s.nama]); },

  /* ---------- tampilan kecil ---------- */
  ayat(k, gelap) {
    const a = AYAT[k]; if (!a) return '';
    return `<div class="ayat ${gelap ? 'gelap' : ''}" data-ayat="${k}"><span class="ar" lang="ar" dir="rtl">${a.ar}</span><span class="tr">“${esc(a.id)}”</span><span class="ref">${a.ref}</span>${gelap ? `<button class="ayat-ganti" aria-label="Ayat berikutnya">›</button>` : ''}</div>`;
  },
  /** ayat di kepala halaman: Arab, terjemahan, rujukan (di HP terjemahan tampil saat diketuk) */
  ayatHero(k, { ganti } = {}) {
    const a = AYAT[k]; if (!a) return '';
    return `<figure class="rqh-ayat" data-ayat="${k}"><p class="ar" lang="ar" dir="rtl">${a.ar}</p>
      <figcaption><span>“${esc(a.id)}”</span> <cite>${a.ref}</cite></figcaption>${ganti ? '<button class="ayat-ganti" aria-label="Ayat berikutnya" title="Ayat berikutnya">›</button>' : ''}</figure>`;
  },
  /** Kepala halaman ringkas: judul di kiri, foto di tengah, ayat di kanan; di bawahnya baris tab & tombol. */
  hero(judul, sub, { aksi = '', ayat = '', tabs = '', kelas = '', ganti = false } = {}) {
    const [foto, y] = FOTO_HAL[App.halKini] || FOTO_HAL.ringkasan;
    return `<section class="rqh ${kelas}"><span class="rqh-foto" style="background-image:url(assets/${foto});background-position:50% ${y}%" aria-hidden="true"></span><div class="rqh-kiri">${lambang(App.halKini)}<div><h1>${judul}</h1>${sub ? `<div class="rqh-sub">${sub}</div>` : ''}</div></div>${ayat ? UI.ayatHero(ayat, { ganti }) : ''}</section>${aksi || tabs ? `<div class="rq-bar">${tabs}${aksi ? `<div class="rq-aksi">${aksi}</div>` : ''}</div>` : ''}`;
  },
  /** Lentera di pojok kanan atas: menyala = mode gelap, padam = mode terang. */
  tombolTema() {
    const g = Tema.aktif() === 'gelap';
    return `<button class="lentera ${g ? 'nyala' : ''}" data-act="gantiTema" role="switch" aria-checked="${g}" aria-label="Mode gelap" title="${g ? 'Ketuk untuk mode terang' : 'Ketuk untuk mode gelap'}">
      <svg class="lt-svg" viewBox="0 0 32 44" aria-hidden="true">
        <defs><radialGradient id="ltApi" cx="50%" cy="60%" r="55%"><stop offset="0" stop-color="#F1FAFA"/><stop offset=".45" stop-color="#A9E3E6"/><stop offset="1" stop-color="#2C8A8F" stop-opacity="0"/></radialGradient></defs>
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
    return `<span class="ava ini ${s?.jk === 'P' ? 'p' : ''}" style="width:${uk}px;height:${uk}px;font-size:${Math.max(12, uk * .36)}px">${esc(ini)}</span>`;
  },
  namaLink(id) { const s = Hitung.sdm(id); return s ? `<a class="nmlink" href="#/profil/${s.id}">${esc(s.nama)}</a>` : '–'; },
  /** Kepala lembar: judul besar, keterangan, angka ringkas [nilai, label, kelas], dan aksi. */
  kepala(judul, ket, angka = [], aksi = '') {
    return `<header class="kpl">${siluetRQ()}<div class="kpl-j"><h2>${judul}</h2><p>${ket}</p></div>
      ${angka.length ? `<dl class="kpl-s">${angka.map(([n, t, k]) => `<div${k ? ` class="${k}"` : ''}><dd>${n}</dd><dt>${t}</dt></div>`).join('')}</dl>` : ''}${aksi ? `<div class="kpl-a">${aksi}</div>` : ''}</header>`;
  },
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
    const opsi = daftar.map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${Hitung.semKey(x).nama}${x === kini ? ' ' : x > kini ? ' · berikutnya' : ''}${Hitung.semTerkunci(x) ? (x === k ? '' : ' · terkunci') : Hitung.adaPem(x) ? '' : Hitung.arsip(x) ? ' (arsip)' : ''}</option>`).join('');
    const status = Hitung.semTerkunci(k) ? `<span class="pil info">Terkunci</span>${k === kini ? '' : '<button class="btn sek kecil" data-act="semKini">↺ Kembali ke semester berjalan</button>'}` : k === kini ? '<span class="pil ok">Berjalan</span>'
      : `<span class="pil peringatan">${k > kini ? 'Semester berikutnya' : 'Semester lalu'}</span><button class="btn sek kecil" data-act="semKini">↺ Kembali ke semester berjalan</button>`;
    return `<div class="sem-bar"><div class="sem-pilih">${geser('‹', i + 1, 'Semester sebelumnya')}<select data-ubah="gantiSem" aria-label="Pilih semester">${opsi}</select>${geser('›', i - 1, 'Semester berikutnya')}</div>
      <div class="sem-status">${status}${tambahan}</div></div>`;
  },
  /** Tanda kecil "Terakhir diubah oleh … · waktu" (diisi otomatis oleh basis data). */
  jejakUbah(o) {
    if (!o || !o.diubah) return '';
    const w = new Date(o.diubah); if (isNaN(w)) return '';
    return `<p class="jejak-ubah">${ikon('pena', 'kecil')} Terakhir diubah${o.diubah_oleh ? ` oleh <b>${esc(o.diubah_oleh)}</b>` : ''} · ${w.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>`;
  },
  tingkat(t) { return `<span class="tk tk-${String(t).toLowerCase()}" title="Predikat mandat ${t}${KET_PREDIKAT[t] ? ' · ' + KET_PREDIKAT[t] : ''}">${t}</span>`; },
  /** Keadaan kosong: lentera, judul, penjelasan, dan (bila perlu) langkah pengisian + tombol. */
  kosong(t, aksi = '', { ket = '', langkah } = {}) {
    return `<div class="ksg${langkah ? ' luas' : ''}"><span class="ornamen ks-lt" aria-hidden="true"></span><b>${t}</b>${ket ? `<p>${ket}</p>` : ''}${langkah ? `<ol class="ks-l">${langkah.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>` : ''}${aksi ? `<div class="ks-aksi">${aksi}</div>` : ''}</div>`;
  },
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
    const r = uk / 2 - 5, c = 2 * Math.PI * r, warna = skor >= 5 ? '#12966A' : skor === 4 ? '#85CED1' : skor === 3 ? '#4FAEB3' : '#C22F4E';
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
