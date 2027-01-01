/* Layar infocus rapat. Dipakai dua tempat:
   1. layar.html: jendela tersendiri untuk infocus. Isinya dikirim oleh ruang rapat lewat BroadcastChannel,
      jadi jendela ini tidak membuka data apa pun selain yang memang untuk peserta.
   2. index.html: pratinjau di ruang rapat (hanya memakai muatLayar). */
/** Mengecilkan huruf sampai muat; bila masih lebih, catatan paling lama disembunyikan. */
function muatLayar(akar) {
  const l = akar && akar.querySelector('.ly-l'); if (!l) return;
  const lebih = () => l.scrollHeight > l.clientHeight + 1, s = akar.querySelector('.ly-s');
  let f = 1, n = 0; l.style.setProperty('--f', f);
  [...l.children].forEach(x => { x.hidden = false; }); if (s) s.hidden = true;
  while (lebih() && f > .75) { f -= .05; l.style.setProperty('--f', f); }
  if (!lebih() || !s) return;
  s.hidden = false; s.textContent = 'Catatan sebelumnya ada di notulen';
  while (lebih() && l.children.length - n > 1) l.children[n++].hidden = true;
  s.textContent = `${n} catatan sebelumnya ada di notulen`;
}
const jamLayar = () => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
setInterval(() => document.querySelectorAll('.ly .jam').forEach(j => { j.textContent = jamLayar(); }), 5000);

if (document.documentElement.hasAttribute('data-layar')) {
  const ly = document.getElementById('ly'), tb = document.getElementById('penuh'), k = 'BroadcastChannel' in window ? new BroadcastChannel('rq-layar') : null;
  const inti = h => h.replace(/<span class="jam">[^<]*<\/span>/, '').replace(/class="baru"/g, 'class=""'); let lama = '';
  if (k) {
    k.onmessage = e => {
      if (!e.data || e.data.jenis !== 'isi') return;
      ly.classList.toggle('gelap', !!e.data.gelap);
      if (inti(e.data.html) === lama) return;
      lama = inti(e.data.html); ly.innerHTML = e.data.html; muatLayar(ly);
    };
    k.postMessage({ jenis: 'minta' });
  }
  const penuh = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
  let diam = 0; const muncul = () => { tb.style.opacity = 1; clearTimeout(diam); diam = setTimeout(() => { tb.style.opacity = 0; }, 4000); }; // tombol menghilang sendiri supaya tidak menutupi agenda
  ['mousemove', 'keydown', 'touchstart'].forEach(x => addEventListener(x, muncul)); tb.onfocus = muncul; muncul();
  tb.onclick = penuh; document.ondblclick = e => { if (e.target !== tb) penuh(); };
  document.addEventListener('fullscreenchange', () => { tb.hidden = !!document.fullscreenElement; });
  addEventListener('resize', () => muatLayar(ly)); document.fonts.ready.then(() => muatLayar(ly));
}
