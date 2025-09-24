// Tool built for https://freeaitoolsonline.com/

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const operationRadios = document.querySelectorAll('input[name="operation"]');
    const singleMode = document.getElementById('single-mode');
    const batchMode = document.getElementById('batch-mode');
    const inputUrl = document.getElementById('inputUrl');
    const batchInput = document.getElementById('batchInput');
    const outputUrl = document.getElementById('outputUrl');
    const processBtn = document.getElementById('processBtn');
    const batchProcessBtn = document.getElementById('batchProcessBtn');
    const validateBtn = document.getElementById('validateBtn');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const copyBtn = document.getElementById('copyBtn');
    const copyAllBtn = document.getElementById('copyAllBtn');
    const clearInput = document.getElementById('clearInput');
    const clearBatchBtn = document.getElementById('clearBatchBtn');
    const loader = document.getElementById('loader');
    const resultsSection = document.getElementById('results-section');
    const analysisResults = document.getElementById('analysis-results');
    const analysisContent = document.getElementById('analysis-content');
    const inputLabel = document.getElementById('input-label');
    const processText = document.getElementById('process-text');
    const encodingOptions = document.getElementById('encoding-options');
    
    // Encoding option checkboxes
    const encodeSpaces = document.getElementById('encodeSpaces');
    const encodeSpecial = document.getElementById('encodeSpecial');
    const encodeUnicode = document.getElementById('encodeUnicode');
    
    let currentOperation = 'encode';
    
    // Initialize the tool
    init();
    
    function init() {
        // Set up event listeners
        operationRadios.forEach(radio => {
            radio.addEventListener('change', handleOperationChange);
        });
        
        processBtn.addEventListener('click', handleProcess);
        batchProcessBtn.addEventListener('click', handleBatchProcess);
        validateBtn.addEventListener('click', handleValidate);
        analyzeBtn.addEventListener('click', handleAnalyze);
        copyBtn.addEventListener('click', handleCopy);
        copyAllBtn.addEventListener('click', handleCopyAll);
        clearInput.addEventListener('click', handleClearInput);
        clearBatchBtn.addEventListener('click', handleClearBatch);
        
        // Input validation and real-time feedback
        inputUrl.addEventListener('input', handleInputChange);
        batchInput.addEventListener('input', handleBatchInputChange);
        
        // Keyboard shortcuts
        document.addEventListener('keydown', handleKeyboardShortcuts);
        
        // Initialize with encode mode
        updateUI();
    }
    
    function handleOperationChange(e) {
        currentOperation = e.target.value;
        updateUI();
        clearResults();
    }
    
    function updateUI() {
        const isEncode = currentOperation === 'encode';
        const isDecode = currentOperation === 'decode';
        const isBatch = currentOperation === 'batch';
        
        // Show/hide modes
        singleMode.classList.toggle('d-none', isBatch);
        batchMode.classList.toggle('d-none', !isBatch);
        
        // Update labels and text
        if (isEncode) {
            inputLabel.textContent = 'Enter URL to Encode:';
            processText.textContent = 'Encode URL';
            encodingOptions.classList.remove('d-none');
        } else if (isDecode) {
            inputLabel.textContent = 'Enter URL to Decode:';
            processText.textContent = 'Decode URL';
            encodingOptions.classList.add('d-none');
        }
        
        // Update placeholder
        if (isEncode) {
            inputUrl.placeholder = 'https://example.com/path with spaces?param=value&other=data';
        } else {
            inputUrl.placeholder = 'https://example.com/path%20with%20spaces?param=value&other=data';
        }
    }
    
    function handleProcess() {
        const url = inputUrl.value.trim();
        if (!url) {
            showError('Please enter a URL to process.');
            return;
        }
        
        showLoader();
        
        setTimeout(() => {
            try {
                let result;
                if (currentOperation === 'encode') {
                    result = encodeURL(url);
                } else {
                    result = decodeURL(url);
                }
                
                showResults(result);
                hideLoader();
            } catch (error) {
                showError('Error processing URL: ' + error.message);
                hideLoader();
            }
        }, 500); // Simulate processing time
    }
    
    function handleBatchProcess() {
        const urls = batchInput.value.trim().split('\n').filter(url => url.trim());
        
        if (urls.length === 0) {
            showError('Please enter at least one URL to process.');
            return;
        }
        
        if (urls.length > 50) {
            showError('Maximum 50 URLs allowed for batch processing.');
            return;
        }
        
        showLoader();
        
        setTimeout(() => {
            try {
                const results = urls.map(url => {
                    const trimmedUrl = url.trim();
                    if (currentOperation === 'encode') {
                        return encodeURL(trimmedUrl);
                    } else {
                        return decodeURL(trimmedUrl);
                    }
                });
                
                showResults(results.join('\n'));
                hideLoader();
            } catch (error) {
                showError('Error processing URLs: ' + error.message);
                hideLoader();
            }
        }, 1000); // Simulate processing time for batch
    }
    
    function encodeURL(url) {
        let encoded = url;
        
        if (encodeSpaces.checked) {
            encoded = encoded.replace(/ /g, '%20');
        }
        
        if (encodeSpecial.checked) {
            // Encode special characters but preserve the basic URL structure
            encoded = encoded.replace(/[^A-Za-z0-9\-_.~:/?#[\]@!$&'()*+,;=%]/g, function(char) {
                return encodeURIComponent(char);
            });
        }
        
        if (encodeUnicode.checked) {
            // Encode all non-ASCII characters
            encoded = encoded.replace(/[^\x00-\x7F]/g, function(char) {
                return encodeURIComponent(char);
            });
        }
        
        // If no specific options are selected, use standard encoding
        if (!encodeSpaces.checked && !encodeSpecial.checked && !encodeUnicode.checked) {
            encoded = encodeURIComponent(url);
        }
        
        return encoded;
    }
    
    function decodeURL(url) {
        try {
            return decodeURIComponent(url);
        } catch (error) {
            // If standard decoding fails, try manual decoding
            return url.replace(/%([0-9A-F]{2})/gi, function(match, hex) {
                return String.fromCharCode(parseInt(hex, 16));
            });
        }
    }
    
    function handleValidate() {
        const url = inputUrl.value.trim();
        if (!url) {
            showError('Please enter a URL to validate.');
            return;
        }
        
        showLoader();
        
        setTimeout(() => {
            const validation = validateURL(url);
            showValidationResults(validation);
            hideLoader();
        }, 300);
    }
    
    function validateURL(url) {
        const validation = {
            isValid: false,
            protocol: '',
            domain: '',
            issues: []
        };
        
        try {
            // Try to create a URL object
            const urlObj = new URL(url);
            validation.isValid = true;
            validation.protocol = urlObj.protocol;
            validation.domain = urlObj.hostname;
            
            // Check for common issues
            if (url.includes(' ') && !url.includes('%20')) {
                validation.issues.push('Contains unencoded spaces');
            }
            
            if (url.match(/[^\x00-\x7F]/) && !url.includes('%')) {
                validation.issues.push('Contains unencoded Unicode characters');
            }
            
            if (url.length > 2048) {
                validation.issues.push('URL is very long (over 2048 characters)');
            }
            
        } catch (error) {
            validation.issues.push('Invalid URL format: ' + error.message);
        }
        
        return validation;
    }
    
    function showValidationResults(validation) {
        let message = validation.isValid ? 
            '✅ Valid URL\n' + 
            `Protocol: ${validation.protocol}\n` + 
            `Domain: ${validation.domain}` :
            '❌ Invalid URL';
            
        if (validation.issues.length > 0) {
            message += '\n\nIssues found:\n' + validation.issues.map(issue => '• ' + issue).join('\n');
        }
        
        showResults(message);
    }
    
    function handleAnalyze() {
        const url = inputUrl.value.trim();
        if (!url) {
            showError('Please enter a URL to analyze.');
            return;
        }
        
        showLoader();
        
        setTimeout(() => {
            const analysis = analyzeURL(url);
            showAnalysisResults(analysis);
            hideLoader();
        }, 500);
    }
    
    function analyzeURL(url) {
        const analysis = {
            length: url.length,
            encodedChars: 0,
            specialChars: 0,
            unicodeChars: 0,
            parameters: 0,
            fragments: 0,
            protocol: '',
            domain: '',
            path: '',
            query: '',
            fragment: ''
        };
        
        try {
            const urlObj = new URL(url);
            analysis.protocol = urlObj.protocol;
            analysis.domain = urlObj.hostname;
            analysis.path = urlObj.pathname;
            analysis.query = urlObj.search;
            analysis.fragment = urlObj.hash;
            
            // Count parameters
            analysis.parameters = urlObj.searchParams.size;
            
            // Count fragments
            analysis.fragments = urlObj.hash ? 1 : 0;
            
        } catch (error) {
            // If URL parsing fails, do basic analysis
            analysis.protocol = url.split(':')[0] || 'unknown';
        }
        
        // Count encoded characters
        analysis.encodedChars = (url.match(/%[0-9A-F]{2}/gi) || []).length;
        
        // Count special characters
        analysis.specialChars = (url.match(/[^A-Za-z0-9\-_.~:/?#[\]@!$&'()*+,;=]/g) || []).length;
        
        // Count Unicode characters
        analysis.unicodeChars = (url.match(/[^\x00-\x7F]/g) || []).length;
        
        return analysis;
    }
    
    function showAnalysisResults(analysis) {
        analysisContent.innerHTML = `
            <div class="col-md-6">
                <div class="analysis-item">
                    <div class="analysis-label">URL Length</div>
                    <div class="analysis-value">${analysis.length} characters</div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="analysis-item">
                    <div class="analysis-label">Protocol</div>
                    <div class="analysis-value">${analysis.protocol || 'Not detected'}</div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="analysis-item">
                    <div class="analysis-label">Domain</div>
                    <div class="analysis-value">${analysis.domain || 'Not detected'}</div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="analysis-item">
                    <div class="analysis-label">Parameters</div>
                    <div class="analysis-value">${analysis.parameters}</div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="analysis-item">
                    <div class="analysis-label">Encoded Characters</div>
                    <div class="analysis-value">${analysis.encodedChars}</div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="analysis-item">
                    <div class="analysis-label">Special Characters</div>
                    <div class="analysis-value">${analysis.specialChars}</div>
                </div>
            </div>
        `;
        
        analysisResults.classList.remove('d-none');
        analysisResults.classList.add('fade-in');
        
        // Also show the URL in results
        showResults(inputUrl.value);
    }
    
    function showResults(result) {
        outputUrl.value = result;
        resultsSection.classList.remove('d-none');
        resultsSection.classList.add('slide-up');
        
        // Add success state to output
        outputUrl.classList.add('success-state');
        setTimeout(() => {
            outputUrl.classList.remove('success-state');
        }, 2000);
    }
    
    function showError(message) {
        // Create a temporary error display
        const errorDiv = document.createElement('div');
        errorDiv.className = 'alert alert-danger alert-dismissible fade show mt-3';
        errorDiv.innerHTML = `
            <i class="bi bi-exclamation-triangle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        // Insert after the tool card
        const toolCard = document.querySelector('.tool-card');
        toolCard.parentNode.insertBefore(errorDiv, toolCard.nextSibling);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }
    
    function showLoader() {
        loader.classList.remove('d-none');
        processBtn.disabled = true;
        batchProcessBtn.disabled = true;
    }
    
    function hideLoader() {
        loader.classList.add('d-none');
        processBtn.disabled = false;
        batchProcessBtn.disabled = false;
    }
    
    function clearResults() {
        resultsSection.classList.add('d-none');
        analysisResults.classList.add('d-none');
        outputUrl.value = '';
    }
    
    function handleCopy() {
        if (outputUrl.value) {
            copyToClipboard(outputUrl.value);
            showCopySuccess(copyBtn);
        }
    }
    
    function handleCopyAll() {
        if (outputUrl.value) {
            copyToClipboard(outputUrl.value);
            showCopySuccess(copyAllBtn);
        }
    }
    
    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            // Success handled by showCopySuccess
        }).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        });
    }
    
    function showCopySuccess(button) {
        const originalText = button.innerHTML;
        const originalClass = button.className;
        
        button.innerHTML = '<i class="bi bi-check me-1"></i>Copied!';
        button.classList.add('copy-success');
        
        setTimeout(() => {
            button.innerHTML = originalText;
            button.className = originalClass;
        }, 2000);
    }
    
    function handleClearInput() {
        inputUrl.value = '';
        clearResults();
        inputUrl.focus();
    }
    
    function handleClearBatch() {
        batchInput.value = '';
        clearResults();
        batchInput.focus();
    }
    
    function handleInputChange() {
        // Real-time validation feedback
        const url = inputUrl.value.trim();
        if (url && url.length > 10) {
            inputUrl.classList.remove('error-state');
            inputUrl.classList.add('success-state');
        } else {
            inputUrl.classList.remove('success-state', 'error-state');
        }
    }
    
    function handleBatchInputChange() {
        const urls = batchInput.value.trim().split('\n').filter(url => url.trim());
        const urlCount = urls.length;
        
        // Update placeholder with count
        if (urlCount > 0) {
            batchInput.setAttribute('data-count', `${urlCount} URLs entered`);
        } else {
            batchInput.removeAttribute('data-count');
        }
        
        // Validate count
        if (urlCount > 50) {
            batchInput.classList.add('error-state');
        } else {
            batchInput.classList.remove('error-state');
        }
    }
    
    function handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + Enter to process
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            if (currentOperation === 'batch') {
                handleBatchProcess();
            } else {
                handleProcess();
            }
        }
        
        // Ctrl/Cmd + K to clear
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            if (currentOperation === 'batch') {
                handleClearBatch();
            } else {
                handleClearInput();
            }
        }
        
        // Ctrl/Cmd + C to copy (when results are visible)
        if ((e.ctrlKey || e.metaKey) && e.key === 'c' && !resultsSection.classList.contains('d-none')) {
            if (document.activeElement !== outputUrl) {
                e.preventDefault();
                handleCopy();
            }
        }
    }
    
    // Utility function to show success messages
    function showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'alert alert-success alert-dismissible fade show mt-3';
        successDiv.innerHTML = `
            <i class="bi bi-check-circle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        const toolCard = document.querySelector('.tool-card');
        toolCard.parentNode.insertBefore(successDiv, toolCard.nextSibling);
        
        setTimeout(() => {
            if (successDiv.parentNode) {
                successDiv.remove();
            }
        }, 3000);
    }
    
    // Add some example URLs for demonstration
    function loadExample() {
        const examples = {
            encode: 'https://example.com/search?q=hello world&category=web development',
            decode: 'https://example.com/search?q=hello%20world&category=web%20development'
        };
        
        inputUrl.value = examples[currentOperation] || examples.encode;
        handleInputChange();
    }
    
    // Add example button functionality (if needed)
    const exampleBtn = document.createElement('button');
    exampleBtn.className = 'btn btn-outline-info btn-sm mt-2';
    exampleBtn.innerHTML = '<i class="bi bi-lightbulb me-1"></i>Load Example';
    exampleBtn.addEventListener('click', loadExample);
    
    // Insert example button after the input help text
    const urlHelp = document.getElementById('urlHelp');
    if (urlHelp) {
        urlHelp.parentNode.insertBefore(exampleBtn, urlHelp.nextSibling);
    }
    
    // Performance optimization: Debounce input validation
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Apply debouncing to input handlers
    const debouncedInputChange = debounce(handleInputChange, 300);
    const debouncedBatchInputChange = debounce(handleBatchInputChange, 300);
    
    inputUrl.removeEventListener('input', handleInputChange);
    batchInput.removeEventListener('input', handleBatchInputChange);
    inputUrl.addEventListener('input', debouncedInputChange);
    batchInput.addEventListener('input', debouncedBatchInputChange);
});

