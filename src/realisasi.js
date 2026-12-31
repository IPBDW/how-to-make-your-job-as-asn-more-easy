(async function() {
  // ===== SETTING - UBAH SESUAI KEBUTUHAN =====
  const BULAN = 12;                    // Jumlah bulan realisasi
  const PERSEN_KUANTITAS = "99,6%";    // Realisasi Kuantitas
  const KUALITAS = "100%";             // Realisasi Kualitas
  // ============================================

  const delay = ms => new Promise(r => setTimeout(r, ms));

  async function ketikTeks(input, teks) {
    input.value = '';
    input.dispatchEvent(new Event('focus', {bubbles:true}));
    for (const char of teks) {
      input.value += char;
      input.dispatchEvent(new Event('input', {bubbles:true}));
      input.dispatchEvent(new KeyboardEvent('keyup', {bubbles:true}));
    }
  }

  function hapusKataPertama(teks) {
    const kata = teks.trim().split(/\s+/);
    kata.shift();
    return kata.join(' ');
  }

  const editBtns = [...document.querySelectorAll('table button')].filter(b => b.textContent.trim() === 'Edit');
  const rencana = [];
  for (const btn of editBtns) {
    const tr = btn.closest('tr');
    if (!tr) throw new Error('Tombol Edit tidak memiliki baris tabel.');
    const cells = [...tr.querySelectorAll('td')];
    const index = cells.findIndex(c => ['Kuantitas', 'Kualitas', 'Waktu'].includes(c.innerText.trim()));
    if (index < 0) throw new Error(`Aspek tidak ditemukan pada baris ${cells.length} sel; proses dihentikan.`);
    const aspek = cells[index].innerText.trim();
    const indikator = cells[index + 1]?.innerText?.trim();
    if (!indikator) throw new Error(`Indikator ${aspek} kosong; proses dihentikan.`);
    const sumberData = hapusKataPertama(indikator);
    const realisasi = aspek === 'Kuantitas' ? PERSEN_KUANTITAS : aspek === 'Kualitas' ? KUALITAS : `${BULAN} bulan`;
    const realisasiCell = cells[index + 4];
    const existing = realisasiCell ? [...realisasiCell.querySelectorAll('button')].some(b => b.textContent.trim() === 'Edit') ? '' : realisasiCell.innerText.trim() : '';
    if (!realisasiCell) throw new Error(`Sel realisasi ${aspek} tidak ditemukan; proses dihentikan.`);
    const target = cells[index + 2]?.innerText?.trim() || '';
    if (!target || !/^(?:\d+(?:[.,]\d+)?\s*%?|\d+(?:[.,]\d+)?\s+\S.*)$/.test(target)) throw new Error(`Target ${aspek} tidak terbaca; proses dihentikan.`);
    rencana.push({btn, aspek, realisasi, sumberData, existing});
  }

  console.table(rencana.map(({aspek, realisasi, sumberData, existing}) => ({aspek, realisasi, sumberData, existing: existing || '(kosong)', tindakan: existing ? 'lewati' : 'isi'})));
  if (!window.confirm(`Pratinjau ${rencana.length} baris. Lanjutkan mengisi yang kosong? Baris berisi akan dilewati.`)) return console.log('Dibatalkan; tidak ada perubahan.');

  for (const item of rencana) {
    if (item.existing) { console.log(`[${item.aspek}] dilewati: realisasi sudah terisi.`); continue; }
    item.btn.scrollIntoView({block: 'center'});
    await delay(500);
    item.btn.click();
    await delay(1000);
    const modals = [...document.querySelectorAll('.modal.show')];
    if (modals.length !== 1) throw new Error(`Ditemukan ${modals.length} modal aktif; proses dihentikan.`);
    const modal = modals[0];
    const inputs = [...modal.querySelectorAll('input, textarea')];
    const ok = [...modal.querySelectorAll('button')].find(b => b.textContent.trim() === 'OK');
    if (inputs.length < 2 || !ok) throw new Error('Form tidak sesuai; proses dihentikan tanpa menyimpan baris ini.');
    await ketikTeks(inputs[0], item.realisasi);
    await ketikTeks(inputs[1], item.sumberData);
    if (inputs[0].value !== item.realisasi || inputs[1].value !== item.sumberData) throw new Error('Nilai tidak masuk sesuai pratinjau; OK tidak ditekan.');
    if (!window.confirm(`[${item.aspek}] ${item.realisasi}\nSumber: ${item.sumberData}\nSimpan baris ini?`)) {
      [...modal.querySelectorAll('button')].find(b => b.textContent.trim() === 'Batal')?.click();
      continue;
    }
    ok.click();
    await delay(1000);
  }
  console.log('Selesai.');
})();
