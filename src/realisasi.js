(async function() {
  // ===== SETTING - UBAH SESUAI KEBUTUHAN =====
  const BULAN = 12;                    // Jumlah bulan realisasi
  const PERSEN_KUANTITAS = "99,6%";    // Realisasi Kuantitas
  const KUALITAS = "100%";             // Realisasi Kualitas
  // ============================================

  const delay = ms => new Promise(r => setTimeout(r, ms));
  const aspekValid = ['Kuantitas', 'Kualitas', 'Waktu'];

  function setNilai(input, value) {
    const proto = input.tagName.toLowerCase() === 'textarea' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (!setter) throw new Error('Native value setter tidak ditemukan; proses dihentikan.');
    setter.call(input, value);
    input.dispatchEvent(new Event('input', {bubbles:true}));
    input.dispatchEvent(new Event('change', {bubbles:true}));
  }

  function getFormFields(modal) {
    return [...modal.querySelectorAll('input, textarea')].filter(input => {
      const tag = input.tagName.toLowerCase();
      const type = (input.type || 'text').toLowerCase();
      return (tag === 'textarea' || (tag === 'input' && type === 'text')) &&
        input.getClientRects().length > 0 && !input.disabled && !input.readOnly;
    });
  }

  function mapFieldsToLabels(modal, fields) {
    const labels = [...modal.querySelectorAll('label')].map(label => ({label, name:label.textContent.trim().replace(/\s+/g, ' ').toUpperCase()}));
    const wanted = ['REALISASI', 'SUMBER DATA'];
    const mapped = {};
    for (const name of wanted) {
      const matches = labels.filter(x => x.name === name);
      if (matches.length !== 1) throw new Error(`Label ${name} tidak unik; form ambigu.`);
      const label = matches[0].label;
      let field = label.control || null;
      if (!field && label.htmlFor) field = fields.find(input => input.id === label.htmlFor) || null;
      if (!field) {
        const parent = label.parentElement;
        const nearby = parent ? [...parent.querySelectorAll('input, textarea')].filter(input => fields.includes(input)) : [];
        if (nearby.length === 1) field = nearby[0];
      }
      if (!field || !fields.includes(field) || mapped[name] === field) throw new Error(`Field untuk label ${name} tidak dapat dipastikan; form ambigu.`);
      mapped[name] = field;
    }
    if (fields.length !== 2) throw new Error('Jumlah field teks aktif bukan dua; form ambigu.');
    return [mapped.REALISASI, mapped['SUMBER DATA']];
  }

  async function tungguModalSiap() {
    const batas = Date.now() + 5000;
    while (Date.now() < batas) {
      const modals = [...document.querySelectorAll('.modal.show')];
      if (modals.length > 1) throw new Error('Modal bertumpuk; proses dihentikan.');
      if (modals.length === 1) {
        const fields = getFormFields(modals[0]);
        if (fields.length) return {modal:modals[0], fields};
      }
      await delay(100);
    }
    throw new Error('Modal Edit Realisasi tidak siap dalam batas waktu.');
  }

  async function tungguModalTutup(modal) {
    const batas = Date.now() + 7000;
    while ([...document.querySelectorAll('.modal.show')].includes(modal)) {
      if ([...document.querySelectorAll('.modal.show')].length > 1) throw new Error('Modal bertumpuk saat menunggu penutupan.');
      if (Date.now() >= batas) throw new Error('Modal tidak tertutup; proses dihentikan.');
      await delay(100);
    }
    await delay(250);
    if (document.querySelectorAll('.modal.show').length) throw new Error('Modal aktif kembali setelah transisi; proses dihentikan.');
  }

  const editBtns = [...document.querySelectorAll('table button')].filter(b => b.textContent.trim() === 'Edit');
  const rencana = [];
  for (const btn of editBtns) {
    const tr = btn.closest('tr');
    if (!tr) continue;
    const cells = [...tr.querySelectorAll('td')];
    const index = cells.findIndex(c => aspekValid.includes(c.innerText.trim()));
    if (index < 0) continue;
    const aspek = cells[index].innerText.trim();
    const indikator = cells[index + 1]?.innerText?.trim();
    if (!indikator) throw new Error(`Indikator ${aspek} kosong; proses dihentikan.`);
    const sumberData = indikator.trim().split(/\s+/).slice(1).join(' ');
    const realisasi = aspek === 'Kuantitas' ? PERSEN_KUANTITAS : aspek === 'Kualitas' ? KUALITAS : `${BULAN} bulan`;
    const cell = btn.closest('td');
    if (!cell) throw new Error(`Sel Edit Realisasi ${aspek} tidak ditemukan.`);
    const copy = cell.cloneNode(true);
    copy.querySelectorAll('button').forEach(button => button.remove());
    const existing = copy.textContent.trim();
    const target = cells[index + 2]?.innerText?.trim() || '';
    if (!target) throw new Error(`Target ${aspek} kosong; proses dihentikan.`);
    rencana.push({btn, aspek, realisasi, sumberData, existing});
  }

  console.table(rencana.map(({aspek, realisasi, sumberData, existing}) => ({aspek, realisasi, sumberData, existing:existing || '(kosong)', tindakan:existing?'lewati':'isi'})));
  for (const item of rencana) {
    if (item.existing) { console.log(`[${item.aspek}] dilewati: realisasi sudah terisi.`); continue; }
    if (document.querySelectorAll('.modal.show').length) throw new Error('Sudah ada modal aktif; proses dihentikan.');
    item.btn.scrollIntoView({block:'center'});
    await delay(300);
    item.btn.click();
    const {modal, fields} = await tungguModalSiap();
    const [realisasiInput, sumberInput] = mapFieldsToLabels(modal, fields);
    await delay(200);
    if (realisasiInput.value.trim() || sumberInput.value.trim()) throw new Error('Modal sudah berisi data; tidak ada field yang ditimpa.');
    setNilai(realisasiInput, item.realisasi);
    setNilai(sumberInput, item.sumberData);
    await delay(200);
    if (realisasiInput.value !== item.realisasi || sumberInput.value !== item.sumberData) throw new Error('Verifikasi nilai gagal; tombol OK tidak ditekan.');
    const okButtons = [...modal.querySelectorAll('button')].filter(b => b.textContent.trim() === 'OK');
    if (okButtons.length !== 1) throw new Error('Tombol OK tidak unik; proses dihentikan.');
    okButtons[0].click();
    await tungguModalTutup(modal);
  }
  console.log('Pengisian realisasi selesai.');
})();
