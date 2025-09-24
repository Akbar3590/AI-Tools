<?php
require_once 'includes/config.php';
require_once 'includes/auth.php';

// Require login
requireLogin();

$current_user = getCurrentUser();
$error = '';
$success = '';

// Check if user already marked attendance today
$db = getDB();
$today = date('Y-m-d');

try {
    $stmt = $db->prepare("SELECT * FROM attendance WHERE user_id = ? AND date = ?");
    $stmt->execute([$current_user['id'], $today]);
    $today_attendance = $stmt->fetch();
} catch (PDOException $e) {
    error_log("Attendance check error: " . $e->getMessage());
    $today_attendance = null;
}

// Get recent attendance records for the user
try {
    $stmt = $db->prepare("
        SELECT date, login_time, logout_time, working_hours, status 
        FROM attendance 
        WHERE user_id = ? 
        ORDER BY date DESC 
        LIMIT 10
    ");
    $stmt->execute([$current_user['id']]);
    $recent_attendance = $stmt->fetchAll();
} catch (PDOException $e) {
    error_log("Recent attendance error: " . $e->getMessage());
    $recent_attendance = [];
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - <?php echo APP_NAME; ?></title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <div class="header">
        <div class="container">
            <h1><?php echo APP_NAME; ?></h1>
            <nav>
                <a href="index.php" class="active">Dashboard</a>
                <?php if (isAdmin()): ?>
                    <a href="admin.php">Admin Panel</a>
                    <a href="register.php">Register Employee</a>
                <?php endif; ?>
                <span class="user-info">
                    Welcome, <?php echo htmlspecialchars($current_user['display_name']); ?>
                    <a href="logout.php">Logout</a>
                </span>
            </nav>
        </div>
    </div>
    
    <div class="container">
        <div class="dashboard">
            <div class="attendance-section">
                <h2>Today's Attendance</h2>
                <div class="attendance-card">
                    <div class="date-info">
                        <h3><?php echo date('l, F j, Y'); ?></h3>
                        <p class="current-time" id="currentTime"></p>
                    </div>
                    
                    <?php if ($today_attendance): ?>
                        <div class="attendance-status">
                            <div class="status-item">
                                <label>Check-in Time:</label>
                                <span class="time"><?php echo date('H:i:s', strtotime($today_attendance['login_time'])); ?></span>
                            </div>
                            
                            <?php if ($today_attendance['logout_time']): ?>
                                <div class="status-item">
                                    <label>Check-out Time:</label>
                                    <span class="time"><?php echo date('H:i:s', strtotime($today_attendance['logout_time'])); ?></span>
                                </div>
                                <div class="status-item">
                                    <label>Working Hours:</label>
                                    <span class="hours"><?php echo $today_attendance['working_hours']; ?> hours</span>
                                </div>
                                <div class="attendance-complete">
                                    <p class="success">✓ Attendance completed for today</p>
                                </div>
                            <?php else: ?>
                                <div class="checkout-section">
                                    <p class="info">You are currently checked in. Click below to check out.</p>
                                    <button id="checkoutBtn" class="btn btn-secondary">
                                        <span class="btn-text">Check Out with Biometric</span>
                                        <span class="btn-loading" style="display: none;">Processing...</span>
                                    </button>
                                </div>
                            <?php endif; ?>
                        </div>
                    <?php else: ?>
                        <div class="checkin-section">
                            <p class="info">You haven't marked attendance today. Use biometric authentication to check in.</p>
                            <button id="checkinBtn" class="btn btn-primary">
                                <span class="btn-text">Check In with Biometric</span>
                                <span class="btn-loading" style="display: none;">Processing...</span>
                            </button>
                        </div>
                    <?php endif; ?>
                    
                    <div id="attendanceMessage" class="message" style="display: none;"></div>
                </div>
            </div>
            
            <div class="recent-attendance">
                <h2>Recent Attendance</h2>
                <div class="attendance-table">
                    <?php if (empty($recent_attendance)): ?>
                        <p class="no-data">No attendance records found.</p>
                    <?php else: ?>
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Check-in</th>
                                    <th>Check-out</th>
                                    <th>Hours</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ($recent_attendance as $record): ?>
                                    <tr>
                                        <td><?php echo date('M j, Y', strtotime($record['date'])); ?></td>
                                        <td><?php echo $record['login_time'] ? date('H:i', strtotime($record['login_time'])) : '-'; ?></td>
                                        <td><?php echo $record['logout_time'] ? date('H:i', strtotime($record['logout_time'])) : '-'; ?></td>
                                        <td><?php echo $record['working_hours'] ? $record['working_hours'] . 'h' : '-'; ?></td>
                                        <td>
                                            <span class="status status-<?php echo $record['status']; ?>">
                                                <?php echo ucfirst($record['status']); ?>
                                            </span>
                                        </td>
                                    </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </div>
    
    <script src="js/webauthn.js"></script>
    <script src="js/attendance.js"></script>
    <script>
        // Update current time
        function updateTime() {
            const now = new Date();
            document.getElementById('currentTime').textContent = now.toLocaleTimeString();
        }
        
        updateTime();
        setInterval(updateTime, 1000);
        
        // Initialize attendance functionality
        document.addEventListener('DOMContentLoaded', function() {
            initializeAttendance();
        });
    </script>
</body>
</html>

