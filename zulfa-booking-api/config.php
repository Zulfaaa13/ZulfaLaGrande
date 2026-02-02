<?php
/**
 * Konfigurasi Database untuk Booking API
 * 
 * File ini berisi konfigurasi koneksi database
 * Sesuaikan dengan konfigurasi XAMPP Anda
 */

// Set timezone ke Asia/Jakarta
date_default_timezone_set('Asia/Jakarta');

// Konfigurasi Database
define('DB_HOST', 'localhost');
define('DB_USER', 'rplbccom_naufal');
define('DB_PASS', 'D)U4XX?a^NyzE#e6');
define('DB_NAME', 'rplbccom_agaachisql');

// Konfigurasi CORS (untuk development)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/**
 * Fungsi untuk membuat koneksi database
 */
function getDBConnection() {
    try {
        $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
        
        // Set charset ke utf8mb4
        $conn->set_charset("utf8mb4");
        
        // Cek koneksi
        if ($conn->connect_error) {
            // Log error
            error_log("Database connection error: " . $conn->connect_error);
            throw new Exception("Connection failed: " . $conn->connect_error);
        }
        
        return $conn;
    } catch (Exception $e) {
        // Log error
        error_log("Database connection exception: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Database connection error: ' . $e->getMessage(),
            'debug' => [
                'host' => DB_HOST,
                'user' => DB_USER,
                'database' => DB_NAME
            ]
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
}

/**
 * Fungsi untuk mengirim response JSON
 */
function sendResponse($success, $message, $data = null, $statusCode = 200) {
    http_response_code($statusCode);
    $response = [
        'success' => $success,
        'message' => $message
    ];
    
    if ($data !== null) {
        $response['data'] = $data;
    }
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit();
}

/**
 * Fungsi untuk validasi input
 */
function validateInput($data, $required = []) {
    $errors = [];
    
    foreach ($required as $field) {
        if (!isset($data[$field]) || empty(trim($data[$field]))) {
            $errors[] = "Field '$field' is required";
        }
    }
    
    // Validasi email
    if (isset($data['email']) && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = "Invalid email format";
    }
    
    // Validasi telepon (minimal 10 digit)
    if (isset($data['telepon']) && !preg_match('/^[0-9]{10,13}$/', $data['telepon'])) {
        $errors[] = "Phone number must be 10-13 digits";
    }
    
    return $errors;
}

/**
 * Fungsi untuk sanitize input
 */
function sanitizeInput($data) {
    $sanitized = [];
    
    foreach ($data as $key => $value) {
        if (is_string($value)) {
            $sanitized[$key] = htmlspecialchars(strip_tags(trim($value)), ENT_QUOTES, 'UTF-8');
        } else {
            $sanitized[$key] = $value;
        }
    }
    
    return $sanitized;
}

?>

