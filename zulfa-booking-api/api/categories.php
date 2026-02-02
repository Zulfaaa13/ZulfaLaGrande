<?php
// CORS Headers - Must be set before any other output
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, Origin");
header("Access-Control-Max-Age: 3600");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight OPTIONS request immediately
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

/**
 * Categories API Endpoint
 * 
 * Endpoint untuk mengambil daftar kategori service
 * 
 * Methods:
 * - GET: Mengambil semua kategori
 */

require_once 'config.php';

// Ambil method request
$method = $_SERVER['REQUEST_METHOD'];

// Routing berdasarkan method
switch ($method) {
    case 'GET':
        getAllCategories();
        break;
    
    default:
        sendResponse(false, 'Method not allowed', null, 405);
        break;
}

/**
 * Fungsi untuk mengambil semua kategori
 */
function getAllCategories() {
    $conn = getDBConnection();
    
    // Ambil semua kategori
    $query = "SELECT id, name, icon, description, created_at 
              FROM service_categories 
              ORDER BY id ASC";
    
    $result = $conn->query($query);
    
    $categories = [];
    while ($row = $result->fetch_assoc()) {
        $categories[] = [
            'id' => intval($row['id']),
            'name' => $row['name'],
            'icon' => $row['icon'],
            'description' => $row['description']
        ];
    }
    
    $conn->close();
    
    sendResponse(true, 'Categories retrieved successfully', $categories);
}

?>
