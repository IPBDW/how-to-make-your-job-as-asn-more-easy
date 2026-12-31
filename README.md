# How to Make Your Job as ASN More Easy

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

JavaScript bookmarklets to automate e-Kinerja tasks.

## How to Use

1. Open the e-Kinerja page you want to automate.
2. Open browser developer tools:
   - Press **F12** on your keyboard.
   - If F12 does not work, press **Ctrl + Shift + I**.
3. Go to the **Console** tab.
4. If this is your first time using the console, type **"allow pasting"** and press Enter to enable pasting.
5. Open the script file you need from the `src` folder.
6. Copy the entire code.
7. Paste it into the browser console and press Enter.

## Scripts

All files are in the `src` folder.

| File | Description |
|------|-------------|
| hapus-semua-penilaian.js | Hapus semua penilaian |
| hapus-rencana-aksi.js | Hapus rencana aksi |
| isi-penilaian.js | Isi penilaian |
| realisasi.js | Isi realisasi yang kosong saja |
| hapus-semua-realisasi.js | Pratinjau atau kosongkan Realisasi dan Sumber Data pada baris aspek yang sudah terisi |
| rencana-aksi.js | Isi rencana aksi |

## Realisasi scripts

Run `realisasi.js` from the console on the intended e-Kinerja page and period. It fills only empty Realisasi cells, uses the three constants at the top, and saves through the Edit Realisasi modal. Run `hapus-semua-realisasi.js` first with `HAPUS = false` to preview; inspect the table, then change it to `true` and run it only on the intended page and period. It clears only the REALISASI and SUMBER DATA fields in Edit Realisasi for filled aspect rows. If the site requires nonempty values or the modal does not close, it stops. Neither script has been verified against the live site here; modal labels and save behavior must match the UI.

`hapus-semua-penilaian.js` is separate and clicks generic Hapus buttons across its page, so it must not be used to clear Realisasi.

## License

MIT License. See [LICENSE](LICENSE) for details.
