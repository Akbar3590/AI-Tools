// Tool built for https://freeaitoolsonline.com/
// Podcast Video Summary Tool JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const generateBtn = document.getElementById('generateBtn');
    const copyBtn = document.getElementById('copyBtn');
    const loader = document.getElementById('loader');
    const resultsSection = document.getElementById('resultsSection');
    const summaryResults = document.getElementById('summaryResults');
    
    // Form elements
    const transcriptText = document.getElementById('transcriptText');
    const summaryLength = document.getElementById('summaryLength');
    const summaryFocus = document.getElementById('summaryFocus');
    const additionalInstructions = document.getElementById('additionalInstructions');

    // API configuration
    const API_KEY = 'AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y';
    const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

    // Event listeners
    generateBtn.addEventListener('click', generateSummary);
    copyBtn.addEventListener('click', copySummary);

    // Generate summary function
    async function generateSummary() {
        // Validate input based on active method
        if (!validateInput()) {
            return;
        }

        // Show loader and hide previous results
        showLoader();
        hideResults();

        try {
            // Get transcript content
            const contentToSummarize = transcriptText.value.trim();

            if (!contentToSummarize) {
                throw new Error('No content to summarize');
            }

            // Prepare the prompt for AI
            const prompt = createSummaryPrompt(contentToSummarize);
            
            // Make API call to Google Gemini
            const response = await fetch(`${API_URL}?key=${API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 2048,
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`API request failed: ${response.status}`);
            }

            const data = await response.json();
            
            // Process and display results
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                const generatedText = data.candidates[0].content.parts[0].text;
                displaySummary(generatedText);
            } else {
                throw new Error('No summary generated');
            }

        } catch (error) {
            console.error('Error generating summary:', error);
            showError('Failed to generate summary. Please try again.');
        } finally {
            hideLoader();
        }
    }

    // Validate input
    function validateInput() {
        if (!transcriptText.value.trim()) {
            showError('Please enter transcript text to summarize.');
            transcriptText.focus();
            return false;
        }
        if (transcriptText.value.trim().length < 100) {
            showError('Please enter at least 100 characters of content to summarize.');
            transcriptText.focus();
            return false;
        }
        return true;
    }

    // Create summary prompt for AI
    function createSummaryPrompt(content) {
        const length = getSummaryLengthDescription(summaryLength.value);
        const focus = getSummaryFocusDescription(summaryFocus.value);
        const instructions = additionalInstructions.value.trim();

        let prompt = `Please create a comprehensive summary of the following podcast/video content:

CONTENT TO SUMMARIZE:
${content}

SUMMARY REQUIREMENTS:
- Length: ${length}
- Focus: ${focus}`;

        if (instructions) {
            prompt += `\n- Additional Instructions: ${instructions}`;
        }

        prompt += `\n\nPlease structure your summary with clear sections and provide:
1. Main Topic/Theme
2. Key Points and Insights
3. Important Details
4. Actionable Takeaways (if applicable)
5. Conclusion/Final Thoughts

Make the summary well-organized, easy to read, and capture the most important information from the content.`;

        return prompt;
    }

    // Get summary length description
    function getSummaryLengthDescription(length) {
        const descriptions = {
            'brief': 'Brief summary in 2-3 paragraphs, focusing on the most essential points',
            'detailed': 'Detailed summary in 5-7 paragraphs, covering main points and supporting details',
            'comprehensive': 'Comprehensive summary in 10+ paragraphs, including all important details and nuances'
        };
        return descriptions[length] || descriptions['detailed'];
    }

    // Get summary focus description
    function getSummaryFocusDescription(focus) {
        const descriptions = {
            'general': 'General overview covering all aspects of the content',
            'key-points': 'Focus on key points, main arguments, and central themes',
            'actionable': 'Emphasize actionable insights, practical advice, and implementable strategies',
            'educational': 'Highlight educational content, learning points, and knowledge transfer',
            'business': 'Focus on business insights, strategies, and professional applications',
            'technical': 'Emphasize technical details, methodologies, and specific implementations'
        };
        return descriptions[focus] || descriptions['general'];
    }

    // Display summary results
    function displaySummary(generatedText) {
        // Parse and format the summary
        const formattedSummary = formatSummary(generatedText);
        summaryResults.innerHTML = formattedSummary;
        showResults();
    }

    // Format summary with proper HTML structure
    function formatSummary(text) {
        // Split by common section indicators
        const sections = text.split(/(?:\d+\.|##|###|\*\*[^*]+\*\*)/);
        let formattedHtml = '';
        
        // Look for section headers and content
        const lines = text.split('\n');
        let currentSection = '';
        let currentContent = '';
        
        lines.forEach(line => {
            line = line.trim();
            if (!line) return;
            
            // Check if line is a header (contains numbers, asterisks, or is all caps)
            if (line.match(/^\d+\./) || line.match(/^\*\*.*\*\*/) || line.match(/^[A-Z\s/:]+$/) && line.length < 50) {
                // Save previous section
                if (currentSection && currentContent) {
                    formattedHtml += `<div class="summary-section">
                        <h4>${currentSection}</h4>
                        <div>${currentContent}</div>
                    </div>`;
                }
                
                // Start new section
                currentSection = line.replace(/^\d+\.\s*/, '').replace(/\*\*/g, '').trim();
                currentContent = '';
            } else {
                // Add to current content
                if (currentContent) currentContent += '<br><br>';
                currentContent += line;
            }
        });
        
        // Add final section
        if (currentSection && currentContent) {
            formattedHtml += `<div class="summary-section">
                <h4>${currentSection}</h4>
                <div>${currentContent}</div>
            </div>`;
        }
        
        // If no sections found, display as single block
        if (!formattedHtml) {
            formattedHtml = `<div class="summary-section">
                <h4>Summary</h4>
                <div>${text.replace(/\n/g, '<br><br>')}</div>
            </div>`;
        }
        
        return formattedHtml;
    }

    // Copy summary to clipboard
    async function copySummary() {
        try {
            const summaryContent = summaryResults.innerText;
            await navigator.clipboard.writeText(summaryContent);
            showSuccess('Summary copied to clipboard!');
        } catch (error) {
            console.error('Failed to copy to clipboard:', error);
            showError('Failed to copy to clipboard. Please try selecting and copying manually.');
        }
    }

    // Utility functions
    function showLoader() {
        loader.classList.remove('d-none');
        generateBtn.disabled = true;
        generateBtn.textContent = 'Generating Summary...';
    }

    function hideLoader() {
        loader.classList.add('d-none');
        generateBtn.disabled = false;
        generateBtn.textContent = 'Generate Summary';
    }

    function showResults() {
        resultsSection.classList.remove('d-none');
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function hideResults() {
        resultsSection.classList.add('d-none');
    }

    function showError(message) {
        // Remove any existing messages
        removeMessages();
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        const inputSection = document.querySelector('.input-section');
        inputSection.appendChild(errorDiv);
        
        // Remove error message after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    function showSuccess(message) {
        // Remove any existing messages
        removeMessages();
        
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.textContent = message;
        
        const resultsSection = document.querySelector('.results-section');
        resultsSection.appendChild(successDiv);
        
        // Remove success message after 3 seconds
        setTimeout(() => {
            successDiv.remove();
        }, 3000);
    }

    function removeMessages() {
        const existingMessages = document.querySelectorAll('.error-message, .success-message');
        existingMessages.forEach(msg => msg.remove());
    }

    // Form validation on input
    transcriptText.addEventListener('input', function() {
        if (this.value.trim()) {
            this.classList.remove('is-invalid');
        }
    });
});
