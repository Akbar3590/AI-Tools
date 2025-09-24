<?php
require_once 'includes/config.php';
require_once 'includes/auth.php';

// Require admin access
requireAdmin();

$current_user = getCurrentUser();

// Get filter parameters
$filter_employee = $_GET['employee'] ?? '';
$filter_date_from = $_GET['date_from'] ?? '';
$filter_date_to = $_GET['date_to'] ?? '';
$filter_status = $_GET['status'] ?? '';
$page = max(1, intval($_GET['page'] ?? 1));
$per_page = 20;
$offset = ($page - 1) * $per_page;

// Build query conditions
$where_conditions = [];
$params = [];

if (!empty($filter_employee)) {
    $where_conditions[] = "u.id = ?";
    $params[] = $filter_employee;
}

if (!empty($filter_date_from)) {
    $where_conditions[] = "a.date >= ?";
    $params[] = $filter_date_from;
}

if (!empty($filter_date_to)) {
    $where_conditions[] = "a.date <= ?";
    $params[] = $filter_date_to;
}

if (!empty($filter_status)) {
    $where_conditions[] = "a.status = ?";
    $params[] = $filter_status;
}

$where_clause = !empty($where_conditions) ? 'WHERE ' . implode(' AND ', $where_conditions) : '';

try {
    $db = getDB();
    
    // Get total count for pagination
    $count_sql = "
        SELECT COUNT(*) as total
        FROM attendance a
        JOIN users u ON a.user_id = u.id
        $where_clause
    ";
    $count_stmt = $db->prepare($count_sql);
    $count_stmt->execute($params);
    $total_records = $count_stmt->fetch()['total'];
    $total_pages = ceil($total_records / $per_page);
    
    // Get attendance records
    $sql = "
        SELECT 
            a.id,
            a.date,
            a.login_time,
            a.logout_time,
            a.working_hours,
            a.status,
            u.username,
            u.display_name
        FROM attendance a
        JOIN users u ON a.user_id = u.id
        $where_clause
        ORDER BY a.date DESC, a.login_time DESC
        LIMIT $per_page OFFSET $offset
    ";
    
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $attendance_records = $stmt->fetchAll();
    
    // Get all employees for filter dropdown
    $employees_stmt = $db->prepare("SELECT id, username, display_name FROM users WHERE role = 'employee' ORDER BY display_name");
    $employees_stmt->execute();
    $employees = $employees_stmt->fetchAll();
    
    // Get attendance statistics
    $stats_sql = "
        SELECT 
            COUNT(*) as total_records,
            COUNT(CASE WHEN logout_time IS NOT NULL THEN 1 END) as completed_days,
            COUNT(CASE WHEN logout_time IS NULL THEN 1 END) as incomplete_days,
            AVG(CASE WHEN working_hours > 0 THEN working_hours END) as avg_hours
        FROM attendance a
        JOIN users u ON a.user_id = u.id
        $where_clause
    ";
    $stats_stmt = $db->prepare($stats_sql);
    $stats_stmt->execute($params);
    $stats = $stats_stmt->fetch();
    
} catch (PDOException $e) {
    error_log("Admin panel error: " . $e->getMessage());
    $attendance_records = [];
    $employees = [];
    $stats = ['total_records' => 0, 'completed_days' => 0, 'incomplete_days' => 0, 'avg_hours' => 0];
    $total_pages = 0;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Panel - <?php echo APP_NAME; ?></title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <div class="header">
        <div class="container">
            <h1><?php echo APP_NAME; ?></h1>
            <nav>
                <a href="index.php">Dashboard</a>
                <a href="admin.php" class="active">Admin Panel</a>
                <a href="register.php">Register Employee</a>
                <span class="user-info">
                    Welcome, <?php echo htmlspecialchars($current_user['display_name']); ?>
                    <a href="logout.php">Logout</a>
                </span>
            </nav>
        </div>
    </div>
    
    <div class="container">
        <div class="admin-panel">
            <div class="page-header">
                <h2>Attendance Management</h2>
                <div class="header-actions">
                    <a href="export.php?<?php echo http_build_query($_GET); ?>" class="btn btn-secondary">
                        Export to Excel
                    </a>
                </div>
            </div>
            
            <!-- Statistics Cards -->
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>Total Records</h3>
                    <div class="stat-value"><?php echo number_format($stats['total_records']); ?></div>
                </div>
                <div class="stat-card">
                    <h3>Completed Days</h3>
                    <div class="stat-value"><?php echo number_format($stats['completed_days']); ?></div>
                </div>
                <div class="stat-card">
                    <h3>Incomplete Days</h3>
                    <div class="stat-value"><?php echo number_format($stats['incomplete_days']); ?></div>
                </div>
                <div class="stat-card">
                    <h3>Avg. Hours/Day</h3>
                    <div class="stat-value"><?php echo number_format($stats['avg_hours'], 1); ?>h</div>
                </div>
            </div>
            
            <!-- Filters -->
            <div class="filters-section">
                <form method="GET" action="" class="filters-form">
                    <div class="filter-group">
                        <label for="employee">Employee:</label>
                        <select id="employee" name="employee">
                            <option value="">All Employees</option>
                            <?php foreach ($employees as $employee): ?>
                                <option value="<?php echo $employee['id']; ?>" 
                                        <?php echo $filter_employee == $employee['id'] ? 'selected' : ''; ?>>
                                    <?php echo htmlspecialchars($employee['display_name']); ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    
                    <div class="filter-group">
                        <label for="date_from">From Date:</label>
                        <input type="date" id="date_from" name="date_from" value="<?php echo htmlspecialchars($filter_date_from); ?>">
                    </div>
                    
                    <div class="filter-group">
                        <label for="date_to">To Date:</label>
                        <input type="date" id="date_to" name="date_to" value="<?php echo htmlspecialchars($filter_date_to); ?>">
                    </div>
                    
                    <div class="filter-group">
                        <label for="status">Status:</label>
                        <select id="status" name="status">
                            <option value="">All Status</option>
                            <option value="present" <?php echo $filter_status === 'present' ? 'selected' : ''; ?>>Present</option>
                            <option value="partial" <?php echo $filter_status === 'partial' ? 'selected' : ''; ?>>Partial</option>
                            <option value="absent" <?php echo $filter_status === 'absent' ? 'selected' : ''; ?>>Absent</option>
                        </select>
                    </div>
                    
                    <div class="filter-actions">
                        <button type="submit" class="btn btn-primary">Filter</button>
                        <a href="admin.php" class="btn btn-secondary">Clear</a>
                    </div>
                </form>
            </div>
            
            <!-- Attendance Table -->
            <div class="table-section">
                <?php if (empty($attendance_records)): ?>
                    <div class="no-data">
                        <p>No attendance records found matching the selected criteria.</p>
                    </div>
                <?php else: ?>
                    <div class="table-responsive">
                        <table class="attendance-table">
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Date</th>
                                    <th>Check-in</th>
                                    <th>Check-out</th>
                                    <th>Working Hours</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ($attendance_records as $record): ?>
                                    <tr>
                                        <td>
                                            <div class="employee-info">
                                                <strong><?php echo htmlspecialchars($record['display_name']); ?></strong>
                                                <small><?php echo htmlspecialchars($record['username']); ?></small>
                                            </div>
                                        </td>
                                        <td><?php echo date('M j, Y', strtotime($record['date'])); ?></td>
                                        <td>
                                            <?php if ($record['login_time']): ?>
                                                <span class="time"><?php echo date('H:i:s', strtotime($record['login_time'])); ?></span>
                                            <?php else: ?>
                                                <span class="no-data">-</span>
                                            <?php endif; ?>
                                        </td>
                                        <td>
                                            <?php if ($record['logout_time']): ?>
                                                <span class="time"><?php echo date('H:i:s', strtotime($record['logout_time'])); ?></span>
                                            <?php else: ?>
                                                <span class="pending">Pending</span>
                                            <?php endif; ?>
                                        </td>
                                        <td>
                                            <?php if ($record['working_hours'] > 0): ?>
                                                <span class="hours"><?php echo number_format($record['working_hours'], 2); ?>h</span>
                                            <?php else: ?>
                                                <span class="no-data">-</span>
                                            <?php endif; ?>
                                        </td>
                                        <td>
                                            <span class="status status-<?php echo $record['status']; ?>">
                                                <?php echo ucfirst($record['status']); ?>
                                            </span>
                                        </td>
                                        <td>
                                            <div class="action-buttons">
                                                <button class="btn btn-small btn-info" 
                                                        onclick="viewDetails(<?php echo $record['id']; ?>)">
                                                    View
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    </div>
                    
                    <!-- Pagination -->
                    <?php if ($total_pages > 1): ?>
                        <div class="pagination">
                            <?php
                            $query_params = $_GET;
                            
                            // Previous page
                            if ($page > 1):
                                $query_params['page'] = $page - 1;
                            ?>
                                <a href="?<?php echo http_build_query($query_params); ?>" class="page-btn">« Previous</a>
                            <?php endif; ?>
                            
                            <!-- Page numbers -->
                            <?php
                            $start_page = max(1, $page - 2);
                            $end_page = min($total_pages, $page + 2);
                            
                            for ($i = $start_page; $i <= $end_page; $i++):
                                $query_params['page'] = $i;
                            ?>
                                <a href="?<?php echo http_build_query($query_params); ?>" 
                                   class="page-btn <?php echo $i === $page ? 'active' : ''; ?>">
                                    <?php echo $i; ?>
                                </a>
                            <?php endfor; ?>
                            
                            <!-- Next page -->
                            <?php if ($page < $total_pages):
                                $query_params['page'] = $page + 1;
                            ?>
                                <a href="?<?php echo http_build_query($query_params); ?>" class="page-btn">Next »</a>
                            <?php endif; ?>
                        </div>
                        
                        <div class="pagination-info">
                            Showing <?php echo $offset + 1; ?> to <?php echo min($offset + $per_page, $total_records); ?> 
                            of <?php echo number_format($total_records); ?> records
                        </div>
                    <?php endif; ?>
                <?php endif; ?>
            </div>
        </div>
    </div>
    
    <script>
        function viewDetails(attendanceId) {
            // In a real application, this would open a modal or navigate to a detail page
            alert('View details for attendance ID: ' + attendanceId + '\n\nThis feature can be expanded to show more detailed information.');
        }
        
        // Auto-submit form when date inputs change
        document.getElementById('date_from').addEventListener('change', function() {
            if (this.value && document.getElementById('date_to').value) {
                document.querySelector('.filters-form').submit();
            }
        });
        
        document.getElementById('date_to').addEventListener('change', function() {
            if (this.value && document.getElementById('date_from').value) {
                document.querySelector('.filters-form').submit();
            }
        });
    </script>
</body>
</html>

