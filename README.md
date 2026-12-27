# Kyyvora — Company Profile & Landing Page

Website company profile dan landing page resmi **Kyyvora**, studio digital asal Bekasi yang berfokus pada **jasa pembuatan undangan digital interaktif** dan **pembuatan website profesional**.

Dilengkapi showcase 3D interaktif berbasis Three.js: **MacBook 3D ultra-tipis** di bagian Hero dan **Smartphone 3D** yang menampilkan video demo undangan digital secara langsung.

---

## ✨ Fitur Utama

- **Hero Interaktif 3D (MacBook Pro Style)**
  - Model 3D MacBook tipis dengan finishing aluminium anodized Space Black dan logo `K` metalik di bagian belakang.
  - Dapat diputar bebas 360° menggunakan kursor/sentuh, scroll zoom, dan slider buka-tutup layar.
  - Tampilan layar macOS modern dengan kartu bento performa & layanan.
- **Showcase Undangan Digital 3D (Smartphone)**
  - Menampilkan video demo undangan digital (`assets/undangan-demo.mp4`) secara tajam di dalam layar lengkung ponsel 3D.
  - Kontrol hybrid: `VideoTexture` WebGL untuk `http://`/`https://` dan proyeksi `matrix3d` untuk mode `file://`.
  - Fitur **raycast wheel zoom** (zoom hanya aktif saat kursor di atas HP; di luar HP halaman tetap scroll normal) serta **pinch-to-zoom** 2 jari di ponsel.
  - Kontrol suara (`Suara: Off / On`) yang otomatis kembali **mute** saat keluar dari section undangan.
  - Animasi scroll bertahap (`01` → `02` → `03`) yang otomatis melepas *sticky pin* setelah selesai sehingga scroll kembali ke atas terasa instan.
- **Animasi Modern & Halus**
  - Efek kilauan cahaya (*GPU-composited specular glint*) pada judul utama.
  - Statistik dengan animasi *count-up* dan bar segmen berurutan (`100+`, `50+`, `99%`).
  - Animasi kartu **Katalog & Proyek** masuk dua arah (kiri → kanan & kanan → kiri) di desktop serta *sticky horizontal scroll* dengan progress bar di ponsel.
  - Maskot robot mini animasi SVG di atas wordmark **Kyyvora.** pada footer.
- **Navigasi Responsif**
  - Navbar solid satu warna di desktop (`Tentang`, `Undangan`, `Layanan`, `Kontak`).
  - Floating bottom dock **Liquid Glass** berbasis ikon khusus di mode ponsel.
- **Formulir Konsultasi Langsung ke WhatsApp**
  - Pilihan layanan ringkas (`Undangan Digital`, `Pembuatan Website`, `Konsultasi`) yang otomatis terhubung ke chat WhatsApp.

---

## 📂 Struktur Folder

```text
Company-Profile-Kyyvora/
├── index.html              # Halaman utama (HTML, CSS, interaksi JS)
├── kv-3d-engine.js         # Engine 3D Three.js untuk MacBook ultra-tipis
├── rawit-phone-engine.js   # Engine 3D Three.js untuk Smartphone & video hybrid
├── assets/
│   └── undangan-demo.mp4   # Video demo undangan digital
├── .gitignore
└── README.md
```

---

## 🛠️ Teknologi

- **HTML5 / CSS3 / Vanilla JavaScript** (ringan, tanpa proses build wajib)
- **Three.js (`r160`)** via CDN untuk rendering 3D WebGL
- **Google Fonts — Saira**
- **Responsive Design** (Desktop & Mobile)

---

## 🚀 Cara Menjalankan Secara Lokal

Cukup buka `index.html` di browser, atau jalankan lewat local server agar `VideoTexture` WebGL aktif penuh:

```bash
# Contoh menggunakan Python
python -m http.server 8000
```

Kemudian buka `http://localhost:8000` di browser.

---

## 🔗 Tautan & Kontak Kyyvora

- **Katalog Undangan Digital**
  - Wedding: https://kyyvora.unweb.id/tema-undangan/
  - Ulang Tahun: https://kyyvora.unweb.id/tema-undangan/?category=ulang-tahun
  - Khitan: https://kyyvora.unweb.id/tema-undangan/?category=khitan
  - Aqiqah: https://kyyvora.unweb.id/tema-undangan/?category=aqiqah
- **WhatsApp**: [+62 858-9363-8145](https://wa.me/6285893638145)
- **Instagram**: [@kyyymuhh](https://instagram.com/kyyymuhh)
- **Email**: muhammadyuusronn@gmail.com
- **Lokasi**: Bekasi, Indonesia

---

© 2026 **Kyyvora**. Semua hak dilindungi.
