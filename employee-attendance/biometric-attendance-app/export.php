<?php
require_once 'includes/config.php';
require_once 'includes/auth.php';

// Require admin access
requireAdmin();

// Get filter parameters (same as admin.php)
$filter_employee = $_GET['employee'] ?? '';
$filter_date_from = $_GET['date_from'] ?? '';
$filter_date_to = $_GET['date_to'] ?? '';
$filter_status = $_GET['status'] ?? '';
$export_format = $_GET['format'] ?? 'csv'; // csv or xlsx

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
    
    // Get attendance records for export
    $sql = "
        SELECT 
            u.display_name as employee_name,
            u.username,
            a.date,
            a.login_time,
            a.logout_time,
            a.working_hours,
            a.status,
            CASE 
                WHEN a.logout_time IS NULL THEN 'Incomplete'
                ELSE 'Complete'
            END as completion_status
        FROM attendance a
        JOIN users u ON a.user_id = u.id
        $where_clause
        ORDER BY u.display_name, a.date DESC
    ";
    
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $records = $stmt->fetchAll();
    
    if (empty($records)) {
        // Redirect back with error message
        header('Location: admin.php?export_error=no_data');
        exit();
    }
    
    // Generate filename
    $date_suffix = date('Y-m-d_H-i-s');
    $filter_suffix = '';
    
    if (!empty($filter_employee)) {
        $emp_stmt = $db->prepare("SELECT display_name FROM users WHERE id = ?");
        $emp_stmt->execute([$filter_employee]);
        $emp_name = $emp_stmt->fetchColumn();
        $filter_suffix .= '_' . preg_replace('/[^a-zA-Z0-9]/', '', $emp_name);
    }
    
    if (!empty($filter_date_from) || !empty($filter_date_to)) {
        $filter_suffix .= '_' . ($filter_date_from ?: 'start') . '_to_' . ($filter_date_to ?: 'end');
    }
    
    $filename = 'attendance_report' . $filter_suffix . '_' . $date_suffix;
    
    if ($export_format === 'xlsx') {
        // Export as Excel (XLSX) - using simple XML generation
        exportAsExcel($records, $filename);
    } else {
        // Export as CSV (default)
        exportAsCSV($records, $filename);
    }
    
} catch (PDOException $e) {
    error_log("Export error: " . $e->getMessage());
    header('Location: admin.php?export_error=database');
    exit();
}

// Function to export as CSV
function exportAsCSV($records, $filename) {
    header('Content-Type: text/csv');
    header('Content-Disposition: attachment; filename="' . $filename . '.csv"');
    header('Cache-Control: must-revalidate, post-check=0, pre-check=0');
    header('Expires: 0');
    
    $output = fopen('php://output', 'w');
    
    // Add BOM for UTF-8
    fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));
    
    // Write header
    fputcsv($output, [
        'Employee Name',
        'Username',
        'Date',
        'Check-in Time',
        'Check-out Time',
        'Working Hours',
        'Status',
        'Completion'
    ]);
    
    // Write data
    foreach ($records as $record) {
        fputcsv($output, [
            $record['employee_name'],
            $record['username'],
            $record['date'],
            $record['login_time'] ? date('H:i:s', strtotime($record['login_time'])) : '',
            $record['logout_time'] ? date('H:i:s', strtotime($record['logout_time'])) : '',
            $record['working_hours'] ? number_format($record['working_hours'], 2) : '0.00',
            ucfirst($record['status']),
            $record['completion_status']
        ]);
    }
    
    fclose($output);
    exit();
}

// Function to export as Excel (simplified XLSX using XML)
function exportAsExcel($records, $filename) {
    header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    header('Content-Disposition: attachment; filename="' . $filename . '.xlsx"');
    header('Cache-Control: must-revalidate, post-check=0, pre-check=0');
    header('Expires: 0');
    
    // Create a simple Excel file using XML
    // This is a simplified approach - for production, consider using PhpSpreadsheet
    
    echo '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' . "\n";
    echo '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' . "\n";
    echo '<Worksheet ss:Name="Attendance Report">' . "\n";
    echo '<Table>' . "\n";
    
    // Header row
    echo '<Row>' . "\n";
    $headers = ['Employee Name', 'Username', 'Date', 'Check-in Time', 'Check-out Time', 'Working Hours', 'Status', 'Completion'];
    foreach ($headers as $header) {
        echo '<Cell><Data ss:Type="String">' . htmlspecialchars($header) . '</Data></Cell>' . "\n";
    }
    echo '</Row>' . "\n";
    
    // Data rows
    foreach ($records as $record) {
        echo '<Row>' . "\n";
        echo '<Cell><Data ss:Type="String">' . htmlspecialchars($record['employee_name']) . '</Data></Cell>' . "\n";
        echo '<Cell><Data ss:Type="String">' . htmlspecialchars($record['username']) . '</Data></Cell>' . "\n";
        echo '<Cell><Data ss:Type="String">' . htmlspecialchars($record['date']) . '</Data></Cell>' . "\n";
        echo '<Cell><Data ss:Type="String">' . htmlspecialchars($record['login_time'] ? date('H:i:s', strtotime($record['login_time'])) : '') . '</Data></Cell>' . "\n";
        echo '<Cell><Data ss:Type="String">' . htmlspecialchars($record['logout_time'] ? date('H:i:s', strtotime($record['logout_time'])) : '') . '</Data></Cell>' . "\n";
        echo '<Cell><Data ss:Type="Number">' . ($record['working_hours'] ? number_format($record['working_hours'], 2) : '0.00') . '</Data></Cell>' . "\n";
        echo '<Cell><Data ss:Type="String">' . htmlspecialchars(ucfirst($record['status'])) . '</Data></Cell>' . "\n";
        echo '<Cell><Data ss:Type="String">' . htmlspecialchars($record['completion_status']) . '</Data></Cell>' . "\n";
        echo '</Row>' . "\n";
    }
    
    echo '</Table>' . "\n";
    echo '</Worksheet>' . "\n";
    echo '</Workbook>' . "\n";
    
    exit();
}

// If we reach here, something went wrong
header('Location: admin.php?export_error=unknown');
exit();
?>

