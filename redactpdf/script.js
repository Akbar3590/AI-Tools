// Tool built for https://freeaitoolsonline.com/

class PDFRedactor {
    constructor() {
        this.pdfDoc = null;
        this.currentPage = 1;
        this.totalPages = 0;
        this.scale = 1.0;
        this.canvas = null;
        this.context = null;
        this.redactionAreas = {};
        this.currentRedactionColor = '#000000';
        this.brushSize = 20;
        this.isDrawing = false;
        this.selectionMode = false;
        this.startX = 0;
        this.startY = 0;
        this.currentRenderTask = null;
        this.loadingModal = null; // Store modal instance
        
        this.init();
    }

    init() {
        this.setupPDFJS();
        this.setupEventListeners();
        this.setupCanvas();
    }

    setupPDFJS() {
        // Set PDF.js worker
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }

    setupEventListeners() {
        // File upload
        const uploadArea = document.getElementById('uploadArea');
        const pdfInput = document.getElementById('pdfInput');
        const changeFileBtn = document.getElementById('changeFile');

        uploadArea.addEventListener('click', () => pdfInput.click());
        uploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
        uploadArea.addEventListener('dragleave', this.handleDragLeave.bind(this));
        uploadArea.addEventListener('drop', this.handleDrop.bind(this));
        
        pdfInput.addEventListener('change', this.handleFileSelect.bind(this));
        changeFileBtn.addEventListener('click', () => pdfInput.click());

        // Redaction tools
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', this.selectColor.bind(this));
        });

        document.getElementById('brushSize').addEventListener('input', (e) => {
            this.brushSize = parseInt(e.target.value);
        });

        document.getElementById('selectMode').addEventListener('click', this.toggleSelectionMode.bind(this));
        document.getElementById('undoRedaction').addEventListener('click', this.undoLastRedaction.bind(this));
        document.getElementById('clearAll').addEventListener('click', this.clearAllRedactions.bind(this));

        // Page navigation
        document.getElementById('prevPage').addEventListener('click', this.previousPage.bind(this));
        document.getElementById('nextPage').addEventListener('click', this.nextPage.bind(this));

        // Zoom controls
        document.getElementById('zoomIn').addEventListener('click', () => this.setZoom(this.scale + 0.25));
        document.getElementById('zoomOut').addEventListener('click', () => this.setZoom(this.scale - 0.25));
        document.getElementById('fitWidth').addEventListener('click', this.fitToWidth.bind(this));
        document.getElementById('actualSize').addEventListener('click', () => this.setZoom(1.0));

        // Download
        document.getElementById('downloadRedacted').addEventListener('click', this.downloadRedactedPDF.bind(this));

        // Keyboard shortcuts
        document.addEventListener('keydown', this.handleKeyboard.bind(this));
    }

    setupCanvas() {
        const viewer = document.getElementById('pdfViewer');
        // Initial canvas will be created in renderCurrentPage
        // This method is kept for compatibility but doesn't create the canvas anymore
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
        if (files.length > 0) {
            this.loadPDF(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.loadPDF(file);
        }
    }

    async loadPDF(file) {
        if (file.type !== 'application/pdf') {
            this.showNotification('Please select a valid PDF file.', 'error');
            return;
        }

        if (file.size > 50 * 1024 * 1024) { // 50MB limit
            this.showNotification('File size exceeds 50MB limit.', 'error');
            return;
        }

        this.showLoading('Processing PDF...');

        try {
            const arrayBuffer = await file.arrayBuffer();
            this.pdfDoc = await pdfjsLib.getDocument(arrayBuffer).promise;
            this.totalPages = this.pdfDoc.numPages;
            this.currentPage = 1;
            
            // Initialize redaction areas for all pages
            this.redactionAreas = {};
            for (let i = 1; i <= this.totalPages; i++) {
                this.redactionAreas[i] = [];
            }

            // Update UI
            this.updateFileInfo(file.name, file.size, this.totalPages);
            this.showUploadPreview();
            this.showMainContent();
            await this.renderCurrentPage(); // Await rendering
            this.updatePageNavigation();

            this.hideLoading();
            this.showNotification('PDF loaded successfully!', 'success');
        } catch (error) {
            console.error('Error loading PDF:', error);
            this.hideLoading();
            this.showNotification('Error loading PDF. Please try again.', 'error');
        }
    }

    updateFileInfo(fileName, fileSize, pageCount) {
        document.getElementById('fileName').textContent = fileName;
        document.getElementById('fileSize').textContent = this.formatFileSize(fileSize);
        document.getElementById('pageCount').textContent = `${pageCount} pages`;
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showUploadPreview() {
        document.getElementById('uploadContent').classList.add('d-none');
        document.getElementById('uploadPreview').classList.remove('d-none');
    }

    showMainContent() {
        document.getElementById('mainContent').style.display = 'block';
    }

    async renderCurrentPage() {
        if (!this.pdfDoc) return;

        try {
            // Cancel any existing render task
            if (this.currentRenderTask) {
                this.currentRenderTask.cancel();
                this.currentRenderTask = null;
            }

            const page = await this.pdfDoc.getPage(this.currentPage);
            const viewport = page.getViewport({ scale: this.scale });

            // Create a new canvas for each render to avoid conflicts
            const newCanvas = document.createElement('canvas');
            newCanvas.className = 'pdf-canvas';
            const newContext = newCanvas.getContext('2d', { willReadFrequently: true });
            
            newCanvas.width = viewport.width;
            newCanvas.height = viewport.height;

            // Render PDF page
            const renderContext = {
                canvasContext: newContext,
                viewport: viewport
            };

            this.currentRenderTask = page.render(renderContext);
            await this.currentRenderTask.promise;
            this.currentRenderTask = null;

            // Replace the old canvas with the new one
            if (this.canvas && this.canvas.parentNode) {
                this.canvas.parentNode.removeChild(this.canvas);
            }
            
            this.canvas = newCanvas;
            this.context = newContext;

            // Setup canvas event listeners on the new canvas
            this.setupCanvasEvents();

            // Render existing redactions
            this.renderRedactions();

            // Update canvas in viewer
            const viewer = document.getElementById('pdfViewer');
            viewer.innerHTML = '';
            viewer.appendChild(this.canvas);

        } catch (error) {
            if (error.name === 'RenderingCancelledException') {
                console.log('Rendering was cancelled');
                return;
            }
            console.error('Error rendering page:', error);
            this.showNotification('Error rendering page. Please try again.', 'error');
        }
    }

    setupCanvasEvents() {
        if (!this.canvas) return;
        
        // Remove any existing event listeners to prevent duplicates
        this.canvas.removeEventListener('mousedown', this.startRedaction);
        this.canvas.removeEventListener('mousemove', this.continueRedaction);
        this.canvas.removeEventListener('mouseup', this.endRedaction);
        this.canvas.removeEventListener('mouseleave', this.endRedaction);
        this.canvas.removeEventListener('touchstart', this.handleTouchStart);
        this.canvas.removeEventListener('touchmove', this.handleTouchMove);
        this.canvas.removeEventListener('touchend', this.handleTouchEnd);

        // Add event listeners
        this.canvas.addEventListener('mousedown', this.startRedaction.bind(this));
        this.canvas.addEventListener('mousemove', this.continueRedaction.bind(this));
        this.canvas.addEventListener('mouseup', this.endRedaction.bind(this));
        this.canvas.addEventListener('mouseleave', this.endRedaction.bind(this));

        // Touch events for mobile
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
        this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
    }

    renderRedactions() {
        const pageRedactions = this.redactionAreas[this.currentPage] || [];
        
        pageRedactions.forEach(redaction => {
            this.context.fillStyle = redaction.color;
            this.context.fillRect(redaction.x, redaction.y, redaction.width, redaction.height);
        });
    }

    selectColor(e) {
        document.querySelectorAll('.color-option').forEach(option => {
            option.classList.remove('active');
        });
        
        e.target.classList.add('active');
        this.redactionColor = e.target.dataset.color;
    }

    toggleSelectionMode() {
        this.selectionMode = !this.selectionMode;
        const button = document.getElementById('selectMode');
        
        if (this.selectionMode) {
            button.classList.remove('btn-outline-primary');
            button.classList.add('btn-primary');
            button.innerHTML = '<i class="bi bi-cursor-fill me-1"></i>Selection Active';
            this.canvas.style.cursor = 'crosshair';
        } else {
            button.classList.remove('btn-primary');
            button.classList.add('btn-outline-primary');
            button.innerHTML = '<i class="bi bi-cursor me-1"></i>Selection Mode';
            this.canvas.style.cursor = 'default';
        }
    }

    startRedaction(e) {
        if (!this.selectionMode) return;
        
        this.isDrawing = true;
        const rect = this.canvas.getBoundingClientRect();
        this.startX = e.clientX - rect.left;
        this.startY = e.clientY - rect.top;
    }

    continueRedaction(e) {
        if (!this.isDrawing || !this.selectionMode) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;
        
        // Save current canvas state
        const imageData = this.context.getImageData(0, 0, this.canvas.width, this.canvas.height);
        
        // Clear and re-render the page
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.context.putImageData(imageData, 0, 0);
        
        // Draw selection rectangle
        this.context.strokeStyle = this.redactionColor;
        this.context.lineWidth = 2;
        this.context.setLineDash([5, 5]);
        this.context.strokeRect(
            this.startX,
            this.startY,
            currentX - this.startX,
            currentY - this.startY
        );
        this.context.setLineDash([]);
    }

    endRedaction(e) {
        if (!this.isDrawing || !this.selectionMode) return;
        
        this.isDrawing = false;
        const rect = this.canvas.getBoundingClientRect();
        const endX = e.clientX - rect.left;
        const endY = e.clientY - rect.top;
        
        const width = endX - this.startX;
        const height = endY - this.startY;
        
        // Only create redaction if area is significant
        if (Math.abs(width) > 5 && Math.abs(height) > 5) {
            const redaction = {
                x: Math.min(this.startX, endX),
                y: Math.min(this.startY, endY),
                width: Math.abs(width),
                height: Math.abs(height),
                color: this.redactionColor
            };
            
            this.redactionAreas[this.currentPage].push(redaction);
            this.renderCurrentPage();
            this.showNotification('Redaction area added!', 'success');
        }
    }

    // Touch event handlers
    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.canvas.dispatchEvent(mouseEvent);
    }

    handleTouchMove(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.canvas.dispatchEvent(mouseEvent);
    }

    handleTouchEnd(e) {
        e.preventDefault();
        const mouseEvent = new MouseEvent('mouseup', {});
        this.canvas.dispatchEvent(mouseEvent);
    }

    undoLastRedaction() {
        const pageRedactions = this.redactionAreas[this.currentPage];
        if (pageRedactions && pageRedactions.length > 0) {
            pageRedactions.pop();
            this.renderCurrentPage();
            this.showNotification('Last redaction removed!', 'success');
        } else {
            this.showNotification('No redactions to undo.', 'error');
        }
    }

    clearAllRedactions() {
        if (confirm('Are you sure you want to clear all redactions on this page?')) {
            this.redactionAreas[this.currentPage] = [];
            this.renderCurrentPage();
            this.showNotification('All redactions cleared!', 'success');
        }
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderCurrentPage();
            this.updatePageNavigation();
        }
    }

    nextPage() {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            this.renderCurrentPage();
            this.updatePageNavigation();
        }
    }

    updatePageNavigation() {
        document.getElementById('currentPage').textContent = this.currentPage;
        document.getElementById('totalPages').textContent = this.totalPages;
        
        document.getElementById('prevPage').disabled = this.currentPage === 1;
        document.getElementById('nextPage').disabled = this.currentPage === this.totalPages;
    }

    setZoom(newScale) {
        if (newScale < 0.25 || newScale > 3.0) return;
        
        this.scale = newScale;
        this.renderCurrentPage();
        this.updateZoomDisplay();
    }

    updateZoomDisplay() {
        document.getElementById('zoomLevel').textContent = Math.round(this.scale * 100) + '%';
    }

    fitToWidth() {
        if (!this.canvas) return;
        
        const viewer = document.getElementById('pdfViewer');
        const availableWidth = viewer.clientWidth - 40; // Account for padding
        const currentWidth = this.canvas.width / this.scale;
        const newScale = availableWidth / currentWidth;
        
        this.setZoom(newScale);
    }

    async downloadRedactedPDF() {
        if (!this.pdfDoc) {
            this.showNotification('No PDF loaded.', 'error');
            return;
        }

        // Check if there are any redactions
        let hasRedactions = false;
        for (let page in this.redactionAreas) {
            if (this.redactionAreas[page].length > 0) {
                hasRedactions = true;
                break;
            }
        }

        if (!hasRedactions) {
            this.showNotification('No redactions found. Please add redaction areas before downloading.', 'error');
            return;
        }

        this.showLoading('Generating redacted PDF...');

        try {
            const { jsPDF } = window.jspdf;
            
            // Get first page to determine PDF dimensions
            const firstPage = await this.pdfDoc.getPage(1);
            const firstViewport = firstPage.getViewport({ scale: 1.0 });
            
            // Calculate PDF dimensions in mm (jsPDF default unit)
            const pdfWidth = (firstViewport.width * 25.4) / 96; // Convert px to mm
            const pdfHeight = (firstViewport.height * 25.4) / 96;
            
            // Create PDF with proper dimensions
            const pdf = new jsPDF({
                orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
                unit: 'mm',
                format: [pdfWidth, pdfHeight]
            });

            for (let pageNum = 1; pageNum <= this.totalPages; pageNum++) {
                const page = await this.pdfDoc.getPage(pageNum);
                const viewport = page.getViewport({ scale: 2.0 }); // Higher resolution for export
                
                // Create a separate canvas for each page export
                const exportCanvas = document.createElement('canvas');
                const exportContext = exportCanvas.getContext('2d', { willReadFrequently: true });
                exportCanvas.width = viewport.width;
                exportCanvas.height = viewport.height;
                
                // Render PDF page onto export canvas
                const renderTask = page.render({
                    canvasContext: exportContext,
                    viewport: viewport
                });
                
                await renderTask.promise;
                
                // Apply redactions to export canvas
                const pageRedactions = this.redactionAreas[pageNum] || [];
                pageRedactions.forEach(redaction => {
                    exportContext.fillStyle = redaction.color;
                    // Scale redaction coordinates from current view to export resolution
                    const scaleX = viewport.width / this.canvas.width;
                    const scaleY = viewport.height / this.canvas.height;
                    
                    exportContext.fillRect(
                        redaction.x * scaleX,
                        redaction.y * scaleY,
                        redaction.width * scaleX,
                        redaction.height * scaleY
                    );
                });
                
                // Convert to image and add to PDF
                const imgData = exportCanvas.toDataURL('image/png');
                
                // Add new page for each page except the first one
                if (pageNum > 1) {
                    pdf.addPage();
                }
                
                // Add image to current page, fitting to page size
                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            }
            
            // Download the PDF
            const fileName = `redacted_document_${new Date().getTime()}.pdf`;
            pdf.save(fileName);
            
            this.hideLoading();
            this.showNotification('Redacted PDF downloaded successfully!', 'success');
        } catch (error) {
            console.error('Error generating PDF:', error);
            this.hideLoading();
            this.showNotification('Error generating redacted PDF. Please try again.', 'error');
        }
    }

    handleKeyboard(e) {
        if (!this.pdfDoc) return;
        
        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                this.previousPage();
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.nextPage();
                break;
            case 'Escape':
                if (this.selectionMode) {
                    this.toggleSelectionMode();
                }
                break;
            case 'z':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.undoLastRedaction();
                }
                break;
            case 's':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.downloadRedactedPDF();
                }
                break;
            case '+':
            case '=':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.setZoom(this.scale + 0.25);
                }
                break;
            case '-':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.setZoom(this.scale - 0.25);
                }
                break;
        }
    }

    showLoading(text = 'Loading...') {
        document.getElementById('loadingText').textContent = text;
        const modalElement = document.getElementById('loadingModal');
        
        // Dispose of existing modal instance if it exists
        const existingModal = bootstrap.Modal.getInstance(modalElement);
        if (existingModal) {
            existingModal.dispose();
        }
        
        // Create new modal instance and show
        this.loadingModal = new bootstrap.Modal(modalElement);
        this.loadingModal.show();
    }

    hideLoading() {
        if (this.loadingModal) {
            this.loadingModal.hide();
            this.loadingModal = null;
        } else {
            // Fallback method
            const modalElement = document.getElementById('loadingModal');
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
            } else {
                // Force hide if no instance exists
                modalElement.style.display = 'none';
                modalElement.classList.remove('show');
                document.body.classList.remove('modal-open');
                
                // Remove backdrop if it exists
                const backdrop = document.querySelector('.modal-backdrop');
                if (backdrop) {
                    backdrop.remove();
                }
            }
        }
    }

    showNotification(message, type = 'success') {
        const toast = document.getElementById('notificationToast');
        const toastMessage = document.getElementById('toastMessage');
        const toastHeader = toast.querySelector('.toast-header');
        
        // Update message
        toastMessage.textContent = message;
        
        // Update icon and style based on type
        const icon = toastHeader.querySelector('i');
        const title = toastHeader.querySelector('strong');
        
        if (type === 'success') {
            icon.className = 'bi bi-check-circle-fill text-success me-2';
            title.textContent = 'Success';
        } else {
            icon.className = 'bi bi-exclamation-triangle-fill text-danger me-2';
            title.textContent = 'Error';
        }
        
        // Show toast
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.pdfRedactor = new PDFRedactor();
});

// Add some utility functions
window.addEventListener('beforeunload', (e) => {
    if (window.pdfRedactor && window.pdfRedactor.pdfDoc) {
        // Check if there are unsaved redactions
        let hasRedactions = false;
        for (let page in window.pdfRedactor.redactionAreas) {
            if (window.pdfRedactor.redactionAreas[page].length > 0) {
                hasRedactions = true;
                break;
            }
        }
        
        if (hasRedactions) {
            e.preventDefault();
            e.returnValue = 'You have unsaved redactions. Are you sure you want to leave?';
        }
    }
});

// Add resize handler for responsive canvas
window.addEventListener('resize', () => {
    if (window.pdfRedactor && window.pdfRedactor.canvas) {
        // Debounce resize events
        clearTimeout(window.resizeTimeout);
        window.resizeTimeout = setTimeout(() => {
            window.pdfRedactor.renderCurrentPage();
        }, 250);
    }
});

// Add visibility change handler
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && window.pdfRedactor && window.pdfRedactor.canvas) {
        // Re-render when tab becomes visible (fixes canvas issues)
        setTimeout(() => {
            window.pdfRedactor.renderCurrentPage();
        }, 100);
    }
});

// Add error handling for PDF.js
window.addEventListener('error', (e) => {
    if (e.message && e.message.includes('PDF')) {
        console.error('PDF.js error:', e);
        if (window.pdfRedactor) {
            window.pdfRedactor.hideLoading();
            window.pdfRedactor.showNotification('PDF processing error. Please try again.', 'error');
        }
    }
});

// Add context menu prevention on canvas (optional)
document.addEventListener('contextmenu', (e) => {
    if (e.target.classList.contains('pdf-canvas')) {
        e.preventDefault();
    }
});

// Add smooth scrolling for better UX
document.documentElement.style.scrollBehavior = 'smooth';

// Add focus management for accessibility
document.addEventListener('keydown', (e) => {
    // Tab navigation enhancement
    if (e.key === 'Tab') {
        const focusableElements = document.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])\n'
        );
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
        }
    }
});

