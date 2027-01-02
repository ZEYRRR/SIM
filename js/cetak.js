/* Dokumen cetak A4: SK, surat usulan, profil/riwayat, rekap. */
const KOP_SURAT = { kop_nsp: '510211050084', kop_alamat: 'Jalan Ujong Beurasok-Putroe Ijo Gampong Leuhan-Kec.Johan Pahlawan-Kab.Aceh Barat 23615', kop_web: 'ruhulqurani.id', kop_hp: '+62 821 9394 6338', kop_email: 'tibers.foundation@gmail.com' };
const Cetak = {
  basis() { return location.href.replace(/#.*$/, '').replace(/[^/]*$/, ''); },
  dok(judul, isi, { css = '' } = {}) {
    return `<!doctype html><html lang="id"><head><meta charset="utf-8"><base href="${this.basis()}"><title>${esc(judul)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">
<style>
@page{size:A4 portrait;margin:16mm 18mm 16mm 20mm}
@page lamp{size:A4 landscape;margin:14mm 14mm}
*{box-sizing:border-box}
html{background:#e9e3d2}
body{margin:0;font-family:"Source Serif 4","Times New Roman",Times,serif;font-size:11.5pt;line-height:1.45;color:#111}
.hal{background:#fff;width:210mm;min-height:297mm;margin:12px auto;padding:16mm 18mm 16mm 20mm;box-shadow:0 2px 10px rgba(0,0,0,.15)}
.hal.lamp{width:297mm;min-height:210mm;padding:14mm}
@media screen and (max-width:820px){.hal,.hal.lamp{width:auto;min-height:0;margin:8px;padding:14px}}
@media print{html{background:#fff}.hal{box-shadow:none;margin:0;padding:0;width:auto;min-height:0}.hal.lamp{width:269mm;padding:0;min-height:0}.hal+.hal{break-before:page}.lamp{page:lamp}.noprint{display:none!important}}
h1,h2,h3{margin:0}
.kop{display:flex;align-items:center;justify-content:space-between;gap:2mm;border-bottom:2.5px solid #000;padding-bottom:1.5mm;margin-bottom:14px;color:#000;font-family:Arial,"Liberation Sans",Helvetica,sans-serif;text-align:center;line-height:1.2}
.kop .l1{width:20mm;flex:none}.kop .l2{width:15.5mm;flex:none}.kop .t{flex:1;min-width:0}
.kop .k1{font-size:14pt;font-weight:700}.kop .k2{font-size:18pt;font-weight:700;line-height:1.15}.kop .k3{font-size:12pt;font-weight:700}
.kop table{width:auto;margin:1mm auto .6mm}.kop td{border:solid #000;border-width:1px 1px 1px 0;width:6mm;padding:0 1mm;text-align:center;font-size:11pt;line-height:1.3}.kop td:first-child{width:12mm;border-left-width:1px}
.kop .k4{font-size:8pt;white-space:nowrap}.kop .k4 span{margin:0 1.5mm}.kop .k4 u{color:#0000EE}
@media screen and (max-width:820px){.kop .l1{width:11vw}.kop .l2{width:7.5vw}.kop .k1{font-size:3.1vw}.kop .k2{font-size:4vw}.kop .k3{font-size:2.6vw}.kop td,.kop td:first-child{width:auto;padding:0 .9vw;font-size:2.4vw}.kop .k4{font-size:1.55vw}.kop .k4 span{margin:0 .8vw}}
.tengah{text-align:center}.ka{text-align:right}.tebal{font-weight:700}.miring{font-style:italic}.garis{text-decoration:underline}
table{border-collapse:collapse;width:100%}
.tb th,.tb td{border:1px solid #444;padding:4px 6px;vertical-align:top;font-size:10.5pt}
.tb th{background:#DCE6F2;font-family:"Source Sans 3",Arial,sans-serif;font-size:9.5pt;text-transform:uppercase}
.kv td{padding:2px 4px;vertical-align:top}.kv td:first-child{width:34%}
.ttd{break-inside:avoid;page-break-inside:avoid;margin-top:18px;display:flex;justify-content:flex-end}
.ttd>div{width:290px}
.ttd2{break-inside:avoid;display:flex;justify-content:space-between;margin-top:22px;gap:20px}.ttd2>div{width:45%}
.sp{height:64px}
.sub{font-family:"Source Sans 3",Arial,sans-serif;font-size:10.5pt;font-weight:700;color:#13306E;text-transform:uppercase;letter-spacing:.6px;margin:14px 0 6px;border-bottom:1px solid #ccc;padding-bottom:2px}
.kecil{font-size:9.5pt;color:#444}
.toolbar{position:sticky;top:0;z-index:5;background:#452B26;color:#F3E4B2;padding:8px 12px;display:flex;gap:8px;align-items:center;font-family:"Source Sans 3",sans-serif}
.toolbar button{background:#B8923A;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-weight:700;font-size:14px}
${css}
</style></head><body>${isi}</body></html>`;
  },
  /** kop resmi surat (bukan SK: SK punya kepala sendiri di skHTML) */
  kop() {
    const K = { ...KOP_SURAT, ...Object.fromEntries(Object.entries(D.meta.pengaturan).filter(([k, v]) => k in KOP_SURAT && v)) };
    return `<div class="kop"><img class="l1" src="assets/logo-tibers.png" alt=""><div class="t"><div class="k1">YAYASAN TIBERS MEULABOH</div><div class="k2">DAYAH RUHUL QUR’ANI</div><div class="k3">MEULABOH-ACEH BARAT</div>
      <table><tr><td>NSP</td><td>:</td>${[...K.kop_nsp.replace(/\s/g, '')].map(x => `<td>${esc(x)}</td>`).join('')}</tr></table>
      <div class="k4">${esc(K.kop_alamat)}</div><div class="k4"><span>Website: ${esc(K.kop_web)}</span><span>Hotline: ${esc(K.kop_hp)}</span><span>Email : <u>${esc(K.kop_email)}</u></span></div></div><img class="l2" src="assets/logo-full.png" alt=""></div>`;
  },
  ttdSekjen(kota) {
    const P = D.meta.pengaturan;
    return `<div class="ttd"><div>${esc(kota || P.kota)}, ${fmtTgl(iso(hariIni()))}<br>Sekretaris Jenderal,<div class="sp"></div><b class="garis">${esc(P.sekjen) || '...................................'}</b></div></div>`;
  },
  /** Tampilkan .hal sebagai kertas A4 utuh yang dikecilkan ke lebar bingkai (layar saja; berkas cetak tidak disentuh).
      `ikut` = tinggi bingkai mengikuti isi. Di layar sempit ada tombol Perbesar untuk membaca. */
  paskan(fr, html, ikut) {
    let besar = false, lebar = 0;
    const alat = document.createElement('div'); alat.className = 'kertas-alat'; alat.hidden = true;
    alat.innerHTML = `<span>Kertas A4 utuh</span><button type="button" class="btn sek kecil" aria-pressed="false">Perbesar</button>`;
    fr.before(alat);
    const atur = () => {
      const d = fr.contentDocument; if (!d || !d.body || !fr.clientWidth) return;
      lebar = fr.clientWidth;
      const ruang = lebar - (lebar < 600 ? 12 : 32); let kecil = 1;
      d.querySelectorAll('.hal').forEach(h => { const pas = Math.min(1, ruang / (h.classList.contains('lamp') ? 1123 : 794)); kecil = Math.min(kecil, pas); h.style.setProperty('--z', besar ? .85 : pas); });
      alat.hidden = kecil > .75;
      if (ikut) { fr.style.height = '0'; fr.style.height = d.documentElement.scrollHeight + 16 + 'px'; }
    };
    $('button', alat).onclick = e => { besar = !besar; e.target.textContent = besar ? 'Paskan ke layar' : 'Perbesar'; e.target.setAttribute('aria-pressed', besar); $('span', alat).textContent = besar ? 'Geser ke samping untuk membaca' : 'Kertas A4 utuh'; atur(); if (besar) fr.contentDocument.documentElement.scrollLeft = 52; };
    fr.onload = () => { try {
      const d = fr.contentDocument, st = d.createElement('style');
      st.textContent = '@media screen{html{background:transparent;overflow-x:auto}.hal{zoom:var(--z,1);width:210mm!important;min-height:297mm!important;margin:14px auto!important;padding:16mm 18mm 16mm 20mm!important}.hal.lamp{width:297mm!important;min-height:210mm!important;padding:14mm!important}}';
      d.head.appendChild(st); atur(); if (d.fonts) d.fonts.ready.then(atur);
      new ResizeObserver(() => { if (fr.clientWidth !== lebar) atur(); }).observe(fr);
    } catch (e) { console.warn('kertas', e); } };
    fr.srcdoc = html;
  },
  /** tampilkan pratinjau di overlay; tombol cetak membuka tab baru siap print */
  buka(html, langsung) {
    const ov = document.createElement('div'); ov.className = 'cetak-ov';
    ov.innerHTML = `<div class="cetak-bar"><b>Pratinjau dokumen</b><span class="grow"></span><button class="btn emas kecil" data-c="cetak">${ikon('cetak', 'kecil')} Cetak</button><button class="btn sek kecil" data-c="pdf">${ikon('unduh', 'kecil')} Simpan PDF</button><button class="btn sek kecil" data-c="unduh">${ikon('unduh', 'kecil')} HTML</button><button class="ib" data-c="tutup" aria-label="Tutup">${ikon('tutup')}</button></div><iframe title="Pratinjau dokumen"></iframe>`;
    document.body.appendChild(ov); document.body.classList.add('ada-modal');
    const fr = $('iframe', ov); this.paskan(fr, html);
    const judul = (html.match(/<title>([^<]*)/) || [])[1] || 'dokumen';
    const cetak = () => {
      const w = window.open(URL.createObjectURL(new Blob([html.replace('</body>', '<script>window.onload=()=>setTimeout(()=>print(),700)<\/script></body>')], { type: 'text/html' })));
      if (!w) { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { UI.toast('Izinkan pop-up untuk mencetak', 'peringatan'); } }
    };
    ov.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return;
      if (b.dataset.c === 'tutup') { ov.remove(); document.body.classList.remove('ada-modal'); }
      if (b.dataset.c === 'cetak') cetak();
      if (b.dataset.c === 'pdf') this.simpanPDF(html, judul, b);
      if (b.dataset.c === 'unduh') UI.unduh(judul.replace(/[\\/:*?"<>|]/g, '-') + '.html', html, 'text/html'); });
    if (langsung) setTimeout(cetak, 300);
  },

  /* ---------------- simpan PDF (berkas langsung terunduh, tanpa dialog cetak) ---------------- */
  _muat(src) {
    this._pustaka = this._pustaka || {};
    return this._pustaka[src] = this._pustaka[src] || new Promise((ok, gagal) => {
      const s = document.createElement('script'); s.src = src; s.onload = ok;
      s.onerror = () => { delete this._pustaka[src]; s.remove(); gagal(new Error('Pustaka PDF gagal dimuat, periksa sambungan internet')); };
      document.head.appendChild(s);
    });
  },
  async simpanPDF(html, nama, tombol) {
    if (this._sibukPDF) return;
    this._sibukPDF = true; if (tombol) tombol.disabled = true;
    UI.toast('Menyiapkan PDF…');
    try {
      const blob = await this.pdf(html);
      UI.unduh(nama.replace(/…+/g, 'draf').replace(/ · /g, ' ').replace(/[\\/:*?"<>|]/g, '-').trim() + '.pdf', blob, 'application/pdf');
      UI.toast('PDF tersimpan di folder unduhan');
    } catch (e) { console.warn('PDF', e); UI.toast('PDF gagal dibuat: ' + e.message, 'bahaya'); }
    finally { this._sibukPDF = false; if (tombol) tombol.disabled = false; }
  },
  /** ubah dokumen HTML menjadi Blob PDF A4; tiap .hal mulai di halaman baru, .lamp mendatar */
  async pdf(html) {
    await this._muat('js/vendor/jspdf.umd.min.js?v=4.2.1');
    const fr = document.createElement('iframe');
    fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1;
    fr.style.cssText = 'position:fixed;left:-10000px;top:0;width:1300px;height:1200px;border:0';
    try {
      await new Promise(ok => { fr.onload = ok; fr.srcdoc = html; document.body.appendChild(fr); });
      const d = fr.contentDocument, w = fr.contentWindow, MM = 96 / 25.4, SKALA = 2.5;
      // margin kertas diberikan oleh PDF, jadi bagian dokumen dibuat selebar area isi saja
      const st = d.createElement('style');
      st.textContent = 'html{background:#fff}.hal,.hal.lamp{margin:0;padding:0;min-height:0;box-shadow:none;width:172mm}.hal.lamp{width:269mm}.hal>:last-child{margin-bottom:0}';
      d.head.appendChild(st);
      // html2canvas dijalankan DI DALAM bingkai agar memakai huruf dokumen, bukan huruf pengganti
      await new Promise((ok, gagal) => { const s = d.createElement('script'); s.src = 'js/vendor/html2canvas.min.js?v=1.4.1'; s.onload = ok; s.onerror = () => gagal(new Error('Pustaka PDF gagal dimuat, periksa sambungan internet')); d.head.appendChild(s); });
      await Promise.race([d.fonts.ready, new Promise(ok => setTimeout(ok, 5000))]);
      const air = [...d.querySelectorAll('.air')].map(a => ({ teks: a.textContent, warna: w.getComputedStyle(a).color, font: w.getComputedStyle(a).fontFamily, px: parseFloat(w.getComputedStyle(a).fontSize) }));
      d.querySelectorAll('.air').forEach(a => a.remove());
      let doc = null;
      for (const hal of d.querySelectorAll('.hal')) {
        const lamp = hal.classList.contains('lamp');
        const K = lamp ? { arah: 'landscape', W: 297, H: 210, x: 14, y: 14, w: 269, h: 182 } : { arah: 'portrait', W: 210, H: 297, x: 20, y: 16, w: 172, h: 265 };
        const kotak = hal.getBoundingClientRect(), tinggi = kotak.height, lebar = kotak.width, penuh = K.h * MM;
        const rel = r => [r.top - kotak.top, r.bottom - kotak.top];
        // bagian yang tidak boleh terpotong: baris teks, gambar, baris tabel, blok tanda tangan
        const utuh = [];
        hal.querySelectorAll('img,.tb tr,.ttd,.ttd2,[style*="break-inside"]').forEach(e => { const r = rel(e.getBoundingClientRect()); if (r[1] - r[0] < penuh * .8) utuh.push(r); });
        const jalan = d.createTreeWalker(hal, w.NodeFilter.SHOW_TEXT), rg = d.createRange();
        while (jalan.nextNode()) if (jalan.currentNode.data.trim()) { rg.selectNodeContents(jalan.currentNode); for (const r of rg.getClientRects()) utuh.push(rel(r)); }
        const kepala = [...hal.querySelectorAll('.tb')].filter(t => t.tHead).map(t => ({ t: rel(t.getBoundingClientRect()), h: rel(t.tHead.getBoundingClientRect()) }));
        const potret = (y, h) => w.html2canvas(hal, { scale: SKALA, backgroundColor: '#ffffff', logging: false, useCORS: true, x: 0, y, width: lebar, height: h, windowWidth: 1300 });
        for (let y = 0; y < tinggi - 2;) {
          const kp = kepala.find(k => y > k.h[1] + 1 && y < k.t[1] - 2), hk = kp ? kp.h[1] - kp.h[0] : 0;
          let akhir = Math.min(tinggi, y + penuh - hk);
          if (akhir < tinggi) {
            let c = akhir, geser = true;
            while (geser) { geser = false; for (const [a, b] of utuh) if (a < c - .5 && b > c + .5) { c = a; geser = true; } }
            if (c > y + 20) akhir = c;
          }
          if (doc) doc.addPage('a4', K.arah); else doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: K.arah, compress: true });
          const pasang = (cv, atas, h) => doc.addImage(cv.toDataURL('image/jpeg', .92), 'JPEG', K.x, atas, K.w, h / MM);
          if (kp) pasang(await potret(kp.h[0], hk), K.y, hk);
          pasang(await potret(y, akhir - y), K.y + hk / MM, akhir - y);
          for (const a of air) { // cap DRAF / DIBATALKAN di setiap halaman
            const cv = d.createElement('canvas'); cv.width = K.W * MM * 1.5; cv.height = K.H * MM * 1.5;
            const g = cv.getContext('2d'); g.translate(cv.width / 2, cv.height / 2); g.rotate(-20 * Math.PI / 180);
            g.font = `700 ${a.px * 1.5}px ${a.font}`; g.fillStyle = a.warna; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a.teks, 0, 0);
            doc.addImage(cv.toDataURL('image/png'), 'PNG', 0, 0, K.W, K.H);
          }
          y = akhir;
        }
      }
      doc.setProperties({ title: d.title });
      return doc.output('blob');
    } finally { fr.remove(); }
  },

  /* ---------------- SK ---------------- */
  skHTML(k) {
    const P = D.meta.pengaturan;
    const nama = (k.nama || '…').toUpperCase(), nomor = k.nomor || '……';
    const tglTetap = fmtTgl(k.tgl_tetap);
    const mengingat = ['Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;', 'Undang-Undang Nomor 14 Tahun 2005 tentang Guru dan Dosen;',
      'Peraturan Pemerintah Nomor 17 Tahun 2010 tentang Pengelolaan dan Penyelenggaraan Pendidikan;', 'Qanun Aceh Nomor 9 Tahun 2018 tentang Penyelenggaraan Pendidikan Dayah;',
      'Keputusan Menteri Hukum dan Hak Asasi Manusia Nomor AHU-0015194.AH.01.04 Tahun 2018 tentang Pengesahan Pendirian Badan Hukum Yayasan Tibers Meulaboh;',
      'Akta Pendirian Yayasan Tibers Meulaboh Nomor 72 tanggal 30 Oktober 2018.'];
    const ttd = `<div class="ttd"><div><table class="kv"><tr><td style="width:42%">Ditetapkan di</td><td>: ${esc(k.tempat || 'Aceh Barat')}</td></tr><tr><td>Pada tanggal</td><td>: ${tglTetap}</td></tr></table>
      <div style="margin-top:6px">${esc(k.ttd_jabatan || P.jabatan_pimpinan)},</div><div class="sp"></div><b class="garis">${esc(k.ttd_nama || P.ttd_sk)}</b></div></div>`;
    const batal = k.status === 'batal' ? `<div class="air" style="position:fixed;top:40%;left:0;right:0;text-align:center;font:700 64pt 'Source Sans 3',sans-serif;color:rgba(180,47,38,.18);transform:rotate(-20deg);pointer-events:none">DIBATALKAN</div>` : '';
    const draf = k.status === 'draf' ? `<div class="air" style="position:fixed;top:42%;left:0;right:0;text-align:center;font:700 72pt 'Source Sans 3',sans-serif;color:rgba(0,0,0,.07);transform:rotate(-20deg);pointer-events:none">DRAF</div>` : '';
    const isiSus = (k.susunan || []).map((r, i) => {
      const nama = [...(r.sdm || []).map(id => esc(nm(id))), ...(r.luar || []).map(esc)];
      const san = (r.santri || []).map(esc);
      return `<tr><td class="tengah">${i + 1}</td><td><b>${esc(r.jabatan)}</b>${r.pengarah ? '<br><span class="kecil">(Pengarah)</span>' : ''}</td>
        <td>${nama.map(n => `<div>${n}</div>`).join('') || '–'}${san.length ? `<div class="kecil" style="margin-top:3px"><i>Santri:</i></div>${san.map(n => `<div>${n}</div>`).join('')}` : ''}</td>
        <td>${(r.jobdesk || []).length ? `<ul style="margin:0;padding-left:16px">${r.jobdesk.map(j => `<li>${esc(j)}</li>`).join('')}</ul>` : ''}</td></tr>`;
    }).join('');
    const isi = `${batal}${draf}<section class="hal">
      <div class="tengah"><img src="assets/logo-kop.png" alt="" style="height:86px"></div>
      <div class="tengah tebal" style="margin-top:8px;line-height:1.5">KEPUTUSAN PIMPINAN DAYAH RUHUL QUR'ANI<br>NOMOR: ${esc(nomor)}<br><br>TENTANG<br><br>PENETAPAN PANITIA ${esc(nama)}<br>TAHUN AJARAN ${esc(k.ta || '')}<br><br>PIMPINAN DAYAH RUHUL QUR'ANI MEULABOH</div>
      <table class="kv" style="margin-top:14px">
        <tr><td style="width:22%">Menimbang</td><td style="width:3%">:</td><td><ol type="a" style="margin:0;padding-left:18px">
          <li>bahwa untuk kelancaran pelaksanaan kegiatan ${esc(k.nama)} di Dayah Ruhul Qur'ani Meulaboh, perlu dibentuk panitia pelaksana;</li>
          <li>bahwa nama-nama yang tercantum dalam lampiran keputusan ini dipandang cakap dan mampu melaksanakan tugas sebagai panitia;</li>
          <li>bahwa berdasarkan pertimbangan sebagaimana dimaksud huruf a dan b, perlu menetapkan Keputusan Pimpinan Dayah tentang Penetapan Panitia ${esc(k.nama)}.</li></ol></td></tr>
        <tr><td>Mengingat</td><td>:</td><td><ol style="margin:0;padding-left:18px">${mengingat.map(m => `<li>${m}</li>`).join('')}</ol></td></tr>
        <tr><td>Memperhatikan</td><td>:</td><td>${esc(k.memperhatikan || '…')}</td></tr></table>
      <div class="tengah tebal" style="margin:12px 0 6px">MEMUTUSKAN</div>
      <table class="kv">
        <tr><td style="width:22%">Menetapkan</td><td style="width:3%">:</td><td class="tebal">KEPUTUSAN PIMPINAN DAYAH RUHUL QUR'ANI MEULABOH TENTANG PENETAPAN PANITIA ${esc(nama)} TAHUN AJARAN ${esc(k.ta || '')}</td></tr>
        <tr><td>Pertama</td><td>:</td><td>Menetapkan susunan Panitia ${esc(k.nama)} sebagaimana tercantum dalam lampiran keputusan ini;</td></tr>
        <tr><td>Kedua</td><td>:</td><td>Segala biaya yang timbul akibat ditetapkannya keputusan ini dibebankan pada Anggaran Pendapatan dan Belanja (APB) Dayah dan dana BOS;</td></tr>
        <tr><td>Ketiga</td><td>:</td><td>Keputusan ini diberikan kepada yang bersangkutan untuk diketahui dan dilaksanakan dengan penuh tanggung jawab;</td></tr>
        <tr><td>Keempat</td><td>:</td><td>Keputusan ini berlaku sejak tanggal ditetapkan, dengan ketentuan apabila di kemudian hari terdapat kekeliruan akan diperbaiki sebagaimana mestinya.</td></tr></table>
      ${ttd}
      <div style="break-inside:avoid;margin-top:10px;font-size:10pt"><u>Tembusan:</u><ol style="margin:2px 0 0;padding-left:18px"><li>Ketua ${esc(P.yayasan)}</li><li>Sekretaris ${esc(P.yayasan)}</li><li>Kepala MA Ruhul Qur'ani</li><li>Kepala MTs Ruhul Qur'ani</li><li>Yang Bersangkutan</li><li>Arsip</li></ol></div>
    </section>
    <section class="hal lamp">
      <table class="kv" style="width:auto;margin-left:auto;font-size:10.5pt"><tr><td>Lampiran</td><td>: Keputusan Pimpinan Dayah Ruhul Qur'ani</td></tr><tr><td>Nomor</td><td>: ${esc(nomor)}</td></tr><tr><td>Tanggal</td><td>: ${tglTetap}</td></tr><tr><td>Tentang</td><td>: Penetapan Panitia ${esc(k.nama)} Tahun Ajaran ${esc(k.ta || '')}</td></tr></table>
      <div class="tengah tebal" style="margin:12px 0 8px">SUSUNAN PANITIA ${esc(nama)}<br>DAYAH RUHUL QUR'ANI MEULABOH TAHUN AJARAN ${esc(k.ta || '')}</div>
      <table class="tb"><thead><tr><th style="width:5%">No</th><th style="width:20%">Jabatan Kepanitiaan</th><th style="width:28%">Nama</th><th>Jobdesk</th></tr></thead><tbody>${isiSus}</tbody></table>
      ${ttd}
    </section>`;
    return this.dok(`SK ${nomor} · ${k.nama}`, isi);
  },

  /* ---------------- Surat usulan amanah ---------------- */
  usulan(id) {
    const u = D.usulan.find(x => x.id === id), s = Hitung.sdm(u.sdm), P = D.meta.pengaturan, m = Hitung.mandat(s.id);
    const syarat = u.syarat || Hitung.kesiapan(s.id).syarat;
    const isi = `<section class="hal">${this.kop()}
      <table class="kv" style="width:70%"><tr><td>Nomor</td><td>: ${esc(u.nomor || '')}</td></tr><tr><td>Lampiran</td><td>: 1 (satu) berkas riwayat SDM</td></tr><tr><td>Hal</td><td>: <b>Usulan Amanah – ${esc(u.jenis)}</b></td></tr></table>
      <p style="margin-top:14px">Kepada Yth.<br><b>${esc(namaPimpinan())}</b><br>${esc(P.jabatan_pimpinan)}<br>di tempat</p>
      <p><i>Assalamu'alaikum warahmatullahi wabarakatuh.</i></p>
      <p style="text-align:justify">Dengan memohon taufik Allah ﷻ, bersama ini Sekretaris Jenderal mengusulkan amanah berikut untuk mendapat pertimbangan dan persetujuan Pimpinan:</p>
      <table class="kv"><tr><td>Nama</td><td>: <b>${esc(s.nama)}</b></td></tr><tr><td>ID RQ</td><td>: ${esc(s.idrq || '')}</td></tr><tr><td>Golongan / status</td><td>: ${GOLONGAN[s.golongan]?.nama || ''} / ${s.status}</td></tr>
        <tr><td>Tugas utama</td><td>: ${esc(s.tugas_utama || '')}</td></tr><tr><td>Masa khidmat</td><td>: ${Hitung.teksKhidmat(s)} (sejak ${fmtTgl(Hitung.tglMasuk(s))})</td></tr>
        <tr><td>JP & kepanitiaan</td><td>: ${m.tanpaJP ? 'tidak mengajar (tanpa JP)' : `${bulat(m.jpBulan)} JP/bulan (predikat ${m.tingkat})`}; kepanitiaan semester ini ${Hitung.panitiaPoin(s.id).n} kali</td></tr>
        <tr><td>Jenis usulan</td><td>: ${esc(u.jenis)}</td></tr><tr><td>Amanah diusulkan</td><td>: <b>${esc(u.amanah)}</b></td></tr></table>
      <div class="sub">Kesiapan amanah (${syarat.filter(x => x.ok).length}/5)</div>
      <table class="tb"><thead><tr><th style="width:6%">No</th><th>Syarat</th><th style="width:12%">Terpenuhi</th><th>Keterangan</th></tr></thead><tbody>
        ${syarat.map((x, i) => `<tr><td class="tengah">${i + 1}</td><td>${esc(x.t)}</td><td class="tengah">${x.ok ? '✓' : '–'}</td><td>${esc(x.ket || '')}</td></tr>`).join('')}</tbody></table>
      <div class="sub">Alasan Sekjen</div><p style="text-align:justify;margin-top:0">${esc(u.alasan)}</p>
      <p>Demikian usulan ini kami sampaikan. Atas perhatian dan pertimbangan Pimpinan, kami ucapkan <i>jazakumullahu khairan</i>.</p>
      <p><i>Wassalamu'alaikum warahmatullahi wabarakatuh.</i></p>
      <div class="ttd2"><div>Mengetahui/Menyetujui,<br>${esc(P.jabatan_pimpinan)}<div class="sp"></div><b class="garis">${esc(namaPimpinan())}</b></div>
        <div>${esc(P.kota)}, ${fmtTgl(u.tanggal)}<br>Sekretaris Jenderal,<div class="sp"></div><b class="garis">${esc(P.sekjen) || '...................................'}</b></div></div>
      <p class="kecil" style="margin-top:14px">Keputusan Pimpinan: ☐ Disetujui &nbsp; ☐ Ditunda &nbsp; ☐ Perlu dibahas dalam rapat</p></section>`;
    this.buka(this.dok(`Usulan Amanah ${u.nomor || ''} · ${s.nama}`, isi));
  },

  /* ---------------- Riwayat lengkap / profil ---------------- */
  riwayat(id, ringkas) {
    const s = Hitung.sdm(id), m = Hitung.mandat(id), k = Hitung.kesiapan(id), seri = Hitung.seriSemester(id, 0);
    const pend = D.pendidikan.filter(p => p.sdm === id).sort((a, b) => b.tahun_lulus - a.tahun_lulus);
    const panitia = Hitung.panitiaSDM(id);
    const jabatan = [...D.tugas.filter(t => t.sdm === id).map(t => ({ n: t.nama, a: t.mulai, b: t.selesai, sk: t.no_sk })),
      ...D.riwayat.filter(r => r.sdm === id && r.jenis === 'jabatan').map(r => ({ n: r.jabatan || r.kegiatan, a: r.tanggal, b: r.sampai, sk: r.no_sk })),
      ...D.unit.filter(u => u.kepala === id).map(u => ({ n: 'Kepala ' + u.nama, a: '', b: '', sk: '' }))].sort((a, b) => String(b.a).localeCompare(a.a));
    const pres = Hitung.prestasiSDM(id);
    const ev = Hitung.peristiwa(id).filter(e => ['mulai', 'status', 'naik', 'pendidikan', 'usulan', 'keluar'].includes(e.jenis));
    const foto = s.foto ? `<img src="${s.foto}" style="width:86px;height:86px;border-radius:6px;object-fit:cover">` : '';
    let isi = `<section class="hal">${this.kop()}
      <div class="tengah tebal" style="font-size:13pt">${ringkas ? 'PROFIL SDM' : 'RIWAYAT LENGKAP SDM'}</div><div class="tengah kecil" style="margin-bottom:10px">Dicetak ${fmtTgl(iso(hariIni()))} · ${Hitung.semester().nama}</div>
      <div style="display:flex;gap:14px">${foto}<table class="kv"><tr><td>Nama</td><td>: <b>${esc(s.nama)}</b></td></tr><tr><td>ID RQ</td><td>: ${esc(s.idrq || '')}</td></tr>
        <tr><td>Tempat, tanggal lahir</td><td>: ${esc(s.tempat_lahir || '')}, ${fmtTgl(s.tgl_lahir)}</td></tr><tr><td>Golongan / status</td><td>: ${GOLONGAN[s.golongan]?.nama || ''} / ${s.status}${s.aktif === false ? ' (keluar: ' + esc(s.keluar?.jenis || '') + ')' : ''}</td></tr>
        <tr><td>Tugas utama</td><td>: ${esc(s.tugas_utama || '')}</td></tr><tr><td>Mulai khidmat</td><td>: ${fmtTgl(Hitung.tglMasuk(s))} (${Hitung.teksKhidmat(s)})</td></tr>
        <tr><td>Pendidikan tertinggi</td><td>: ${pend[0] ? `${pend[0].jenjang} ${esc(pend[0].jurusan || '')}, ${esc(pend[0].kampus || '')}` : '–'}</td></tr></table></div>
      <div class="sub">JP sekarang · ${bulat(m.jpBulan)} JP/bulan · ${m.tanpaJP ? 'Tidak mengajar' : 'Predikat ' + m.tingkat}</div>
      <table class="tb"><thead><tr><th>Mengajar</th><th>Keterangan</th><th style="width:16%">JP/bulan</th></tr></thead><tbody>${m.rows.map(r => `<tr><td>${esc(r.tugas)}</td><td>${esc(r.ket)}</td><td class="ka">${bulat(r.jp)}</td></tr>`).join('') || '<tr><td colspan="3">–</td></tr>'}</tbody></table>
      <p class="kecil">Amanah: ${m.amanah.map(esc).join('; ') || 'tidak ada'}.</p>
      <div class="sub">Kesiapan amanah · ${k.skor}/5 · ${k.label}</div>
      <table class="tb"><tbody>${k.syarat.map(x => `<tr><td style="width:6%" class="tengah">${x.ok ? '✓' : '–'}</td><td>${esc(x.t)}</td><td>${esc(x.ket)}</td></tr>`).join('')}</tbody></table>
      ${k.saran.length ? `<p class="kecil">Catatan: ${k.saran.map(esc).join('; ')}.</p>` : ''}`;
    if (!ringkas) {
      isi += `<div class="sub">JP & kepanitiaan per semester</div>
      <table class="tb"><thead><tr><th>Semester</th><th style="width:16%">JP</th><th style="width:16%">JP/bulan · predikat</th><th style="width:16%">Panitia (pimpinan)</th></tr></thead><tbody>
        ${seri.slice().reverse().map(x => `<tr><td>${x.sem.nama}</td><td class="ka">${x.v ? bulat(x.v.jp) : '–'}</td><td class="ka">${x.v ? bulat(x.v.total) + ' · ' + x.v.tingkat : '–'}</td><td class="ka">${x.panitia.n} (${x.panitia.pimpinan})</td></tr>`).join('')}</tbody></table>
      <p class="kecil">Catatan piket: ${D.piket.filter(p => p.sdm === id).map(p => `${(p.hari || []).join(', ')} di ${esc(p.unit || '')} sejak ${fmtTgl(p.sejak, 1)}`).join('; ') || 'tidak ada'} (tidak dihitung ke JP).</p>
      <div class="sub">Jabatan & amanah yang pernah dipegang</div>
      <table class="tb"><thead><tr><th>Jabatan/amanah</th><th style="width:30%">Mulai – sampai</th><th style="width:26%">No. SK</th></tr></thead><tbody>${jabatan.map(j => `<tr><td>${esc(j.n)}</td><td>${j.a ? fmtTgl(j.a, 1) : '–'} – ${j.b ? fmtTgl(j.b, 1) : 'sekarang'}</td><td>${esc(j.sk || '–')}</td></tr>`).join('') || '<tr><td colspan="3">–</td></tr>'}</tbody></table>
      <div class="sub">Kepanitiaan (${panitia.filter(p => !p.batal).length} kali, ${panitia.filter(p => !p.batal && p.pimpinan).length} sebagai pimpinan)</div>
      <table class="tb"><thead><tr><th style="width:15%">Tanggal</th><th>Kegiatan</th><th style="width:20%">Jabatan</th><th style="width:22%">No. SK</th></tr></thead><tbody>${panitia.map(p => `<tr${p.batal ? ' style="color:#999;text-decoration:line-through"' : ''}><td>${fmtTgl(p.tanggal, 1)}</td><td>${esc(p.nama)}${p.batal ? ' (dibatalkan)' : ''}</td><td>${esc(p.jabatan)}</td><td>${esc(p.no_sk || '–')}</td></tr>`).join('') || '<tr><td colspan="4">–</td></tr>'}</tbody></table>
      <div class="sub">Prestasi</div>
      <table class="tb"><tbody>${pres.map(p => `<tr><td style="width:15%">${fmtTgl(p.tanggal, 1)}</td><td>${esc(p.nama)}</td><td style="width:20%">${p.jenis === 'santri' ? 'Membina santri' : 'Pribadi'} · ${esc(p.tingkat || '')}</td></tr>`).join('') || '<tr><td>–</td></tr>'}</tbody></table>
      <div class="sub">Riwayat pendidikan</div>
      <table class="tb"><tbody>${pend.map(p => `<tr><td style="width:10%">${p.jenjang}</td><td>${esc(p.jurusan || '')}</td><td>${esc(p.kampus || '')}</td><td style="width:12%">${p.tahun_lulus || ''}</td></tr>`).join('') || '<tr><td>–</td></tr>'}</tbody></table>
      <div class="sub">Peristiwa penting</div>
      <table class="tb"><tbody>${ev.map(e => `<tr><td style="width:15%">${fmtTgl(e.tanggal, 1)}</td><td>${esc(e.judul)}</td><td>${esc(e.ket || '')}</td></tr>`).join('')}</tbody></table>`;
    }
    isi += `${this.ttdSekjen()}</section>`;
    this.buka(this.dok(`${ringkas ? 'Profil' : 'Riwayat'} ${s.nama}`, isi));
  },

  /* ---------------- Rekap kinerja lintas semester / tahun ajaran ---------------- */
  /** tahun = rentang (tahun ajaran terakhir), mode 'sem' (per semester) atau 'ta' (per tahun ajaran) */
  rekapKinerja(tahun = 2, mode = 'sem') {
    const A = Hitung.A, kini = Hitung.semester().key, [t0] = kini.split('-').map(Number);
    const semAll = Hitung.daftarSemester(`${t0 - tahun + 1}-08-01`, kini);
    const periode = mode === 'ta'
      ? [...new Set(semAll.map(k => k.split('-')[0]))].map(t => ({ label: `TA ${t}/${+t + 1}`, keys: semAll.filter(k => k.startsWith(t + '-')) }))
      : semAll.map(k => ({ label: Hitung.semKey(k).pendek, keys: [k] }));
    const nilai = (id, p) => {
      const v = p.keys.map(k => Hitung.nilaiSemester(id, k)).filter(Boolean);
      return { jp: v.length ? v.reduce((a, x) => a + x.total, 0) / v.length : null, poin: p.keys.reduce((a, k) => a + Hitung.panitiaPoin(id, k).poin, 0), n: p.keys.reduce((a, k) => a + Hitung.panitiaPoin(id, k).n, 0) };
    };
    const baris = Hitung.aktif().map(s => { const per = periode.map(p => nilai(s.id, p)), ada = per.filter(x => x.jp != null);
      const rata = ada.length ? ada.reduce((a, x) => a + x.jp, 0) / ada.length : null;
      const awal = ada[0]?.jp, akhir = ada[ada.length - 1]?.jp, tren = ada.length > 1 && awal ? (akhir - awal) / awal * 100 : null;
      return { s, per, rata, poin: per.reduce((a, x) => a + x.poin, 0), n: per.reduce((a, x) => a + x.n, 0), tren }; })
      .sort((a, b) => (b.rata || 0) - (a.rata || 0) || b.poin - a.poin || a.s.nama.localeCompare(b.s.nama));
    const judul = `${mode === 'ta' ? 'per tahun ajaran' : 'per semester'} · ${periode[0].label} s.d. ${periode[periode.length - 1].label}`;
    const isi = `<section class="hal lamp">${this.kop()}<div class="tengah tebal" style="font-size:13pt">REKAP KINERJA SDM LINTAS ${mode === 'ta' ? 'TAHUN AJARAN' : 'SEMESTER'}</div>
      <div class="tengah kecil">${esc(judul)} · JP rata-rata per bulan (predikat) dan poin kepanitiaan · per ${fmtTgl(iso(hariIni()))}</div>
      <table class="tb" style="margin-top:10px"><thead><tr><th rowspan="2">No</th><th rowspan="2">Nama</th>${periode.map(p => `<th colspan="2" class="tengah">${esc(p.label)}</th>`).join('')}<th colspan="3" class="tengah">Seluruh rentang</th></tr>
        <tr>${periode.map(() => '<th>JP/bln</th><th>Poin</th>').join('')}<th>Rata JP</th><th>Poin (kali)</th><th>Tren JP</th></tr></thead><tbody>
      ${baris.map((b, i) => `<tr><td class="tengah">${i + 1}</td><td>${esc(b.s.nama)}<div class="kecil">${GOLONGAN[b.s.golongan]?.nama || ''} · masuk ${b.s.tahun_masuk || '–'}</div></td>
        ${b.per.map(x => `<td class="ka">${x.jp == null ? '–' : `${bulat(x.jp)} <b>${Hitung.tingkat(x.jp)}</b>`}</td><td class="ka">${x.poin || '–'}</td>`).join('')}
        <td class="ka tebal">${b.rata == null ? '–' : `${bulat(b.rata)} ${Hitung.tingkat(b.rata)}`}</td><td class="ka">${b.poin} (${b.n})</td><td class="ka">${b.tren == null ? '–' : (b.tren > 0 ? '+' : '') + bulat(b.tren) + '%'}</td></tr>`).join('')}
      </tbody></table>
      <p class="kecil">JP/bln dihitung dari pemetaan tugas tiap semester (atau arsip semester yang terkunci); "–" berarti belum ada data semester itu.${mode === 'ta' ? ' Per tahun ajaran: JP = rata-rata semester ganjil & genap, poin = jumlah keduanya.' : ''} Predikat: ${TINGKAT.slice().reverse().map(t => `${t} ${Hitung.rentang(t).replace('<', '&lt;')}`).join(' · ')}. Poin panitia: ketua ${A.poin.ketua}, koordinator/sekretaris/bendahara/PJ ${A.poin.koord}, anggota ${A.poin.anggota}. Tren = perubahan JP periode pertama → terakhir yang berdata.</p>
      ${this.ttdSekjen()}</section>`;
    this.buka(this.dok('Rekap Kinerja SDM ' + judul, isi, { css: '.tb td,.tb th{font-size:8.3pt;padding:3px 4px}' }));
  },

  /* ---------------- Rekap mandat ---------------- */
  rekapMandat() {
    const M = Hitung.semuaMandat(), A = Hitung.A;
    const list = Hitung.aktif().sort((a, b) => M[b.id].jpBulan - M[a.id].jpBulan || a.nama.localeCompare(b.nama));
    const isi = `<section class="hal">${this.kop()}<div class="tengah tebal" style="font-size:13pt">REKAP JP & KEPANITIAAN SDM</div><div class="tengah kecil">${Hitung.semKey(Hitung.semLihat).nama} · per ${fmtTgl(iso(hariIni()))} · JP per bulan (1 JP = ${A.jp.menit} menit)</div>
      <table class="tb" style="margin-top:10px"><thead><tr><th>No</th><th>Nama</th><th>Golongan / status</th><th>Madrasah</th><th>Tahfidz</th><th>LPP</th><th>JP/bulan</th><th>Predikat</th><th>Panitia</th><th>Poin</th><th>Masa kerja</th></tr></thead><tbody>
      ${list.map((s, i) => { const m = M[s.id], pp = Hitung.panitiaPoin(s.id); return `<tr><td class="tengah">${i + 1}</td><td>${esc(s.nama)}</td><td class="kecil">${GOLONGAN[s.golongan]?.nama || ''} / ${s.status}</td>${Object.keys(KAT).map(k => `<td class="ka">${m.per[k] ? bulat(m.per[k]) : '–'}</td>`).join('')}<td class="ka tebal">${m.tanpaJP ? '–' : bulat(m.jpBulan)}</td><td class="tengah">${m.tanpaJP ? 'Tanpa JP' : m.tingkat}</td><td class="tengah">${pp.n || '–'}</td><td class="ka">${pp.poin || '–'}</td><td class="kecil">${Hitung.teksKhidmat(s)}</td></tr>`; }).join('')}
      </tbody></table><p class="kecil">Predikat JP (JP/bulan): ${TINGKAT.slice().reverse().map(t => `${t} ${Hitung.rentang(t).replace('<', '&lt;')}`).join(' · ')}. Sekali masuk: madrasah ${A.jp.madrasah} JP, tahfidz ${A.jp.tahfiz} JP, LPP ${A.jp.lpp} JP. Poin panitia: ketua ${A.poin.ketua}, koordinator/sekretaris/bendahara/PJ ${A.poin.koord}, anggota ${A.poin.anggota}.</p>
      ${this.ttdSekjen()}</section>`;
    this.buka(this.dok('Rekap JP ' + Hitung.semKey(Hitung.semLihat).nama, isi, { css: '.tb td,.tb th{font-size:9pt}' }));
  },
  daftarUsulan() {
    const isi = `<section class="hal">${this.kop()}<div class="tengah tebal" style="font-size:13pt">DAFTAR SURAT USULAN AMANAH</div>
      <table class="tb" style="margin-top:10px"><thead><tr><th>No</th><th>Nomor</th><th>Tanggal</th><th>Nama</th><th>Jenis</th><th>Amanah</th><th>Status</th></tr></thead><tbody>
      ${D.usulan.slice().sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)).map((u, i) => `<tr><td class="tengah">${i + 1}</td><td>${esc(u.nomor || '–')}</td><td>${fmtTgl(u.tanggal, 1)}</td><td>${esc(nm(u.sdm))}</td><td>${esc(u.jenis)}</td><td>${esc(u.amanah)}</td><td>${esc(u.status)}</td></tr>`).join('')}
      </tbody></table>${this.ttdSekjen()}</section>`;
    this.buka(this.dok('Daftar Surat Usulan', isi));
  }
};
