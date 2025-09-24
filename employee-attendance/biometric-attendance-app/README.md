# Employee Biometric Attendance Web App

A complete biometric attendance management system built with Core PHP, MySQL, HTML, CSS, and JavaScript featuring WebAuthn API for secure biometric authentication.

## Features

### 🔐 Biometric Authentication
- WebAuthn API integration for fingerprint/face recognition
- Fallback authentication for unsupported browsers
- Secure biometric verification for attendance marking

### 👥 User Management
- Employee and Admin role-based access
- User registration and authentication
- Session management with timeout

### ⏰ Attendance Management
- One-click biometric check-in/check-out
- Duplicate attendance prevention
- Working hours calculation
- Real-time attendance tracking

### 📊 Admin Dashboard
- Comprehensive attendance logs
- Advanced filtering (by employee, date, status)
- Pagination for large datasets
- Attendance statistics and analytics

### 📈 Reporting & Export
- Export attendance data to CSV/Excel
- Filtered export options
- Professional report formatting

### 📱 Responsive Design
- Mobile-friendly interface
- Cross-browser compatibility
- Modern, clean UI/UX

## Technology Stack

- **Backend**: Core PHP (no frameworks)
- **Database**: MySQL with PDO
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Authentication**: WebAuthn API
- **Styling**: Responsive CSS with modern design

## Installation & Setup

### Prerequisites
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Web server (Apache/Nginx)
- Modern web browser with WebAuthn support

### Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE biometric_attendance;
```

2. Import the database schema:
```bash
mysql -u your_username -p biometric_attendance < database.sql
```

3. Update database configuration in `includes/config.php`:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'biometric_attendance');
define('DB_USER', 'your_username');
define('DB_PASS', 'your_password');
```

### Web Server Configuration

1. Copy all files to your web server document root
2. Ensure PHP has write permissions for session handling
3. Configure your web server to serve the application

### Default Login Credentials

**Administrator Account:**
- Username: `admin`
- Password: `admin123`

**Sample Employee Accounts:**
- Username: `john.doe` / Password: `admin123`
- Username: `jane.smith` / Password: `admin123`

## File Structure

```
biometric-attendance-app/
├── css/
│   └── style.css              # Main stylesheet
├── js/
│   ├── webauthn.js           # WebAuthn API implementation
│   └── attendance.js         # Attendance functionality
├── includes/
│   ├── config.php            # Application configuration
│   └── auth.php              # Authentication helpers
├── database.sql              # Database schema
├── db.php                    # Database connection
├── index.php                 # Main dashboard
├── login.php                 # Login page
├── register.php              # Employee registration
├── admin.php                 # Admin panel
├── mark.php                  # Attendance marking API
├── export.php                # Excel export functionality
├── logout.php                # Logout handler
└── README.md                 # This file
```

## Usage Guide

### For Employees

1. **Login**: Use your credentials to access the system
2. **Check-in**: Click "Check In with Biometric" and authenticate
3. **Check-out**: Click "Check Out with Biometric" when leaving
4. **View History**: See your recent attendance records on the dashboard

### For Administrators

1. **Employee Management**: Register new employees via the admin panel
2. **Attendance Monitoring**: View all employee attendance records
3. **Filtering**: Filter records by employee, date range, or status
4. **Export Reports**: Download attendance data in CSV/Excel format
5. **Statistics**: Monitor attendance trends and working hours

## WebAuthn Implementation

The system uses the WebAuthn API for biometric authentication:

- **Supported Methods**: Fingerprint, Face ID, Windows Hello, etc.
- **Fallback**: Demo mode for unsupported browsers
- **Security**: Client-side biometric verification with server validation

### Browser Compatibility

- Chrome 67+
- Firefox 60+
- Safari 14+
- Edge 18+

## Security Features

- Password hashing with PHP's `password_hash()`
- Session management with timeout
- CSRF protection
- SQL injection prevention with prepared statements
- Input validation and sanitization

## API Endpoints

### POST /mark.php
Handles attendance marking requests.

**Request Body:**
```json
{
  "action": "checkin|checkout",
  "auth_data": {
    "success": true,
    "method": "webauthn|fallback",
    "timestamp": "ISO_DATE"
  }
}
```

**Response:**
```json
{
  "success": true|false,
  "message": "Status message",
  "data": {
    "action": "checkin|checkout",
    "time": "DATETIME",
    "working_hours": 8.5
  }
}
```

## Customization

### Styling
- Modify `css/style.css` for visual customization
- CSS variables available for easy theme changes
- Responsive breakpoints for mobile optimization

### Configuration
- Update `includes/config.php` for application settings
- Modify session timeout and other parameters
- Configure WebAuthn settings

### Database Schema
- Extend user table for additional employee fields
- Add custom attendance status types
- Implement department/location tracking

## Troubleshooting

### Common Issues

1. **WebAuthn not working**: Ensure HTTPS in production
2. **Database connection failed**: Check credentials in config.php
3. **Session issues**: Verify PHP session configuration
4. **Export not working**: Check file permissions

### Browser Console Errors
- Enable developer tools to debug JavaScript issues
- Check network tab for API request/response errors

## Production Deployment

### Security Checklist
- [ ] Use HTTPS for WebAuthn functionality
- [ ] Change default admin password
- [ ] Update database credentials
- [ ] Configure proper file permissions
- [ ] Enable error logging
- [ ] Disable debug mode

### Performance Optimization
- Enable PHP OPcache
- Configure database indexing
- Implement caching for static assets
- Optimize images and CSS

## License

This project is provided as-is for educational and commercial use.

## Support

For technical support or feature requests, please refer to the documentation or contact the development team.

---

**Version**: 1.0.0  
**Last Updated**: December 2024  
**Developed with**: Core PHP, MySQL, HTML5, CSS3, JavaScript

