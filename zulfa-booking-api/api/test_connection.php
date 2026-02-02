<?php
/**
 * Test Connection Script
 * 
 * File ini untuk test koneksi database dan API
 * Akses: http://localhost/zulfa-booking-api/api/test_connection.php
 */

require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

$results = [
    'timestamp' => date('Y-m-d H:i:s'),
    'tests' => []
];

// Test 1: Database Connection
$results['tests']['database_connection'] = [
    'test' => 'Database Connection',
    'status' => 'unknown'
];

try {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    
    if ($conn->connect_error) {
        $results['tests']['database_connection'] = [
            'test' => 'Database Connection',
            'status' => 'failed',
            'error' => $conn->connect_error,
            'config' => [
                'host' => DB_HOST,
                'user' => DB_USER,
                'database' => DB_NAME,
                'password_set' => !empty(DB_PASS)
            ]
        ];
    } else {
        $results['tests']['database_connection'] = [
            'test' => 'Database Connection',
            'status' => 'success',
            'server_info' => $conn->server_info,
            'charset' => $conn->character_set_name()
        ];
        $conn->close();
    }
} catch (Exception $e) {
    $results['tests']['database_connection'] = [
        'test' => 'Database Connection',
        'status' => 'exception',
        'error' => $e->getMessage()
    ];
}

// Test 2: Check if table exists
if (isset($results['tests']['database_connection']['status']) && 
    $results['tests']['database_connection']['status'] === 'success') {
    
    try {
        $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
        $query = "SHOW TABLES LIKE 'bookings'";
        $result = $conn->query($query);
        
        if ($result && $result->num_rows > 0) {
            $results['tests']['table_exists'] = [
                'test' => 'Table bookings exists',
                'status' => 'success'
            ];
            
            // Test table structure
            $descQuery = "DESCRIBE bookings";
            $descResult = $conn->query($descQuery);
            $columns = [];
            while ($row = $descResult->fetch_assoc()) {
                $columns[] = $row['Field'];
            }
            $results['tests']['table_structure'] = [
                'test' => 'Table Structure',
                'status' => 'success',
                'columns' => $columns
            ];
        } else {
            $results['tests']['table_exists'] = [
                'test' => 'Table bookings exists',
                'status' => 'failed',
                'message' => 'Table bookings does not exist. Please run the SQL script from DATABASE_SETUP.md'
            ];
        }
        $conn->close();
    } catch (Exception $e) {
        $results['tests']['table_exists'] = [
            'test' => 'Table bookings exists',
            'status' => 'exception',
            'error' => $e->getMessage()
        ];
    }
}

// Test 3: PHP Version
$results['tests']['php_version'] = [
    'test' => 'PHP Version',
    'status' => 'success',
    'version' => phpversion(),
    'meets_requirement' => version_compare(phpversion(), '7.4.0', '>=')
];

// Test 4: Required PHP Extensions
$requiredExtensions = ['mysqli', 'json'];
$results['tests']['php_extensions'] = [
    'test' => 'PHP Extensions',
    'status' => 'success',
    'extensions' => []
];

foreach ($requiredExtensions as $ext) {
    $loaded = extension_loaded($ext);
    $results['tests']['php_extensions']['extensions'][$ext] = [
        'loaded' => $loaded,
        'status' => $loaded ? 'ok' : 'missing'
    ];
    
    if (!$loaded) {
        $results['tests']['php_extensions']['status'] = 'warning';
    }
}

// Overall status
$allPassed = true;
foreach ($results['tests'] as $test) {
    if (isset($test['status']) && $test['status'] !== 'success' && $test['status'] !== 'warning') {
        $allPassed = false;
        break;
    }
}

$results['overall_status'] = $allPassed ? 'success' : 'failed';
$results['message'] = $allPassed 
    ? 'All tests passed! Your API is ready to use.' 
    : 'Some tests failed. Please check the errors above.';

echo json_encode($results, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);

?>

