<?php
require_once 'includes/config.php';
require_once 'includes/auth.php';

// Require admin access
requireAdmin();

$error = '';
$success = '';

// Handle registration form submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $display_name = trim($_POST['display_name'] ?? '');
    $password = $_POST['password'] ?? '';
    $confirm_password = $_POST['confirm_password'] ?? '';
    $role = $_POST['role'] ?? 'employee';
    
    // Validation
    if (empty($username) || empty($display_name) || empty($password)) {
        $error = 'Please fill in all required fields.';
    } elseif ($password !== $confirm_password) {
        $error = 'Passwords do not match.';
    } elseif (strlen($password) < 6) {
        $error = 'Password must be at least 6 characters long.';
    } else {
        try {
            $db = getDB();
            
            // Check if username already exists
            $stmt = $db->prepare("SELECT id FROM users WHERE username = ?");
            $stmt->execute([$username]);
            
            if ($stmt->fetch()) {
                $error = 'Username already exists. Please choose a different username.';
            } else {
                // Insert new user
                $password_hash = hashPassword($password);
                $stmt = $db->prepare("INSERT INTO users (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)");
                
                if ($stmt->execute([$username, $display_name, $password_hash, $role])) {
                    $success = 'Employee registered successfully!';
                    // Clear form data
                    $_POST = [];
                } else {
                    $error = 'Failed to register employee. Please try again.';
                }
            }
        } catch (PDOException $e) {
            error_log("Registration error: " . $e->getMessage());
            $error = 'Database error occurred. Please try again.';
        }
    }
}

// Get current user for navigation
$current_user = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Register Employee - <?php echo APP_NAME; ?></title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <div class="header">
        <div class="container">
            <h1><?php echo APP_NAME; ?></h1>
            <nav>
                <a href="index.php">Dashboard</a>
                <a href="admin.php">Admin Panel</a>
                <a href="register.php" class="active">Register Employee</a>
                <span class="user-info">
                    Welcome, <?php echo htmlspecialchars($current_user['display_name']); ?>
                    <a href="logout.php">Logout</a>
                </span>
            </nav>
        </div>
    </div>
    
    <div class="container">
        <div class="page-header">
            <h2>Register New Employee</h2>
        </div>
        
        <?php if ($error): ?>
            <div class="alert alert-error"><?php echo htmlspecialchars($error); ?></div>
        <?php endif; ?>
        
        <?php if ($success): ?>
            <div class="alert alert-success"><?php echo htmlspecialchars($success); ?></div>
        <?php endif; ?>
        
        <div class="form-container">
            <form method="POST" action="">
                <div class="form-group">
                    <label for="username">Username: <span class="required">*</span></label>
                    <input type="text" id="username" name="username" required 
                           value="<?php echo htmlspecialchars($_POST['username'] ?? ''); ?>">
                    <small>Username must be unique and will be used for login</small>
                </div>
                
                <div class="form-group">
                    <label for="display_name">Full Name: <span class="required">*</span></label>
                    <input type="text" id="display_name" name="display_name" required 
                           value="<?php echo htmlspecialchars($_POST['display_name'] ?? ''); ?>">
                </div>
                
                <div class="form-group">
                    <label for="password">Password: <span class="required">*</span></label>
                    <input type="password" id="password" name="password" required>
                    <small>Password must be at least 6 characters long</small>
                </div>
                
                <div class="form-group">
                    <label for="confirm_password">Confirm Password: <span class="required">*</span></label>
                    <input type="password" id="confirm_password" name="confirm_password" required>
                </div>
                
                <div class="form-group">
                    <label for="role">Role:</label>
                    <select id="role" name="role">
                        <option value="employee" <?php echo ($_POST['role'] ?? 'employee') === 'employee' ? 'selected' : ''; ?>>Employee</option>
                        <option value="admin" <?php echo ($_POST['role'] ?? '') === 'admin' ? 'selected' : ''; ?>>Admin</option>
                    </select>
                </div>
                
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">Register Employee</button>
                    <a href="admin.php" class="btn btn-secondary">Cancel</a>
                </div>
            </form>
        </div>
    </div>
</body>
</html>

