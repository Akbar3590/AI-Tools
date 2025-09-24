// PDF to Excel Converter Application
class PDFToExcelConverter {
    constructor() {
        this.currentPDF = null;
        this.currentPage = 1;
        this.totalPages = 0;
        this.scale = 1.0;
        this.selectedTexts = [];
        this.isLoading = false;
        
        this.initializeEventListeners();
        this.setupPDFJS();
    }

    setupPDFJS() {
        // Set PDF.js worker
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }

    initializeEventListeners() {
        // File upload
        document.getElementById('pdfFileInput').addEventListener('change', this.handleFileUpload.bind(this));
        
        // Page navigation
        document.getElementById('prevPage').addEventListener('click', this.previousPage.bind(this));
        document.getElementById('nextPage').addEventListener('click', this.nextPage.bind(this));
        
        // Zoom controls
        document.getElementById('zoomIn').addEventListener('click', () => this.zoom(1.2));
        document.getElementById('zoomOut').addEventListener('click', () => this.zoom(0.8));
        document.getElementById('zoomReset').addEventListener('click', () => this.resetZoom());
        
        // Selection management
        document.getElementById('clearSelections').addEventListener('click', this.clearAllSelections.bind(this));
        document.getElementById('exportToExcel').addEventListener('click', this.exportToExcel.bind(this));
        
        // Text selection in PDF viewer
        document.addEventListener('mouseup', this.handleTextSelection.bind(this));
    }

    async handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Validate file
        if (file.type !== 'application/pdf') {
            this.showAlert('Please select a valid PDF file.', 'danger');
            return;
        }

        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            this.showAlert('File size must be less than 10MB.', 'danger');
            return;
        }

        this.showLoading('Loading PDF...');
        
        try {
            // Load PDF
            const arrayBuffer = await file.arrayBuffer();
            this.currentPDF = await pdfjsLib.getDocument(arrayBuffer).promise;
            this.totalPages = this.currentPDF.numPages;
            
            // Update UI
            this.updateFileInfo(file);
            this.currentPage = 1;
            await this.renderPage(1);
            this.updatePageNavigation();
            this.enableControls();
            
            this.showAlert(`PDF loaded successfully! ${this.totalPages} pages found.`, 'success');
            
        } catch (error) {
            console.error('Error loading PDF:', error);
            this.showAlert('Error loading PDF file. Please try again.', 'danger');
        } finally {
            this.hideLoading();
        }
    }

    async renderPage(pageNum) {
        if (!this.currentPDF) return;

        try {
            const page = await this.currentPDF.getPage(pageNum);
            const viewport = page.getViewport({ scale: this.scale });
            
            // Create canvas
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            canvas.className = 'pdf-canvas';
            canvas.style.zIndex = '1';
            
            // Create page container
            const pageContainer = document.createElement('div');
            pageContainer.className = 'pdf-page fade-in';
            pageContainer.style.width = viewport.width + 'px';
            pageContainer.style.height = viewport.height + 'px';
            pageContainer.style.position = 'relative';
            
            // Add page number
            const pageNumber = document.createElement('div');
            pageNumber.className = 'page-number';
            pageNumber.textContent = `Page ${pageNum}`;
            
            // Clear previous content
            const container = document.getElementById('pdfViewerContainer');
            container.innerHTML = '';
            
            // Create text layer for selection
            const textLayer = document.createElement('div');
            textLayer.className = 'textLayer';
            textLayer.style.width = viewport.width + 'px';
            textLayer.style.height = viewport.height + 'px';
            textLayer.style.setProperty('--scale-factor', this.scale);
            textLayer.style.pointerEvents = 'auto';
            textLayer.style.zIndex = '10';
            
            // Append elements
            pageContainer.appendChild(canvas);
            pageContainer.appendChild(textLayer);
            pageContainer.appendChild(pageNumber);
            container.appendChild(pageContainer);
            
            // Render PDF page
            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };
            
            await page.render(renderContext).promise;
            
            // Try rendering text layer with PDF.js
            const textContent = await page.getTextContent();
            if (!textContent.items || textContent.items.length === 0) {
                console.warn('No text layer found, performing OCR for page ' + pageNum);
                this.showAlert('No selectable text found. Performing OCR to extract text.', 'info');
                await this.renderOCRTextLayer(page, textLayer, viewport);
            } else {
                console.log(`Text layer rendered for page ${pageNum} with ${textContent.items.length} text items`);
                pdfjsLib.renderTextLayer({
                    textContentSource: textContent,
                    container: textLayer,
                    viewport: viewport,
                    textDivs: [],
                    enhanceTextSelection: true
                });
            }
            
            this.currentPage = pageNum;
            
        } catch (error) {
            console.error('Error rendering page:', error);
            this.showAlert('Error rendering PDF page: ' + error.message, 'danger');
            // Fallback: Create an empty text layer to avoid breaking the UI
            const textLayer = document.querySelector('.textLayer');
            if (textLayer) textLayer.innerHTML = '<div style="color: red;">Error: Unable to render text layer.</div>';
        }
    }

    async renderOCRTextLayer(page, textLayer, viewport) {
        try {
            this.showLoading('Performing OCR on page ' + this.currentPage + '...');
            
            // Render page as image for OCR
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            
            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };
            
            await page.render(renderContext).promise;
            
            // Perform OCR using Tesseract.js
            const { data } = await Tesseract.recognize(canvas.toDataURL(), 'eng', {
                logger: m => console.log('OCR progress:', m),
                workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@4.0.2/dist/worker.min.js' // Explicit worker path
            }).catch(err => {
                throw new Error('OCR failed: ' + err.message);
            });
            
            console.log(`OCR completed for page ${this.currentPage} with ${data.words.length} words`);
            
            // Clear previous text layer content
            textLayer.innerHTML = '';
            
            // Create selectable text layer from OCR results
            if (data.words && data.words.length > 0) {
                data.words.forEach(word => {
                    const textDiv = document.createElement('div');
                    textDiv.textContent = word.text;
                    textDiv.style.position = 'absolute';
                    textDiv.style.left = `${word.bbox.x0 * this.scale}px`;
                    textDiv.style.top = `${word.bbox.y0 * this.scale}px`;
                    textDiv.style.width = `${(word.bbox.x1 - word.bbox.x0) * this.scale}px`;
                    textDiv.style.height = `${(word.bbox.y1 - word.bbox.y0) * this.scale}px`;
                    textDiv.style.fontSize = `${(word.bbox.y1 - word.bbox.y0) * this.scale}px`;
                    textDiv.style.transform = `scale(${this.scale})`;
                    textDiv.style.transformOrigin = '0 0';
                    textDiv.style.userSelect = 'text';
                    textLayer.appendChild(textDiv);
                });
                this.showAlert(`OCR completed! ${data.words.length} words extracted.`, 'success');
            } else {
                const fallbackText = document.createElement('div');
                fallbackText.textContent = 'No text detected by OCR. The page may contain only images or unreadable content.';
                fallbackText.style.color = 'red';
                fallbackText.style.position = 'absolute';
                fallbackText.style.top = '50%';
                fallbackText.style.left = '50%';
                fallbackText.style.transform = 'translate(-50%, -50%)';
                fallbackText.style.userSelect = 'text';
                textLayer.appendChild(fallbackText);
                console.warn('OCR found no text on page ' + this.currentPage);
                this.showAlert('No text detected by OCR.', 'warning');
            }
            
        } catch (error) {
            console.error('OCR error:', error);
            this.showAlert('Error performing OCR: ' + error.message + '. Text may not be selectable.', 'danger');
            // Fallback: Create a basic text layer with error message
            textLayer.innerHTML = '<div style="color: red; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); user-select: text;">OCR Error: Unable to extract text.</div>';
        } finally {
            this.hideLoading();
        }
    }

    updateFileInfo(file) {
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = this.formatFileSize(file.size);
        document.getElementById('pageCount').textContent = this.totalPages;
        document.getElementById('fileInfo').classList.remove('d-none');
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    updatePageNavigation() {
        document.getElementById('currentPage').textContent = this.currentPage;
        document.getElementById('totalPages').textContent = this.totalPages;
        document.getElementById('prevPage').disabled = this.currentPage <= 1;
        document.getElementById('nextPage').disabled = this.currentPage >= this.totalPages;
        document.getElementById('pageNavigation').classList.remove('d-none');
    }

    enableControls() {
        document.getElementById('zoomIn').disabled = false;
        document.getElementById('zoomOut').disabled = false;
        document.getElementById('zoomReset').disabled = false;
    }

    async previousPage() {
        if (this.currentPage > 1) {
            await this.renderPage(this.currentPage - 1);
            this.updatePageNavigation();
        }
    }

    async nextPage() {
        if (this.currentPage < this.totalPages) {
            await this.renderPage(this.currentPage + 1);
            this.updatePageNavigation();
        }
    }

    async zoom(factor) {
        this.scale *= factor;
        this.scale = Math.max(0.5, Math.min(3.0, this.scale));
        
        await this.renderPage(this.currentPage);
        
        const zoomPercent = Math.round(this.scale * 100);
        document.getElementById('zoomReset').textContent = zoomPercent + '%';
    }

    async resetZoom() {
        this.scale = 1.0;
        await this.renderPage(this.currentPage);
        document.getElementById('zoomReset').textContent = '100%';
    }

    handleTextSelection(event) {
        const selection = window.getSelection();
        if (selection.rangeCount > 0 && selection.toString().trim().length > 0) {
            const selectedText = selection.toString().trim();
            console.log(`Text selection attempt: "${selectedText}"`);
            
            const textLayer = document.querySelector('.textLayer');
            if (textLayer && (textLayer.contains(selection.anchorNode) || textLayer.contains(selection.focusNode))) {
                console.log(`Text selected: "${selectedText}" from page ${this.currentPage}`);
                this.addSelectedText(selectedText);
                setTimeout(() => selection.removeAllRanges(), 100);
            } else {
                console.log('Selection ignored: Not within text layer');
            }
        } else {
            console.log('No valid text selected');
        }
    }

    addSelectedText(text) {
        if (this.selectedTexts.some(item => item.text === text)) {
            this.showAlert('Text already selected!', 'warning');
            return;
        }

        const selectionItem = {
            id: Date.now(),
            text: text,
            page: this.currentPage,
            timestamp: new Date()
        };

        this.selectedTexts.push(selectionItem);
        this.updateSelectedTextsList();
        this.updateSelectionCount();
        
        this.showAlert(`Text selected from page ${this.currentPage}!`, 'success', 2000);
    }

    updateSelectedTextsList() {
        const container = document.getElementById('selectedTextList');
        
        if (this.selectedTexts.length === 0) {
            container.innerHTML = `
                <div class="list-group-item text-muted text-center py-4">
                    <i class="fas fa-mouse-pointer fa-2x mb-2"></i>
                    <p class="mb-0">Select text from PDF to add here</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.selectedTexts.map((item, index) => `
            <div class="list-group-item selected-text-item">
                <div class="d-flex justify-content-between align-items-start">
                    <div class="flex-grow-1">
                        <div class="d-flex justify-content-between align-items-center mb-1">
                            <small class="text-muted">
                                <i class="fas fa-file-alt me-1"></i>
                                Page ${item.page} • Item ${index + 1}
                            </small>
                            <span class="remove-selection" onclick="app.removeSelection(${item.id})" title="Remove">
                                <i class="fas fa-times"></i>
                            </span>
                        </div>
                        <div class="selected-text-content">
                            ${this.escapeHtml(item.text)}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    removeSelection(id) {
        this.selectedTexts = this.selectedTexts.filter(item => item.id !== id);
        this.updateSelectedTextsList();
        this.updateSelectionCount();
    }

    updateSelectionCount() {
        const count = this.selectedTexts.length;
        document.getElementById('selectedCount').textContent = count;
        document.getElementById('clearSelections').disabled = count === 0;
        document.getElementById('exportToExcel').disabled = count === 0;
    }

    clearAllSelections() {
        if (confirm('Are you sure you want to clear all selected text?')) {
            this.selectedTexts = [];
            this.updateSelectedTextsList();
            this.updateSelectionCount();
            this.showAlert('All selections cleared.', 'info');
        }
    }

    async exportToExcel() {
        if (this.selectedTexts.length === 0) {
            this.showAlert('No text selected for export.', 'warning');
            return;
        }

        this.showLoading('Creating Excel file...');

        try {
            const data = [
                ['Sr. No.', 'Page', 'Selected Text', 'Timestamp']
            ];

            this.selectedTexts.forEach((item, index) => {
                data.push([
                    index + 1,
                    item.page,
                    item.text,
                    item.timestamp.toLocaleString()
                ]);
            });

            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.aoa_to_sheet(data);
            
            ws['!cols'] = [
                { width: 10 },
                { width: 10 },
                { width: 50 },
                { width: 20 }
            ];

            const headerStyle = {
                font: { bold: true },
                fill: { fgColor: { rgb: "366092" } },
                alignment: { horizontal: "center" }
            };

            ['A1', 'B1', 'C1', 'D1'].forEach(cell => {
                if (ws[cell]) {
                    ws[cell].s = headerStyle;
                }
            });

            XLSX.utils.book_append_sheet(wb, ws, "Extracted Text");
            
            const filename = `antivirus_keys_${new Date().toISOString().split('T')[0]}.xlsx`;
            XLSX.writeFile(wb, filename);
            
            this.showAlert(`Excel file exported successfully! (${this.selectedTexts.length} items)`, 'success');
            
        } catch (error) {
            console.error('Export error:', error);
            this.showAlert('Error creating Excel file. Please try again.', 'danger');
        } finally {
            this.hideLoading();
        }
    }

    showAlert(message, type, duration = 5000) {
        const alertContainer = document.getElementById('uploadStatus');
        alertContainer.className = `alert alert-${type}`;
        alertContainer.innerHTML = `
            <i class="fas fa-${this.getAlertIcon(type)} me-2"></i>
            ${message}
        `;
        alertContainer.classList.remove('d-none');
        
        if (type === 'success' || type === 'info') {
            setTimeout(() => {
                alertContainer.classList.add('d-none');
            }, duration);
        }
    }

    getAlertIcon(type) {
        const icons = {
            success: 'check-circle',
            danger: 'exclamation-triangle',
            warning: 'exclamation-circle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    showLoading(text = 'Processing...') {
        document.getElementById('loadingText').textContent = text;
        const modal = new bootstrap.Modal(document.getElementById('loadingModal'));
        modal.show();
        this.isLoading = true;
    }

    hideLoading() {
        const modal = bootstrap.Modal.getInstance(document.getElementById('loadingModal'));
        if (modal) {
            modal.hide();
        }
        this.isLoading = false;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.app = new PDFToExcelConverter();
    
    console.log('🔧 PDF to Excel Converter initialized');
    console.log('📁 Upload a PDF file to get started');
    console.log('✨ Select text from the PDF to extract data');
});

// Handle page visibility change
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        console.log('🔄 App paused (tab hidden)');
    } else {
        console.log('▶️ App resumed (tab visible)');
    }
});