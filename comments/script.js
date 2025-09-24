// Tool built for https://freeaitoolsonline.com/

class CodeCommenter {
    constructor() {
        this.apiKey = 'AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y';
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=apikey';
        this.loadingModal = null;
        this.currentLanguage = 'javascript';
        this.sampleCodes = {
            javascript: `function calculateFibonacci(n) {
    if (n <= 1) return n;
    let a = 0, b = 1;
    for (let i = 2; i <= n; i++) {
        let temp = a + b;
        a = b;
        b = temp;
    }
    return b;
}

const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(num => num * 2);
console.log(doubled);`,
            python: `def quick_sort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quick_sort(left) + middle + quick_sort(right)

data = [64, 34, 25, 12, 22, 11, 90]
sorted_data = quick_sort(data)
print(f"Sorted array: {sorted_data}")`,
            java: `public class BinarySearch {
    public static int binarySearch(int[] arr, int target) {
        int left = 0;
        int right = arr.length - 1;
        
        while (left <= right) {
            int mid = left + (right - left) / 2;
            
            if (arr[mid] == target) {
                return mid;
            }
            
            if (arr[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        
        return -1;
    }
}`,
            cpp: `#include <iostream>
#include <vector>
#include <algorithm>

class Graph {
private:
    int vertices;
    std::vector<std::vector<int>> adjList;

public:
    Graph(int v) : vertices(v) {
        adjList.resize(v);
    }
    
    void addEdge(int u, int v) {
        adjList[u].push_back(v);
        adjList[v].push_back(u);
    }
    
    void dfs(int vertex, std::vector<bool>& visited) {
        visited[vertex] = true;
        std::cout << vertex << " ";
        
        for (int neighbor : adjList[vertex]) {
            if (!visited[neighbor]) {
                dfs(neighbor, visited);
            }
        }
    }
};`
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateCodeStats();
        this.loadSampleCode();
    }

    setupEventListeners() {
        // Code input events
        const codeInput = document.getElementById('codeInput');
        codeInput.addEventListener('input', () => this.updateCodeStats());
        codeInput.addEventListener('paste', () => {
            setTimeout(() => this.updateCodeStats(), 100);
        });

        // Language selection
        const languageSelect = document.getElementById('languageSelect');
        languageSelect.addEventListener('change', (e) => {
            this.currentLanguage = e.target.value;
            this.updateSyntaxHighlighting();
        });

        // Button events
        document.getElementById('generateComments').addEventListener('click', () => this.generateComments());
        document.getElementById('clearCode').addEventListener('click', () => this.clearCode());
        document.getElementById('loadSample').addEventListener('click', () => this.loadSampleCode());
        document.getElementById('copyCode').addEventListener('click', () => this.copyCode());
        document.getElementById('downloadCode').addEventListener('click', () => this.downloadCode());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    updateCodeStats() {
        const codeInput = document.getElementById('codeInput');
        const code = codeInput.value;
        const lines = code.split('\n').length;
        const chars = code.length;

        document.getElementById('lineCount').textContent = `Lines: ${lines}`;
        document.getElementById('charCount').textContent = `Characters: ${chars}`;
    }

    updateOutputStats(code) {
        const lines = code.split('\n').length;
        const chars = code.length;
        const originalCode = document.getElementById('codeInput').value;
        const originalLines = originalCode.split('\n').length;
        const commentsAdded = lines - originalLines;

        document.getElementById('outputLineCount').textContent = `Lines: ${lines}`;
        document.getElementById('outputCharCount').textContent = `Characters: ${chars}`;
        document.getElementById('commentsAdded').textContent = `Comments Added: ${Math.max(0, commentsAdded)}`;
    }

    loadSampleCode() {
        const language = this.currentLanguage;
        const sampleCode = this.sampleCodes[language] || this.sampleCodes.javascript;
        
        document.getElementById('codeInput').value = sampleCode;
        this.updateCodeStats();
        this.showNotification(`Loaded ${language} sample code`, 'success');
    }

    clearCode() {
        document.getElementById('codeInput').value = '';
        this.hideOutput();
        this.updateCodeStats();
        this.showNotification('Code cleared', 'success');
    }

    updateSyntaxHighlighting() {
        const codeOutput = document.getElementById('codeOutput');
        const language = this.getLanguageForPrism(this.currentLanguage);
        codeOutput.className = `language-${language}`;
    }

    getLanguageForPrism(language) {
        const languageMap = {
            'javascript': 'javascript',
            'python': 'python',
            'java': 'java',
            'cpp': 'cpp',
            'csharp': 'csharp',
            'php': 'php',
            'ruby': 'ruby',
            'go': 'go',
            'rust': 'rust',
            'typescript': 'typescript',
            'swift': 'swift',
            'kotlin': 'kotlin'
        };
        return languageMap[language] || 'javascript';
    }

    async generateComments() {
        const codeInput = document.getElementById('codeInput');
        const code = codeInput.value.trim();

        if (!code) {
            this.showNotification('Please enter some code to comment', 'error');
            return;
        }

        if (code.length > 10000) {
            this.showNotification('Code is too long. Please limit to 10,000 characters.', 'error');
            return;
        }

        this.showLoading('Analyzing your code...');

        try {
            const commentedCode = await this.callGeminiAPI(code);
            this.displayCommentedCode(commentedCode);
            this.showNotification('Comments generated successfully!', 'success');
        } catch (error) {
            console.error('Error generating comments:', error);
            this.showNotification('Error generating comments. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async callGeminiAPI(code) {
        const language = this.currentLanguage;
        const commentStyle = document.getElementById('commentStyle').value;
        const commentLevel = document.getElementById('commentLevel').value;
        const includeDocstrings = document.getElementById('includeDocstrings').checked;
        const explainComplexLogic = document.getElementById('explainComplexLogic').checked;

        const prompt = this.buildPrompt(code, language, commentStyle, commentLevel, includeDocstrings, explainComplexLogic);

        const requestBody = {
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature: 0.3,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 8192,
            }
        };

        const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        
        if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            throw new Error('Invalid API response format');
        }

        return data.candidates[0].content.parts[0].text;
    }

    buildPrompt(code, language, commentStyle, commentLevel, includeDocstrings, explainComplexLogic) {
        let prompt = `You are an expert ${language} developer. Add intelligent comments to the following code.

**Requirements:**
- Language: ${language}
- Comment Style: ${commentStyle}
- Comment Level: ${commentLevel}
- Include Function Documentation: ${includeDocstrings ? 'Yes' : 'No'}
- Explain Complex Logic: ${explainComplexLogic ? 'Yes' : 'No'}

**Guidelines:**
1. Use appropriate comment syntax for ${language}
2. Add comments that explain the "why" not just the "what"
3. Include function/method documentation if requested
4. Explain complex algorithms and logic flows
5. Add variable explanations where helpful
6. Maintain code readability and proper formatting
7. Follow ${language} commenting conventions
8. Don't over-comment obvious code

**Comment Style Guidelines:**
- Detailed: Comprehensive explanations with examples
- Concise: Brief but clear explanations
- Beginner-Friendly: Explain concepts for new programmers
- Professional: Technical documentation style
- Inline: Prefer inline comments over block comments
- Block: Prefer block comments over inline comments

**Code to Comment:**
\`\`\`${language}
${code}
\`\`\`

Please return only the commented code without any additional explanation or markdown formatting.`;

        return prompt;
    }

    displayCommentedCode(commentedCode) {
        // Clean up the response (remove markdown formatting if present)
        let cleanCode = commentedCode;
        
        // Remove markdown code blocks
        cleanCode = cleanCode.replace(/```[\w]*\n?/g, '');
        cleanCode = cleanCode.replace(/```/g, '');
        
        // Trim whitespace
        cleanCode = cleanCode.trim();

        // Update the output
        const codeOutput = document.getElementById('codeOutput');
        codeOutput.textContent = cleanCode;

        // Update syntax highlighting
        this.updateSyntaxHighlighting();
        
        // Highlight the code
        if (window.Prism) {
            Prism.highlightElement(codeOutput);
        }

        // Show the output
        this.showOutput();
        
        // Update stats
        this.updateOutputStats(cleanCode);
    }

    showOutput() {
        document.getElementById('outputContainer').classList.add('d-none');
        document.getElementById('codeOutputContainer').classList.remove('d-none');
        document.getElementById('outputFooter').classList.remove('d-none');
        
        // Enable action buttons
        document.getElementById('copyCode').disabled = false;
        document.getElementById('downloadCode').disabled = false;
    }

    hideOutput() {
        document.getElementById('outputContainer').classList.remove('d-none');
        document.getElementById('codeOutputContainer').classList.add('d-none');
        document.getElementById('outputFooter').classList.add('d-none');
        
        // Disable action buttons
        document.getElementById('copyCode').disabled = true;
        document.getElementById('downloadCode').disabled = true;
    }

    async copyCode() {
        const codeOutput = document.getElementById('codeOutput');
        const code = codeOutput.textContent;

        try {
            await navigator.clipboard.writeText(code);
            this.showNotification('Code copied to clipboard!', 'success');
        } catch (error) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = code;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showNotification('Code copied to clipboard!', 'success');
        }
    }

    downloadCode() {
        const codeOutput = document.getElementById('codeOutput');
        const code = codeOutput.textContent;
        const language = this.currentLanguage;
        
        // Get file extension based on language
        const extensions = {
            'javascript': 'js',
            'python': 'py',
            'java': 'java',
            'cpp': 'cpp',
            'csharp': 'cs',
            'php': 'php',
            'ruby': 'rb',
            'go': 'go',
            'rust': 'rs',
            'typescript': 'ts',
            'swift': 'swift',
            'kotlin': 'kt'
        };
        
        const extension = extensions[language] || 'txt';
        const filename = `commented_code.${extension}`;
        
        // Create and download file
        const blob = new Blob([code], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification(`Code downloaded as ${filename}`, 'success');
    }

    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + Enter: Generate comments
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            this.generateComments();
        }
        
        // Ctrl/Cmd + K: Clear code
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            this.clearCode();
        }
        
        // Ctrl/Cmd + L: Load sample
        if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
            e.preventDefault();
            this.loadSampleCode();
        }
        
        // Ctrl/Cmd + C: Copy code (when output is visible)
        if ((e.ctrlKey || e.metaKey) && e.key === 'c' && !document.getElementById('codeOutputContainer').classList.contains('d-none')) {
            if (e.target.id !== 'codeInput') {
                e.preventDefault();
                this.copyCode();
            }
        }
        
        // Ctrl/Cmd + S: Download code
        if ((e.ctrlKey || e.metaKey) && e.key === 's' && !document.getElementById('codeOutputContainer').classList.contains('d-none')) {
            e.preventDefault();
            this.downloadCode();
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
    window.codeCommenter = new CodeCommenter();
});

// Add some utility functions for better UX
window.addEventListener('beforeunload', (e) => {
    const codeInput = document.getElementById('codeInput');
    if (codeInput && codeInput.value.trim() && !document.getElementById('codeOutputContainer').classList.contains('d-none')) {
        // User has unsaved work
        e.preventDefault();
        e.returnValue = '';
    }
});

// Auto-save functionality (optional)
let autoSaveTimer;
document.addEventListener('DOMContentLoaded', () => {
    const codeInput = document.getElementById('codeInput');
    if (codeInput) {
        codeInput.addEventListener('input', () => {
            clearTimeout(autoSaveTimer);
            autoSaveTimer = setTimeout(() => {
                // Auto-save to localStorage
                localStorage.setItem('codeCommenter_draft', codeInput.value);
                localStorage.setItem('codeCommenter_language', document.getElementById('languageSelect').value);
            }, 2000);
        });
        
        // Restore from localStorage on page load
        const savedCode = localStorage.getItem('codeCommenter_draft');
        const savedLanguage = localStorage.getItem('codeCommenter_language');
        
        if (savedCode && savedCode.trim()) {
            codeInput.value = savedCode;
            window.codeCommenter.updateCodeStats();
        }
        
        if (savedLanguage) {
            document.getElementById('languageSelect').value = savedLanguage;
            window.codeCommenter.currentLanguage = savedLanguage;
        }
    }
});

