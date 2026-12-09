
# Poppin'

**Little things, big joy.**

Poppin' merupakan aplikasi perbelanjaan online berbasis Java yang menyediakan berbagai blind box, collectible figures, plushies, dan merchandise. Aplikasi ini dibuat untuk memenuhi Projek UAS Praktikum Pemrograman Berorientasi Objek.

## Anggota Kelompok 5

| Nama | NPM |
| --- | --- |
| Annisa Azzuhra Maghfirah | 250810701100045 |
| Shifa Azzuhra | 250810701100088 |
| Aulia Faradina | 250810701100019 |
| Junita Dwi Rahayu | 250810701100076 |

## Fitur Aplikasi

### Customer
- Login dan logout
- Melihat, mencari, dan memfilter produk
- Menambahkan produk ke keranjang
- Mengatur jumlah produk
- Checkout
- Memilih metode pembayaran QRIS, Bank, atau COD
- Melihat riwayat transaksi
- Melihat, menyimpan, dan mencetak invoice

### Admin
- Login dan logout
- Menambah, mengedit, dan menghapus produk
- Mengelola stok barang
- Melihat dan menerima transaksi pelanggan
- Mengekspor data produk ke file TXT

## Teknologi

- Java (JDK 17 atau lebih baru)
- Java Swing
- HTML
- CSS
- JavaScript
- File-based data storage
- Git dan GitHub

## Struktur Project

```text
Poppin/
├── .vscode/
├── data/
│   └── barang.txt
├── lib/
├── src/
├── tests/
├── web/
├── .gitignore
├── README.md
├── run.bat
└── run.sh
```

## Cara Menjalankan

1. Clone repository atau download source code.
2. Buka folder project di Visual Studio Code.
3. Pastikan Java JDK 17 atau versi lebih baru sudah terinstal.
4. Buka terminal dan jalankan perintah berikut.

Windows:

```powershell
.\run.bat
```

Linux/macOS:

```bash
sh run.sh
```

Aplikasi akan terbuka melalui browser. Jika browser tidak terbuka secara otomatis, akses alamat localhost yang ditampilkan pada terminal.

Untuk menjalankan versi Java Swing:

```powershell
.\run.bat --swing
```

## Akun Demo

| Role | Username | Password |
| --- | --- | --- |
| Admin | admin | admin123 |
| Customer | customer | pop123 |
| Customer | guest | pop123 |

Seluruh akun dan metode pembayaran digunakan untuk keperluan simulasi aplikasi.

## Alur Aplikasi

1. Pelanggan melakukan login.
2. Pelanggan memilih produk dari katalog.
3. Produk dimasukkan ke keranjang.
4. Pelanggan melakukan checkout dan memilih metode pembayaran.
5. Admin menerima transaksi pelanggan.
6. Invoice diterbitkan.
7. Transaksi selesai masuk ke riwayat belanja pelanggan.

## Penerapan Konsep PBO

- **Abstraction:** diterapkan pada abstract class Akun, Driver, dan Pembayaran.
- **Encapsulation:** penggunaan atribut private dan getter untuk mengontrol akses data.
- **Inheritance:** diterapkan pada Admin, Customer, AdminDriver, CustomerDriver, QRIS, Bank, dan COD.
- **Polymorphism:** diterapkan pada implementasi driver dan metode pembayaran.
- **Interface:** Repository diimplementasikan oleh FileRepository dan SqliteRepository.
- **Collection:** penggunaan ArrayList, LinkedHashMap, dan List untuk mengelola data.
- **Exception Handling:** menangani kesalahan input, stok, transaksi, dan penyimpanan data.
- **Javadoc:** dokumentasi pada class dan method penting.

## Penyimpanan Data

Aplikasi menggunakan penyimpanan berbasis file TXT secara default.

File `data/barang.txt` berisi data awal produk yang akan dibaca ketika aplikasi pertama kali dijalankan.

File `data/poppin-store.txt` terbentuk secara otomatis untuk menyimpan data produk, stok, dan transaksi.

Aplikasi juga menyediakan alternatif penyimpanan SQLite melalui SqliteRepository dengan library JDBC tambahan.

## Testing

Pengujian aplikasi mencakup login, pengelolaan produk, keranjang belanja, checkout, metode pembayaran, persetujuan transaksi, invoice, dan penyimpanan data.

File pengujian tersedia pada `tests/SmokeTest.java`.

---

Poppin' — Projek UAS Praktikum Pemrograman Berorientasi Objek 2026.
