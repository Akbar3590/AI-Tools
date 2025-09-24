// Tool built for https://freeaitoolsonline.com/
// PDF Merge Tool - Main JavaScript Functionality

class PDFMergeTool {
    constructor() {
        this.uploadedFiles = [];
        this.apiKey = '{{SECRET:GOOGLE_GEMINI_KEY}}'; // API key for advanced features
        this.maxFileSize = 10 * 1024 * 1024; // 10MB per file
        this.dragCounter = 0;
        
        this.initializeEventListeners();
        this.initializeDragAndDrop();
    }

    initializeEventListeners() {
        // File input change
        document.getElementById('fileInput').addEventListener('change', (e) => {
            this.handleFileSelection(e.target.files);
        });

        // Upload button click
        document.getElementById('uploadBtn').addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });

        // Upload area click
        document.getElementById('uploadArea').addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });

        // Action button event listeners
        document.getElementById('mergeBtn').addEventListener('click', () => {
            this.mergePDFs();
        });

        document.getElementById('previewBtn').addEventListener('click', () => {
            this.previewMergedPDF();
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            this.clearAllFiles();
        });

        document.getElementById('addMoreBtn').addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });

        document.getElementById('downloadBtn').addEventListener('click', () => {
            this.downloadMergedPDF();
        });

        document.getElementById('newMergeBtn').addEventListener('click', () => {
            this.resetTool();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'o':
                        e.preventDefault();
                        document.getElementById('fileInput').click();
                        break;
                    case 'm':
                        e.preventDefault();
                        if (this.uploadedFiles.length > 1) {
                            this.mergePDFs();
                        }
                        break;
                    case 'Delete':
                        e.preventDefault();
                        this.clearAllFiles();
                        break;
                }
            }
        });
    }

    initializeDragAndDrop() {
        const uploadArea = document.getElementById('uploadArea');

        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, this.preventDefaults, false);
            document.body.addEventListener(eventName, this.preventDefaults, false);
        });

        // Highlight drop area when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => {
                this.dragCounter++;
                uploadArea.classList.add('dragover');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => {
                this.dragCounter--;
                if (this.dragCounter <= 0) {
                    uploadArea.classList.remove('dragover');
                    this.dragCounter = 0;
                }
            }, false);
        });

        // Handle dropped files
        uploadArea.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            this.handleFileSelection(files);
        }, false);
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    async handleFileSelection(files) {
        const pdfFiles = Array.from(files).filter(file => 
            file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
        );

        if (pdfFiles.length === 0) {
            this.showToast('Please select only PDF files.', 'warning');
            return;
        }

        // Check file sizes
        const oversizedFiles = pdfFiles.filter(file => file.size > this.maxFileSize);
        if (oversizedFiles.length > 0) {
            this.showToast(`Some files exceed the 10MB limit: ${oversizedFiles.map(f => f.name).join(', ')}`, 'warning');
            return;
        }

        this.showProgress('Processing files...', 0);

        for (let i = 0; i < pdfFiles.length; i++) {
            const file = pdfFiles[i];
            const progress = ((i + 1) / pdfFiles.length) * 100;
            
            this.updateProgress(`Processing ${file.name}...`, progress);
            
            try {
                await this.processPDFFile(file);
            } catch (error) {
                console.error('Error processing file:', error);
                this.showToast(`Error processing ${file.name}: ${error.message}`, 'error');
            }
        }

        this.hideProgress();
        this.updateUI();
        this.updateStatistics();
        
        if (this.uploadedFiles.length > 0) {
            this.showToast(`Successfully added ${pdfFiles.length} PDF file(s)!`, 'success');
        }
    }

    async processPDFFile(file) {
        try {
            // Read the PDF file
            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
            
            // Get PDF information
            const pageCount = pdfDoc.getPageCount();
            const title = pdfDoc.getTitle() || file.name;
            const author = pdfDoc.getAuthor() || 'Unknown';
            const creationDate = pdfDoc.getCreationDate();

            // Create file object
            const pdfFile = {
                id: Date.now() + Math.random(),
                file: file,
                name: file.name,
                size: file.size,
                pageCount: pageCount,
                title: title,
                author: author,
                creationDate: creationDate,
                arrayBuffer: arrayBuffer,
                addedAt: new Date()
            };

            this.uploadedFiles.push(pdfFile);
            
        } catch (error) {
            throw new Error(`Invalid or corrupted PDF file`);
        }
    }

    updateUI() {
        const previewSection = document.getElementById('previewSection');
        const optionsSection = document.getElementById('optionsSection');
        const actionsSection = document.getElementById('actionsSection');

        if (this.uploadedFiles.length > 0) {
            previewSection.style.display = 'block';
            previewSection.classList.add('fade-in');
            
            if (this.uploadedFiles.length > 1) {
                optionsSection.style.display = 'block';
                actionsSection.style.display = 'block';
                optionsSection.classList.add('slide-up');
                actionsSection.classList.add('slide-up');
            }
            
            this.renderPDFList();
        } else {
            previewSection.style.display = 'none';
            optionsSection.style.display = 'none';
            actionsSection.style.display = 'none';
        }
    }

    renderPDFList() {
        const pdfList = document.getElementById('pdfList');
        pdfList.innerHTML = '';

        this.uploadedFiles.forEach((pdfFile, index) => {
            const pdfItem = document.createElement('div');
            pdfItem.className = 'pdf-item';
            pdfItem.draggable = true;
            pdfItem.dataset.index = index;

            pdfItem.innerHTML = `
                <div class="pdf-icon">📄</div>
                <div class="pdf-info">
                    <div class="pdf-name">${this.escapeHtml(pdfFile.name)}</div>
                    <div class="pdf-details">
                        <span>${this.formatFileSize(pdfFile.size)}</span>
                        <span>${pdfFile.pageCount} page${pdfFile.pageCount !== 1 ? 's' : ''}</span>
                        <span>Added: ${pdfFile.addedAt.toLocaleTimeString()}</span>
                    </div>
                </div>
                <div class="pdf-actions">
                    <button class="drag-handle" title="Drag to reorder">⋮⋮</button>
                    <button class="btn-remove" onclick="pdfMergeTool.removePDF(${index})" title="Remove file">×</button>
                </div>
            `;

            // Add drag and drop for reordering
            this.addReorderFunctionality(pdfItem);
            
            pdfList.appendChild(pdfItem);
        });
    }

    addReorderFunctionality(item) {
        item.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', e.target.dataset.index);
            e.target.classList.add('dragging');
        });

        item.addEventListener('dragend', (e) => {
            e.target.classList.remove('dragging');
        });

        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.target.closest('.pdf-item').classList.add('drag-over');
        });

        item.addEventListener('dragleave', (e) => {
            e.target.closest('.pdf-item').classList.remove('drag-over');
        });

        item.addEventListener('drop', (e) => {
            e.preventDefault();
            const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
            const targetIndex = parseInt(e.target.closest('.pdf-item').dataset.index);
            
            if (draggedIndex !== targetIndex) {
                this.reorderPDFs(draggedIndex, targetIndex);
            }
            
            e.target.closest('.pdf-item').classList.remove('drag-over');
        });
    }

    reorderPDFs(fromIndex, toIndex) {
        const movedFile = this.uploadedFiles.splice(fromIndex, 1)[0];
        this.uploadedFiles.splice(toIndex, 0, movedFile);
        
        this.renderPDFList();
        this.updateStatistics();
        this.showToast('PDF files reordered successfully!', 'success');
    }

    removePDF(index) {
        const removedFile = this.uploadedFiles.splice(index, 1)[0];
        this.updateUI();
        this.updateStatistics();
        this.showToast(`Removed ${removedFile.name}`, 'success');
    }

    updateStatistics() {
        const totalFiles = this.uploadedFiles.length;
        const totalPages = this.uploadedFiles.reduce((sum, file) => sum + file.pageCount, 0);
        const totalSize = this.uploadedFiles.reduce((sum, file) => sum + file.size, 0);
        
        document.getElementById('totalFiles').textContent = totalFiles;
        document.getElementById('totalPages').textContent = totalPages;
        document.getElementById('estimatedSize').textContent = this.formatFileSize(totalSize);
        
        const status = totalFiles === 0 ? 'No files' : 
                      totalFiles === 1 ? 'Need more files' : 
                      'Ready to merge';
        document.getElementById('processingStatus').textContent = status;
    }

    async mergePDFs() {
        if (this.uploadedFiles.length < 2) {
            this.showToast('Please add at least 2 PDF files to merge.', 'warning');
            return;
        }

        this.showProgress('Initializing merge...', 0);
        this.setButtonLoading('mergeBtn', true);

        try {
            // Create a new PDF document
            const mergedPdf = await PDFLib.PDFDocument.create();
            
            // Get merge options
            const addBookmarks = document.getElementById('addBookmarks').checked;
            const preserveMetadata = document.getElementById('preserveMetadata').checked;

            // Process each PDF
            for (let i = 0; i < this.uploadedFiles.length; i++) {
                const file = this.uploadedFiles[i];
                const progress = ((i + 1) / this.uploadedFiles.length) * 90; // Reserve 10% for finalization
                
                this.updateProgress(`Merging ${file.name}...`, progress);
                
                try {
                    const pdfDoc = await PDFLib.PDFDocument.load(file.arrayBuffer);
                    const pageIndices = pdfDoc.getPageIndices();
                    
                    // Copy pages
                    const copiedPages = await mergedPdf.copyPages(pdfDoc, pageIndices);
                    
                    // Add bookmark if enabled
                    if (addBookmarks && copiedPages.length > 0) {
                        // Note: PDF-lib doesn't support outline/bookmarks in the free version
                        // This is a placeholder for the feature
                    }
                    
                    copiedPages.forEach((page) => {
                        mergedPdf.addPage(page);
                    });
                    
                } catch (error) {
                    console.error(`Error processing ${file.name}:`, error);
                    this.showToast(`Error processing ${file.name}: ${error.message}`, 'error');
                }
            }

            this.updateProgress('Finalizing merged PDF...', 95);

            // Set metadata if preserving
            if (preserveMetadata && this.uploadedFiles.length > 0) {
                mergedPdf.setTitle(`Merged PDF - ${new Date().toLocaleDateString()}`);
                mergedPdf.setCreator('PDF Merge Tool - freeaitoolsonline.com');
                mergedPdf.setProducer('PDF Merge Tool');
                mergedPdf.setCreationDate(new Date());
                mergedPdf.setModificationDate(new Date());
            }

            // Generate the PDF bytes
            const pdfBytes = await mergedPdf.save();
            
            this.updateProgress('Merge completed!', 100);

            // Store the merged PDF
            this.mergedPDFBytes = pdfBytes;
            this.showResult();
            
        } catch (error) {
            console.error('Merge error:', error);
            this.showToast(`Error merging PDFs: ${error.message}`, 'error');
        } finally {
            this.hideProgress();
            this.setButtonLoading('mergeBtn', false);
        }
    }

    async previewMergedPDF() {
        if (!this.mergedPDFBytes) {
            this.showToast('Please merge the PDFs first before previewing.', 'warning');
            return;
        }

        try {
            // Create blob and URL for preview
            const blob = new Blob([this.mergedPDFBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            
            // Open in new tab/window for preview
            window.open(url, '_blank');
            
            this.showToast('Preview opened in new tab!', 'success');
        } catch (error) {
            console.error('Preview error:', error);
            this.showToast('Error opening preview', 'error');
        }
    }

    downloadMergedPDF() {
        if (!this.mergedPDFBytes) {
            this.showToast('No merged PDF available for download.', 'warning');
            return;
        }

        try {
            const fileName = document.getElementById('mergedFileName').value.trim() || 'merged-document';
            const blob = new Blob([this.mergedPDFBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `${fileName}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            URL.revokeObjectURL(url);
            this.showToast('PDF downloaded successfully!', 'success');
            
        } catch (error) {
            console.error('Download error:', error);
            this.showToast('Error downloading PDF', 'error');
        }
    }

    clearAllFiles() {
        if (this.uploadedFiles.length === 0) {
            this.showToast('No files to clear.', 'warning');
            return;
        }

        this.uploadedFiles = [];
        this.mergedPDFBytes = null;
        this.updateUI();
        this.updateStatistics();
        this.hideResult();
        this.showToast('All files cleared!', 'success');
    }

    resetTool() {
        this.clearAllFiles();
        document.getElementById('mergedFileName').value = 'merged-document';
        document.getElementById('addBookmarks').checked = true;
        document.getElementById('preserveMetadata').checked = true;
    }

    showResult() {
        const resultSection = document.getElementById('resultSection');
        resultSection.style.display = 'block';
        resultSection.classList.add('fade-in');
        
        // Scroll to result
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    hideResult() {
        const resultSection = document.getElementById('resultSection');
        resultSection.style.display = 'none';
    }

    showProgress(text, percentage) {
        const progressSection = document.getElementById('progressSection');
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        
        progressSection.style.display = 'block';
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = text;
        
        progressSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    updateProgress(text, percentage) {
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = text;
    }

    hideProgress() {
        const progressSection = document.getElementById('progressSection');
        progressSection.style.display = 'none';
    }

    setButtonLoading(buttonId, loading) {
        const button = document.getElementById(buttonId);
        const btnText = button.querySelector('.btn-text');
        const btnSpinner = button.querySelector('.btn-spinner');
        
        if (loading) {
            btnText.style.display = 'none';
            btnSpinner.style.display = 'flex';
            button.disabled = true;
        } else {
            btnText.style.display = 'block';
            btnSpinner.style.display = 'none';
            button.disabled = false;
        }
    }

    // Utility Functions
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    showToast(message, type = 'success') {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = `toast-notification toast-${type}`;
        
        const bgColors = {
            success: '#d4edda',
            warning: '#fff3cd',
            error: '#f8d7da'
        };
        
        const textColors = {
            success: '#155724',
            warning: '#856404',
            error: '#721c24'
        };
        
        const borderColors = {
            success: '#c3e6cb',
            warning: '#ffeaa7',
            error: '#f5c6cb'
        };

        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${bgColors[type]};
            color: ${textColors[type]};
            border: 1px solid ${borderColors[type]};
            border-radius: 8px;
            padding: 12px 20px;
            font-family: 'Segoe UI', sans-serif;
            font-size: 14px;
            z-index: 1000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            animation: slideInRight 0.3s ease;
            max-width: 400px;
            word-wrap: break-word;
        `;
        toast.textContent = message;

        // Add animation CSS if not already present
        if (!document.getElementById('toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(toast);

        // Remove toast after delay
        const delay = type === 'error' ? 5000 : 3000;
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, delay);
    }

    // Advanced AI-powered PDF analysis (using API key)
    async analyzePDFsWithAI() {
        // This method could be used for advanced PDF analysis features
        // using the API key when more sophisticated analysis is needed
        
        if (!this.apiKey || this.apiKey === '{{SECRET:GOOGLE_GEMINI_KEY}}') {
            return null; // API key not configured
        }

        // Placeholder for AI-powered features like:
        // - Content analysis
        // - Duplicate detection
        // - Optimal merge order suggestions
        // - Content summarization
        
        return null;
    }
}

// Initialize the PDF Merge Tool when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Tool built for https://freeaitoolsonline.com/
    window.pdfMergeTool = new PDFMergeTool();
    
    // Set initial filename with timestamp
    const now = new Date();
    const timestamp = now.toISOString().split('T')[0];
    document.getElementById('mergedFileName').value = `merged-document-${timestamp}`;
    
    console.log('PDF Merge Tool initialized successfully');
    
    // Show demo message if needed
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('demo') === 'true') {
        setTimeout(() => {
            pdfMergeTool.showToast('Welcome to the PDF Merge Tool! Upload multiple PDF files to get started.', 'success');
        }, 1000);
    }
});