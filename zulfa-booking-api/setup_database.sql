-- ============================================
-- Zulfa La Grande Beauty Salon - Database Setup
-- ============================================
-- Run this file in phpMyAdmin or MySQL client
-- to set up the complete database

-- Create database
CREATE DATABASE IF NOT EXISTS zulfa_booking 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE zulfa_booking;

-- Set timezone to Asia/Jakarta
SET time_zone = '+07:00';

-- ============================================
-- TABLE: users
-- Purpose: Store user authentication and profile data
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT(11) NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL COMMENT 'Hashed password using password_hash()',
    phone_number VARCHAR(20),
    avatar_url VARCHAR(255) DEFAULT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: bookings
-- Purpose: Store customer booking appointments
-- ============================================
CREATE TABLE IF NOT EXISTS bookings (
    id INT(11) NOT NULL AUTO_INCREMENT,
    nama VARCHAR(100) NOT NULL,
    telepon VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    layanan_id INT(11) NOT NULL,
    layanan_nama VARCHAR(100) NOT NULL,
    tanggal DATE NOT NULL,
    waktu VARCHAR(10) NOT NULL COMMENT 'Format: HH:MM',
    catatan TEXT,
    status ENUM('booked', 'in_progress', 'completed', 'cancelled') DEFAULT 'booked',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_status (status),
    INDEX idx_tanggal (tanggal),
    INDEX idx_email (email),
    INDEX idx_layanan_id (layanan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: reviews
-- Purpose: Store customer reviews for services
-- ============================================
CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_id INT NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    rating DECIMAL(2,1) NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_service_id (service_id),
    INDEX idx_created_at (created_at),
    INDEX idx_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: service_categories
-- Purpose: Store service categories for filtering
-- ============================================
CREATE TABLE IF NOT EXISTS service_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    icon VARCHAR(50) NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: review_comments
-- Purpose: Store comments/replies on reviews
-- ============================================
CREATE TABLE IF NOT EXISTS review_comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    review_id INT NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    comment TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    INDEX idx_review_id (review_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Insert service categories
-- ============================================
INSERT INTO service_categories (id, name, icon, description) VALUES 
(1, 'Haircut', 'cut-outline', 'Potong rambut dan styling profesional'),
(2, 'Coloring', 'color-palette-outline', 'Pewarnaan dan highlight rambut'),
(3, 'Treatment', 'sparkles-outline', 'Perawatan dan treatment rambut'),
(4, 'Spa', 'water-outline', 'Relaksasi dan perawatan wajah'),
(5, 'Makeup', 'brush-outline', 'Makeup dan kecantikan')
ON DUPLICATE KEY UPDATE 
    name = VALUES(name),
    icon = VALUES(icon),
    description = VALUES(description);


-- ============================================
-- Insert default test user
-- ============================================
-- Password is: password123 (hashed with bcrypt)
INSERT INTO users (full_name, email, password, phone_number, role) VALUES 
('Test User', 'test@zulfa.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081234567890', 'user');

-- ============================================
-- Verification queries
-- ============================================
-- Run these to verify setup:
-- SHOW TABLES;
-- SELECT * FROM users;
