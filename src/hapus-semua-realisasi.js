(async function() {
  // Mode pratinjau secara default. Ubah ke true hanya setelah meninjau tabel pratinjau.
  const HAPUS = false;
  const delay = ms => new Promise(r => setTimeout(r, ms));
  const aspekValid = ['Kuantitas', 'Kualitas', 'Waktu'];

  function getTextFields(modal) {
    return [...modal.querySelectorAll('input, textarea')].filter(input => {
      const tag = input.tagName.toLowerCase();
      const type = (input.type || 'text').toLowerCase();
      return (tag === 'textarea' || (tag === 'input' && type === 'text')) && input.getClientRects().length > 0 && !input.disabled && !input.readOnly;
    });
  }

  function mapFields(modal, fields) {
    const labels = [...modal.querySelectorAll('label')].map(label => ({label, name:label.textContent.trim().replace(/\s+/g, ' ').toUpperCase()}));
    const result = {};
    for (const name of ['REALISASI', 'SUMBER DATA']) {
      const matches = labels.filter(x => x.name === name);
      if (matches.length !== 1) throw new Error(`Label ${name} tidak unik; penghapusan dihentikan.`);
      const label = matches[0].label;
      let field = label.control || null;
      if (!field && label.htmlFor) field = fields.find(input => input.id === label.htmlFor) || null;
      if (!field && label.parentElement) {
        const nearby = [...label.parentElement.querySelectorAll('input, textarea')].filter(input => fields.includes(input));
        if (nearby.length === 1) field = nearby[0];
      }
      if (!field || !fields.includes(field) || result[name] === field) throw new Error(`Field ${name} tidak dapat dipastikan; penghapusan dihentikan.`);
      result[name] = field;
    }
    if (fields.length !== 2) throw new Error('Form bukan tepat dua field teks aktif; penghapusan dihentikan.');
    return [result.REALISASI, result['SUMBER DATA']];
  }

  function setNative(input, value) {
    const proto = input.tagName.toLowerCase() === 'textarea' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (!setter) throw new Error('Native value setter tidak tersedia.');
    setter.call(input, value);
    input.dispatchEvent(new Event('input', {bubbles:true}));
    input.dispatchEvent(new Event('change', {bubbles:true}));
  }

  async function waitModalReady() {
    const until = Date.now() + 5000;
    while (Date.now() < until) {
      const modals = [...document.querySelectorAll('.modal.show')];
      if (modals.length > 1) throw new Error('Modal bertumpuk; penghapusan dihentikan.');
      if (modals.length === 1 && getTextFields(modals[0]).length) return modals[0];
      await delay(100);
    }
    throw new Error('Modal Edit Realisasi tidak siap.');
  }

  async function waitModalClosed(modal) {
    const until = Date.now() + 7000;
    while ([...document.querySelectorAll('.modal.show')].includes(modal)) {
      if (Date.now() >= until) throw new Error('Modal tetap terbuka; kemungkinan validasi menolak nilai kosong. Proses dihentikan.');
      await delay(100);
    }
    await delay(250);
    if (document.querySelectorAll('.modal.show').length) throw new Error('Modal aktif kembali setelah transisi.');
  }

  const plan = [];
  const editBtns = [...document.querySelectorAll('table button')].filter(button => button.textContent.trim() === 'Edit');
  for (const btn of editBtns) {
    const tr = btn.closest('tr');
    if (!tr) continue;
    const cells = [...tr.querySelectorAll('td')];
    const index = cells.findIndex(cell => aspekValid.includes(cell.innerText.trim()));
    if (index < 0) continue;
    const cell = btn.closest('td');
    if (!cell) throw new Error('Sel Edit Realisasi tidak ditemukan; penghapusan dihentikan.');
    const copy = cell.cloneNode(true);
    copy.querySelectorAll('button').forEach(button => button.remove());
    const existing = copy.textContent.trim();
    if (existing) plan.push({btn, aspek:cells[index].innerText.trim(), existing});
  }

  console.table(plan.map(item => ({aspek:item.aspek, realisasi:item.existing, tindakan:HAPUS?'hapus':'pratinjau saja'})));
  if (!HAPUS) { console.log('Pratinjau saja: tidak ada perubahan. Ubah HAPUS ke true setelah meninjau daftar.'); return; }

  for (const item of plan) {
    if (document.querySelectorAll('.modal.show').length) throw new Error('Modal sudah aktif; penghapusan dihentikan.');
    item.btn.scrollIntoView({block:'center'});
    await delay(300);
    item.btn.click();
    const modal = await waitModalReady();
    const fields = getTextFields(modal);
    const [realisasi, sumberData] = mapFields(modal, fields);
    if (!realisasi.value.trim() && !sumberData.value.trim()) throw new Error(`Modal ${item.aspek} sudah kosong; data halaman tidak sesuai pratinjau.`);
    setNative(realisasi, '');
    setNative(sumberData, '');
    await delay(200);
    if (realisasi.value !== '' || sumberData.value !== '') throw new Error('Field gagal dikosongkan; OK tidak ditekan.');
    const ok = [...modal.querySelectorAll('button')].filter(button => button.textContent.trim() === 'OK');
    if (ok.length !== 1) throw new Error('Tombol OK tidak tunggal; penghapusan dihentikan.');
    ok[0].click();
    await waitModalClosed(modal);
    const after = item.btn.closest('td').cloneNode(true);
    after.querySelectorAll('button').forEach(button => button.remove());
    if (after.textContent.trim()) throw new Error(`Data ${item.aspek} masih terlihat setelah simpan; berhenti untuk mencegah penghapusan berlanjut.`);
  }
  console.log('Penghapusan Realisasi selesai.');
})();
