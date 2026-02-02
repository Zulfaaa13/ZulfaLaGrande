<?php
/**
 * Script untuk update status booking secara otomatis
 * 
 * Script ini bisa dijalankan via cron job untuk update status secara berkala
 * Atau bisa dipanggil dari frontend untuk force update
 * 
 * Usage:
 * - Via browser: http://localhost/zulfa-booking-api/api/update_status_cron.php
 * - Via cron: php C:\xampp\htdocs\zulfa-booking-api\api\update_status_cron.php
 */

require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

function updateAllBookingStatuses() {
    $conn = getDBConnection();
    
    // Ambil semua booking yang belum completed
    $query = "SELECT * FROM bookings WHERE status != 'completed' ORDER BY tanggal, waktu";
    $result = $conn->query($query);
    
    if (!$result) {
        $conn->close();
        return [
            'success' => false,
            'message' => 'Failed to fetch bookings: ' . $conn->error,
            'updated' => 0
        ];
    }
    
    $updatedCount = 0;
    $today = date('Y-m-d');
    $currentTime = date('H:i');
    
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
                $endTime = clone $bookingTimeObj;
                $endTime->modify("+{$duration} minutes");
                
                $currentTimeObj = DateTime::createFromFormat('H:i', $currentTime);
                
                if ($currentTimeObj >= $endTime) {
                    $newStatus = 'completed';
                } else {
                    $newStatus = 'in_progress';
                }
            } else {
                $newStatus = 'booked';
            }
        } else {
            $newStatus = 'booked';
        }
        
        // Update jika status berubah
        if ($newStatus !== $currentStatus) {
            $updateQuery = "UPDATE bookings SET status = ?, updated_at = NOW() WHERE id = ?";
            $updateStmt = $conn->prepare($updateQuery);
            $updateStmt->bind_param("si", $newStatus, $row['id']);
            
            if ($updateStmt->execute() && $conn->affected_rows > 0) {
                $updatedCount++;
                error_log("Cron: Status updated - Booking #{$row['id']} from '{$currentStatus}' to '{$newStatus}'");
            }
            
            $updateStmt->close();
        }
    }
    
    $conn->close();
    
    return [
        'success' => true,
        'message' => "Updated {$updatedCount} booking(s)",
        'updated' => $updatedCount,
        'timestamp' => date('Y-m-d H:i:s')
    ];
}

// Jalankan update
$result = updateAllBookingStatuses();
echo json_encode($result, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);

?>

