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
 * Booking API Endpoint
 * 
 * Endpoint untuk menangani operasi CRUD booking
 * 
 * Methods:
 * - POST: Membuat booking baru
 * - GET: Mengambil daftar booking (dengan filter opsional)
 * - GET ?id=X: Mengambil detail booking berdasarkan ID
 * - PUT: Update status booking
 * - DELETE: Hapus booking (soft delete)
 */

require_once 'config.php';

// Ambil method request
$method = $_SERVER['REQUEST_METHOD'];

// Routing berdasarkan method
switch ($method) {
    case 'POST':
        createBooking();
        break;
    
    case 'GET':
        if (isset($_GET['action']) && $_GET['action'] === 'update_all_status') {
            updateAllBookingStatuses();
        } else if (isset($_GET['id'])) {
            getBookingById($_GET['id']);
        } else {
            getBookings();
        }
        break;
    
    case 'PUT':
        updateBooking();
        break;
    
    case 'DELETE':
        deleteBooking();
        break;
    
    default:
        sendResponse(false, 'Method not allowed', null, 405);
        break;
}

/**
 * Fungsi untuk membuat booking baru
 */
function createBooking() {
    // Ambil data dari request body
    $rawInput = file_get_contents('php://input');
    $input = json_decode($rawInput, true);
    
    // Log raw input untuk debugging
    error_log("Raw input: " . $rawInput);
    error_log("Parsed input: " . print_r($input, true));
    
    // Jika tidak ada data JSON, coba ambil dari POST
    if (!$input || json_last_error() !== JSON_ERROR_NONE) {
        error_log("JSON decode error: " . json_last_error_msg());
        $input = $_POST;
    }
    
    // Log final input
    error_log("Final input: " . print_r($input, true));
    
    // Sanitize input
    $data = sanitizeInput($input);
    
    // Validasi field yang wajib
    $required = ['nama', 'telepon', 'email', 'layanan_id', 'layanan_nama', 'tanggal', 'waktu'];
    $errors = validateInput($data, $required);
    
    if (!empty($errors)) {
        error_log("Validation errors: " . print_r($errors, true));
        sendResponse(false, 'Validation failed', ['errors' => $errors, 'received_data' => $data], 400);
    }
    
    // Normalisasi format tanggal (handle berbagai format)
    $tanggal = $data['tanggal'];
    // Jika format YYYY-MM-DD, langsung pakai
    // Jika format lain, convert
    if (strpos($tanggal, '/') !== false) {
        // Format DD/MM/YYYY atau MM/DD/YYYY
        $parts = explode('/', $tanggal);
        if (count($parts) == 3) {
            // Asumsi format MM/DD/YYYY (format umum di input type="date")
            $tanggal = $parts[2] . '-' . $parts[0] . '-' . $parts[1];
        }
    }
    $data['tanggal'] = $tanggal;
    
    // Validasi tanggal (tidak boleh di masa lalu, tapi boleh hari ini)
    // Parse tanggal dengan timezone yang benar
    $bookingDateObj = DateTime::createFromFormat('Y-m-d', $data['tanggal']);
    
    if ($bookingDateObj === false) {
        error_log("Invalid date format: " . $data['tanggal']);
        sendResponse(false, 'Invalid date format. Please use YYYY-MM-DD format.', [
            'received_date' => $data['tanggal'],
            'expected_format' => 'YYYY-MM-DD'
        ], 400);
    }
    
    // Set timezone ke Asia/Jakarta (atau sesuaikan dengan timezone Anda)
    $bookingDateObj->setTime(0, 0, 0);
    $today = new DateTime('today'); // Hari ini jam 00:00:00
    
    // Log untuk debugging
    error_log("Booking date: " . $bookingDateObj->format('Y-m-d'));
    error_log("Today: " . $today->format('Y-m-d'));
    error_log("Comparison: " . ($bookingDateObj < $today ? 'past' : 'future or today'));
    
    // Validasi: tanggal booking harus >= hari ini (boleh hari ini)
    if ($bookingDateObj < $today) {
        sendResponse(false, 'Booking date cannot be in the past. Please select today or a future date.', [
            'booking_date' => $bookingDateObj->format('Y-m-d'),
            'today' => $today->format('Y-m-d'),
            'received_date' => $data['tanggal']
        ], 400);
    }
    
    // Update data dengan format yang sudah dinormalisasi
    $data['tanggal'] = $bookingDateObj->format('Y-m-d');
    
    // Koneksi database
    $conn = getDBConnection();
    
    // Cek apakah sudah ada booking pada waktu yang sama (hanya booked dan in_progress)
    $checkQuery = "SELECT id FROM bookings 
                   WHERE tanggal = ? AND waktu = ? AND status IN ('booked', 'in_progress')";
    $stmt = $conn->prepare($checkQuery);
    $stmt->bind_param("ss", $data['tanggal'], $data['waktu']);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        $stmt->close();
        $conn->close();
        sendResponse(false, 'Time slot already booked. Please choose another time.', null, 409);
    }
    $stmt->close();
    
    // Tentukan status awal berdasarkan tanggal dan waktu
    $bookingDateTime = new DateTime($data['tanggal'] . ' ' . $data['waktu']);
    $now = new DateTime();
    
    // Status default adalah 'booked' (belum pada jadwal)
    $status = 'booked';
    
    // Jika tanggal dan waktu sudah lewat, set sebagai completed
    if ($bookingDateTime < $now) {
        $status = 'completed';
    }
    // Jika tanggal hari ini dan waktu sudah lewat, set sebagai in_progress
    else if ($data['tanggal'] == date('Y-m-d') && $data['waktu'] <= date('H:i')) {
        $status = 'in_progress';
    }
    
    // Insert booking ke database
    $query = "INSERT INTO bookings 
              (nama, telepon, email, layanan_id, layanan_nama, tanggal, waktu, catatan, status) 
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $conn->prepare($query);
    $catatan = $data['catatan'] ?? '';
    
    $stmt->bind_param(
        "sssisssss",
        $data['nama'],
        $data['telepon'],
        $data['email'],
        $data['layanan_id'],
        $data['layanan_nama'],
        $data['tanggal'],
        $data['waktu'],
        $catatan,
        $status
    );
    
    if ($stmt->execute()) {
        $bookingId = $conn->insert_id;
        
        // Ambil data booking yang baru dibuat
        $selectQuery = "SELECT * FROM bookings WHERE id = ?";
        $selectStmt = $conn->prepare($selectQuery);
        $selectStmt->bind_param("i", $bookingId);
        $selectStmt->execute();
        $result = $selectStmt->get_result();
        $booking = $result->fetch_assoc();
        
        $selectStmt->close();
        $stmt->close();
        $conn->close();
        
        error_log("Booking created successfully with ID: " . $bookingId);
        sendResponse(true, 'Booking created successfully', $booking, 201);
    } else {
        $error = $stmt->error;
        error_log("Database insert error: " . $error);
        error_log("SQL State: " . $conn->sqlstate);
        $stmt->close();
        $conn->close();
        sendResponse(false, 'Failed to create booking: ' . $error, [
            'sql_error' => $error,
            'sql_state' => $conn->sqlstate ?? 'unknown'
        ], 500);
    }
}

/**
 * Fungsi untuk mengambil semua booking
 */
function getBookings() {
    $conn = getDBConnection();
    
    // Filter opsional
    $status = $_GET['status'] ?? null;
    $email = $_GET['email'] ?? null;
    $tanggal = $_GET['tanggal'] ?? null;
    
    $query = "SELECT * FROM bookings WHERE 1=1";
    $params = [];
    $types = "";
    
    if ($status) {
        $query .= " AND status = ?";
        $params[] = $status;
        $types .= "s";
    }
    
    if ($email) {
        $query .= " AND email = ?";
        $params[] = $email;
        $types .= "s";
    }
    
    if ($tanggal) {
        $query .= " AND tanggal = ?";
        $params[] = $tanggal;
        $types .= "s";
    }
    
    $query .= " ORDER BY created_at DESC";
    
    $stmt = $conn->prepare($query);
    
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $bookings = [];
    while ($row = $result->fetch_assoc()) {
        $bookings[] = $row;
    }
    
    $stmt->close();
    $conn->close();
    
    sendResponse(true, 'Bookings retrieved successfully', $bookings);
}

/**
 * Fungsi untuk update semua status booking sekaligus
 */
function updateAllBookingStatuses() {
    // Set timezone
    date_default_timezone_set('Asia/Jakarta');
    
    $conn = getDBConnection();
    
    // Ambil semua booking (tidak hanya yang belum completed, untuk memastikan semua terupdate)
    $query = "SELECT * FROM bookings ORDER BY tanggal, waktu";
    $result = $conn->query($query);
    
    if (!$result) {
        $conn->close();
        error_log("Failed to fetch bookings: " . $conn->error);
        sendResponse(false, 'Failed to fetch bookings: ' . $conn->error, null, 500);
        return;
    }
    
    $updatedCount = 0;
    $today = date('Y-m-d');
    $currentTime = date('H:i');
    
    error_log("Update all statuses - Today: {$today}, Current time: {$currentTime}");
    
    // Durasi layanan dalam menit
    $serviceDurations = [
        1 => 45, 2 => 120, 3 => 60, 4 => 90, 5 => 30,
        6 => 180, 7 => 60, 8 => 90, 9 => 240, 10 => 180,
        11 => 150, 12 => 150
    ];
    
    while ($row = $result->fetch_assoc()) {
        $bookingDate = $row['tanggal'];
        $bookingTime = $row['waktu'];
        $currentStatus = $row['status'];
        $newStatus = $currentStatus;
        
        // Skip jika sudah cancelled (tidak diupdate)
        if ($currentStatus === 'cancelled') {
            continue;
        }
        
        // Logika update status
        if ($bookingDate < $today) {
            // Tanggal sudah lewat, pasti completed
            $newStatus = 'completed';
        } else if ($bookingDate == $today) {
            // Tanggal hari ini
            if ($bookingTime <= $currentTime) {
                // Waktu sudah lewat
                $duration = $serviceDurations[$row['layanan_id']] ?? 60;
                
                // Hitung waktu selesai
                $bookingTimeObj = DateTime::createFromFormat('H:i', $bookingTime);
                if ($bookingTimeObj === false) {
                    error_log("Invalid booking time format for booking #{$row['id']}: {$bookingTime}");
                    continue;
                }
                
                $endTime = clone $bookingTimeObj;
                $endTime->modify("+{$duration} minutes");
                
                $currentTimeObj = DateTime::createFromFormat('H:i', $currentTime);
                if ($currentTimeObj === false) {
                    error_log("Invalid current time format: {$currentTime}");
                    continue;
                }
                
                if ($currentTimeObj >= $endTime) {
                    $newStatus = 'completed';
                } else {
                    $newStatus = 'in_progress';
                }
            } else {
                // Waktu belum lewat, masih booked
                $newStatus = 'booked';
            }
        } else {
            // Tanggal masih di masa depan, masih booked
            $newStatus = 'booked';
        }
        
        // Update jika status berubah
        if ($newStatus !== $currentStatus) {
            $updateQuery = "UPDATE bookings SET status = ?, updated_at = NOW() WHERE id = ?";
            $updateStmt = $conn->prepare($updateQuery);
            
            if (!$updateStmt) {
                error_log("Prepare failed for booking #{$row['id']}: " . $conn->error);
                continue;
            }
            
            $updateStmt->bind_param("si", $newStatus, $row['id']);
            
            if ($updateStmt->execute()) {
                $affectedRows = $conn->affected_rows;
                if ($affectedRows > 0) {
                    $updatedCount++;
                    error_log("Booking #{$row['id']} status updated from '{$currentStatus}' to '{$newStatus}' (Date: {$bookingDate}, Time: {$bookingTime})");
                } else {
                    error_log("Warning: Update executed but no rows affected for booking #{$row['id']}");
                }
            } else {
                error_log("Failed to update booking #{$row['id']}: " . $updateStmt->error);
            }
            
            $updateStmt->close();
        }
    }
    
    $conn->close();
    
    error_log("Update all statuses completed. Total updated: {$updatedCount}");
    sendResponse(true, "Updated {$updatedCount} booking(s)", ['updated' => $updatedCount]);
}

/**
 * Fungsi untuk mengambil booking berdasarkan ID
 */
function getBookingById($id) {
    $conn = getDBConnection();
    
    $query = "SELECT * FROM bookings WHERE id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        $stmt->close();
        $conn->close();
        sendResponse(false, 'Booking not found', null, 404);
    }
    
    $booking = $result->fetch_assoc();
    
    $stmt->close();
    $conn->close();
    
    sendResponse(true, 'Booking retrieved successfully', $booking);
}

/**
 * Fungsi untuk update booking
 */
function updateBooking() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input || !isset($input['id'])) {
        sendResponse(false, 'Booking ID is required', null, 400);
    }
    
    $id = intval($input['id']);
    $data = sanitizeInput($input);
    
    $conn = getDBConnection();
    
    // Cek apakah booking ada
    $checkQuery = "SELECT id FROM bookings WHERE id = ?";
    $checkStmt = $conn->prepare($checkQuery);
    $checkStmt->bind_param("i", $id);
    $checkStmt->execute();
    $result = $checkStmt->get_result();
    
    if ($result->num_rows === 0) {
        $checkStmt->close();
        $conn->close();
        sendResponse(false, 'Booking not found', null, 404);
    }
    $checkStmt->close();
    
    // Build update query
    $updateFields = [];
    $params = [];
    $types = "";
    
    $allowedFields = ['status', 'tanggal', 'waktu', 'catatan'];
    
    foreach ($allowedFields as $field) {
        if (isset($data[$field])) {
            $updateFields[] = "$field = ?";
            $params[] = $data[$field];
            $types .= "s";
        }
    }
    
    if (empty($updateFields)) {
        $conn->close();
        sendResponse(false, 'No valid fields to update', null, 400);
    }
    
    $params[] = $id;
    $types .= "i";
    
    $query = "UPDATE bookings SET " . implode(", ", $updateFields) . " WHERE id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param($types, ...$params);
    
    if ($stmt->execute()) {
        // Ambil data yang sudah diupdate
        $selectQuery = "SELECT * FROM bookings WHERE id = ?";
        $selectStmt = $conn->prepare($selectQuery);
        $selectStmt->bind_param("i", $id);
        $selectStmt->execute();
        $result = $selectStmt->get_result();
        $booking = $result->fetch_assoc();
        
        $selectStmt->close();
        $stmt->close();
        $conn->close();
        
        sendResponse(true, 'Booking updated successfully', $booking);
    } else {
        $error = $stmt->error;
        $stmt->close();
        $conn->close();
        sendResponse(false, 'Failed to update booking: ' . $error, null, 500);
    }
}

/**
 * Fungsi untuk delete booking (soft delete)
 */
function deleteBooking() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input || !isset($input['id'])) {
        // Coba ambil dari URL parameter
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
        } else {
            sendResponse(false, 'Booking ID is required', null, 400);
        }
    } else {
        $id = intval($input['id']);
    }
    
    $conn = getDBConnection();
    
    // Soft delete: update status menjadi cancelled
    $query = "UPDATE bookings SET status = 'cancelled' WHERE id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        $stmt->close();
        $conn->close();
        sendResponse(true, 'Booking cancelled successfully', null);
    } else {
        $error = $stmt->error;
        $stmt->close();
        $conn->close();
        sendResponse(false, 'Failed to cancel booking: ' . $error, null, 500);
    }
}

?>

