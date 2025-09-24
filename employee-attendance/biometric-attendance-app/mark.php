<?php
require_once 'includes/config.php';
require_once 'includes/auth.php';

// Set JSON response headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Require login
if (!isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Authentication required']);
    exit();
}

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON input']);
    exit();
}

$action = $input['action'] ?? '';
$auth_data = $input['auth_data'] ?? null;
$timestamp = $input['timestamp'] ?? null;

// Validate input
if (!in_array($action, ['checkin', 'checkout'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid action']);
    exit();
}

if (!$auth_data || !isset($auth_data['success']) || !$auth_data['success']) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Biometric authentication failed']);
    exit();
}

// Basic WebAuthn verification (simplified for demo)
function verifyWebAuthnResponse($auth_data) {
    // In a real implementation, you would:
    // 1. Verify the challenge matches what was sent
    // 2. Verify the origin matches your domain
    // 3. Verify the signature using the stored public key
    // 4. Check the authenticator data
    
    // For this demo, we'll do basic validation
    if (!isset($auth_data['success']) || !$auth_data['success']) {
        return false;
    }
    
    // Check if it's a fallback method (for demo purposes)
    if (isset($auth_data['method']) && $auth_data['method'] === 'fallback') {
        return true; // Accept fallback for demo
    }
    
    // Check if it's a proper WebAuthn response
    if (isset($auth_data['method']) && $auth_data['method'] === 'webauthn') {
        // In production, verify the credential and signature here
        return isset($auth_data['credential']);
    }
    
    return false;
}

// Verify biometric authentication
if (!verifyWebAuthnResponse($auth_data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Biometric verification failed']);
    exit();
}

$current_user = getCurrentUser();
$user_id = $current_user['id'];
$today = date('Y-m-d');
$now = date('Y-m-d H:i:s');

try {
    $db = getDB();
    
    if ($action === 'checkin') {
        // Check if user already checked in today
        $stmt = $db->prepare("SELECT id FROM attendance WHERE user_id = ? AND date = ?");
        $stmt->execute([$user_id, $today]);
        
        if ($stmt->fetch()) {
            echo json_encode(['success' => false, 'message' => 'You have already checked in today']);
            exit();
        }
        
        // Insert check-in record
        $stmt = $db->prepare("
            INSERT INTO attendance (user_id, login_time, date, status) 
            VALUES (?, ?, ?, 'present')
        ");
        
        if ($stmt->execute([$user_id, $now, $today])) {
            echo json_encode([
                'success' => true, 
                'message' => 'Check-in successful',
                'data' => [
                    'action' => 'checkin',
                    'time' => $now,
                    'date' => $today
                ]
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to record check-in']);
        }
        
    } elseif ($action === 'checkout') {
        // Find today's attendance record
        $stmt = $db->prepare("
            SELECT id, login_time 
            FROM attendance 
            WHERE user_id = ? AND date = ? AND logout_time IS NULL
        ");
        $stmt->execute([$user_id, $today]);
        $attendance = $stmt->fetch();
        
        if (!$attendance) {
            echo json_encode(['success' => false, 'message' => 'No check-in record found for today or already checked out']);
            exit();
        }
        
        // Calculate working hours
        $login_time = new DateTime($attendance['login_time']);
        $logout_time = new DateTime($now);
        $interval = $login_time->diff($logout_time);
        $working_hours = $interval->h + ($interval->i / 60) + ($interval->s / 3600);
        $working_hours = round($working_hours, 2);
        
        // Update attendance record with checkout time
        $stmt = $db->prepare("
            UPDATE attendance 
            SET logout_time = ?, working_hours = ?, status = 'present' 
            WHERE id = ?
        ");
        
        if ($stmt->execute([$now, $working_hours, $attendance['id']])) {
            echo json_encode([
                'success' => true, 
                'message' => 'Check-out successful',
                'data' => [
                    'action' => 'checkout',
                    'time' => $now,
                    'date' => $today,
                    'working_hours' => $working_hours
                ]
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to record check-out']);
        }
    }
    
} catch (PDOException $e) {
    error_log("Attendance marking error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error occurred']);
}
?>

