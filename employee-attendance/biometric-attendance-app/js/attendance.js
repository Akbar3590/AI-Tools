// Attendance marking functionality

function initializeAttendance() {
    const checkinBtn = document.getElementById('checkinBtn');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const messageDiv = document.getElementById('attendanceMessage');
    
    if (checkinBtn) {
        checkinBtn.addEventListener('click', handleCheckin);
    }
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
}

// Handle check-in process
async function handleCheckin() {
    const btn = document.getElementById('checkinBtn');
    const btnText = btn.querySelector('.btn-text');
    const btnLoading = btn.querySelector('.btn-loading');
    const messageDiv = document.getElementById('attendanceMessage');
    
    try {
        // Disable button and show loading
        btn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        
        // Clear previous messages
        hideMessage();
        
        // Perform biometric authentication
        const authResult = await window.webAuthnHelper.authenticateForAttendance();
        
        if (authResult.success) {
            // Send attendance data to server
            const response = await fetch('mark.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'checkin',
                    auth_data: authResult,
                    timestamp: new Date().toISOString()
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                showMessage('success', 'Check-in successful! Refreshing page...');
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            } else {
                showMessage('error', result.message || 'Check-in failed. Please try again.');
            }
        }
    } catch (error) {
        console.error('Check-in error:', error);
        let errorMessage = 'Check-in failed. ';
        
        if (error.name === 'NotAllowedError') {
            errorMessage += 'Biometric authentication was cancelled or failed.';
        } else if (error.name === 'NotSupportedError') {
            errorMessage += 'Biometric authentication is not supported on this device.';
        } else {
            errorMessage += error.message || 'Please try again.';
        }
        
        showMessage('error', errorMessage);
    } finally {
        // Re-enable button
        btn.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
    }
}

// Handle check-out process
async function handleCheckout() {
    const btn = document.getElementById('checkoutBtn');
    const btnText = btn.querySelector('.btn-text');
    const btnLoading = btn.querySelector('.btn-loading');
    const messageDiv = document.getElementById('attendanceMessage');
    
    try {
        // Disable button and show loading
        btn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        
        // Clear previous messages
        hideMessage();
        
        // Perform biometric authentication
        const authResult = await window.webAuthnHelper.authenticateForAttendance();
        
        if (authResult.success) {
            // Send attendance data to server
            const response = await fetch('mark.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'checkout',
                    auth_data: authResult,
                    timestamp: new Date().toISOString()
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                showMessage('success', 'Check-out successful! Refreshing page...');
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            } else {
                showMessage('error', result.message || 'Check-out failed. Please try again.');
            }
        }
    } catch (error) {
        console.error('Check-out error:', error);
        let errorMessage = 'Check-out failed. ';
        
        if (error.name === 'NotAllowedError') {
            errorMessage += 'Biometric authentication was cancelled or failed.';
        } else if (error.name === 'NotSupportedError') {
            errorMessage += 'Biometric authentication is not supported on this device.';
        } else {
            errorMessage += error.message || 'Please try again.';
        }
        
        showMessage('error', errorMessage);
    } finally {
        // Re-enable button
        btn.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
    }
}

// Show message to user
function showMessage(type, message) {
    const messageDiv = document.getElementById('attendanceMessage');
    if (messageDiv) {
        messageDiv.className = `message alert alert-${type}`;
        messageDiv.textContent = message;
        messageDiv.style.display = 'block';
        
        // Auto-hide error messages after 5 seconds
        if (type === 'error') {
            setTimeout(() => {
                hideMessage();
            }, 5000);
        }
    }
}

// Hide message
function hideMessage() {
    const messageDiv = document.getElementById('attendanceMessage');
    if (messageDiv) {
        messageDiv.style.display = 'none';
    }
}

// Utility function to format time
function formatTime(date) {
    return date.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// Utility function to calculate working hours
function calculateWorkingHours(checkinTime, checkoutTime) {
    const checkin = new Date(checkinTime);
    const checkout = new Date(checkoutTime);
    const diffMs = checkout - checkin;
    const diffHours = diffMs / (1000 * 60 * 60);
    return Math.round(diffHours * 100) / 100; // Round to 2 decimal places
}

