# Kalender Bali — GNOME Shell Extension

Menambahkan kalender Bali ke menu tanggal/kalender di top bar GNOME.

- **Pawukon**: wuku, wewaran lengkap (eka–dasa wara), ingkel, lintang
- **Saka & sasih**: sasih (termasuk nampih sasih), penanggal/pangelong, pangunaratri, purnama/tilem, tahun Saka
- **Rahinan**: Galungan, Kuningan, Nyepi, Siwaratri, Saraswati, Pagerwesi, Tumpek, Kajeng Kliwon, Anggara Kasih, Buda Cemeng, purnama/tilem, dan lainnya
- **Tanda di kalender bulanan**: cincin merah = rahinan besar, cincin kuning = purnama, cincin abu = tilem
- **Dewasa**: indikator sederhana dari Eka Jala Rsi, Pancasuda, dan Rakam, plus pantangan ingkel
- **Otonan**: pengingat otonan (siklus 210 hari) per tanggal lahir
- **Label panel** (opsional): tanggal Bali atau nama rahinan di samping jam

> Indikator dewasa hanya panduan umum. Untuk upacara, tetap konsultasikan dengan sulinggih/pemangku.

## Persyaratan

- GNOME Shell 48, 49, atau 50 (dites di GNOME 50 / Ubuntu 26.04, Wayland)
- `glib-compile-schemas` (paket `libglib2.0-bin` di Ubuntu/Debian)
- `git`

## Instalasi

```bash
git clone https://github.com/witarsana/kalender-bali.git
cd kalender-bali
./install.sh
```

Lalu **logout dan login kembali** (di Wayland, GNOME Shell hanya membaca extension baru saat login). Setelah login, aktifkan:

```bash
gnome-extensions enable kalender-bali@koyoroyo.local
```

Atau aktifkan lewat aplikasi **Extensions** / **Extension Manager**.

`gnome-extensions enable` hanya menambahkan extension ini ke daftar aktif; extension lain tidak tersentuh.

### Instalasi manual

```bash
UUID=kalender-bali@koyoroyo.local
DEST=~/.local/share/gnome-shell/extensions/$UUID
glib-compile-schemas $UUID/schemas
mkdir -p ~/.local/share/gnome-shell/extensions
cp -r $UUID "$DEST"
# logout/login, lalu:
gnome-extensions enable $UUID
```

### Mode pengembangan

```bash
./install.sh --dev   # symlink ke folder repo, perubahan langsung terpakai
```

Setelah mengubah CSS atau JS, reload dengan:

```bash
gnome-extensions disable kalender-bali@koyoroyo.local
gnome-extensions enable kalender-bali@koyoroyo.local
```

Perubahan JS kadang baru terbaca setelah logout/login, karena GNOME Shell menyimpan modul yang sudah dimuat.

## Pengaturan

Klik ikon gear di section **Kalender Bali** pada menu kalender, atau jalankan:

```bash
gnome-extensions prefs kalender-bali@koyoroyo.local
```

| Opsi | Default |
|---|---|
| Tanggal Bali di samping jam | aktif |
| Nama rahinan di panel (menggantikan tanggal saat ada rahinan) | aktif |
| Tandai kalender bulanan | aktif |
| Wewaran lengkap & dewasa | aktif |
| Rahinan berikut (3 terdekat) | aktif |
| Section ringkas/lengkap (klik judul "Kalender Bali" untuk buka/tutup) | ringkas |
| Daftar otonan (nama + tanggal lahir `YYYY-MM-DD`) | kosong |

## Uninstall

```bash
gnome-extensions disable kalender-bali@koyoroyo.local
rm -rf ~/.local/share/gnome-shell/extensions/kalender-bali@koyoroyo.local
```

## Troubleshooting

Lihat log GNOME Shell:

```bash
journalctl --user -b | grep -i -A5 kalender
```

Jika warna/cincin di kalender tidak muncul dengan tema shell tertentu, selector di `stylesheet.css` mungkin perlu dinaikkan spesifisitasnya. Tema seperti Colloid memakai `!important` untuk warna tanggal.

## Akurasi & pengujian

Perhitungan Pawukon dan Sasih/Saka (`lib/balidate.js`) adalah port tanpa dependensi dari
[balinese-date-js-lib](https://github.com/peradnya/balinese-date-js-lib) 0.4.3 karya Ida Bagus Putu Peradnya Dinata (Apache-2.0).

`tests/compare-oracle.mjs` membandingkan hasil port dengan library asli hari demi hari (1970–2060). Hasil terakhir: 33.238 hari, 0 perbedaan. Cara menjalankan:

```bash
mkdir -p /tmp/kb-oracle && cd /tmp/kb-oracle
npm pack balinese-date-js-lib@0.4.3 && tar xzf balinese-date-js-lib-0.4.3.tgz
npm install --ignore-scripts date-fns@1.30.1
NODE_PATH=/tmp/kb-oracle/node_modules node /path/to/kalender-bali/tests/compare-oracle.mjs \
  /tmp/kb-oracle/package/node \
  /path/to/kalender-bali/kalender-bali@koyoroyo.local/lib/balidate.js
```

## Struktur

```
kalender-bali@koyoroyo.local/
├── extension.js      # integrasi ke date menu GNOME Shell
├── prefs.js          # jendela pengaturan (libadwaita)
├── lib/balidate.js   # perhitungan kalender Bali (tanpa dependensi GNOME)
├── stylesheet.css
├── metadata.json
└── schemas/          # GSettings schema
```

## Lisensi

Apache License 2.0. Lihat [LICENSE](LICENSE) dan [NOTICE](NOTICE).
