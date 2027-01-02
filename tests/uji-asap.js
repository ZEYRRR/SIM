/* =====================================================================
   UJI ASAP SIM-SDM — memeriksa bahwa semua halaman terbuka tanpa galat.
   Jalankan dari folder repo:   node tests/uji-asap.js
   Perlu Node 18+ dan Playwright (npm i -D playwright && npx playwright install chromium).
   Web dijalankan dalam MODE CONTOH (tanpa Supabase, data contoh di browser),
   jadi uji ini tidak menyentuh data asli.
   ===================================================================== */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const AKAR = path.resolve(__dirname, '..');
const TIPE = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const RUTE = ['dashboard', 'dashboard/ringkasan', 'dashboard/peta', 'dashboard/peta/panitia', 'dashboard/peta/masa', 'dashboard/peta/bagan', 'profil/sd_2', 'sdm', 'pemetaan', 'pendidikan', 'lpp', 'lpp/lomba', 'lpp/sd_5', 'kalender',
  'sk', 'persuratan', 'persuratan/keluar', 'persuratan/rapat', 'persuratan/lihat/sr_3', 'persuratan/notulen/rp_2', 'persuratan/notulen/rp_3', 'persuratan/rapat/rp_3', 'rapat/rp_2/tulis', ...['siap', 'tulis', 'layar', 'tutup', 'sah', 'panduan'].map(x => 'rapat/rp_3/' + x), 'persuratan/peringatan', 'tahun', 'tahun/2023', 'tahun/2026/surat', 'tahun/2025/lomba', 'laporan', 'pengaturan', 'sampah'];
const LAYAR = [['laptop', 1280, 800, 'terang'], ['hp', 390, 844, 'terang'], ['tablet', 820, 1180, 'gelap']];

function server() {
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(AKAR, p);
      if (!f.startsWith(AKAR) || !fs.existsSync(f)) { res.writeHead(404); return res.end('tidak ada'); }
      res.writeHead(200, { 'content-type': TIPE[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, '127.0.0.1', () => ok(s));
  });
}

(async () => {
  const srv = await server();
  const dasar = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch();
  const gagal = [];
  for (const [nama, w, h, tema] of LAYAR) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
    const p = await ctx.newPage();
    const galat = [];
    p.on('pageerror', e => galat.push('galat skrip: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) galat.push('konsol: ' + m.text()); });
    p.on('response', r => { if (r.url().startsWith(dasar) && r.status() >= 400) galat.push(`berkas ${r.status()}: ${r.url().slice(dasar.length)}`); });
    // config kosong → mode contoh; luar (cuaca, huruf) tidak diperlukan untuk uji
    await p.route('**/js/config.js*', r => r.fulfill({ contentType: 'application/javascript',
      body: "window.RQ_CONFIG={SUPABASE_URL:'',SUPABASE_ANON_KEY:'',LOGIN_GOOGLE:false,CUACA:{lat:4.13,lon:96.12,nama:'Meulaboh'}}" }));
    await p.route(u => !u.href.startsWith(dasar), r => r.abort());
    await p.addInitScript(t => { sessionStorage.setItem('rq-tanpa-intro', '1'); localStorage.setItem('rq-tema', t); }, tema);
    for (const r of RUTE) {
      galat.length = 0;
      await p.goto(`${dasar}?uji=${Date.now()}#/${r}`);
      await p.waitForSelector('.utama', { timeout: 10000 }).catch(() => galat.push('kerangka .utama tidak muncul'));
      await p.waitForTimeout(700);
      const isi = await p.evaluate(() => (document.querySelector('.utama')?.innerText || '').trim().length);
      if (isi < 40) galat.push(`isi halaman terlalu sedikit (${isi} huruf)`);
      const melebar = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (melebar > 2) galat.push(`halaman melebar ke samping ${melebar}px`);
      const status = galat.length ? 'GAGAL' : 'ok';
      console.log(`${status.padEnd(5)} ${nama.padEnd(6)} #/${r}`);
      galat.forEach(g => { console.log('      ' + g); gagal.push(`${nama} #/${r}: ${g}`); });
    }
    await ctx.close();
  }
  await b.close(); srv.close();
  if (gagal.length) { console.log(`\n${gagal.length} masalah ditemukan.`); process.exit(1); }
  console.log('\nSemua halaman terbuka tanpa galat.');
})().catch(e => { console.error(e); process.exit(1); });
