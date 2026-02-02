# Zulfa La Grande - Aplikasi Booking Salon Kecantikan

![Ionic](https://img.shields.io/badge/Ionic-7.2.0-3880FF?style=flat&logo=ionic)
![Angular](https://img.shields.io/badge/Angular-17.0.0-DD0031?style=flat&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2.2-3178C6?style=flat&logo=typescript)
![PHP](https://img.shields.io/badge/PHP-7.4+-777BB4?style=flat&logo=php)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat&logo=mysql)

## 📱 Tentang Aplikasi

**Zulfa La Grande** adalah aplikasi mobile booking salon kecantikan yang dibangun menggunakan **Ionic Framework** dan **Angular**. Aplikasi ini memungkinkan pelanggan untuk menjelajahi layanan salon, membuat booking appointment, melihat galeri hasil kerja, membaca dan menulis review, serta mengelola profil mereka dengan mudah.

### ✨ Fitur Utama

#### 🎯 Untuk Pelanggan
- **Autentikasi Pengguna** - Login dan register dengan validasi email
- **Beranda Interaktif** - Banner promo, kategori layanan, galeri foto, dan testimonial
- **Katalog Layanan** - 12 layanan salon dengan detail lengkap (harga, durasi, rating)
- **Booking Appointment** - Sistem booking dengan kalender, time slot, dan validasi
- **Antrian Real-time** - Lihat status booking (booked, in progress, completed)
- **Review & Rating** - Beri rating dan komentar untuk layanan yang sudah dipakai
- **Profil Pengguna** - Edit profil, upload avatar, ubah password
- **Informasi Salon** - Kontak, lokasi peta (Google Maps), jam operasional, dan FAQ

#### 👑 Untuk Admin
- **Manajemen Booking** - Lihat semua booking dari semua pelanggan
- **Update Status** - Ubah status booking (in progress, completed, cancelled)
- **Monitor Review** - Lihat dan balas review pelanggan

---

## 🛠️ Teknologi yang Digunakan

### Frontend (Mobile App)
- **Ionic Framework 7.2.0** - Cross-platform mobile development
- **Angular 17.0.0** - TypeScript-based framework
- **Capacitor** - Native device features
- **Swiper.js** - Carousel/slider components
- **SCSS** - Styling dengan variabel dan mixins

### Backend (API)
- **PHP 7.4+** - RESTful API
- **MySQL 8.0** - Database relasional
- **bcrypt** - Password hashing
- **Prepared Statements** - SQL injection protection

---

## 📂 Struktur Proyek

```
ZulfaLaGrande/
├── src/
│   ├── app/
│   │   ├── pages/
│   │   │   ├── login/           # Halaman login
│   │   │   └── register/        # Halaman register
│   │   ├── profile/             # Halaman profil pengguna
│   │   ├── services/            # Angular services
│   │   │   └── auth.service.ts  # Service autentikasi & API calls
│   │   ├── tab1/                # Beranda (Home)
│   │   ├── tab2/                # Layanan (Services)
│   │   ├── tab3/                # Pendaftaran (Booking)
│   │   ├── tab4/                # Antrian (Queue/History)
│   │   ├── tab5/                # Tentang (About)
│   │   ├── tabs/                # Tab navigation
│   │   ├── app-routing.module.ts
│   │   └── app.module.ts
│   ├── assets/
│   │   └── images/              # Gambar galeri, testimonial, dll
│   ├── environments/            # Environment configs
│   ├── theme/                   # Global styles & variables
│   ├── global.scss              # Global styles
│   └── index.html
│
├── zulfa-booking-api/          # Backend API
│   ├── setup_database.sql      # Database setup script
│   ├── config.php              # Database configuration
│   ├── auth.php                # Authentication endpoints
│   ├── booking.php             # Booking endpoints
│   ├── reviews.php             # Review & comment endpoints
│   ├── test_connection.php     # Connection test
│   └── README.md               # API documentation
│
├── ionic.config.json
├── angular.json
├── package.json
├── tsconfig.json
└── capacitor.config.ts
```

---

## 🚀 Instalasi dan Setup

### 1️⃣ Prerequisites

Pastikan Anda sudah menginstall:
- **Node.js** (v18.x atau lebih baru) - [Download](https://nodejs.org/)
- **npm** atau **yarn** (package manager)
- **Ionic CLI** - Install dengan `npm install -g @ionic/cli`
- **XAMPP** (untuk PHP & MySQL) - [Download](https://www.apachefriends.org/)
- **Android Studio** (untuk build Android) - Opsional
- **Xcode** (untuk build iOS, Mac only) - Opsional

### 2️⃣ Setup Backend (API)

#### a. Install XAMPP
1. Download dan install XAMPP
2. Start **Apache** dan **MySQL** dari XAMPP Control Panel

#### b. Setup Database
1. Buka phpMyAdmin: `http://localhost/phpmyadmin`
2. Import file database:
   ```
   File: zulfa-booking-api/setup_database.sql
   ```
3. Database `zulfa_booking` akan otomatis dibuat dengan data sample

#### c. Konfigurasi API
1. Copy folder `zulfa-booking-api` ke `C:/xampp/htdocs/`
2. Edit `config.php` jika diperlukan:
   ```php
   $host = 'localhost';
   $dbname = 'zulfa_booking';
   $username = 'root';
   $password = ''; // Default XAMPP tanpa password
   ```

#### d. Test Koneksi
Buka browser dan akses:
```
http://localhost/zulfa-booking-api/test_connection.php
```
Jika berhasil akan muncul: **"Database connection successful!"**

### 3️⃣ Setup Frontend (Mobile App)

#### a. Clone atau Download Proyek
```bash
cd "C:/Users/reana/OneDrive/Dokumen/Pemograman Mobile/ZulfaLaGrande/src"
```

#### b. Install Dependencies
```bash
npm install
```

#### c. Konfigurasi API URL
Edit file `src/app/services/auth.service.ts` dan pastikan `apiUrl` sudah benar:
```typescript
private apiUrl = 'http://localhost/zulfa-booking-api';
```

> **Catatan:**
> - Untuk testing di device fisik, gunakan IP komputer (misal: `http://192.168.1.5/zulfa-booking-api`)
> - Pastikan device dan komputer terhubung ke jaringan yang sama

#### d. Jalankan Aplikasi

**Development Mode (Browser):**
```bash
ionic serve
```
Aplikasi akan terbuka di `http://localhost:8100`

**Development Mode (Android/iOS):**
```bash
# Build dan jalankan di Android
ionic capacitor run android

# Build dan jalankan di iOS (Mac only)
ionic capacitor run ios
```

---

## 📱 Cara Menggunakan Aplikasi

### Untuk Pelanggan

#### 1. Register & Login
1. Buka aplikasi
2. Klik **"Daftar Sekarang"** untuk membuat akun baru
3. Isi form: Nama, Email, Password, No. Telepon
4. Login dengan email dan password

#### 2. Jelajahi Layanan
1. Masuk ke tab **"Layanan"** (tab ke-2)
2. Pilih kategori atau scroll untuk melihat semua layanan
3. Klik layanan untuk melihat detail lengkap
4. Lihat deskripsi, harga, durasi, dan review pelanggan
5. Klik **"Booking Sekarang"** untuk membuat appointment

#### 3. Booking Appointment
1. Masuk ke tab **"Pendaftaran"** (tab ke-3)
2. Pilih layanan dari dropdown
3. Pilih tanggal di kalender (tidak bisa pilih tanggal lampau)
4. Pilih jam yang tersedia (09:00 - 17:00)
5. Tambahkan catatan khusus (opsional)
6. Klik **"Booking Sekarang"**
7. Booking berhasil akan muncul di tab Antrian

#### 4. Lihat Status Booking
1. Masuk ke tab **"Antrian"** (tab ke-4)
2. Lihat list booking dengan status:
   - 🔵 **Booked** - Terkonfirmasi, menunggu waktu
   - 🟡 **In Progress** - Sedang berlangsung
   - 🟢 **Completed** - Sudah selesai
   - 🔴 **Cancelled** - Dibatalkan
3. Klik card booking untuk melihat detail
4. Untuk booking completed, bisa memberikan review

#### 5. Beri Review
1. Setelah layanan selesai (status: completed)
2. Klik tombol **"Review Layanan"**
3. Beri rating (1-5 bintang)
4. Tulis komentar
5. Submit review
6. Review akan muncul di halaman detail layanan

#### 6. Update Profil
1. Klik icon profil di pojok kanan atas (tab Beranda)
2. Pilih **"Edit Profil"**
3. Ubah nama, email, atau nomor telepon
4. Klik **"Simpan Perubahan"**
5. Upload avatar dengan klik icon kamera

### Untuk Admin

#### 1. Login sebagai Admin
Gunakan kredensial admin (sudah di-seed di database):
- Email: `admin@zulfasalon.com`
- Password: `admin123`

#### 2. Kelola Booking
1. Masuk ke tab **"Antrian"**
2. Admin akan melihat **SEMUA** booking dari semua pelanggan
3. Klik booking untuk melihat detail
4. Ubah status booking:
   - Dari **Booked** → **In Progress** (saat layanan dimulai)
   - Dari **In Progress** → **Completed** (saat layanan selesai)
   - Atau **Cancel** booking jika diperlukan

#### 3. Monitor Review
1. Masuk ke tab **"Layanan"**
2. Klik layanan untuk melihat review pelanggan
3. Baca feedback pelanggan
4. Balas review jika diperlukan (fitur coming soon)

---

## 🎨 Layanan yang Tersedia

| No | Layanan | Durasi | Harga |
|----|---------|--------|-------|
| 1 | Haircut & Styling | 45 menit | Rp 75.000 |
| 2 | Hair Coloring | 2 jam | Rp 350.000 |
| 3 | Hair Treatment | 1 jam | Rp 150.000 |
| 4 | Hair Spa | 1.5 jam | Rp 200.000 |
| 5 | Hair Wash & Blow | 30 menit | Rp 60.000 |
| 6 | Hair Extension | 3 jam | Rp 1.500.000 |
| 7 | Manicure & Pedicure | 1 jam | Rp 120.000 |
| 8 | Facial Treatment | 1.5 jam | Rp 250.000 |
| 9 | Hair Rebonding | 4 jam | Rp 800.000 |
| 10 | Hair Perm | 3 jam | Rp 500.000 |
| 11 | Bridal Makeup | 2.5 jam | Rp 1.200.000 |
| 12 | Hair Highlight | 2.5 jam | Rp 400.000 |

---

## 🔐 Akun Default (Seed Data)

### Admin
- **Email:** `admin@zulfasalon.com`
- **Password:** `admin123`
- **Role:** `admin`

### Pelanggan
- **Email:** `customer@example.com`
- **Password:** `customer123`
- **Role:** `user`

---

## 📚 API Documentation

Dokumentasi lengkap API tersedia di file terpisah:
```
zulfa-booking-api/README.md
```

**Base URL:** `http://localhost/zulfa-booking-api/`

**Endpoints:**
- `auth.php` - Authentication (login, register, update profile, upload avatar)
- `booking.php` - Booking management (create, read, update, delete)
- `reviews.php` - Reviews & comments (create review, add comment)

---

## 🏗️ Build untuk Production

### Android APK
```bash
# Build project
ionic build --prod

# Sync dengan Capacitor
ionic capacitor sync android

# Buka di Android Studio
ionic capacitor open android

# Build APK dari Android Studio:
# Build > Build Bundle(s) / APK(s) > Build APK(s)
```

### iOS App
```bash
# Build project
ionic build --prod

# Sync dengan Capacitor
ionic capacitor sync ios

# Buka di Xcode
ionic capacitor open ios

# Build dari Xcode
```

---

## 🔧 Troubleshooting

### 1. Database Connection Failed
**Masalah:** `Database connection failed`

**Solusi:**
- Pastikan XAMPP Apache & MySQL sudah running
- Cek `config.php`: username, password, dan database name
- Import ulang `setup_database.sql`

### 2. CORS Error di Browser
**Masalah:** `Access-Control-Allow-Origin error`

**Solusi:**
- Sudah ditangani di `config.php` dan setiap endpoint PHP
- Jika masih error, pastikan `header()` di API tidak di-comment

### 3. Ionic Serve Error
**Masalah:** `Command not found: ionic`

**Solusi:**
```bash
npm install -g @ionic/cli
```

### 4. API URL Not Reachable di Device
**Masalah:** API tidak bisa diakses saat testing di HP

**Solusi:**
- Ganti `localhost` dengan IP komputer (misal: `192.168.1.5`)
- Pastikan HP dan komputer terhubung ke WiFi yang sama
- Disable firewall atau allow port 80 di Windows Firewall

### 5. Avatar Upload Gagal
**Masalah:** Upload avatar tidak berhasil

**Solusi:**
- Pastikan folder `zulfa-booking-api/uploads/` exist dan writable
- Cek permission folder (chmod 777 di Linux/Mac)
- Cek max upload size di `php.ini`: `upload_max_filesize = 10M`

---

## 📝 Pengembangan Lebih Lanjut

### Fitur yang Bisa Ditambahkan
- [ ] Push notification untuk reminder booking
- [ ] Payment gateway integration (Midtrans, OVO, GoPay)
- [ ] Loyalty points & membership program
- [ ] Chat dengan admin
- [ ] Multi-language support (Indonesia & English)
- [ ] Dark mode
- [ ] Export laporan booking (PDF/Excel)
- [ ] Integrasi WhatsApp untuk konfirmasi booking
- [ ] Google Calendar sync
- [ ] Social media login (Google, Facebook)

### Improvement yang Disarankan
- [ ] Implementasi JWT untuk authentication
- [ ] Redis caching untuk performance
- [ ] Unit testing dengan Jasmine/Karma
- [ ] E2E testing dengan Cypress
- [ ] CI/CD pipeline dengan GitHub Actions
- [ ] Docker containerization
- [ ] Backend migration ke Node.js/Laravel

---

## 👥 Kontribusi

Untuk berkontribusi pada proyek ini:

1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik/portfolio. Silakan gunakan sebagai referensi pembelajaran.

---

## 📞 Kontak & Support

**Developer:** Zulfa Agustin  
**Email:** -  
**GitHub:** -

**Salon Information:**  
📍 **Alamat:** Jl. Kecantikan No. 123, Jakarta Selatan  
📞 **Telepon:** (021) 1234-5678  
📧 **Email:** info@zulfasalon.com  
⏰ **Jam Operasional:** Senin - Minggu, 09:00 - 21:00 WIB

---

## 🙏 Acknowledgments

- [Ionic Framework](https://ionicframework.com/) - Cross-platform mobile development
- [Angular](https://angular.io/) - Frontend framework
- [Swiper.js](https://swiperjs.com/) - Touch slider
- [Ionicons](https://ionic.io/ionicons) - Premium icon pack
- Unsplash & Pexels - Stock images untuk galeri

---

**Made with ❤️ using Ionic + Angular**
