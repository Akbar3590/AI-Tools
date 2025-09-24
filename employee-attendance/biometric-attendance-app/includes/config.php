<?php
// Configuration file for Biometric Attendance System

// Database configuration
define('DB_HOST', 'localhost');
define('DB_NAME', 'DB_NAME');
define('DB_USER', 'root');
define('DB_PASS', '');

// Application configuration
define('APP_NAME', 'Employee Biometric Attendance System');
define('APP_VERSION', '1.0.0');
define('TIMEZONE', 'UTC');

// Session configuration
define('SESSION_TIMEOUT', 3600); // 1 hour in seconds

// WebAuthn configuration
define('WEBAUTHN_ORIGIN', 'http://localhost');
define('WEBAUTHN_RP_NAME', 'Biometric Attendance System');

// Set timezone
date_default_timezone_set(TIMEZONE);

// Start session if not already started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
?>

