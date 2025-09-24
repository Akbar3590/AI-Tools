// Tool built for https://freeaitoolsonline.com/

// Global variables
let pdfDoc = null;
let currentPage = 1;
let totalPages = 0;
let canvas = null;
let ctx = null;
/*let cropData = {
    x: 50,
    y: 50,
    width: 200,
    height: 200
};*/
let isDragging = false;
let isResizing = false;
let dragStart = { x: 0, y: 0 };
let resizeHandle = null;
let originalPdfFile = null;

// Initialize PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// DOM elements
const fileInput = document.getElementById('pdfFileInput');
const pdfPreviewSection = document.getElementById('pdfPreviewSection');
const downloadSection = document.getElementById('downloadSection');
const canvas_element = document.getElementById('pdfCanvas');
const cropOverlay = document.getElementById('cropOverlay');
const currentPageSpan = document.getElementById('currentPage');
const totalPagesSpan = document.getElementById('totalPages');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const applyToAllPagesCheckbox = document.getElementById('applyToAllPages');
const cropPdfBtn = document.getElementById('cropPdfBtn');
const resetCropBtn = document.getElementById('resetCropBtn');
const downloadBtn = document.getElementById('downloadBtn');

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    canvas = canvas_element;
    ctx = canvas.getContext('2d');
    
    // File input change
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    const uploadBox = document.querySelector('.upload-box');
    uploadBox.addEventListener('dragover', handleDragOver);
    uploadBox.addEventListener('drop', handleDrop);
    uploadBox.addEventListener('click', () => fileInput.click());
    
    // Page navigation
    prevPageBtn.addEventListener('click', () => changePage(-1));
    nextPageBtn.addEventListener('click', () => changePage(1));
    
    // Crop actions
    cropPdfBtn.addEventListener('click', cropPdf);
    resetCropBtn.addEventListener('click', resetCrop);
    downloadBtn.addEventListener('click', downloadCroppedPdf);
    
    // Crop overlay events
    setupCropOverlayEvents();
});

// File handling functions
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
        loadPdf(file);
    } else {
        alert('Please select a valid PDF file.');
    }
}

function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
}

function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    
    const files = event.dataTransfer.files;
    if (files.length > 0 && files[0].type === 'application/pdf') {
        loadPdf(files[0]);
    } else {
        alert('Please drop a valid PDF file.');
    }
}

// PDF loading and rendering
async function loadPdf(file) {
    try {
        originalPdfFile = file;
        const arrayBuffer = await file.arrayBuffer();
        
        pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        totalPages = pdfDoc.numPages;
        currentPage = 1;
        
        updatePageInfo();
        await renderPage(currentPage);
        
        pdfPreviewSection.classList.remove('d-none');
        resetCrop();
    } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Error loading PDF file. Please try again.');
    }
}

async function renderPage(pageNum) {
    try {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });
        
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        
        const renderContext = {
            canvasContext: ctx,
            viewport: viewport
        };
        
        await page.render(renderContext).promise;
        
        updateCropOverlay();
    } catch (error) {
        console.error('Error rendering page:', error);
    }
}

// Page navigation
function changePage(delta) {
    const newPage = currentPage + delta;
    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        updatePageInfo();
        renderPage(currentPage);
    }
}

function updatePageInfo() {
    currentPageSpan.textContent = currentPage;
    totalPagesSpan.textContent = totalPages;
    prevPageBtn.disabled = currentPage <= 1;
    nextPageBtn.disabled = currentPage >= totalPages;
}

// Crop overlay setup and events
function setupCropOverlayEvents() {
    // Main overlay drag
    cropOverlay.addEventListener('mousedown', startDrag);
    
    // Handle events
    const handles = cropOverlay.querySelectorAll('.crop-handle');
    handles.forEach(handle => {
        handle.addEventListener('mousedown', startResize);
    });
    
    // Global mouse events
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
}

function startDrag(event) {
    if (event.target.classList.contains('crop-handle')) return;
    
    isDragging = true;
    const rect = canvas.getBoundingClientRect();
    dragStart = {
        x: event.clientX - rect.left - cropData.x,
        y: event.clientY - rect.top - cropData.y
    };
    event.preventDefault();
}

function startResize(event) {
    isResizing = true;
    resizeHandle = event.target.classList[1]; // Get the handle type (e.g., 'crop-handle-nw')
    
    const rect = canvas.getBoundingClientRect();
    dragStart = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
    event.preventDefault();
    event.stopPropagation();
}

function handleMouseMove(event) {
    if (!isDragging && !isResizing) return;
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    
    if (isDragging) {
        // Move the crop area
        cropData.x = Math.max(0, Math.min(mouseX - dragStart.x, canvas.width - cropData.width));
        cropData.y = Math.max(0, Math.min(mouseY - dragStart.y, canvas.height - cropData.height));
    } else if (isResizing) {
        // Resize the crop area based on handle
        const deltaX = mouseX - dragStart.x;
        const deltaY = mouseY - dragStart.y;
        
        switch (resizeHandle) {
            case 'crop-handle-nw':
                resizeFromCorner(deltaX, deltaY, 'nw');
                break;
            case 'crop-handle-ne':
                resizeFromCorner(deltaX, deltaY, 'ne');
                break;
            case 'crop-handle-sw':
                resizeFromCorner(deltaX, deltaY, 'sw');
                break;
            case 'crop-handle-se':
                resizeFromCorner(deltaX, deltaY, 'se');
                break;
            case 'crop-handle-n':
                resizeFromEdge(0, deltaY, 'n');
                break;
            case 'crop-handle-s':
                resizeFromEdge(0, deltaY, 's');
                break;
            case 'crop-handle-w':
                resizeFromEdge(deltaX, 0, 'w');
                break;
            case 'crop-handle-e':
                resizeFromEdge(deltaX, 0, 'e');
                break;
        }
        
        dragStart.x = mouseX;
        dragStart.y = mouseY;
    }
    
    updateCropOverlay();
}

function handleMouseUp() {
    isDragging = false;
    isResizing = false;
    resizeHandle = null;
}

function resizeFromCorner(deltaX, deltaY, corner) {
    const minSize = 50;
    
    switch (corner) {
        case 'nw':
            const newX = Math.max(0, cropData.x + deltaX);
            const newY = Math.max(0, cropData.y + deltaY);
            const newWidth = cropData.width - (newX - cropData.x);
            const newHeight = cropData.height - (newY - cropData.y);
            
            if (newWidth >= minSize && newHeight >= minSize) {
                cropData.x = newX;
                cropData.y = newY;
                cropData.width = newWidth;
                cropData.height = newHeight;
            }
            break;
        case 'ne':
            const newY2 = Math.max(0, cropData.y + deltaY);
            const newWidth2 = Math.min(canvas.width - cropData.x, cropData.width + deltaX);
            const newHeight2 = cropData.height - (newY2 - cropData.y);
            
            if (newWidth2 >= minSize && newHeight2 >= minSize) {
                cropData.y = newY2;
                cropData.width = newWidth2;
                cropData.height = newHeight2;
            }
            break;
        case 'sw':
            const newX3 = Math.max(0, cropData.x + deltaX);
            const newWidth3 = cropData.width - (newX3 - cropData.x);
            const newHeight3 = Math.min(canvas.height - cropData.y, cropData.height + deltaY);
            
            if (newWidth3 >= minSize && newHeight3 >= minSize) {
                cropData.x = newX3;
                cropData.width = newWidth3;
                cropData.height = newHeight3;
            }
            break;
        case 'se':
            const newWidth4 = Math.min(canvas.width - cropData.x, cropData.width + deltaX);
            const newHeight4 = Math.min(canvas.height - cropData.y, cropData.height + deltaY);
            
            if (newWidth4 >= minSize && newHeight4 >= minSize) {
                cropData.width = newWidth4;
                cropData.height = newHeight4;
            }
            break;
    }
}

function resizeFromEdge(deltaX, deltaY, edge) {
    const minSize = 50;
    
    switch (edge) {
        case 'n':
            const newY = Math.max(0, cropData.y + deltaY);
            const newHeight = cropData.height - (newY - cropData.y);
            if (newHeight >= minSize) {
                cropData.y = newY;
                cropData.height = newHeight;
            }
            break;
        case 's':
            const newHeight2 = Math.min(canvas.height - cropData.y, cropData.height + deltaY);
            if (newHeight2 >= minSize) {
                cropData.height = newHeight2;
            }
            break;
        case 'w':
            const newX = Math.max(0, cropData.x + deltaX);
            const newWidth = cropData.width - (newX - cropData.x);
            if (newWidth >= minSize) {
                cropData.x = newX;
                cropData.width = newWidth;
            }
            break;
        case 'e':
            const newWidth2 = Math.min(canvas.width - cropData.x, cropData.width + deltaX);
            if (newWidth2 >= minSize) {
                cropData.width = newWidth2;
            }
            break;
    }
}

// Crop overlay functions
function updateCropOverlay() {
    if (cropData.width > 0 && cropData.height > 0) {
        cropOverlay.style.display = 'block';
        cropOverlay.style.left = cropData.x + 'px';
        cropOverlay.style.top = cropData.y + 'px';
        cropOverlay.style.width = cropData.width + 'px';
        cropOverlay.style.height = cropData.height + 'px';
    } else {
        cropOverlay.style.display = 'none';
    }
}

function resetCrop() {
    if (canvas) {
        cropData = {
            x: 50,
            y: 50,
            width: Math.min(canvas.width - 100, 300),
            height: Math.min(canvas.height - 100, 300)
        };
        updateCropOverlay();
    }
}

// PDF cropping functionality using jsPDF
async function cropPdf() {
    if (!pdfDoc || !originalPdfFile) {
        alert('Please load a PDF file first.');
        return;
    }
    
    try {
        cropPdfBtn.classList.add('loading');
        cropPdfBtn.disabled = true;
        
        // Import jsPDF
        const { jsPDF } = await import('https://cdn.skypack.dev/jspdf@^2.5.1');
        
        const pdf = new jsPDF();
        
        if (applyToAllPagesCheckbox.checked) {
            // Process all pages
            for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
                if (pageNum > 1) pdf.addPage();
                await addCroppedPageToPdf(pdf, pageNum);
            }
        } else {
            // Process current page only
            await addCroppedPageToPdf(pdf, currentPage);
        }
        
        // Generate PDF blob
        const pdfBlob = pdf.output('blob');
        const url = URL.createObjectURL(pdfBlob);
        
        // Store for download
        downloadBtn.setAttribute('data-url', url);
        
        downloadSection.classList.remove('d-none');
        
    } catch (error) {
        console.error('Error cropping PDF:', error);
        alert('Error cropping PDF. Please try again.');
    } finally {
        cropPdfBtn.classList.remove('loading');
        cropPdfBtn.disabled = false;
    }
}

async function addCroppedPageToPdf(pdf, pageNum) {
    try {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });
        
        // Create a temporary canvas for this page
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = viewport.width;
        tempCanvas.height = viewport.height;
        
        // Render the page
        await page.render({
            canvasContext: tempCtx,
            viewport: viewport
        }).promise;
        
        // Create cropped canvas
        const croppedCanvas = document.createElement('canvas');
        const croppedCtx = croppedCanvas.getContext('2d');
        croppedCanvas.width = cropData.width;
        croppedCanvas.height = cropData.height;
        
        // Draw cropped area
        croppedCtx.drawImage(
            tempCanvas,
            cropData.x, cropData.y, cropData.width, cropData.height,
            0, 0, cropData.width, cropData.height
        );
        
        // Add to PDF
        const imgData = croppedCanvas.toDataURL('image/jpeg', 0.95);
        const imgWidth = cropData.width * 0.75; // Convert pixels to points
        const imgHeight = cropData.height * 0.75;
        
        pdf.addImage(imgData, 'JPEG', 10, 10, imgWidth, imgHeight);
        
    } catch (error) {
        console.error('Error processing page:', pageNum, error);
    }
}

function downloadCroppedPdf() {
    const url = downloadBtn.getAttribute('data-url');
    if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.download = 'cropped-pdf.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up
        URL.revokeObjectURL(url);
        downloadBtn.removeAttribute('data-url');
    }
}

// Utility functions
function showError(message) {
    alert(message);
}

function showSuccess(message) {
    console.log('Success:', message);
}

// Handle window resize
window.addEventListener('resize', function() {
    if (canvas && pdfDoc) {
        updateCropOverlay();
    }
});

