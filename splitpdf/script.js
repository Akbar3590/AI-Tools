// Tool built for https://freeaitoolsonline.com/

class PDFSplitter {
    constructor() {
        this.currentPDF = null;
        this.currentFile = null;
        this.splitPages = [];
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // File input handling
        const pdfInput = document.getElementById('pdfInput');
        const uploadArea = document.getElementById('uploadArea');
        
        pdfInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Drag and drop functionality
        uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        uploadArea.addEventListener('click', () => pdfInput.click());

        // Split mode radio buttons
        document.querySelectorAll('input[name="splitMode"]').forEach(radio => {
            radio.addEventListener('change', (e) => this.handleSplitModeChange(e));
        });

        // Action buttons
        document.getElementById('splitBtn').addEventListener('click', () => this.splitPDF());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetTool());
        document.getElementById('downloadAllBtn').addEventListener('click', () => this.downloadAllAsZip());
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type === 'application/pdf') {
            this.processFile(files[0]);
        } else {
            this.showError('Please select a valid PDF file.');
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file && file.type === 'application/pdf') {
            this.processFile(file);
        } else {
            this.showError('Please select a valid PDF file.');
        }
    }

    async processFile(file) {
        this.currentFile = file;
        
        try {
            // Show file info
            this.displayFileInfo(file);
            
            // Load PDF
            const arrayBuffer = await file.arrayBuffer();
            this.currentPDF = await PDFLib.PDFDocument.load(arrayBuffer);
            
            // Update page count
            const pageCount = this.currentPDF.getPageCount();
            document.getElementById('pageCount').textContent = `(${pageCount} pages)`;
            
            // Update range input max values
            document.getElementById('startPage').max = pageCount;
            document.getElementById('endPage').max = pageCount;
            document.getElementById('endPage').placeholder = pageCount.toString();
            
            // Show split options and action buttons
            document.getElementById('splitOptions').style.display = 'block';
            document.getElementById('actionButtons').style.display = 'block';
            
            // Add fade-in animation
            document.getElementById('splitOptions').classList.add('fade-in');
            document.getElementById('actionButtons').classList.add('fade-in');
            
        } catch (error) {
            console.error('Error processing PDF:', error);
            this.showError('Failed to process PDF file. Please ensure it\'s a valid PDF.');
        }
    }

    displayFileInfo(file) {
        const fileName = document.getElementById('fileName');
        const fileSize = document.getElementById('fileSize');
        const fileInfo = document.getElementById('fileInfo');
        
        fileName.textContent = file.name;
        fileSize.textContent = `(${this.formatFileSize(file.size)})`;
        
        fileInfo.classList.remove('d-none');
        fileInfo.classList.add('fade-in');
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    handleSplitModeChange(e) {
        const rangeInputs = document.getElementById('rangeInputs');
        if (e.target.value === 'range') {
            rangeInputs.classList.remove('d-none');
            rangeInputs.classList.add('slide-up');
        } else {
            rangeInputs.classList.add('d-none');
        }
    }

    async splitPDF() {
        if (!this.currentPDF) {
            this.showError('Please select a PDF file first.');
            return;
        }

        const splitBtn = document.getElementById('splitBtn');
        const btnText = splitBtn.querySelector('.btn-text');
        const spinner = splitBtn.querySelector('.spinner-border');
        
        // Show loading state
        splitBtn.disabled = true;
        btnText.textContent = 'Processing...';
        spinner.classList.remove('d-none');
        
        // Show progress section
        document.getElementById('progressSection').style.display = 'block';
        document.getElementById('progressSection').classList.add('fade-in');
        
        try {
            const splitMode = document.querySelector('input[name="splitMode"]:checked').value;
            const totalPages = this.currentPDF.getPageCount();
            
            let pagesToSplit = [];
            
            if (splitMode === 'all') {
                // Split all pages
                pagesToSplit = Array.from({length: totalPages}, (_, i) => i);
            } else {
                // Split specific range
                const startPage = parseInt(document.getElementById('startPage').value) || 1;
                const endPage = parseInt(document.getElementById('endPage').value) || totalPages;
                
                if (startPage < 1 || startPage > totalPages || endPage < startPage || endPage > totalPages) {
                    throw new Error('Invalid page range specified.');
                }
                
                pagesToSplit = Array.from({length: endPage - startPage + 1}, (_, i) => startPage - 1 + i);
            }
            
            this.splitPages = [];
            
            for (let i = 0; i < pagesToSplit.length; i++) {
                const pageIndex = pagesToSplit[i];
                
                // Update progress
                const progress = ((i + 1) / pagesToSplit.length) * 100;
                this.updateProgress(progress, `Processing page ${pageIndex + 1}...`);
                
                // Create new PDF with single page
                const newPdf = await PDFLib.PDFDocument.create();
                const [copiedPage] = await newPdf.copyPages(this.currentPDF, [pageIndex]);
                newPdf.addPage(copiedPage);
                
                // Generate PDF bytes
                const pdfBytes = await newPdf.save();
                
                // Store split page info
                this.splitPages.push({
                    pageNumber: pageIndex + 1,
                    fileName: `${this.getBaseFileName()}_page_${pageIndex + 1}.pdf`,
                    data: pdfBytes
                });
                
                // Small delay to allow UI updates
                await new Promise(resolve => setTimeout(resolve, 10));
            }
            
            // Complete progress
            this.updateProgress(100, 'PDF split completed successfully!');
            
            // Show results
            setTimeout(() => {
                this.showResults();
            }, 500);
            
        } catch (error) {
            console.error('Error splitting PDF:', error);
            this.showError(error.message || 'Failed to split PDF. Please try again.');
        } finally {
            // Reset button state
            splitBtn.disabled = false;
            btnText.textContent = 'Split PDF';
            spinner.classList.add('d-none');
        }
    }

    updateProgress(percentage, text) {
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        
        progressBar.style.width = `${percentage}%`;
        progressBar.setAttribute('aria-valuenow', percentage);
        progressText.textContent = text;
    }

    showResults() {
        // Hide progress section
        document.getElementById('progressSection').style.display = 'none';
        
        // Show results section
        const resultsSection = document.getElementById('resultsSection');
        resultsSection.style.display = 'block';
        resultsSection.classList.add('fade-in');
        
        // Generate download links
        this.generateDownloadLinks();
    }

    generateDownloadLinks() {
        const downloadLinks = document.getElementById('downloadLinks');
        downloadLinks.innerHTML = '';
        
        this.splitPages.forEach((page, index) => {
            const link = document.createElement('a');
            link.href = '#';
            link.className = 'download-link';
            link.innerHTML = `
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                    <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
                </svg>
                <span>${page.fileName}</span>
                <small class="ms-auto text-muted">${this.formatFileSize(page.data.length)}</small>
            `;
            
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.downloadFile(page.data, page.fileName);
            });
            
            downloadLinks.appendChild(link);
        });
    }

    async downloadAllAsZip() {
        if (this.splitPages.length === 0) return;
        
        const downloadAllBtn = document.getElementById('downloadAllBtn');
        downloadAllBtn.disabled = true;
        downloadAllBtn.innerHTML = `
            <span class="spinner-border spinner-border-sm me-2" role="status"></span>
            Creating ZIP...
        `;
        
        try {
            const zip = new JSZip();
            
            // Add all PDF files to ZIP
            this.splitPages.forEach(page => {
                zip.file(page.fileName, page.data);
            });
            
            // Generate ZIP file
            const zipBlob = await zip.generateAsync({type: 'blob'});
            const zipFileName = `${this.getBaseFileName()}_split_pages.zip`;
            
            // Download ZIP file
            this.downloadFile(zipBlob, zipFileName);
            
        } catch (error) {
            console.error('Error creating ZIP:', error);
            this.showError('Failed to create ZIP file.');
        } finally {
            downloadAllBtn.disabled = false;
            downloadAllBtn.innerHTML = 'Download All as ZIP';
        }
    }

    downloadFile(data, fileName) {
        const blob = new Blob([data], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        // Clean up the URL object
        setTimeout(() => URL.revokeObjectURL(url), 100);
    }

    getBaseFileName() {
        if (!this.currentFile) return 'document';
        return this.currentFile.name.replace(/\.pdf$/i, '');
    }

    resetTool() {
        // Reset all state
        this.currentPDF = null;
        this.currentFile = null;
        this.splitPages = [];
        
        // Reset form
        document.getElementById('pdfInput').value = '';
        document.getElementById('startPage').value = '';
        document.getElementById('endPage').value = '';
        document.querySelector('input[value="all"]').checked = true;
        
        // Hide sections
        document.getElementById('fileInfo').classList.add('d-none');
        document.getElementById('splitOptions').style.display = 'none';
        document.getElementById('actionButtons').style.display = 'none';
        document.getElementById('progressSection').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('rangeInputs').classList.add('d-none');
        
        // Reset progress
        this.updateProgress(0, 'Preparing to split PDF...');
        
        // Remove any error messages
        this.clearError();
    }

    showError(message) {
        // Remove existing error alerts
        this.clearError();
        
        // Create error alert
        const alert = document.createElement('div');
        alert.className = 'alert alert-danger alert-dismissible fade show mt-3';
        alert.innerHTML = `
            <svg width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
                <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
            </svg>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        // Insert after the header
        const header = document.querySelector('header');
        header.insertAdjacentElement('afterend', alert);
        
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }

    clearError() {
        const existingAlerts = document.querySelectorAll('.alert-danger');
        existingAlerts.forEach(alert => alert.remove());
    }
}

// Initialize the PDF Splitter when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PDFSplitter();
});

// Add some utility functions for better UX
document.addEventListener('DOMContentLoaded', () => {
    // Add smooth scrolling for better UX
    const smoothScroll = (target) => {
        target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };

    // Auto-scroll to results when they appear
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                const target = mutation.target;
                if (target.id === 'resultsSection' && target.style.display === 'block') {
                    setTimeout(() => smoothScroll(target), 300);
                }
            }
        });
    });

    const resultsSection = document.getElementById('resultsSection');
    if (resultsSection) {
        observer.observe(resultsSection, { attributes: true });
    }

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + R to reset
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
            e.preventDefault();
            const resetBtn = document.getElementById('resetBtn');
            if (resetBtn.style.display !== 'none') {
                resetBtn.click();
            }
        }
        
        // Enter to split when split button is visible
        if (e.key === 'Enter') {
            const splitBtn = document.getElementById('splitBtn');
            if (splitBtn.style.display !== 'none' && !splitBtn.disabled) {
                splitBtn.click();
            }
        }
    });
});

