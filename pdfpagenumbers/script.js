// Tool built for https://freeaitoolsonline.com/

class PDFPageNumberAdder {
    constructor() {
        this.currentFile = null;
        this.processedPDF = null;
        this.pdfDoc = null;
        this.totalPages = 0;
        
        this.initializeElements();
        this.bindEvents();
        this.loadLibraries();
        this.updatePreview();
    }

    loadLibraries() {
        // Load PDF-lib for PDF manipulation
        if (!window.PDFLib) {
            const script = document.createElement('script');
            script.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
            document.head.appendChild(script);
        }
        
        // Load PDF.js for PDF reading
        if (!window.pdfjsLib) {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
            script.onload = () => {
                window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            };
            document.head.appendChild(script);
        }
    }

    initializeElements() {
        // Get DOM elements
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.fileInfo = document.getElementById('fileInfo');
        this.fileName = document.getElementById('fileName');
        this.fileSize = document.getElementById('fileSize');
        this.removeFileBtn = document.getElementById('removeFile');
        this.pageNumberOptions = document.getElementById('pageNumberOptions');
        this.convertSection = document.getElementById('convertSection');
        this.convertBtn = document.getElementById('convertBtn');
        this.progressSection = document.getElementById('progressSection');
        this.progressBar = document.getElementById('progressBar');
        this.progressText = document.getElementById('progressText');
        this.downloadSection = document.getElementById('downloadSection');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.processAnotherBtn = document.getElementById('processAnotherBtn');
        
        // Page number settings
        this.numberPosition = document.getElementById('numberPosition');
        this.numberFormat = document.getElementById('numberFormat');
        this.fontSize = document.getElementById('fontSize');
        this.fontColor = document.getElementById('fontColor');
        this.startPage = document.getElementById('startPage');
        this.marginX = document.getElementById('marginX');
        this.marginY = document.getElementById('marginY');
        this.previewPageNumber = document.getElementById('previewPageNumber');
    }

    bindEvents() {
        // File upload events
        this.uploadArea.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e.target.files[0]));
        
        // Drag and drop events
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        
        // Button events
        this.removeFileBtn.addEventListener('click', () => this.removeFile());
        this.convertBtn.addEventListener('click', () => this.addPageNumbers());
        this.downloadBtn.addEventListener('click', () => this.downloadFile());
        this.processAnotherBtn.addEventListener('click', () => this.resetTool());
        
        // Preview update events
        this.numberPosition.addEventListener('change', () => this.updatePreview());
        this.numberFormat.addEventListener('change', () => this.updatePreview());
        this.fontSize.addEventListener('change', () => this.updatePreview());
        this.fontColor.addEventListener('change', () => this.updatePreview());
        this.startPage.addEventListener('input', () => this.updatePreview());
        this.marginX.addEventListener('input', () => this.updatePreview());
        this.marginY.addEventListener('input', () => this.updatePreview());
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.handleFileSelect(files[0]);
        }
    }

    async handleFileSelect(file) {
        if (!file) return;
        
        // Validate file type
        if (file.type !== 'application/pdf') {
            this.showError('Please select a valid PDF file.');
            return;
        }
        
        // Validate file size (max 50MB)
        if (file.size > 50 * 1024 * 1024) {
            this.showError('File size must be less than 50MB.');
            return;
        }
        
        this.currentFile = file;
        
        try {
            // Get PDF info
            await this.getPDFInfo();
            this.displayFileInfo();
            this.showPageNumberOptions();
        } catch (error) {
            console.error('Error reading PDF:', error);
            this.showError('Error reading PDF file. Please try a different file.');
        }
    }

    async getPDFInfo() {
        const arrayBuffer = await this.fileToArrayBuffer(this.currentFile);
        const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        this.totalPages = pdf.numPages;
        this.pdfDoc = pdf;
        
        // Update start page max value
        this.startPage.max = this.totalPages;
        if (parseInt(this.startPage.value) > this.totalPages) {
            this.startPage.value = this.totalPages;
        }
    }

    async fileToArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }

    displayFileInfo() {
        this.fileName.textContent = this.currentFile.name;
        this.fileSize.textContent = `${this.formatFileSize(this.currentFile.size)} • ${this.totalPages} pages`;
        
        // Hide upload area and show file info
        this.uploadArea.style.display = 'none';
        this.fileInfo.classList.remove('d-none');
        this.fileInfo.classList.add('fade-in');
    }

    showPageNumberOptions() {
        this.pageNumberOptions.classList.remove('d-none');
        this.pageNumberOptions.classList.add('fade-in');
        this.convertSection.classList.remove('d-none');
        this.convertSection.classList.add('fade-in');
        this.updatePreview();
    }

    updatePreview() {
        const position = this.numberPosition.value;
        const format = this.numberFormat.value;
        const fontSize = this.fontSize.value;
        const fontColor = this.fontColor.value;
        const startPage = parseInt(this.startPage.value) || 1;
        const marginX = parseInt(this.marginX.value) || 20;
        const marginY = parseInt(this.marginY.value) || 20;
        
        // Update preview page number
        const previewNumber = this.formatPageNumber(startPage, format);
        this.previewPageNumber.textContent = previewNumber;
        
        // Update preview styles
        this.previewPageNumber.style.fontSize = `${Math.max(8, fontSize * 0.8)}px`;
        this.previewPageNumber.style.color = fontColor;
        
        // Update position
        this.previewPageNumber.className = `preview-page-number ${position}`;
        
        // Apply custom margins (scaled for preview)
        const scaledMarginX = Math.max(5, marginX * 0.3);
        const scaledMarginY = Math.max(5, marginY * 0.3);
        
        switch (position) {
            case 'bottom-left':
                this.previewPageNumber.style.bottom = `${scaledMarginY}px`;
                this.previewPageNumber.style.left = `${scaledMarginX}px`;
                break;
            case 'bottom-right':
                this.previewPageNumber.style.bottom = `${scaledMarginY}px`;
                this.previewPageNumber.style.right = `${scaledMarginX}px`;
                break;
            case 'bottom-center':
                this.previewPageNumber.style.bottom = `${scaledMarginY}px`;
                break;
            case 'top-left':
                this.previewPageNumber.style.top = `${scaledMarginY}px`;
                this.previewPageNumber.style.left = `${scaledMarginX}px`;
                break;
            case 'top-right':
                this.previewPageNumber.style.top = `${scaledMarginY}px`;
                this.previewPageNumber.style.right = `${scaledMarginX}px`;
                break;
            case 'top-center':
                this.previewPageNumber.style.top = `${scaledMarginY}px`;
                break;
        }
    }

    formatPageNumber(pageNum, format) {
        switch (format) {
            case '1':
                return pageNum.toString();
            case 'i':
                return this.toRomanNumeral(pageNum).toLowerCase();
            case 'I':
                return this.toRomanNumeral(pageNum);
            case 'a':
                return this.toAlphabetic(pageNum).toLowerCase();
            case 'A':
                return this.toAlphabetic(pageNum);
            case 'page-1':
                return `Page ${pageNum}`;
            case '1-of-n':
                return `${pageNum} of ${this.totalPages}`;
            default:
                return pageNum.toString();
        }
    }

    toRomanNumeral(num) {
        const values = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
        const symbols = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
        let result = '';
        
        for (let i = 0; i < values.length; i++) {
            while (num >= values[i]) {
                result += symbols[i];
                num -= values[i];
            }
        }
        return result;
    }

    toAlphabetic(num) {
        let result = '';
        while (num > 0) {
            num--;
            result = String.fromCharCode(65 + (num % 26)) + result;
            num = Math.floor(num / 26);
        }
        return result;
    }

    removeFile() {
        this.currentFile = null;
        this.pdfDoc = null;
        this.totalPages = 0;
        this.fileInput.value = '';
        
        // Reset UI
        this.uploadArea.style.display = 'block';
        this.fileInfo.classList.add('d-none');
        this.pageNumberOptions.classList.add('d-none');
        this.convertSection.classList.add('d-none');
        this.progressSection.classList.add('d-none');
        this.downloadSection.classList.add('d-none');
    }

    async addPageNumbers() {
        if (!this.currentFile) return;
        
        // Check if libraries are loaded
        if (!window.PDFLib || !window.pdfjsLib) {
            this.showError('Required libraries are still loading. Please wait a moment and try again.');
            return;
        }
        
        try {
            this.showProgress();
            this.updateProgress(10, 'Loading PDF document...');
            
            // Read the PDF file
            const arrayBuffer = await this.fileToArrayBuffer(this.currentFile);
            this.updateProgress(30, 'Processing PDF pages...');
            
            // Load PDF with PDF-lib
            const pdfDoc = await window.PDFLib.PDFDocument.load(arrayBuffer);
            const pages = pdfDoc.getPages();
            
            this.updateProgress(50, 'Adding page numbers...');
            
            // Get settings
            const position = this.numberPosition.value;
            const format = this.numberFormat.value;
            const fontSize = parseInt(this.fontSize.value);
            const fontColor = this.hexToRgb(this.fontColor.value);
            const startPage = parseInt(this.startPage.value) || 1;
            const marginX = parseInt(this.marginX.value) || 20;
            const marginY = parseInt(this.marginY.value) || 20;
            
            // Add page numbers to each page
            for (let i = 0; i < pages.length; i++) {
                const page = pages[i];
                const pageNumber = startPage + i;
                const pageNumberText = this.formatPageNumber(pageNumber, format);
                
                // Get page dimensions
                const { width, height } = page.getSize();
                
                // Calculate position
                let x, y;
                switch (position) {
                    case 'bottom-left':
                        x = marginX;
                        y = marginY;
                        break;
                    case 'bottom-right':
                        x = width - marginX - (pageNumberText.length * fontSize * 0.6);
                        y = marginY;
                        break;
                    case 'bottom-center':
                        x = (width - (pageNumberText.length * fontSize * 0.6)) / 2;
                        y = marginY;
                        break;
                    case 'top-left':
                        x = marginX;
                        y = height - marginY - fontSize;
                        break;
                    case 'top-right':
                        x = width - marginX - (pageNumberText.length * fontSize * 0.6);
                        y = height - marginY - fontSize;
                        break;
                    case 'top-center':
                        x = (width - (pageNumberText.length * fontSize * 0.6)) / 2;
                        y = height - marginY - fontSize;
                        break;
                    default:
                        x = (width - (pageNumberText.length * fontSize * 0.6)) / 2;
                        y = marginY;
                }
                
                // Add text to page
                page.drawText(pageNumberText, {
                    x: x,
                    y: y,
                    size: fontSize,
                    color: window.PDFLib.rgb(fontColor.r / 255, fontColor.g / 255, fontColor.b / 255),
                });
                
                // Update progress
                const progress = 50 + ((i + 1) / pages.length) * 40;
                this.updateProgress(progress, `Adding page numbers... (${i + 1}/${pages.length})`);
            }
            
            this.updateProgress(95, 'Finalizing PDF...');
            
            // Save the PDF
            const pdfBytes = await pdfDoc.save();
            this.processedPDF = new Blob([pdfBytes], { type: 'application/pdf' });
            
            this.updateProgress(100, 'Page numbers added successfully!');
            
            setTimeout(() => {
                this.showDownloadSection();
            }, 1000);
            
        } catch (error) {
            console.error('Error adding page numbers:', error);
            this.showError('Failed to add page numbers. Please try again with a different PDF file.');
            this.hideProgress();
        }
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 0, b: 0 };
    }

    downloadFile() {
        if (!this.processedPDF) return;
        
        const fileName = this.currentFile.name.replace('.pdf', '_with_page_numbers.pdf');
        
        const url = URL.createObjectURL(this.processedPDF);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    showProgress() {
        this.convertBtn.classList.add('loading');
        this.convertSection.classList.add('d-none');
        this.progressSection.classList.remove('d-none');
        this.progressSection.classList.add('fade-in');
    }

    hideProgress() {
        this.progressSection.classList.add('d-none');
        this.convertSection.classList.remove('d-none');
        this.convertBtn.classList.remove('loading');
    }

    updateProgress(percentage, text) {
        this.progressBar.style.width = `${percentage}%`;
        this.progressText.textContent = text;
    }

    showDownloadSection() {
        this.progressSection.classList.add('d-none');
        this.downloadSection.classList.remove('d-none');
        this.downloadSection.classList.add('fade-in');
    }

    resetTool() {
        this.removeFile();
        this.processedPDF = null;
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showError(message) {
        // Create and show error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'alert alert-danger alert-dismissible fade show';
        errorDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        // Insert error message at the top of the tool container
        const toolContainer = document.querySelector('.tool-container');
        toolContainer.insertBefore(errorDiv, toolContainer.firstChild);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }
}

// Initialize the page number adder when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PDFPageNumberAdder();
});

// Prevent default drag behaviors on the document
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', (e) => e.preventDefault());

