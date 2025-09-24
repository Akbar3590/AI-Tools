// Tool built for https://freeaitoolsonline.com/

class PDFToPowerPointConverter {
    constructor() {
        this.currentPDF = null;
        this.currentFile = null;
        this.pdfDocument = null;
        this.totalPages = 0;
        this.convertedSlides = [];
        this.presentation = null;
        this.initializeEventListeners();
        this.initializePDFJS();
    }

    initializePDFJS() {
        // Configure PDF.js worker
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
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

        // Conversion mode radio buttons
        document.querySelectorAll('input[name="conversionMode"]').forEach(radio => {
            radio.addEventListener('change', (e) => this.handleConversionModeChange(e));
        });

        // Action buttons
        document.getElementById('convertBtn').addEventListener('click', () => this.convertToPowerPoint());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetTool());
        document.getElementById('downloadBtn').addEventListener('click', () => this.downloadPowerPoint());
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
            
            // Load PDF with PDF.js for rendering and text extraction
            const arrayBuffer = await file.arrayBuffer();
            this.pdfDocument = await pdfjsLib.getDocument(arrayBuffer).promise;
            this.totalPages = this.pdfDocument.numPages;
            
            // Update page count
            document.getElementById('pageCount').textContent = `(${this.totalPages} pages)`;
            
            // Update range input max values
            document.getElementById('startPage').max = this.totalPages;
            document.getElementById('endPage').max = this.totalPages;
            document.getElementById('endPage').placeholder = this.totalPages.toString();
            
            // Show options and preview sections
            document.getElementById('optionsSection').style.display = 'block';
            document.getElementById('optionsSection').classList.add('fade-in');
            
            document.getElementById('previewSection').style.display = 'block';
            document.getElementById('previewSection').classList.add('fade-in');
            
            // Render page thumbnails
            await this.renderPageThumbnails();
            
            // Show action buttons
            document.getElementById('actionButtons').style.display = 'block';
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

    handleConversionModeChange(e) {
        const rangeInputs = document.getElementById('rangeInputs');
        if (e.target.value === 'range') {
            rangeInputs.classList.remove('d-none');
            rangeInputs.classList.add('slide-up');
        } else {
            rangeInputs.classList.add('d-none');
        }
    }

    async renderPageThumbnails() {
        const pagesGrid = document.getElementById('pagesGrid');
        pagesGrid.innerHTML = '';
        
        for (let pageNum = 1; pageNum <= this.totalPages; pageNum++) {
            const pageContainer = this.createPageThumbnailContainer(pageNum);
            pagesGrid.appendChild(pageContainer);
            
            // Render page asynchronously
            this.renderPageThumbnail(pageNum, pageContainer);
        }
    }

    createPageThumbnailContainer(pageNum) {
        const container = document.createElement('div');
        container.className = 'page-thumbnail';
        container.setAttribute('data-page', pageNum);
        
        container.innerHTML = `
            <div class="page-loading">
                <div class="spinner-border spinner-border-sm" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
            </div>
            <div class="page-number">Page ${pageNum}</div>
            <div class="page-conversion-indicator">→</div>
        `;
        
        return container;
    }

    async renderPageThumbnail(pageNum, container) {
        try {
            const page = await this.pdfDocument.getPage(pageNum);
            const scale = 0.5; // Thumbnail scale
            const viewport = page.getViewport({ scale });
            
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            
            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };
            
            await page.render(renderContext).promise;
            
            // Replace loading indicator with canvas
            const loadingDiv = container.querySelector('.page-loading');
            if (loadingDiv) {
                container.removeChild(loadingDiv);
                container.insertBefore(canvas, container.firstChild);
            }
            
        } catch (error) {
            console.error(`Error rendering page ${pageNum}:`, error);
            const loadingDiv = container.querySelector('.page-loading');
            if (loadingDiv) {
                loadingDiv.innerHTML = '<span class="text-danger">Error</span>';
            }
        }
    }

    async convertToPowerPoint() {
        if (!this.pdfDocument) {
            this.showError('Please select a PDF file first.');
            return;
        }

        const convertBtn = document.getElementById('convertBtn');
        const btnText = convertBtn.querySelector('.btn-text');
        const spinner = convertBtn.querySelector('.spinner-border');
        
        // Show loading state
        convertBtn.disabled = true;
        btnText.textContent = 'Converting...';
        spinner.classList.remove('d-none');
        
        // Show progress section
        document.getElementById('progressSection').style.display = 'block';
        document.getElementById('progressSection').classList.add('fade-in');
        
        try {
            // Determine pages to convert
            const conversionMode = document.querySelector('input[name="conversionMode"]:checked').value;
            let pagesToConvert = [];
            
            if (conversionMode === 'all') {
                pagesToConvert = Array.from({length: this.totalPages}, (_, i) => i + 1);
            } else {
                const startPage = parseInt(document.getElementById('startPage').value) || 1;
                const endPage = parseInt(document.getElementById('endPage').value) || this.totalPages;
                
                if (startPage < 1 || startPage > this.totalPages || endPage < startPage || endPage > this.totalPages) {
                    throw new Error('Invalid page range specified.');
                }
                
                pagesToConvert = Array.from({length: endPage - startPage + 1}, (_, i) => startPage + i);
            }
            
            this.updateProgress(10, 'Initializing PowerPoint presentation...');
            
            // Initialize PptxGenJS (try different global names)
            const PptxGen = window.PptxGenJS || window.pptxgen || window.PptxGenJs;
            if (!PptxGen) {
                throw new Error('PptxGenJS library not loaded. Please refresh the page and try again.');
            }
            this.presentation = new PptxGen();
            this.presentation.author = 'PDF to PowerPoint Converter';
            this.presentation.company = 'freeaitoolsonline.com';
            this.presentation.title = this.getBaseFileName();
            
            // Get conversion settings
            const slideLayout = document.getElementById('slideLayout').value;
            const imageQuality = document.getElementById('imageQuality').value;
            
            this.convertedSlides = [];
            
            // Convert each page
            for (let i = 0; i < pagesToConvert.length; i++) {
                const pageNum = pagesToConvert[i];
                const progress = 10 + ((i + 1) / pagesToConvert.length) * 80;
                
                this.updateProgress(progress, `Converting page ${pageNum} of ${this.totalPages}...`);
                
                await this.convertPageToSlide(pageNum, slideLayout, imageQuality);
                
                // Small delay for UI updates
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            
            this.updateProgress(95, 'Finalizing presentation...');
            
            // Small delay before completion
            await new Promise(resolve => setTimeout(resolve, 500));
            
            this.updateProgress(100, 'Conversion completed successfully!');
            
            // Show results
            setTimeout(() => {
                this.showResults();
            }, 500);
            
        } catch (error) {
            console.error('Error converting PDF to PowerPoint:', error);
            this.showError(error.message || 'Failed to convert PDF to PowerPoint. Please try again.');
        } finally {
            // Reset button state
            convertBtn.disabled = false;
            btnText.textContent = 'Convert to PowerPoint';
            spinner.classList.add('d-none');
        }
    }

    async convertPageToSlide(pageNum, slideLayout, imageQuality) {
        try {
            const page = await this.pdfDocument.getPage(pageNum);
            
            // Determine scale based on image quality
            let scale;
            switch (imageQuality) {
                case 'low': scale = 1.0; break;
                case 'medium': scale = 1.5; break;
                case 'high': scale = 2.0; break;
                default: scale = 1.5;
            }
            
            const viewport = page.getViewport({ scale });
            
            // Create canvas for page rendering
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            
            // Render page to canvas
            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };
            
            await page.render(renderContext).promise;
            
            // Convert canvas to image data
            const imageData = canvas.toDataURL('image/png');
            
            // Extract text content
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ').trim();
            
            // Create slide
            const slide = this.presentation.addSlide();
            
            // Apply layout based on settings
            if (slideLayout === 'title-content' && pageText) {
                // Try to extract title from first line or use page number
                const lines = pageText.split('\n').filter(line => line.trim());
                const title = lines.length > 0 ? lines[0].substring(0, 50) + (lines[0].length > 50 ? '...' : '') : `Page ${pageNum}`;
                
                // Add title
                slide.addText(title, {
                    x: 0.5,
                    y: 0.3,
                    w: 9,
                    h: 0.8,
                    fontSize: 24,
                    bold: true,
                    color: '363636'
                });
                
                // Add page image
                slide.addImage({
                    data: imageData,
                    x: 0.5,
                    y: 1.5,
                    w: 9,
                    h: 6,
                    sizing: { type: 'contain', w: 9, h: 6 }
                });
                
                // Add text content if available
                if (pageText && pageText.length > title.length) {
                    const contentText = pageText.substring(title.length).trim();
                    if (contentText) {
                        slide.addText(contentText.substring(0, 500) + (contentText.length > 500 ? '...' : ''), {
                            x: 0.5,
                            y: 8,
                            w: 9,
                            h: 1.5,
                            fontSize: 12,
                            color: '666666',
                            valign: 'top'
                        });
                    }
                }
            } else if (slideLayout === 'content-only') {
                // Add full-size page image
                slide.addImage({
                    data: imageData,
                    x: 0.5,
                    y: 0.5,
                    w: 9,
                    h: 7,
                    sizing: { type: 'contain', w: 9, h: 7 }
                });
                
                // Add text as notes if available
                if (pageText) {
                    slide.addNotes(pageText);
                }
            } else {
                // Blank slide with image
                slide.addImage({
                    data: imageData,
                    x: 0.5,
                    y: 0.5,
                    w: 9,
                    h: 7,
                    sizing: { type: 'contain', w: 9, h: 7 }
                });
            }
            
            this.convertedSlides.push({
                pageNum: pageNum,
                slide: slide,
                text: pageText
            });
            
        } catch (error) {
            console.error(`Error converting page ${pageNum}:`, error);
            // Add a simple slide with error message
            const slide = this.presentation.addSlide();
            slide.addText(`Error converting page ${pageNum}`, {
                x: 1,
                y: 3,
                w: 8,
                h: 2,
                fontSize: 18,
                color: 'FF0000',
                align: 'center',
                valign: 'middle'
            });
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
        
        // Update download info
        const slideCount = this.convertedSlides.length;
        const downloadInfo = document.getElementById('downloadInfo');
        downloadInfo.textContent = `PowerPoint presentation contains ${slideCount} slide${slideCount > 1 ? 's' : ''} converted from PDF pages`;
    }

    async downloadPowerPoint() {
        if (!this.presentation) {
            this.showError('No presentation available for download.');
            return;
        }

        const downloadBtn = document.getElementById('downloadBtn');
        downloadBtn.disabled = true;
        downloadBtn.innerHTML = `
            <span class="spinner-border spinner-border-sm me-2" role="status"></span>
            Generating PowerPoint...
        `;
        
        try {
            const fileName = this.getPowerPointFileName();
            
            // Generate and download the PowerPoint file
            await this.presentation.writeFile({ fileName: fileName });
            
        } catch (error) {
            console.error('Error downloading PowerPoint:', error);
            this.showError('Failed to download PowerPoint file. Please try again.');
        } finally {
            downloadBtn.disabled = false;
            downloadBtn.innerHTML = `
                <svg width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
                    <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                    <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
                </svg>
                Download PowerPoint (PPTX)
            `;
        }
    }

    getBaseFileName() {
        if (!this.currentFile) return 'presentation';
        return this.currentFile.name.replace(/\.pdf$/i, '');
    }

    getPowerPointFileName() {
        const baseName = this.getBaseFileName();
        return `${baseName}_converted.pptx`;
    }

    resetTool() {
        // Reset all state
        this.currentPDF = null;
        this.currentFile = null;
        this.pdfDocument = null;
        this.totalPages = 0;
        this.convertedSlides = [];
        this.presentation = null;
        
        // Reset form
        document.getElementById('pdfInput').value = '';
        document.getElementById('startPage').value = '';
        document.getElementById('endPage').value = '';
        document.querySelector('input[value="all"]').checked = true;
        document.getElementById('slideLayout').value = 'title-content';
        document.getElementById('imageQuality').value = 'high';
        
        // Hide sections
        document.getElementById('fileInfo').classList.add('d-none');
        document.getElementById('optionsSection').style.display = 'none';
        document.getElementById('previewSection').style.display = 'none';
        document.getElementById('actionButtons').style.display = 'none';
        document.getElementById('progressSection').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('rangeInputs').classList.add('d-none');
        
        // Clear pages grid
        document.getElementById('pagesGrid').innerHTML = '';
        
        // Reset progress
        this.updateProgress(0, 'Preparing conversion...');
        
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

// Initialize the PDF to PowerPoint Converter when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PDFToPowerPointConverter();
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
                if (target.id === 'previewSection' && target.style.display === 'block') {
                    setTimeout(() => smoothScroll(target), 300);
                }
            }
        });
    });

    const resultsSection = document.getElementById('resultsSection');
    const previewSection = document.getElementById('previewSection');
    
    if (resultsSection) {
        observer.observe(resultsSection, { attributes: true });
    }
    if (previewSection) {
        observer.observe(previewSection, { attributes: true });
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
        
        // Enter to convert when convert button is visible
        if (e.key === 'Enter') {
            const convertBtn = document.getElementById('convertBtn');
            if (convertBtn.style.display !== 'none' && !convertBtn.disabled) {
                convertBtn.click();
            }
        }
    });
});

