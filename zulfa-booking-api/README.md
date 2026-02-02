# Zulfa La Grande Beauty Salon - API Documentation

## Overview
RESTful API untuk sistem booking salon kecantikan "Zulfa La Grande". API ini dibangun menggunakan PHP native dengan MySQL sebagai database.

## Base URL
```
http://localhost/zulfa-booking-api/
```

## Database Setup
1. Import file `setup_database.sql` ke phpMyAdmin
2. Database yang dibuat: `zulfa_booking`
3. Konfigurasi koneksi ada di `config.php`

---

## Database Schema

### 1. Table: `users`
Menyimpan data autentikasi dan profil pengguna.

| Column | Type | Description |
|--------|------|-------------|
| id | INT(11) | Primary key (auto increment) |
| full_name | VARCHAR(100) | Nama lengkap |
| email | VARCHAR(100) | Email (unique) |
| password | VARCHAR(255) | Password (hashed dengan bcrypt) |
| phone_number | VARCHAR(20) | Nomor telepon |
| avatar_url | VARCHAR(255) | URL foto profil |
| role | ENUM('user','admin') | Role pengguna |
| created_at | DATETIME | Waktu dibuat |
| updated_at | DATETIME | Waktu terakhir diupdate |

### 2. Table: `bookings`
Menyimpan data booking appointment pelanggan.

| Column | Type | Description |
|--------|------|-------------|
| id | INT(11) | Primary key | | nama | VARCHAR(100) | Nama pelanggan |
| telepon | VARCHAR(20) | Nomor telepon |
| email | VARCHAR(100) | Email pelanggan |
| layanan_id | INT(11) | ID layanan (1-12) |
| layanan_nama | VARCHAR(100) | Nama layanan |
| tanggal | DATE | Tanggal booking (YYYY-MM-DD) |
| waktu | VARCHAR(10) | Waktu booking (HH:MM) |
| catatan | TEXT | Catatan tambahan (opsional) |
| status | ENUM | booked/in_progress/completed/cancelled |
| created_at | DATETIME | Waktu dibuat |
| updated_at | DATETIME | Waktu terakhir diupdate |

**Status Booking:**
- `booked`: Booking terkonfirmasi, belum dimulai
- `in_progress`: Sedang berlangsung (otomatis)
- `completed`: Sudah selesai (otomatis)
- `cancelled`: Dibatalkan

### 3. Table: `reviews`
Menyimpan review pelanggan untuk layanan.

| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key |
| service_id | INT | ID layanan yang direview |
| user_name | VARCHAR(100) | Nama reviewer |
| rating | DECIMAL(2,1) | Rating 1.0 - 5.0 |
| review | TEXT | Isi review |
| created_at | DATETIME | Waktu dibuat |

### 4. Table: `review_comments`
Menyimpan komentar/reply pada review.

| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key |
| review_id | INT | Foreign key ke reviews.id |
| user_name | VARCHAR(100) | Nama commenter |
| comment | TEXT | Isi komentar |
| created_at | DATETIME | Waktu dibuat |

---

## API Endpoints

### Authentication API (`auth.php`)

#### 1. Register User
```http
POST /auth.php?action=register
Content-Type: application/json

{
  "full_name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone_number": "081234567890"
}
```

**Response Success:**
```json
{
  "success": true,
  "message": "User registered successfully."
}
```

#### 2. Login
```http
POST /auth.php?action=login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response Success:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "id": 1,
    "full_name": "John Doe",
    "email": "john@example.com",
    "phone_number": "081234567890",
    "avatar_url": null,
    "role": "user"
  }
}
```

#### 3. Update Profile
```http
POST /auth.php?action=update_profile
Content-Type: application/json

{
  "id": 1,
  "full_name": "John Updated",
  "email": "john@example.com",
  "phone_number": "089999999999"
}
```

#### 4. Upload Avatar
```http
POST /auth.php?action=upload_avatar
Content-Type: multipart/form-data

id=1
avatar=<file>
```

**Allowed formats:** JPG, JPEG, PNG, GIF (max 5MB recommended)

---

### Booking API (`booking.php`)

#### 1. Create Booking
```http
POST /booking.php
Content-Type: application/json

{
  "nama": "Jane Doe",
  "telepon": "081234567890",
  "email": "jane@example.com",
  "layanan_id": 1,
  "layanan_nama": "Haircut & Styling",
  "tanggal": "2026-01-15",
  "waktu": "10:00",
  "catatan": "Saya ingin model bob"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": 1,
    "nama": "Jane Doe",
    "status": "booked",
    ...
  }
}
```

#### 2. Get All Bookings
```http
GET /booking.php
GET /booking.php?status=booked
GET /booking.php?email=jane@example.com
GET /booking.php?tanggal=2026-01-15
```

#### 3. Get Booking by ID
```http
GET /booking.php?id=1
```

#### 4. Update Booking Status
```http
PUT /booking.php
Content-Type: application/json

{
  "id": 1,
  "status": "completed"
}
```

#### 5. Cancel Booking
```http
DELETE /booking.php?id=1
```

#### 6. Update All Booking Statuses (Automatic)
```http
GET /booking.php?action=update_all_status
```

---

### Reviews API (`reviews.php`)

#### 1. Get Reviews by Service ID
```http
GET /reviews.php?service_id=1
```

**Response:**
```json
{
  "success": true,
  "message": "Reviews retrieved successfully",
  "data": [
    {
      "id": 1,
      "userName": "Alice",
      "rating": 5.0,
      "review": "Sangat memuaskan!",
      "date": "2 hari yang lalu",
      "comments": [
        {
          "id": 1,
          "userName": "Admin",
          "comment": "Terima kasih!",
          "date": "1 hari yang lalu"
        }
      ]
    }
  ]
}
```

#### 2. Create Review
```http
POST /reviews.php
Content-Type: application/json

{
  "service_id": 1,
  "user_name": "Alice",
  "rating": 5.0,
  "review": "Pelayanan sangat memuaskan!"
}
```

#### 3. Add Comment to Review
```http
POST /reviews.php
Content-Type: application/json

{
  "action": "comment",
  "review_id": 1,
  "user_name": "Admin",
  "comment": "Terima kasih atas reviewnya!"
}
```

---

## Service IDs Reference

| ID | Service Name | Duration | Price |
|----|--------------|----------|-------|
| 1 | Haircut & Styling | 45 min | Rp 75.000 |
| 2 | Hair Coloring | 2 jam | Rp 350.000 |
| 3 | Hair Treatment | 1 jam | Rp 150.000 |
| 4 | Hair Spa | 1.5 jam | Rp 200.000 |
| 5 | Hair Wash & Blow | 30 min | Rp 60.000 |
| 6 | Hair Extension | 3 jam | Rp 1.500.000 |
| 7 | Manicure & Pedicure | 1 jam | Rp 120.000 |
| 8 | Facial Treatment | 1.5 jam | Rp 250.000 |
| 9 | Hair Rebonding | 4 jam | Rp 800.000 |
| 10 | Hair Perm | 3 jam | Rp 500.000 |
| 11 | Bridal Makeup | 2.5 jam | Rp 1.200.000 |
| 12 | Hair Highlight | 2.5 jam | Rp 400.000 |

---

## Error Handling

All endpoints return consistent error format:

```json
{
  "success": false,
  "message": "Error description"
}
```

**Common HTTP Status Codes:**
- `200` OK - Request successful
- `201` Created - Resource created successfully
- `400` Bad Request - Invalid input
- `404` Not Found - Resource not found
- `409` Conflict - Duplicate resource (e.g., time slot already booked)
- `500` Internal Server Error - Server error

---

## Security Notes

1. **Password Hashing**: All passwords are hashed using PHP `password_hash()` with bcrypt
2. **SQL Injection Protection**: All queries use prepared statements
3. **Input Sanitization**: Inputs are sanitized using `htmlspecialchars()` and `strip_tags()`
4. **CORS**: Configured for development (allow all origins). **MUST be restricted in production!**

---

## Development Setup

1. **Install XAMPP** with PHP 7.4+ and MySQL
2. **Start Apache and MySQL** from XAMPP Control Panel
3. **Create Database**:
   - Open phpMyAdmin: `http://localhost/phpmyadmin`
   - Import `setup_database.sql`
4. **Configure API**:
   - Edit `config.php` if needed (default: localhost, root, no password)
5. **Test API**:
   - Use Postman or browser to test endpoints
   - Check `test_connection.php` for database connectivity

---

## File Structure

```
zulfa-booking-api/
├── setup_database.sql      # Database setup script
├── config.php              # Database configuration
├── auth.php                # Authentication endpoints
├── booking.php             # Booking management endpoints
├── reviews.php             # Review & comment endpoints
├── test_connection.php     # Connection test utility
└── README.md               # This file
```

---

## Support

For issues or questions, please contact the development team.
