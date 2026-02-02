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
 * Reviews API Endpoint
 * 
 * Endpoint untuk menangani operasi CRUD reviews dan comments
 * 
 * Methods:
 * - GET ?service_id=X: Mengambil semua reviews untuk service tertentu
 * - POST: Membuat review baru
 * - POST ?action=comment: Membuat comment baru untuk review
 */

require_once 'config.php';

// Pastikan timezone sudah di-set (dari config.php)
// Timezone sudah di-set di config.php sebagai Asia/Jakarta

// Ambil method request
$method = $_SERVER['REQUEST_METHOD'];

// Routing berdasarkan method
switch ($method) {
    case 'GET':
        if (isset($_GET['service_id'])) {
            getReviewsByServiceId($_GET['service_id']);
        } else {
            sendResponse(false, 'Service ID is required', null, 400);
        }
        break;
    
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || json_last_error() !== JSON_ERROR_NONE) {
            $input = $_POST;
        }
        
        if (isset($input['action']) && $input['action'] === 'comment') {
            createComment($input);
        } else {
            createReview($input);
        }
        break;
    
    default:
        sendResponse(false, 'Method not allowed', null, 405);
        break;
}

/**
 * Fungsi untuk mengambil semua reviews untuk service tertentu
 */
function getReviewsByServiceId($serviceId) {
    $conn = getDBConnection();
    
    $serviceId = intval($serviceId);
    
    // Ambil semua reviews untuk service ini
    $query = "SELECT r.*, 
              (SELECT COUNT(*) FROM review_comments WHERE review_id = r.id) as comment_count
              FROM reviews r 
              WHERE r.service_id = ? 
              ORDER BY r.created_at DESC";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $serviceId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $reviews = [];
    while ($row = $result->fetch_assoc()) {
        // Ambil comments untuk review ini
        $commentQuery = "SELECT * FROM review_comments 
                        WHERE review_id = ? 
                        ORDER BY created_at ASC";
        $commentStmt = $conn->prepare($commentQuery);
        $commentStmt->bind_param("i", $row['id']);
        $commentStmt->execute();
        $commentResult = $commentStmt->get_result();
        
        $comments = [];
        while ($comment = $commentResult->fetch_assoc()) {
            $comments[] = [
                'id' => intval($comment['id']),
                'userName' => $comment['user_name'],
                'comment' => $comment['comment'],
                'date' => formatDate($comment['created_at'])
            ];
        }
        $commentStmt->close();
        
        // Format review
        $reviews[] = [
            'id' => intval($row['id']),
            'userName' => $row['user_name'],
            'rating' => floatval($row['rating']),
            'review' => $row['review'],
            'date' => formatDate($row['created_at']),
            'comments' => $comments
        ];
    }
    
    $stmt->close();
    $conn->close();
    
    sendResponse(true, 'Reviews retrieved successfully', $reviews);
}

/**
 * Fungsi untuk membuat review baru
 */
function createReview($input) {
    // Sanitize input
    $data = sanitizeInput($input);
    
    // Validasi field yang wajib
    $required = ['service_id', 'user_name', 'rating', 'review'];
    $errors = validateInput($data, $required);
    
    if (!empty($errors)) {
        sendResponse(false, 'Validation failed', ['errors' => $errors], 400);
    }
    
    // Validasi rating (harus antara 1-5)
    $rating = floatval($data['rating']);
    if ($rating < 1 || $rating > 5) {
        sendResponse(false, 'Rating must be between 1 and 5', null, 400);
    }
    
    // Koneksi database
    $conn = getDBConnection();
    
    // Insert review ke database
    $query = "INSERT INTO reviews (service_id, user_name, rating, review) 
              VALUES (?, ?, ?, ?)";
    
    $stmt = $conn->prepare($query);
    $serviceId = intval($data['service_id']);
    $userName = $data['user_name'];
    $review = $data['review'];
    
    $stmt->bind_param("isds", $serviceId, $userName, $rating, $review);
    
    if ($stmt->execute()) {
        $reviewId = $conn->insert_id;
        
        // Ambil data review yang baru dibuat
        $selectQuery = "SELECT * FROM reviews WHERE id = ?";
        $selectStmt = $conn->prepare($selectQuery);
        $selectStmt->bind_param("i", $reviewId);
        $selectStmt->execute();
        $result = $selectStmt->get_result();
        $review = $result->fetch_assoc();
        
        // Ambil comments (kosong untuk review baru)
        $comments = [];
        
        $selectStmt->close();
        $stmt->close();
        $conn->close();
        
        // Format response
        $response = [
            'id' => intval($review['id']),
            'userName' => $review['user_name'],
            'rating' => floatval($review['rating']),
            'review' => $review['review'],
            'date' => formatDate($review['created_at']),
            'comments' => $comments
        ];
        
        sendResponse(true, 'Review created successfully', $response, 201);
    } else {
        $error = $stmt->error;
        $stmt->close();
        $conn->close();
        sendResponse(false, 'Failed to create review: ' . $error, null, 500);
    }
}

/**
 * Fungsi untuk membuat comment baru
 */
function createComment($input) {
    // Sanitize input
    $data = sanitizeInput($input);
    
    // Validasi field yang wajib
    $required = ['review_id', 'user_name', 'comment'];
    $errors = validateInput($data, $required);
    
    if (!empty($errors)) {
        sendResponse(false, 'Validation failed', ['errors' => $errors], 400);
    }
    
    // Koneksi database
    $conn = getDBConnection();
    
    // Cek apakah review ada
    $checkQuery = "SELECT id FROM reviews WHERE id = ?";
    $checkStmt = $conn->prepare($checkQuery);
    $checkStmt->bind_param("i", $data['review_id']);
    $checkStmt->execute();
    $result = $checkStmt->get_result();
    
    if ($result->num_rows === 0) {
        $checkStmt->close();
        $conn->close();
        sendResponse(false, 'Review not found', null, 404);
    }
    $checkStmt->close();
    
    // Insert comment ke database
    $query = "INSERT INTO review_comments (review_id, user_name, comment) 
              VALUES (?, ?, ?)";
    
    $stmt = $conn->prepare($query);
    $reviewId = intval($data['review_id']);
    $userName = $data['user_name'];
    $comment = $data['comment'];
    
    $stmt->bind_param("iss", $reviewId, $userName, $comment);
    
    if ($stmt->execute()) {
        $commentId = $conn->insert_id;
        
        // Ambil data comment yang baru dibuat
        $selectQuery = "SELECT * FROM review_comments WHERE id = ?";
        $selectStmt = $conn->prepare($selectQuery);
        $selectStmt->bind_param("i", $commentId);
        $selectStmt->execute();
        $result = $selectStmt->get_result();
        $comment = $result->fetch_assoc();
        
        $selectStmt->close();
        $stmt->close();
        $conn->close();
        
        // Format response
        $response = [
            'id' => intval($comment['id']),
            'userName' => $comment['user_name'],
            'comment' => $comment['comment'],
            'date' => formatDate($comment['created_at'])
        ];
        
        sendResponse(true, 'Comment created successfully', $response, 201);
    } else {
        $error = $stmt->error;
        $stmt->close();
        $conn->close();
        sendResponse(false, 'Failed to create comment: ' . $error, null, 500);
    }
}

/**
 * Fungsi untuk format tanggal menjadi relatif (contoh: "2 hari yang lalu")
 * Menggunakan timezone Asia/Jakarta untuk sinkronisasi waktu
 */
function formatDate($dateString) {
    // Set timezone ke Asia/Jakarta
    $timezone = new DateTimeZone('Asia/Jakarta');
    
    // Parse tanggal dari database (asumsi format DATETIME MySQL)
    $date = new DateTime($dateString, $timezone);
    
    // Waktu sekarang dengan timezone yang sama
    $now = new DateTime('now', $timezone);
    
    // Hitung selisih waktu
    $diff = $now->diff($date);
    
    // Jika tanggal di masa depan (tidak seharusnya terjadi, tapi untuk safety)
    if ($date > $now) {
        return 'Baru saja';
    }
    
    // Format berdasarkan selisih waktu
    if ($diff->days == 0) {
        // Hari yang sama
        if ($diff->h == 0) {
            // Kurang dari 1 jam
            if ($diff->i == 0) {
                // Kurang dari 1 menit
                if ($diff->s < 10) {
                    return 'Baru saja';
                }
                return $diff->s . ' detik yang lalu';
            }
            return $diff->i . ' menit yang lalu';
        }
        return $diff->h . ' jam yang lalu';
    } else if ($diff->days == 1) {
        return 'Kemarin';
    } else if ($diff->days < 7) {
        return $diff->days . ' hari yang lalu';
    } else if ($diff->days < 30) {
        $weeks = floor($diff->days / 7);
        return $weeks . ' minggu yang lalu';
    } else if ($diff->days < 365) {
        $months = floor($diff->days / 30);
        return $months . ' bulan yang lalu';
    } else {
        // Format tanggal lengkap untuk yang lebih dari 1 tahun
        return $date->format('d M Y');
    }
}

?>

