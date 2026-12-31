# JR Donuts — Luxury Artisan Storefront

Redesign demo JR Donuts dengan arah visual luxury editorial: warm ivory, espresso, champagne gold, typography serif, fotografi produk, katalog responsif, kategori, Donut Studio, kalkulasi topping/saus, box 6/12, dan checkout WhatsApp.

## Menjalankan project

1. Ekstrak ZIP.
2. Buka folder `jr-donuts-studio`.
3. Jalankan `index.html` dengan browser. Untuk hasil terbaik, gunakan Live Server di VS Code.

## Struktur

- `index.html` — halaman utama.
- `css/styles.css` — design system dan responsive layout.
- `js/products.js` — data produk, harga, topping, saus.
- `js/app.js` — katalog, Donut Studio, kalkulasi, penyimpanan lokal, dan checkout.
- `assets/hero/` — visual hero editorial sementara.
- `assets/products/` — gambar preview produk lokal.

## Foto produk dan lisensi

Katalog menggunakan kombinasi foto stok Pexels dan visual editorial hasil generasi untuk preview. Foto stok yang dipakai:

- Chocolate donuts — Tijana Drndarski: https://www.pexels.com/photo/close-up-photo-of-chocolate-donuts-3656118/
- Strawberry donut — Claudio Rocha: https://www.pexels.com/photo/a-donut-on-the-plate-13375808/
- Matcha donut — Areef Aminudin: https://www.pexels.com/photo/delicious-matcha-glazed-donut-on-white-background-36976599/
- Vanilla donut — Areef Aminudin: https://www.pexels.com/photo/delicious-vanilla-donut-with-chocolate-drizzle-36976596/

Foto stok berasal dari halaman yang ditandai gratis digunakan pada Pexels saat diperiksa. Periksa kembali lisensi dan ketentuan Pexels sebelum penggunaan komersial. Visual hero dan beberapa crop katalog adalah gambar preview hasil generasi, bukan foto produk JR Donuts.

**Penting:** ganti seluruh foto preview/stok dengan foto asli produk JR Donuts sebelum website dipublikasikan sebagai katalog jualan. Foto yang tidak merepresentasikan produk nyata dapat menimbulkan ekspektasi pelanggan yang keliru.

## Konfigurasi

- Nomor WhatsApp bisnis: `6282211266154` pada `js/app.js`.
- Nama, deskripsi, kategori, harga, dan path foto produk: `js/products.js`.
- Harga topping dan saus: `js/products.js`.
- Ganti foto produk di `js/products.js` pada properti `image` dan `imageAlt`.

## Fitur

- Katalog 8 produk dengan pencarian, urutan harga, dan filter kategori.
- Pilih box 6 atau 12 donat.
- Tambahkan topping dan saus per donat; harga tambahan dihitung per item.
- Tap-to-add untuk mobile dan drag-and-drop untuk desktop.
- Box tertutup otomatis ketika penuh; dapat dibuka kembali untuk diedit.
- Penyimpanan sementara menggunakan localStorage.
- Checkout langsung membuka WhatsApp bisnis tanpa meminta nomor tujuan pelanggan.

## Batasan demo

Ini masih storefront statis. Stok real-time, dashboard admin, pembayaran otomatis, dan pelacakan pesanan membutuhkan backend/database. WhatsApp tetap memerlukan pelanggan menekan tombol Kirim setelah aplikasi terbuka.
