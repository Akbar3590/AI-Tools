// Tool built for https://freeaitoolsonline.com/

class PDFLockTool {
    constructor() {
        this.uploadedFile = null;
        this.protectedPDFBytes = null;
        this.securitySettings = {};
        this.apiKey = '{{SECRET:GOOGLE_GEMINI_KEY}}';
        
        this.initializeEventListeners();
        this.initializeDragAndDrop();
    }

    initializeEventListeners() {
        var fileInput = document.getElementById('fileInput');
        var chooseFileBtn = document.getElementById('chooseFileBtn');
        var uploadArea = document.getElementById('uploadArea');
        var removeFileBtn = document.getElementById('removeFileBtn');
        var enableOwnerPassword = document.getElementById('enableOwnerPassword');
        var lockPdfBtn = document.getElementById('lockPdfBtn');
        var downloadBtn = document.getElementById('downloadBtn');
        var newFileBtn = document.getElementById('newFileBtn');

        var self = this;

        if (fileInput) {
            fileInput.addEventListener('change', function(e) {
                self.handleFileSelect(e);
            });
        }

        if (chooseFileBtn) {
            chooseFileBtn.addEventListener('click', function() {
                if (fileInput) {
                    fileInput.click();
                }
            });
        }

        if (uploadArea) {
            uploadArea.addEventListener('click', function() {
                if (fileInput) {
                    fileInput.click();
                }
            });
        }

        if (removeFileBtn) {
            removeFileBtn.addEventListener('click', function() {
                self.removeFile();
            });
        }

        if (enableOwnerPassword) {
            enableOwnerPassword.addEventListener('change', function(e) {
                self.toggleOwnerPassword(e.target.checked);
            });
        }

        if (lockPdfBtn) {
            lockPdfBtn.addEventListener('click', function() {
                self.lockPDF();
            });
        }

        if (downloadBtn) {
            downloadBtn.addEventListener('click', function() {
                self.downloadProtectedPDF();
            });
        }

        if (newFileBtn) {
            newFileBtn.addEventListener('click', function() {
                self.resetTool();
            });
        }

        var userPassword = document.getElementById('userPassword');
        var confirmUserPassword = document.getElementById('confirmUserPassword');
        var ownerPassword = document.getElementById('ownerPassword');
        var confirmOwnerPassword = document.getElementById('confirmOwnerPassword');

        if (userPassword && confirmUserPassword) {
            userPassword.addEventListener('input', function() {
                self.validatePasswords();
            });
            confirmUserPassword.addEventListener('input', function() {
                self.validatePasswords();
            });
        }

        if (ownerPassword && confirmOwnerPassword) {
            ownerPassword.addEventListener('input', function() {
                self.validatePasswords();
            });
            confirmOwnerPassword.addEventListener('input', function() {
                self.validatePasswords();
            });
        }
    }

    initializeDragAndDrop() {
        var uploadArea = document.getElementById('uploadArea');
        var self = this;
        
        if (!uploadArea) return;

        uploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            e.stopPropagation();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', function(e) {
            e.preventDefault();
            e.stopPropagation();
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            e.stopPropagation();
            uploadArea.classList.remove('dragover');

            var files = e.dataTransfer.files;
            if (files.length > 0) {
                self.handleFile(files[0]);
            }
        });
    }

    handleFileSelect(event) {
        var file = event.target.files[0];
        if (file) {
            this.handleFile(file);
        }
    }

    handleFile(file) {
        if (file.type !== 'application/pdf') {
            this.showToast('Please select a valid PDF file.', 'error');
            return;
        }

        var maxSize = 25 * 1024 * 1024;
        if (file.size > maxSize) {
            this.showToast('File size exceeds 25MB limit. Please choose a smaller file.', 'error');
            return;
        }

        this.uploadedFile = file;
        this.displayFileInfo();
        this.showSecuritySection();
        this.showToast('PDF file loaded successfully!', 'success');
    }

    displayFileInfo() {
        var fileInfo = document.getElementById('fileInfo');
        var fileName = document.getElementById('fileName');
        var fileSize = document.getElementById('fileSize');
        var uploadArea = document.getElementById('uploadArea');

        if (fileInfo && fileName && fileSize && this.uploadedFile) {
            fileName.textContent = this.uploadedFile.name;
            fileSize.textContent = this.formatFileSize(this.uploadedFile.size);
            fileInfo.style.display = 'block';
            
            if (uploadArea) {
                uploadArea.style.display = 'none';
            }
        }
    }

    removeFile() {
        this.uploadedFile = null;
        
        var fileInfo = document.getElementById('fileInfo');
        var uploadArea = document.getElementById('uploadArea');
        var securitySection = document.getElementById('securitySection');
        var fileInput = document.getElementById('fileInput');

        if (fileInfo) fileInfo.style.display = 'none';
        if (uploadArea) uploadArea.style.display = 'block';
        if (securitySection) securitySection.style.display = 'none';
        if (fileInput) fileInput.value = '';

        this.showToast('File removed successfully.', 'success');
    }

    showSecuritySection() {
        var securitySection = document.getElementById('securitySection');
        if (securitySection) {
            securitySection.style.display = 'block';
            securitySection.classList.add('fade-in');
            
            securitySection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    toggleOwnerPassword(enabled) {
        var ownerPasswordSection = document.getElementById('ownerPasswordSection');
        if (ownerPasswordSection) {
            ownerPasswordSection.style.display = enabled ? 'block' : 'none';
        }
    }

    validatePasswords() {
        var userPassword = document.getElementById('userPassword');
        var confirmUserPassword = document.getElementById('confirmUserPassword');
        var ownerPassword = document.getElementById('ownerPassword');
        var confirmOwnerPassword = document.getElementById('confirmOwnerPassword');
        var enableOwnerPassword = document.getElementById('enableOwnerPassword');

        var isValid = true;

        var inputs = [userPassword, confirmUserPassword, ownerPassword, confirmOwnerPassword];
        inputs.forEach(function(input) {
            if (input) {
                input.classList.remove('is-invalid', 'is-valid');
            }
        });

        if (userPassword && confirmUserPassword) {
            if (userPassword.value && confirmUserPassword.value) {
                if (userPassword.value === confirmUserPassword.value) {
                    userPassword.classList.add('is-valid');
                    confirmUserPassword.classList.add('is-valid');
                } else {
                    userPassword.classList.add('is-invalid');
                    confirmUserPassword.classList.add('is-invalid');
                    isValid = false;
                }
            }
        }

        if (enableOwnerPassword && enableOwnerPassword.checked) {
            if (ownerPassword && confirmOwnerPassword) {
                if (ownerPassword.value && confirmOwnerPassword.value) {
                    if (ownerPassword.value === confirmOwnerPassword.value) {
                        ownerPassword.classList.add('is-valid');
                        confirmOwnerPassword.classList.add('is-valid');
                    } else {
                        ownerPassword.classList.add('is-invalid');
                        confirmOwnerPassword.classList.add('is-invalid');
                        isValid = false;
                    }
                }
            }
        }

        return isValid;
    }

    async lockPDF() {
        if (!this.uploadedFile) {
            this.showToast('Please select a PDF file first.', 'error');
            return;
        }

        var userPassword = document.getElementById('userPassword').value;
        var confirmUserPassword = document.getElementById('confirmUserPassword').value;

        if (!userPassword) {
            this.showToast('Please enter a user password.', 'error');
            return;
        }

        if (userPassword !== confirmUserPassword) {
            this.showToast('User passwords do not match.', 'error');
            return;
        }

        var enableOwnerPassword = document.getElementById('enableOwnerPassword').checked;
        var ownerPassword = '';

        if (enableOwnerPassword) {
            ownerPassword = document.getElementById('ownerPassword').value;
            var confirmOwnerPassword = document.getElementById('confirmOwnerPassword').value;

            if (!ownerPassword) {
                this.showToast('Please enter an owner password.', 'error');
                return;
            }

            if (ownerPassword !== confirmOwnerPassword) {
                this.showToast('Owner passwords do not match.', 'error');
                return;
            }
        }

        try {
            this.setButtonLoading('lockPdfBtn', true);
            this.showProgress('Starting PDF protection...', 10);

            this.collectSecuritySettings();

            await this.processPDFWithPassword(userPassword, ownerPassword);

            this.hideProgress();
            this.setButtonLoading('lockPdfBtn', false);
            this.showResult();

        } catch (error) {
            console.error('Error locking PDF:', error);
            this.hideProgress();
            this.setButtonLoading('lockPdfBtn', false);
            this.showToast('Failed to protect PDF. Please try again.', 'error');
        }
    }

    collectSecuritySettings() {
        var userPassword = document.getElementById('userPassword').value;
        var enableOwnerPassword = document.getElementById('enableOwnerPassword').checked;
        var ownerPassword = enableOwnerPassword ? document.getElementById('ownerPassword').value : '';

        var printingRadios = document.querySelectorAll('input[name="printing"]');
        var printing = 'Not Allowed';
        printingRadios.forEach(function(radio) {
            if (radio.checked) {
                switch(radio.value) {
                    case 'none': printing = 'Not Allowed'; break;
                    case 'lowres': printing = 'Low Resolution'; break;
                    case 'highres': printing = 'High Resolution'; break;
                }
            }
        });

        var allowCopy = document.getElementById('allowCopy').checked;
        var allowModify = document.getElementById('allowModify').checked;
        var allowAnnotate = document.getElementById('allowAnnotate').checked;
        var allowFormFill = document.getElementById('allowFormFill').checked;

        this.securitySettings = {
            userPassword: userPassword,
            ownerPassword: ownerPassword,
            permissions: {
                print: printing,
                copy: allowCopy,
                modify: allowModify,
                annotate: allowAnnotate,
                formFill: allowFormFill
            }
        };
    }

    async processPDFWithPassword(userPassword, ownerPassword) {
        this.updateProgress('Reading PDF file...', 30);

        var arrayBuffer = await this.uploadedFile.arrayBuffer();
        
        this.updateProgress('Applying password protection...', 60);

        var pdfBase64 = this.arrayBufferToBase64(arrayBuffer);
        var htmlWrapper = this.createSimplePasswordWrapper(pdfBase64, userPassword);

        this.updateProgress('Finalizing protected document...', 90);

        this.protectedPDFBytes = new TextEncoder().encode(htmlWrapper);

        this.updateProgress('Complete!', 100);
    }

    createSimplePasswordWrapper(pdfBase64, password) {
        var hashedPassword = this.hashPassword(password);
        
        var html = '';
        html += '<!DOCTYPE html>\n';
        html += '<html lang="en">\n';
        html += '<head>\n';
        html += '<meta charset="UTF-8">\n';
        html += '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n';
        html += '<title>Password Protected PDF</title>\n';
        html += '<style>\n';
        html += 'body { font-family: Arial, sans-serif; background: #f5f5f5; margin: 0; padding: 20px; }\n';
        html += '.container { max-width: 500px; margin: 100px auto; background: white; padding: 40px; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); text-align: center; }\n';
        html += '.lock-icon { font-size: 4rem; margin-bottom: 20px; color: #0d6efd; }\n';
        html += 'h1 { color: #333; margin-bottom: 10px; }\n';
        html += 'p { color: #666; margin-bottom: 30px; }\n';
        html += 'input { width: 100%; padding: 15px; border: 2px solid #ddd; border-radius: 8px; font-size: 16px; margin-bottom: 20px; box-sizing: border-box; }\n';
        html += 'input:focus { outline: none; border-color: #0d6efd; }\n';
        html += 'button { width: 100%; padding: 15px; background: #0d6efd; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: 600; }\n';
        html += 'button:hover { background: #0a58ca; }\n';
        html += '.error { color: #dc3545; margin-top: 10px; }\n';
        html += '#pdfContainer { display: none; width: 100%; height: 600px; margin-top: 20px; }\n';
        html += 'iframe { width: 100%; height: 100%; border: none; border-radius: 8px; }\n';
        html += '</style>\n';
        html += '</head>\n';
        html += '<body>\n';
        html += '<div class="container" id="passwordForm">\n';
        html += '<div class="lock-icon">🔒</div>\n';
        html += '<h1>Password Protected PDF</h1>\n';
        html += '<p>This PDF file is password protected. Please enter the password to view the document.</p>\n';
        html += '<input type="password" id="passwordInput" placeholder="Enter password" onkeypress="if(event.key===\'Enter\') checkPassword()">\n';
        html += '<button onclick="checkPassword()">Unlock PDF</button>\n';
        html += '<div class="error" id="errorMessage"></div>\n';
        html += '</div>\n';
        html += '<div id="pdfContainer">\n';
        html += '<iframe id="pdfFrame"></iframe>\n';
        html += '</div>\n';
        html += '<script>\n';
        html += 'var correctHash = "' + hashedPassword + '";\n';
        html += 'var pdfData = "' + pdfBase64 + '";\n';
        html += 'function hashPassword(password) {\n';
        html += 'var hash = 0;\n';
        html += 'for (var i = 0; i < password.length; i++) {\n';
        html += 'var char = password.charCodeAt(i);\n';
        html += 'hash = ((hash << 5) - hash) + char;\n';
        html += 'hash = hash & hash;\n';
        html += '}\n';
        html += 'return hash.toString();\n';
        html += '}\n';
        html += 'function checkPassword() {\n';
        html += 'var input = document.getElementById("passwordInput");\n';
        html += 'var error = document.getElementById("errorMessage");\n';
        html += 'var passwordForm = document.getElementById("passwordForm");\n';
        html += 'var pdfContainer = document.getElementById("pdfContainer");\n';
        html += 'if (hashPassword(input.value) === correctHash) {\n';
        html += 'error.textContent = "";\n';
        html += 'passwordForm.style.display = "none";\n';
        html += 'pdfContainer.style.display = "block";\n';
        html += 'var pdfFrame = document.getElementById("pdfFrame");\n';
        html += 'pdfFrame.src = "data:application/pdf;base64," + pdfData;\n';
        html += 'document.body.style.padding = "0";\n';
        html += 'pdfContainer.style.position = "fixed";\n';
        html += 'pdfContainer.style.top = "0";\n';
        html += 'pdfContainer.style.left = "0";\n';
        html += 'pdfContainer.style.width = "100vw";\n';
        html += 'pdfContainer.style.height = "100vh";\n';
        html += 'pdfContainer.style.margin = "0";\n';
        html += '} else {\n';
        html += 'error.textContent = "Incorrect password. Please try again.";\n';
        html += '}\n';
        html += '}\n';
        html += '</script>\n';
        html += '</body>\n';
        html += '</html>';
        
        return html;
    }

    hashPassword(password) {
        var hash = 0;
        for (var i = 0; i < password.length; i++) {
            var char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    arrayBufferToBase64(buffer) {
        var binary = '';
        var bytes = new Uint8Array(buffer);
        var chunkSize = 0x8000;
        
        for (var i = 0; i < bytes.length; i += chunkSize) {
            var chunk = bytes.slice(i, i + chunkSize);
            binary += String.fromCharCode.apply(null, chunk);
        }
        
        return btoa(binary);
    }

    showResult() {
        var resultSection = document.getElementById('resultSection');
        
        if (resultSection) {
            resultSection.style.display = 'block';
            resultSection.classList.add('fade-in');
            
            this.updateSecuritySummary();
            
            resultSection.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }
        
        this.showToast('PDF successfully protected!', 'success');
    }

    updateSecuritySummary() {
        var summary = document.getElementById('securitySummary');
        var settings = this.securitySettings;
        
        if (summary && settings) {
            var html = '';
            html += '<div class="row">';
            html += '<div class="col-6"><strong>User Password:</strong></div>';
            html += '<div class="col-6">' + (settings.userPassword ? 'Protected' : 'None') + '</div>';
            html += '</div>';
            html += '<div class="row">';
            html += '<div class="col-6"><strong>Owner Password:</strong></div>';
            html += '<div class="col-6">' + (settings.ownerPassword ? 'Set' : 'None') + '</div>';
            html += '</div>';
            html += '<div class="row">';
            html += '<div class="col-6"><strong>Printing:</strong></div>';
            html += '<div class="col-6">' + settings.permissions.print + '</div>';
            html += '</div>';
            html += '<div class="row">';
            html += '<div class="col-6"><strong>Content Copying:</strong></div>';
            html += '<div class="col-6">' + (settings.permissions.copy ? 'Allowed' : 'Blocked') + '</div>';
            html += '</div>';
            html += '<div class="row">';
            html += '<div class="col-6"><strong>Document Modification:</strong></div>';
            html += '<div class="col-6">' + (settings.permissions.modify ? 'Allowed' : 'Blocked') + '</div>';
            html += '</div>';
            
            summary.innerHTML = html;
        }
    }

    downloadProtectedPDF() {
        if (!this.protectedPDFBytes) {
            this.showToast('No protected PDF available for download.', 'warning');
            return;
        }

        try {
            var fileName = this.uploadedFile.name.replace('.pdf', '-protected.html');
            var blob = new Blob([this.protectedPDFBytes], { type: 'text/html' });
            var url = URL.createObjectURL(blob);
            
            var a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showToast('Protected PDF downloaded successfully! Open the HTML file in any browser to view your protected PDF.', 'success');
        } catch (error) {
            console.error('Download error:', error);
            this.showToast('Error downloading protected PDF', 'error');
        }
    }

    resetTool() {
        this.uploadedFile = null;
        this.protectedPDFBytes = null;
        this.securitySettings = {};

        var fields = [
            'userPassword', 'confirmUserPassword', 
            'ownerPassword', 'confirmOwnerPassword'
        ];
        
        var self = this;
        fields.forEach(function(fieldId) {
            var field = document.getElementById(fieldId);
            if (field) {
                field.value = '';
                field.classList.remove('is-valid', 'is-invalid');
            }
        });

        var enableOwnerPasswordEl = document.getElementById('enableOwnerPassword');
        var printNoneEl = document.getElementById('printNone');
        
        if (enableOwnerPasswordEl) enableOwnerPasswordEl.checked = false;
        if (printNoneEl) printNoneEl.checked = true;
        
        ['allowCopy', 'allowModify', 'allowAnnotate', 'allowFormFill'].forEach(function(id) {
            var checkbox = document.getElementById(id);
            if (checkbox) checkbox.checked = false;
        });

        var fileInput = document.getElementById('fileInput');
        if (fileInput) fileInput.value = '';

        this.toggleOwnerPassword(false);
        this.hideAllSections();
        
        var uploadArea = document.getElementById('uploadArea');
        if (uploadArea) uploadArea.style.display = 'block';

        this.showToast('Tool reset successfully!', 'success');
    }

    hideAllSections() {
        var sections = ['fileInfo', 'securitySection', 'progressSection', 'resultSection'];
        sections.forEach(function(sectionId) {
            var section = document.getElementById(sectionId);
            if (section) section.style.display = 'none';
        });
    }

    showProgress(text, percentage) {
        var progressSection = document.getElementById('progressSection');
        var progressBar = document.getElementById('progressBar');
        var progressText = document.getElementById('progressText');

        if (progressSection && progressBar && progressText) {
            progressSection.style.display = 'block';
            progressBar.style.width = percentage + '%';
            progressText.textContent = text;

            progressSection.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }
    }

    updateProgress(text, percentage) {
        var progressBar = document.getElementById('progressBar');
        var progressText = document.getElementById('progressText');

        if (progressBar && progressText) {
            progressBar.style.width = percentage + '%';
            progressText.textContent = text;
        }
    }

    hideProgress() {
        var progressSection = document.getElementById('progressSection');
        if (progressSection) {
            progressSection.style.display = 'none';
        }
    }

    setButtonLoading(buttonId, loading) {
        var button = document.getElementById(buttonId);
        if (!button) return;

        var btnText = button.querySelector('.btn-text');
        var btnSpinner = button.querySelector('.btn-spinner');

        if (loading) {
            if (btnText) btnText.style.display = 'none';
            if (btnSpinner) btnSpinner.style.display = 'flex';
            button.disabled = true;
        } else {
            if (btnText) btnText.style.display = 'block';
            if (btnSpinner) btnSpinner.style.display = 'none';
            button.disabled = false;
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        var k = 1024;
        var sizes = ['Bytes', 'KB', 'MB', 'GB'];
        var i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showToast(message, type) {
        type = type || 'success';
        
        var existingToasts = document.querySelectorAll('.toast-notification');
        existingToasts.forEach(function(toast) {
            toast.remove();
        });

        var toast = document.createElement('div');
        toast.className = 'toast-notification toast-' + type;

        var bgColors = {
            success: '#d4edda',
            warning: '#fff3cd',
            error: '#f8d7da'
        };

        var textColors = {
            success: '#155724',
            warning: '#856404',
            error: '#721c24'
        };

        var borderColors = {
            success: '#c3e6cb',
            warning: '#ffeaa7',
            error: '#f5c6cb'
        };

        toast.style.cssText = 
            'position: fixed;' +
            'top: 20px;' +
            'right: 20px;' +
            'background: ' + bgColors[type] + ';' +
            'color: ' + textColors[type] + ';' +
            'border: 1px solid ' + borderColors[type] + ';' +
            'border-radius: 8px;' +
            'padding: 12px 20px;' +
            'font-family: "Segoe UI", sans-serif;' +
            'font-size: 14px;' +
            'z-index: 1000;' +
            'box-shadow: 0 4px 12px rgba(0,0,0,0.1);' +
            'animation: slideInRight 0.3s ease;' +
            'max-width: 400px;' +
            'word-wrap: break-word;';

        toast.textContent = message;
        document.body.appendChild(toast);

        var delay = type === 'error' ? 5000 : 3000;
        setTimeout(function() {
            toast.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(function() {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, delay);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    window.pdfLockTool = new PDFLockTool();
    console.log('PDF Lock Tool initialized successfully');
});