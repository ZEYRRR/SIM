/* Data contoh (25 SDM, riwayat 2012–2026). Semua ditandai contoh:true.
   Ganti dengan data asli lewat Pengaturan → Impor Excel. */
const DataContoh = {
  unit() {
    return [
      { id: 'MA', kode: 'MA', nama: 'Madrasah Aliyah', satuan: 'JP', menit: 45, kepala: null },
      { id: 'MTS', kode: 'MTS', nama: 'Madrasah Tsanawiyah', satuan: 'JP', menit: 45, kepala: null },
      { id: 'THF', kode: 'THF', nama: 'Tahfidz', satuan: 'Sesi halaqah', menit: 135, kepala: null },
      { id: 'PGS', kode: 'PGS', nama: 'Pengasuhan', satuan: 'Visit', menit: 60, kepala: null },
      { id: 'MNB', kode: 'MNB', nama: 'LPP (Lembaga Pengembangan Potensi)', satuan: 'Pertemuan', menit: 90, kepala: null },
      { id: 'BU', kode: 'BU', nama: 'Badan Usaha Dayah RQ', satuan: '—', menit: 0, kepala: null }
    ];
  },
  buat() {
    let seed = 7; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const pick = a => a[Math.floor(r() * a.length)];
    const P = Hitung.pengaturanBawaan(), A = Hitung.aturanBawaan();
    const unit = this.unit();
    const orang = [
      ['Tgk. Ahmad Fauzi, S.Pd.I.', 'L', 'pengasuh', 'Tetap', 2012, 'Kepala Pengasuhan', 'S1', 'Pendidikan Agama Islam'],
      ['Ustadzah Nurul Hidayah, S.Pd.', 'P', 'pendidik', 'Tetap', 2013, 'Guru Tetap bidang studi Bahasa Arab', 'S1', 'Pendidikan Bahasa Arab'],
      ['Tgk. Muhammad Rizki, Lc.', 'L', 'pengasuh', 'Tetap', 2014, 'Kepala Unit Tahfidz', 'S1', 'Ushuluddin'],
      ['Ustadz Fadhil Akbar, M.Pd.', 'L', 'pendidik', 'Tetap', 2012, 'Kepala Madrasah Aliyah', 'S2', 'Manajemen Pendidikan Islam'],
      ['Ustadzah Rahmi Safitri, S.Pd.', 'P', 'pendidik', 'Tetap', 2015, 'Guru Tetap bidang studi Matematika', 'S1', 'Pendidikan Matematika'],
      ['Tgk. Zulfikar, S.Ag.', 'L', 'pendidik', 'Tetap', 2013, 'Kepala Madrasah Tsanawiyah', 'S1', 'Syariah'],
      ['Ustadz Iqbal Maulana, S.Pd.', 'L', 'pendidik', 'Tetap', 2016, 'Guru Tetap bidang studi Geografi', 'S1', 'Pendidikan Geografi'],
      ['Ustadzah Siti Aminah, S.Pd.', 'P', 'pendidik', 'Tidak Tetap', 2019, 'Guru bidang studi Bahasa Inggris', 'S1', 'Pendidikan Bahasa Inggris'],
      ['Tgk. Hafizul Ilmi', 'L', 'pengasuh', 'Tidak Tetap', 2020, 'Musyrif asrama santriwan', 'SMA', 'IPA'],
      ['Ustadzah Cut Meutia, S.Pd.', 'P', 'pengasuh', 'Tetap', 2017, 'Musyrifah asrama santriwati', 'S1', 'Pendidikan Biologi'],
      ['Ustadz Teuku Ridwan, S.Kom.', 'L', 'kependidikan', 'Tetap', 2016, 'Operator madrasah', 'S1', 'Teknik Informatika'],
      ['Ustadzah Dewi Kartika, S.E.', 'P', 'kependidikan', 'Tetap', 2018, 'Bendahara dayah', 'S1', 'Akuntansi'],
      ['Ustadz Mukhlis, S.Pd.', 'L', 'pendidik', 'Tidak Tetap', 2021, 'Guru bidang studi Fisika', 'S1', 'Pendidikan Fisika'],
      ['Ustadz Fajar Ramadhan', 'L', 'pendidik', 'Tidak Tetap', 2022, 'Pelatih Kaligrafi', 'SMA', 'Agama'],
      ['Ustadzah Aisyah Putri, S.Pd.', 'P', 'pendidik', 'Tidak Tetap', 2023, 'Guru bidang studi Kimia', 'S1', 'Pendidikan Kimia'],
      ['Tgk. Hamdani, S.H.I.', 'L', 'pendidik', 'Tetap', 2014, 'Guru Tetap bidang studi Fiqh', 'S1', 'Hukum Keluarga Islam'],
      ['Ustadz Rahmat Hidayat, S.Pd.', 'L', 'pendidik', 'Tetap', 2017, 'Guru Tetap bidang studi Sejarah', 'S1', 'Pendidikan Sejarah'],
      ['Ustadzah Maulida, S.Pd.I.', 'P', 'pendidik', 'Tidak Tetap', 2020, 'Ustadzah tahfidz', 'S1', 'Ilmu Al-Qur\'an dan Tafsir'],
      ['Tgk. Syahrul Ramadhan', 'L', 'pengasuh', 'Tidak Tetap', 2024, 'Musyrif asrama santriwan', 'SMA', 'Agama'],
      ['Bapak Junaidi', 'L', 'kepengasuhan', 'Tetap', 2015, 'Satpam', 'SMA', 'Umum'],
      ['Ibu Rosmiati', 'P', 'kepengasuhan', 'Tetap', 2016, 'Juru masak', 'SMA', 'Umum'],
      ['Ibu Nurhayati', 'P', 'kepengasuhan', 'Tidak Tetap', 2019, 'Petugas Laundry', 'SMA', 'Umum'],
      ['Saudara Azhari', 'L', 'kepengasuhan', 'Musiman', 2025, 'Petugas kebersihan', 'SMA', 'Umum'],
      ['Ustadz Khairul Anwar, S.Pd.', 'L', 'pendidik', 'Tetap', 2018, 'Guru Tetap bidang studi Bahasa Indonesia', 'S2', 'Pendidikan Bahasa Indonesia'],
      ['Ustadzah Ulfa Zahara, S.Psi.', 'P', 'pendidik', 'Tidak Tetap', 2022, 'Guru BK', 'S1', 'Psikologi']
    ];
    const urutTahun = {};
    const kota = ['Meulaboh', 'Banda Aceh', 'Calang', 'Nagan Raya', 'Tapaktuan', 'Sigli'];
    const sdm = orang.map((o, i) => {
      const th = o[4]; urutTahun[th] = (urutTahun[th] || 0) + 1;
      const bl = 1 + Math.floor(r() * 2);
      const s = { id: 'sd_' + (i + 1), idrq: `RQ_${th}_${String(urutTahun[th]).padStart(2, '0')}`, nama: o[0], jk: o[1], golongan: o[2], status: o[3],
        tahun_masuk: th, tgl_masuk: `${th}-0${6 + bl}-${10 + i % 15}`, tugas_utama: o[5], tempat_lahir: pick(kota),
        tgl_lahir: `${1975 + Math.floor(r() * 25)}-${String(1 + Math.floor(r() * 12)).padStart(2, '0')}-${String(1 + Math.floor(r() * 27)).padStart(2, '0')}`,
        alamat: `Gampong ${pick(['Ujong Baroh', 'Drien Rampak', 'Suak Indrapuri', 'Lapang', 'Seuneubok', 'Rundeng'])}, ${pick(['Johan Pahlawan', 'Meureubo', 'Samatiga'])}`,
        hp: '08' + String(1100000000 + Math.floor(r() * 899999999)), asal: r() > .5 ? 'dayah' : 'luar', aktif: true, contoh: true, status_riwayat: [] };
      if (o[3] === 'Tetap') s.status_riwayat.push({ tanggal: `${th + 2}-07-15`, status: 'Tetap', no_sk: `0${i % 9 + 1}/SK-SDM/RQ/VII/${th + 2}`, contoh: true });
      return s;
    });
    // satu SDM keluar (riwayat tetap ada)
    sdm.push({ id: 'sd_26', idrq: 'RQ_2013_03', nama: 'Ustadz Nasrullah, S.Pd.', jk: 'L', golongan: 'pendidik', status: 'Tetap', tahun_masuk: 2013, tgl_masuk: '2013-07-20',
      tugas_utama: 'Guru Tetap bidang studi Biologi', tempat_lahir: 'Meulaboh', tgl_lahir: '1984-03-02', alamat: 'Meulaboh', hp: '081234567890', asal: 'luar',
      aktif: false, keluar: { jenis: 'Mutasi', tanggal: '2024-06-30', no_sk: '07/SK-SDM/RQ/VI/2024', ket: 'Mutasi ke dayah cabang' }, contoh: true, status_riwayat: [] });
    const id = n => 'sd_' + n;
    unit[0].kepala = id(4); unit[1].kepala = id(6); unit[2].kepala = id(3); unit[3].kepala = id(1); unit[4].kepala = id(16);

    const pendidikan = [];
    orang.forEach((o, i) => {
      if (o[6] === 'S2') pendidikan.push({ id: 'pd_' + i + 'a', sdm: id(i + 1), jenjang: 'S1', jurusan: o[7].replace('Manajemen ', ''), kampus: 'UIN Ar-Raniry', tahun_lulus: o[4] - 2, contoh: true });
      pendidikan.push({ id: 'pd_' + i, sdm: id(i + 1), jenjang: o[6], jurusan: o[7], kampus: o[6] === 'SMA' ? 'Dayah Ruhul Qur\'ani' : o[6] === 'S2' ? 'Universitas Syiah Kuala' : pick(['UIN Ar-Raniry', 'Universitas Teuku Umar', 'STAIN Teungku Dirundeng', 'Universitas Syiah Kuala']),
        tahun_lulus: o[6] === 'S2' ? o[4] + 5 : o[4] - 1 - Math.floor(r() * 3), contoh: true });
    });

    const tugas = [
      { sdm: id(2), nama: 'Waka Kurikulum MA', no_sk: '03/SK-TT/RQ/VII/2025', mulai: '2025-07-14', selesai: '2026-06-30' },
      { sdm: id(5), nama: 'Wali Kelas X-A', no_sk: '04/SK-TT/RQ/VII/2025', mulai: '2025-07-14', selesai: '2027-01-15' },
      { sdm: id(7), nama: 'Waka Kesiswaan MA', no_sk: '05/SK-TT/RQ/VII/2025', mulai: '2025-07-14', selesai: '2027-06-30' },
      { sdm: id(16), nama: 'Wali Kelas IX-A', no_sk: '06/SK-TT/RQ/VII/2026', mulai: '2026-07-13', selesai: '2027-06-30' },
      { sdm: id(17), nama: 'Waka Kurikulum MTs', no_sk: '07/SK-TT/RQ/VII/2026', mulai: '2026-07-13', selesai: '2027-06-30' },
      { sdm: id(24), nama: 'Wali Kelas XI-B', no_sk: '08/SK-TT/RQ/VII/2026', mulai: '2026-07-13', selesai: '2027-06-30' },
      { sdm: id(11), nama: 'Koordinator Operator EMIS', no_sk: '', mulai: '2024-01-10', selesai: '2025-12-31' },
      { sdm: id(2), nama: 'Wali Kelas XII-A', no_sk: '02/SK-TT/RQ/VII/2021', mulai: '2021-07-12', selesai: '2023-06-30' }
    ].map((t, i) => ({ id: 'tg_' + i, contoh: true, bukti: '', ...t }));

    const piket = [
      { sdm: id(7), hari: ['Senin', 'Kamis'], unit: 'MA', sejak: '2025-07-14', ket: 'Guru piket MA' },
      { sdm: id(13), hari: ['Selasa'], unit: 'MA', sejak: '2025-07-14', ket: '' },
      { sdm: id(15), hari: ['Rabu'], unit: 'MTS', sejak: '2026-01-05', ket: '' },
      { sdm: id(25), hari: ['Sabtu'], unit: 'MTS', sejak: '2026-07-13', ket: '' }
    ].map((p, i) => ({ id: 'pk_' + i, contoh: true, ...p }));

    // roster
    const roster = []; const kelasMA = ['X-A', 'X-B', 'XI-A', 'XI-B', 'XII-A', 'XII-B'], kelasMTS = ['VII-A', 'VII-B', 'VIII-A', 'VIII-B', 'IX-A', 'IX-B'];
    const guruJP = { 2: ['MA', 'Bahasa Arab', 18], 4: ['MA', 'Akidah', 4], 5: ['MA', 'Matematika', 30], 6: ['MTS', 'Fiqh', 6], 7: ['MA', 'Geografi', 16], 8: ['MTS', 'Bahasa Inggris', 20],
      13: ['MA', 'Fisika', 14], 15: ['MA', 'Kimia', 12], 16: ['MTS', 'Fiqh', 22], 17: ['MTS', 'Sejarah', 18], 24: ['MA', 'Bahasa Indonesia', 30], 25: ['MTS', 'BK', 8], 10: ['MTS', 'Biologi', 10] };
    // sebar ke pertemuan 3, 2, atau 1 JP; satu kelas maupun satu guru tidak pernah bentrok jam
    const terpakai = new Set(), POLA = [3, 2, 1, 2, 3, 1];
    Object.entries(guruJP).forEach(([g, [u, mapel, n]], gi) => { const kls = u === 'MA' ? kelasMA : kelasMTS; let k = 0, tahan = 0;
      while (k < n && tahan++ < 400) {
        const p = Math.min(n - k, POLA[(tahan + gi) % 6]), kelas = kls[(tahan + gi) % 6], hari = HARI[(tahan * 5 + gi * 2 + Math.floor(tahan / 6)) % 6], maks = hari === 'Jumat' ? 4 : 8;
        for (let j = 1; j + p - 1 <= maks; j++) {
          const jam = Array.from({ length: p }, (_, x) => j + x);
          if (jam.some(x => terpakai.has(`${kelas}|${hari}|${x}`) || terpakai.has(`${g}|${hari}|${x}`))) continue;
          jam.forEach(x => { terpakai.add(`${kelas}|${hari}|${x}`); terpakai.add(`${g}|${hari}|${x}`);
            roster.push({ id: `rs_${g}_${k++}`, unit: u, kelas, hari, jam: x, guru: id(g), mapel, contoh: true }); });
          break;
        } } });
    const halaqah = [
      { id: 'hq_1', nama: 'Abu Bakar', pembina: id(3), sesi_pekan: 6 }, { id: 'hq_2', nama: 'Umar', pembina: id(18), sesi_pekan: 10 },
      { id: 'hq_3', nama: 'Khadijah', pembina: id(10), sesi_pekan: 5 }, { id: 'hq_4', nama: 'Utsman', pembina: id(9), sesi_pekan: 8 }
    ].map(x => ({ ...x, contoh: true }));
    const cabang = [
      { id: 'cb_1', nama: 'Tilawah', pembina: [id(18)], pertemuan_pekan: 2 }, { id: 'cb_2', nama: 'Kaligrafi', pembina: [id(14)], pertemuan_pekan: 4 },
      { id: 'cb_3', nama: "Fahmil Qur'an", pembina: [id(16)], pertemuan_pekan: 2 }, { id: 'cb_4', nama: 'Pidato Bahasa Arab', pembina: [id(2)], pertemuan_pekan: 1 },
      { id: 'cb_5', nama: 'Syarhil Qur\'an', pembina: [id(24)], pertemuan_pekan: 1 }, { id: 'cb_6', nama: 'Hifzhil Qur\'an', pembina: [] , pertemuan_pekan: 0 }
    ].map(x => ({ ...x, contoh: true }));
    const musyrif = [
      { asrama: 'Santriwan', sdm: id(1), peran: 'koordinator', binaan: ['Kamar Al-Fatih'], visit_pekan: 3 },
      { asrama: 'Santriwan', sdm: id(9), peran: 'anggota', binaan: ['Kamar Thariq', 'Kamar Shalahuddin', 'Kelas X-B'], visit_pekan: 6 },
      { asrama: 'Santriwan', sdm: id(19), peran: 'anggota', binaan: ['Kamar Hamzah', 'Kamar Khalid'], visit_pekan: 6 },
      { asrama: 'Santriwati', sdm: id(10), peran: 'koordinator', binaan: ['Kamar Aisyah', 'Kamar Fatimah'], visit_pekan: 4 },
      { asrama: 'Santriwati', sdm: id(18), peran: 'anggota', binaan: ['Kamar Khaulah'], visit_pekan: 2 }
    ].map((m, i) => ({ id: 'ms_' + i, contoh: true, ...m }));
    const bu = [
      { id: 'bu_1', nama: 'Kantin', pj: id(12), anggota: [id(21)], jam: '06.30–21.00' },
      { id: 'bu_2', nama: 'Market', pj: id(11), anggota: [], jam: '07.00–22.00' },
      { id: 'bu_3', nama: 'Laundry', pj: null, anggota: [id(22), id(23)], jam: '08.00–17.00' }
    ].map(x => ({ ...x, contoh: true }));

    // riwayat panitia lama 2012–2025
    const kegiatanLama = ['Peringatan Maulid Nabi', 'Penerimaan Santri Baru', 'Wisuda Tahfidz', 'Pekan Olahraga & Seni Santri', 'Haflah Akhir Tahun', 'Peringatan Isra Mi\'raj', 'Ujian Munaqasyah'];
    const jab = ['Ketua Panitia', 'Sekretaris', 'Bendahara', 'Acara', 'Perlengkapan', 'Konsumsi', 'Dokumentasi', 'Keamanan', 'Koordinator Acara'];
    const riwayat = [];
    sdm.forEach((s, i) => { if (s.golongan === 'kepengasuhan' && r() > .5) return;
      for (let th = s.tahun_masuk; th <= 2025; th++) { const n = Math.floor(r() * 3);
        for (let k = 0; k < n; k++) { const bln = 1 + Math.floor(r() * 12); if (th === s.tahun_masuk && bln < 8) continue;
          const j = r() < .12 + i * .004 ? pick(jab.slice(0, 1).concat('Koordinator Acara')) : pick(jab.slice(1));
          riwayat.push({ id: `rw_${i}_${th}_${k}`, sdm: s.id, jenis: 'panitia', kegiatan: `${pick(kegiatanLama)} ${th}`, jabatan: j, tanggal: `${th}-${String(bln).padStart(2, '0')}-${String(5 + k * 7).padStart(2, '0')}`,
            no_sk: r() > .45 ? `${String(1 + k).padStart(2, '0')}/SK-PAN/RQ/${th}` : '', bukti: '', ket: '', contoh: true }); } } });
    riwayat.push({ id: 'rw_j1', sdm: id(2), jenis: 'jabatan', jabatan: 'Koordinator Bahasa', kegiatan: '', tanggal: '2016-07-10', sampai: '2019-06-30', no_sk: '11/SK-TT/RQ/VII/2016', bukti: '', ket: '', contoh: true });
    riwayat.push({ id: 'rw_j2', sdm: id(7), jenis: 'jabatan', jabatan: 'Pembina OSIS', kegiatan: '', tanggal: '2019-07-15', sampai: '2022-06-30', no_sk: '', bukti: '', ket: 'Surat tugas lisan', contoh: true });
    riwayat.push({ id: 'rw_j3', sdm: id(5), jenis: 'jabatan', jabatan: 'Koordinator Olimpiade Sains', kegiatan: '', tanggal: '2018-08-01', sampai: '2020-06-30', no_sk: '14/SK-TT/RQ/VIII/2018', bukti: '', ket: '', contoh: true });

    // lomba & prestasi
    const lomba = []; const prestasi = [];
    const lombaNama = ['MTQ Tingkat Kabupaten', 'Musabaqah Antar Dayah', 'Festival Kaligrafi Aceh', 'Olimpiade Sains Madrasah', 'MTQ Pelajar Provinsi', 'Pekan Seni Santri'];
    const cabangPembina = [['cb_1', id(18), 'Tilawah'], ['cb_2', id(14), 'Kaligrafi'], ['cb_3', id(16), "Fahmil Qur'an"], ['cb_4', id(2), 'Pidato Bahasa Arab'], ['cb_5', id(24), "Syarhil Qur'an"]];
    let li = 0;
    cabangPembina.forEach(([cb, pb, nm], ci) => { for (let k = 0; k < 3 + ci % 2; k++) {
      const th = 2024 + Math.floor(k / 2), bln = 2 + ((k * 4 + ci) % 10);
      const hasil = ci === 4 ? 'Tidak juara' : pick(['Juara 1', 'Juara 2', 'Juara 3', 'Harapan/finalis', 'Tidak juara', 'Juara 2']);
      const tingkat = pick(['Kabupaten', 'Kabupaten', 'Provinsi', 'Dayah', 'Nasional']);
      const l = { id: 'lb_' + (++li), nama: `${pick(lombaNama)} ${th}`, tanggal: `${th}-${String(bln).padStart(2, '0')}-12`, tingkat, cabang: cb, pembina: [pb], jml_santri: 1 + Math.floor(r() * 4), hasil,
        evaluasi: hasil === 'Tidak juara' && r() > .5 ? { sebab: 'Persiapan kurang dari sebulan', rencana: 'Latihan rutin ditambah 1 pertemuan/pekan' } : null, contoh: true };
      lomba.push(l);
      if (/^Juara/.test(hasil)) prestasi.push({ id: 'pr_l' + li, sdm: pb, jenis: 'santri', nama: `${hasil} ${nm} · ${l.nama}`, tingkat, peringkat: hasil, tanggal: l.tanggal, santri: 'Santri binaan', lomba_id: l.id, bukti: '', contoh: true });
    } });
    lomba.push({ id: 'lb_x', nama: 'MTQ Kabupaten Aceh Barat 2027', tanggal: '2027-02-20', tingkat: 'Kabupaten', cabang: 'cb_1', pembina: [id(18)], jml_santri: 3, hasil: 'Terjadwal', contoh: true });
    prestasi.push({ id: 'pr_p1', sdm: id(5), jenis: 'pribadi', nama: 'Guru Berprestasi Tingkat Kabupaten', tingkat: 'Kabupaten', peringkat: 'Juara 2', tanggal: '2023-11-25', bukti: '', contoh: true });
    prestasi.push({ id: 'pr_p2', sdm: id(7), jenis: 'pribadi', nama: 'Penulis Modul Ajar Terbaik', tingkat: 'Provinsi', peringkat: 'Terbaik', tanggal: '2025-05-02', bukti: '', contoh: true });

    // kegiatan & SK
    const yr = new Date().getFullYear(), bl = new Date().getMonth();
    const tglRel = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return iso(x); };
    const kegiatan = [
      { id: 'kg_1', nama: 'Pesta Demokrasi Organisasi Dayah Ruhul Qurani 2026/2027', tanggal: '2026-08-22', selesai: '2026-08-23', tempat: 'Aula Dayah', ket: '', sk_id: 'sk_1' },
      { id: 'kg_2', nama: 'Peringatan Maulid Nabi Muhammad ﷺ', tanggal: '2026-09-04', tempat: 'Masjid Dayah', ket: '', sk_id: 'sk_2' },
      { id: 'kg_3', nama: 'Ujian Tengah Semester Ganjil', tanggal: tglRel(5), selesai: tglRel(10), tempat: 'MA & MTs', ket: '' },
      { id: 'kg_4', nama: 'Wisuda Tahfidz Angkatan IX', tanggal: tglRel(24), tempat: 'Aula Dayah', ket: '', sk_id: 'sk_3' },
      { id: 'kg_5', nama: 'Haflah Akhir Tahun', tanggal: `${bl >= 6 ? yr + 1 : yr}-06-14`, tempat: 'Lapangan Dayah', ket: '' }
    ].map(k => ({ ...k, contoh: true }));
    const jd = SK_JOBDESK;
    const sk = [
      { id: 'sk_1', status: 'arsip', nomor: '01.123.YTM-RQ/08/2026', nama: 'Pesta Demokrasi Organisasi Dayah Ruhul Qurani 2026/2027', ta: '2026/2027', tgl_tetap: '2026-08-11', tgl_acara: '2026-08-22', kegiatan_id: 'kg_1',
        tempat: 'Aceh Barat', memperhatikan: 'Berita Acara Rapat Dewan Guru Dayah Ruhul Qur\'ani tanggal 8 Agustus 2026', ttd_jabatan: P.jabatan_pimpinan, ttd_nama: P.ttd_sk,
        susunan: [
          { jabatan: 'Pembina', sdm: [id(1)], pengarah: true }, { jabatan: 'Penanggung Jawab', sdm: [id(7)] }, { jabatan: 'Ketua Panitia', sdm: [id(17)], santri: ['Muhammad Alfarisi'] },
          { jabatan: 'Sekretaris', sdm: [id(15)], santri: ['Nayla Rahmah'] }, { jabatan: 'Bendahara', sdm: [id(12)] }, { jabatan: 'Acara', sdm: [id(13), id(8)], santri: ['Fathan', 'Zahira'] },
          { jabatan: 'Keamanan', sdm: [id(9), id(19)] }, { jabatan: 'Perlengkapan', sdm: [id(20)], luar: ['Pengurus OSDARQ'] }, { jabatan: 'Dokumentasi', sdm: [id(11)] }
        ] },
      { id: 'sk_2', status: 'terbit', nomor: '01.124.YTM-RQ/08/2026', nama: 'Peringatan Maulid Nabi Muhammad SAW 1448 H', ta: '2026/2027', tgl_tetap: '2026-08-25', tgl_acara: '2026-09-04', kegiatan_id: 'kg_2',
        tempat: 'Aceh Barat', memperhatikan: 'Berita Acara Rapat Pengurus Dayah tanggal 20 Agustus 2026', ttd_jabatan: P.jabatan_pimpinan, ttd_nama: P.ttd_sk,
        susunan: [{ jabatan: 'Pembina', sdm: [id(4)], pengarah: true }, { jabatan: 'Ketua Panitia', sdm: [id(16)] }, { jabatan: 'Sekretaris', sdm: [id(25)] }, { jabatan: 'Bendahara', sdm: [id(12)] },
          { jabatan: 'Acara', sdm: [id(18), id(24)] }, { jabatan: 'Konsumsi', sdm: [id(21)] }, { jabatan: 'Humas & Publikasi', sdm: [id(11)] }] },
      { id: 'sk_3', status: 'draf', nomor: '', nama: 'Wisuda Tahfidz Angkatan IX', ta: Hitung.semester().ta, tgl_tetap: iso(hariIni()), tgl_acara: tglRel(24), kegiatan_id: 'kg_4',
        tempat: 'Aceh Barat', memperhatikan: '', ttd_jabatan: P.jabatan_pimpinan, ttd_nama: P.ttd_sk,
        susunan: [{ jabatan: 'Ketua Panitia', sdm: [id(3)] }, { jabatan: 'Sekretaris', sdm: [id(18)] }, { jabatan: 'Acara', sdm: [] }] },
      { id: 'sk_4', status: 'batal', nomor: '01.125.YTM-RQ/09/2026', nama: 'Studi Banding ke Dayah Mitra', ta: '2026/2027', tgl_tetap: '2026-09-10', tgl_acara: '2026-09-28',
        tempat: 'Aceh Barat', memperhatikan: '', ttd_jabatan: P.jabatan_pimpinan, ttd_nama: P.ttd_sk, alasan_batal: 'Kegiatan ditunda karena bertepatan dengan ujian', tgl_batal: '2026-09-20',
        susunan: [{ jabatan: 'Ketua Panitia', sdm: [id(5)] }, { jabatan: 'Sekretaris', sdm: [id(8)] }] }
    ].map(k => ({ ...k, contoh: true, susunan: k.susunan.map((s, i) => ({ id: k.id + '_' + i, luar: [], santri: [], pengarah: false, ...s, jobdesk: (jd[s.jabatan] || []).slice() })) }));

    const usulan = [
      { id: 'us_1', sdm: id(8), jenis: 'Naik status menjadi SDM Tetap', amanah: 'SDM Tetap — Guru Bahasa Inggris', alasan: 'Masa khidmat 7 tahun, aktif kepanitiaan.', tanggal: '2026-10-02', status: 'diusulkan', nomor: '001/USL-SDM/RQ/X/2026', contoh: true },
      { id: 'us_2', sdm: id(5), jenis: 'Tugas tambahan', amanah: 'Koordinator Olimpiade Sains', alasan: 'Pernah membina tim olimpiade dan berprestasi.', tanggal: '2026-09-15', status: 'disetujui', nomor: '', contoh: true }
    ];

    // arsip semester (terkunci): diturunkan dari mandat sekarang dengan perkembangan bertahap
    const arsip = []; const kini = Hitung.semester().key;
    const simpanD = {}; ['unit', 'sdm', 'pendidikan', 'tugas', 'piket', 'riwayat', 'roster', 'halaqah', 'cabang', 'musyrif', 'bu', 'sk'].forEach(k => { simpanD[k] = D[k]; });
    const metaLama = D.meta; D.meta = { pengaturan: P, aturan: A };
    Object.assign(D, { unit, sdm, pendidikan, tugas, piket, riwayat, roster, halaqah, cabang, musyrif, bu, sk, kegiatan: [], prestasi: [], usulan: [], arsip: [] });
    const now = {}; sdm.forEach(s => { const m = Hitung.mandat(s.id); now[s.id] = { total: m.total, jp: m.jpBulan * 6 }; });
    Object.assign(D, simpanD); D.meta = metaLama;
    const arah = {}; sdm.forEach((s, i) => arah[s.id] = [1.25, 0.9, 1.0, 1.05, 0.95, 1.1][i % 6]);
    const semua = Hitung.daftarSemester('2012-07-01', Hitung.semSebelum(kini));
    semua.forEach((k, si) => {
      const sm = Hitung.semKey(k); const data = {}; const mundur = semua.length - si;
      sdm.forEach(s => { if (sm.selesai < (s.tgl_masuk || '')) return; if (s.aktif === false && sm.mulai > s.keluar.tanggal) return;
        const n = s.aktif === false ? { total: 60, jp: 360 } : now[s.id];
        const f = Math.max(0.35, (1 / arah[s.id]) * (1 - Math.min(mundur, 14) * 0.03) + (r() - .5) * 0.08);
        const total = n.total * (mundur <= 2 ? f : f) , jp = n.jp * f;
        data[s.id] = { skala: 'jp', total: bulat(total, 1), jp: Math.round(jp), tingkat: null }; });
      Object.values(data).forEach(v => { const b = A.batas_jp; v.tingkat = v.total >= b.a ? 'A' : v.total >= b.b ? 'B' : v.total >= b.c ? 'C' : v.total >= b.d ? 'D' : 'E'; });
      arsip.push({ id: k, sem: sm.nama, terkunci: k < '2024-1', kunci_isi: k >= SEM_MULAI && k < '2024-1', tanggal: sm.selesai, data, contoh: true });
    });

    const keputusan = Keputusan.bawaan();
    const surat = [
      { id: 'sr_1', arah: 'masuk', pihak: 'Kemenag Kabupaten Aceh Barat', perihal: 'Pendataan guru dan tenaga kependidikan', nomor: 'B-118/Kk.01/PP.00/2026', sifat: 'Penting', tanggal: tglRel(-9), tgl_terima: tglRel(-6), isi: 'Permintaan data guru MA dan MTs paling lambat akhir bulan.', disposisi: [{ id: 'd1', sdm: id(15), instruksi: 'Siapkan rekap data guru', batas: tglRel(-1), selesai: '' }, { id: 'd2', sdm: id(7), instruksi: 'Periksa data MA', batas: tglRel(4), selesai: tglRel(-2) }] },
      { id: 'sr_2', arah: 'masuk', pihak: 'Dayah Mitra', perihal: 'Undangan silaturahmi antardayah', nomor: '021/DM/2026', sifat: 'Biasa', tanggal: tglRel(-4), tgl_terima: tglRel(-2), isi: '', disposisi: [] },
      { id: 'sr_3', arah: 'keluar', jenis: 'undangan', status: 'draf', nomor: '', tanggal: iso(hariIni()), ttd: 'sekjen', kepada: ['Seluruh Dewan Guru'], acara: 'Rapat Dewan Guru', mulai: tglRel(5), waktu: '14.00 WIB s.d. selesai', tempat: "Aula Dayah Ruhul Qur'ani", isi: '' },
      { id: 'sr_4', arah: 'keluar', jenis: 'tugas', status: 'terkirim', nomor: '', tanggal: tglRel(-12), ttd: 'sekjen', sdm: [id(5), id(13)], perlu: 'Mendampingi santri pada olimpiade sains', mulai: tglRel(-8), sampai: tglRel(-7), tempat: 'Meulaboh' }
    ].map(x => ({ ...x, contoh: true }));
    surat[3].nomor = Hitung.nomorSK(surat[3].tanggal, 126);
    const rapat = [
      { id: 'rp_1', nama: 'Rapat Dewan Guru', tanggal: tglRel(5), waktu: '14.00 WIB s.d. selesai', tempat: "Aula Dayah Ruhul Qur'ani", pimpin: id(2), agenda: ['Evaluasi semester', 'Persiapan wisuda tahfidz'], hadir: [id(2), id(5), id(7), id(8), id(13)], tamu: [], hasil: [] },
      { id: 'rp_3', jenis: 'Rapat Evaluasi Bulanan', nama: 'Rapat Evaluasi Bulanan', tanggal: iso(hariIni()), waktu: '14.00 WIB s.d. selesai', mulai: '14:00', tempat: 'Aula Dayah', tujuan: 'Menilai program bulan lalu dan menyusun rencana bulan depan.', pimpin: id(2), notulis: id(15), agenda: ['Evaluasi pelaksanaan program', 'Persiapan wisuda tahfidz', 'Rencana kerja bulan depan'], beres: [0], kini: 1, hadir: [id(2), id(15), id(5), id(7), id(8), id(13)], st: { [id(13)]: 'Izin' }, tamu: [],
        p: [{ ag: 0, j: 'evaluasi', t: 'Belum tercapai: tiga kelas belum menyelesaikan materi karena jam pelajaran terpakai kegiatan.', pj: id(5), b: '', r: 0 }, { ag: 0, j: 'keputusan', t: 'Rapat menetapkan jam tahfidz sore ditambah 30 menit mulai semester genap.', pj: id(8), b: tglRel(14), r: 0 }, { ag: 0, j: 'arahan', t: 'Pembinaan satu guru dibahas terpisah bersama pimpinan.', pj: id(2), b: '', r: 1 },
          { ag: 1, j: 'keputusan', t: 'Rapat menyepakati wisuda tahfidz dilaksanakan di halaman dayah setelah salat Asar.', pj: id(7), b: tglRel(24), r: 0 }], hasil: ['Rapat menetapkan jam tahfidz sore ditambah 30 menit mulai semester genap.', 'Rapat menyepakati wisuda tahfidz dilaksanakan di halaman dayah setelah salat Asar.'], status: 'draf' },
      { id: 'rp_2', nama: 'Rapat Persiapan Ujian', tanggal: tglRel(-10), waktu: '09.00 WIB', tempat: 'Kantor MA', pimpin: id(7), notulis: id(15), agenda: ['Jadwal ujian'], hadir: [id(7), id(15), id(5)], tamu: [], hasil: ['Jadwal ujian ditetapkan bersama MA dan MTs.', 'Naskah soal diserahkan paling lambat tiga hari sebelum ujian.'] }
    ].map(x => ({ ...x, contoh: true }));
    return { surat, rapat, meta: { pengaturan: P, aturan: A }, unit, sdm, pendidikan, tugas, piket, riwayat, roster, halaqah, cabang, musyrif, bu, kegiatan, sk, prestasi, lomba, usulan, arsip, keputusan, log: [] };
  }
};

const SK_JOBDESK = {
  'Pembina': ['Memberikan arahan dan pembinaan kepada seluruh panitia', 'Memberikan pertimbangan atas kebijakan kegiatan'],
  'Penanggung Jawab': ['Bertanggung jawab atas keseluruhan pelaksanaan kegiatan', 'Mengawasi kinerja panitia dan memberikan keputusan akhir'],
  'Ketua Panitia': ['Memimpin dan mengoordinasikan seluruh seksi', 'Memimpin rapat persiapan dan evaluasi', 'Melaporkan hasil kegiatan kepada Pimpinan'],
  'Wakil Ketua': ['Membantu tugas Ketua Panitia', 'Menggantikan Ketua bila berhalangan'],
  'Sekretaris': ['Menyusun surat-menyurat dan administrasi kegiatan', 'Membuat notulen rapat dan laporan kegiatan'],
  'Bendahara': ['Menyusun dan mengelola anggaran kegiatan', 'Membuat laporan pertanggungjawaban keuangan'],
  'Acara': ['Menyusun susunan acara dan rundown', 'Menyiapkan petugas acara (MC, qari, doa)', 'Mengendalikan jalannya acara'],
  'Keamanan': ['Menjaga ketertiban dan keamanan selama kegiatan', 'Mengatur alur keluar-masuk peserta dan tamu'],
  'Perlengkapan': ['Menyiapkan tempat, sound system, dan perlengkapan', 'Merapikan kembali perlengkapan setelah kegiatan'],
  'Dokumentasi': ['Mendokumentasikan kegiatan (foto & video)', 'Menyerahkan arsip dokumentasi kepada sekretaris'],
  'Konsumsi': ['Menyiapkan konsumsi panitia, peserta, dan tamu', 'Berkoordinasi dengan bendahara terkait biaya konsumsi'],
  'Humas & Publikasi': ['Menyebarkan informasi dan undangan kegiatan', 'Mengelola publikasi di media sosial dayah'],
  'Kesehatan': ['Menyiapkan P3K dan petugas kesehatan', 'Menangani peserta yang membutuhkan pertolongan']
};
const SUSUNAN_BAKU = ['Pembina', 'Penanggung Jawab', 'Ketua Panitia', 'Wakil Ketua', 'Sekretaris', 'Bendahara', 'Acara', 'Keamanan', 'Perlengkapan', 'Dokumentasi', 'Konsumsi', 'Humas & Publikasi', 'Kesehatan'];

/** keputusan yang ditetapkan lewat arahan revisi Desember 2026 */
const KEPUTUSAN_JP = {
  rumus: 'Mandat dihitung dalam JP per bulan: guru madrasah 2 JP sekali masuk (1 sel roster = 1 JP), tahfidz 3 JP, LPP 2 JP; 1 JP = 35 menit; visit asrama tidak dihitung. Peta Mandat dibagi 4: JP, kepanitiaan, masa kerja, bagan jabatan.',
  poin: 'Keaktifan kepanitiaan per semester: ketua panitia 20 poin; koordinator, sekretaris, bendahara, PJ 15 poin; anggota 10 poin.',
  bu: 'Badan Usaha dipimpin Kepala Badan Usaha yang setara kepala unit; PJ Kantin, Market, Laundry berada di bawahnya.',
  bagan: 'Pembina Yayasan › Pimpinan Dayah › Sekretaris Jenderal › Bendahara, Kepala MA/MTs (› Waka Kurikulum › Wali Kelas), Ketua LPP, Direktur Pengasuhan (› Sekretaris › Ketua Rayon Putra/Putri), Direktur Tahfidz, Sarpras, Kepala Badan Usaha, Kepala Dapur.'
};
const KEPUTUSAN_BARU = [
  ['Mandat & amanah', 'Batas predikat JP A–E', 'Sementara: A ≥ 96, B ≥ 72, C ≥ 48, D ≥ 24 JP/bulan, E di bawahnya (96 JP/bulan = 24 JP/pekan). Bisa diubah di Peta Mandat → Atur JP & batas.'],
  ['Mandat & amanah', 'Penilaian tenaga tanpa JP', 'Staf TU, satpam, dapur, laundry, musyrif tanpa jadwal mengajar ditandai "Tanpa JP". Cukup dinilai dari kepanitiaan & masa kerja, atau perlu ukuran lain (jam kerja/shift)?'],
  ['Mandat & amanah', 'Poin wakil ketua, pembina, pengarah panitia', 'Saat ini dihitung 15 poin (setara koordinator). Tetap atau diubah?'],
  ['Struktur SDM', 'Pemegang jabatan di bagan', 'Isi nama: Pembina Yayasan, Pimpinan Dayah, Bendahara, Sarana & Prasarana, Sekretaris Pengasuhan, Kepala Dapur, Kepala Badan Usaha.'],
  ['Struktur SDM', 'Ketua rayon & koordinator asrama', 'Ketua Rayon Putra/Putri saat ini diambil dari koordinator asrama Santriwan/Santriwati. Orang yang sama atau berbeda?'],
  ['Persiapan', 'Penandatangan SK', 'SK saat ini ditandatangani Ketua Pengurus Yayasan (Pengaturan → identitas). Tetap, atau Pimpinan Dayah?']
];
const Keputusan = {
  bawaan() {
    const k = (kelompok, judul, isi, status = '') => ({ id: 'kp_' + Math.abs([...judul].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)).toString(36), kelompok, judul, isi, status, komentar: '' });
    return [
      k('Sudah diputuskan', 'Tanpa penilaian bulanan & rapor nilai', 'Tidak ada nilai bulanan, rapor nilai, indikator nilai, daftar panggil, dan evaluasi semester.', 'setuju'),
      k('Sudah diputuskan', 'Tanpa absensi kehadiran', 'Tidak ada absensi mingguan, absensi kegiatan, maupun petugas absensi.', 'setuju'),
      k('Sudah diputuskan', 'Akses hanya Sekjen', 'Tidak ada peran Pimpinan, Kepala Unit, atau Petugas. Pimpinan menerima dokumen cetak.', 'setuju'),
      k('Sudah diputuskan', 'Istilah mandat/amanah', 'Predikat mandat A · B · C · D · E (A tertinggi).', 'setuju'),
      k('Sudah diputuskan', 'Rumus mandat final', KEPUTUSAN_JP.rumus, 'setuju'),
      k('Sudah diputuskan', 'Poin kepanitiaan', KEPUTUSAN_JP.poin, 'setuju'),
      k('Sudah diputuskan', 'Penanggung jawab Badan Usaha', KEPUTUSAN_JP.bu, 'setuju'),
      k('Sudah diputuskan', 'Susunan bagan jabatan', KEPUTUSAN_JP.bagan, 'setuju'),
      ...KEPUTUSAN_BARU.map(x => k(...x)),
      k('Mandat & amanah', 'Catatan disiplin sebagai syarat amanah', 'Apakah catatan disiplin menjadi syarat kesiapan amanah.'),
      k('Struktur SDM', 'Jenjang pangkat resmi dayah', 'Apakah dayah punya jenjang pangkat resmi beserta syarat tiap jenjang.'),
      k('Struktur SDM', 'Tenaga musiman', 'Apakah tenaga musiman bisa diusulkan naik status.'),
      k('Struktur SDM', 'Nama golongan', '"Tenaga Pengasuh" vs "Tenaga Kepengasuhan" terlalu mirip; perlu nama baru?'),
      k('Persiapan', 'Alur SK usulan amanah', 'Siapa menerbitkan SK, perlu rapat pertimbangan atau tidak.'),
      k('Persiapan', 'Data asli dari web SDM lama', 'Memindahkan data dari web Apps Script lama (tanpa penggajian) lewat template Excel.'),
      k('Persiapan', 'Pemeriksaan teks ayat', 'Teks Arab & terjemahan ayat wajib dicek ustadz sebelum dipakai resmi.')
    ];
  },
  audit: [
    'Data saat ini masih data contoh; ganti dengan data asli lewat template Excel, lalu hapus data contoh.',
    'Mode uji coba masih menyala; matikan di Pengaturan sebelum dipakai resmi.',
    'Batas predikat JP (96/72/48/24) masih sementara.',
    'Tenaga tanpa JP (staf, satpam, dapur) hanya ditandai, belum punya ukuran sendiri.',
    'Beberapa pemegang jabatan di bagan belum diisi (Pembina Yayasan, Pimpinan Dayah, Bendahara, Sarpras, Sekretaris Pengasuhan, Kepala Dapur, Kepala Badan Usaha).',
    'Jenjang pangkat resmi belum ada; kesiapan amanah memakai 5 syarat umum.',
    'Ekspor Word belum tersedia; PDF dapat diunduh langsung lewat tombol Simpan PDF.',
    'Teks ayat & terjemahan belum diperiksa ustadz.'
  ]
};
