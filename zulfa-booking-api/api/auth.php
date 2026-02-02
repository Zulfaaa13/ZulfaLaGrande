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

// Now include config after CORS is handled
include_once 'config.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$data = json_decode(file_get_contents("php://input"));

$response = array();

$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

if ($conn->connect_error) {
    die(json_encode(array("success" => false, "message" => "Connection failed: " . $conn->connect_error)));
}

switch ($action) {
    case 'register':
        if (!empty($data->full_name) && !empty($data->email) && !empty($data->password)) {
            $full_name = htmlspecialchars(strip_tags($data->full_name));
            $email = htmlspecialchars(strip_tags($data->email));
            $password = password_hash($data->password, PASSWORD_DEFAULT);
            $phone = isset($data->phone_number) ? htmlspecialchars(strip_tags($data->phone_number)) : '';
            
            // Check email
            $check = $conn->prepare("SELECT id FROM users WHERE email = ?");
            $check->bind_param("s", $email);
            $check->execute();
            $result = $check->get_result();
            
            if ($result->num_rows > 0) {
                $response = array("success" => false, "message" => "Email already exists.");
            } else {
                $stmt = $conn->prepare("INSERT INTO users (full_name, email, password, phone_number) VALUES (?, ?, ?, ?)");
                $stmt->bind_param("ssss", $full_name, $email, $password, $phone);
                
                if ($stmt->execute()) {
                    $response = array("success" => true, "message" => "User registered successfully.");
                } else {
                    $response = array("success" => false, "message" => "Unable to register user.");
                }
            }
        } else {
            $response = array("success" => false, "message" => "Incomplete data.");
        }
        break;

    case 'login':
        if (!empty($data->email) && !empty($data->password)) {
            $email = htmlspecialchars(strip_tags($data->email));
            
            $stmt = $conn->prepare("SELECT id, full_name, email, password, phone_number, avatar_url, role FROM users WHERE email = ?");
            $stmt->bind_param("s", $email);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                $row = $result->fetch_assoc();
                if (password_verify($data->password, $row['password'])) {
                    unset($row['password']); // Remove password from response
                    $response = array(
                        "success" => true,
                        "message" => "Login successful.",
                        "data" => $row
                    );
                } else {
                    $response = array("success" => false, "message" => "Invalid password.");
                }
            } else {
                $response = array("success" => false, "message" => "User not found.");
            }
        } else {
            $response = array("success" => false, "message" => "Incomplete data.");
        }
        break;

    case 'update_profile':
        if (!empty($data->id)) {
            $id = $data->id;
            $full_name = htmlspecialchars(strip_tags($data->full_name));
            $phone = htmlspecialchars(strip_tags($data->phone_number));
            $email = htmlspecialchars(strip_tags($data->email)); // Usually email updates require more verification, but simpler here
            
            $sql = "UPDATE users SET full_name=?, phone_number=?, email=? WHERE id=?";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param("sssi", $full_name, $phone, $email, $id);
            
            if ($stmt->execute()) {
                // Fetch updated data
                $get = $conn->prepare("SELECT id, full_name, email, phone_number, avatar_url, role FROM users WHERE id = ?");
                $get->bind_param("i", $id);
                $get->execute();
                $result = $get->get_result();
                $user = $result->fetch_assoc();
                
                $response = array("success" => true, "message" => "Profile updated.", "data" => $user);
            } else {
                $response = array("success" => false, "message" => "Unable to update profile.");
            }
        } else {
            $response = array("success" => false, "message" => "User ID required.");
        }
        break;

    case 'upload_avatar':
        if (!empty($_POST['id']) && !empty($_FILES['avatar'])) {
            $id = $_POST['id'];
            $target_dir = "uploads/avatars/";
            
            // Create directory if it doesn't exist
            if (!file_exists($target_dir)) {
                mkdir($target_dir, 0777, true);
            }
            
            $file_extension = strtolower(pathinfo($_FILES["avatar"]["name"], PATHINFO_EXTENSION));
            // Generate unique filename
            $new_filename = "avatar_" . $id . "_" . time() . "." . $file_extension;
            $target_file = $target_dir . $new_filename;
            
            // Allow certain file formats
            $allowed_types = array('jpg', 'jpeg', 'png', 'gif');
            if (in_array($file_extension, $allowed_types)) {
                if (move_uploaded_file($_FILES["avatar"]["tmp_name"], $target_file)) {
                    // Full URL for the app to access
                    // NOTE: Adjust PROTOCOL and HOST if needed for production
                    $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
                    $host = $_SERVER['HTTP_HOST'];
                    // Assuming API is in /zulfa-booking-api/api/ path relative to root, adjust if needed
                    // We need to construct the full URL to the image. 
                    // If auth.php is in /api/, then uploads is in /api/uploads/
                    $base_url = $protocol . "://" . $host . dirname($_SERVER['PHP_SELF']) . "/";
                    $full_avatar_url = $base_url . $target_file;
                    
                    $update = $conn->prepare("UPDATE users SET avatar_url = ? WHERE id = ?");
                    $update->bind_param("si", $full_avatar_url, $id);
                    
                    if ($update->execute()) {
                         // Fetch updated user data
                        $get = $conn->prepare("SELECT id, full_name, email, phone_number, avatar_url, role FROM users WHERE id = ?");
                        $get->bind_param("i", $id);
                        $get->execute();
                        $result = $get->get_result();
                        $user = $result->fetch_assoc();
                        
                        $response = array("success" => true, "message" => "Avatar uploaded successfully.", "data" => $user);
                    } else {
                        $response = array("success" => false, "message" => "Database update failed.");
                    }
                } else {
                    $response = array("success" => false, "message" => "Sorry, there was an error uploading your file.");
                }
            } else {
                $response = array("success" => false, "message" => "Sorry, only JPG, JPEG, PNG & GIF files are allowed.");
            }
        } else {
            $response = array("success" => false, "message" => "No file or ID provided.");
        }
        break;
        
    default:
        $response = array("success" => false, "message" => "Invalid action.");
        break;
}

echo json_encode($response);
$conn->close();
?>
