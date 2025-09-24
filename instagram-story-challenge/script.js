// Tool built for https://freeaitoolsonline.com/
// Instagram Story Challenge Creator JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const generateBtn = document.getElementById('generateBtn');
    const copyBtn = document.getElementById('copyBtn');
    const loader = document.getElementById('loader');
    const resultsSection = document.getElementById('resultsSection');
    const challengeResults = document.getElementById('challengeResults');
    
    // Form elements
    const challengeTheme = document.getElementById('challengeTheme');
    const targetAudience = document.getElementById('targetAudience');
    const challengeType = document.getElementById('challengeType');
    const additionalDetails = document.getElementById('additionalDetails');

    // API configuration
    const API_KEY = '{{SECRET:GOOGLE_GEMINI_KEY}}';
    const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

    // Event listeners
    generateBtn.addEventListener('click', generateChallenges);
    copyBtn.addEventListener('click', copyAllChallenges);

    // Generate challenges function
    async function generateChallenges() {
        // Validate required fields
        if (!challengeTheme.value.trim()) {
            showError('Please enter a challenge theme or topic.');
            return;
        }

        if (!targetAudience.value) {
            showError('Please select a target audience.');
            return;
        }

        if (!challengeType.value) {
            showError('Please select a challenge type.');
            return;
        }

        // Show loader and hide previous results
        showLoader();
        hideResults();

        try {
            // Prepare the prompt for AI
            const prompt = createPrompt();
            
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
                        temperature: 0.8,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 1024,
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
                displayResults(generatedText);
            } else {
                throw new Error('No content generated');
            }

        } catch (error) {
            console.error('Error generating challenges:', error);
            showError('Failed to generate challenges. Please try again.');
        } finally {
            hideLoader();
        }
    }

    // Create prompt for AI
    function createPrompt() {
        const theme = challengeTheme.value.trim();
        const audience = getAudienceDescription(targetAudience.value);
        const type = getChallengeTypeDescription(challengeType.value);
        const details = additionalDetails.value.trim();

        let prompt = `Create 4 engaging Instagram story challenge ideas based on the following requirements:

Theme/Topic: ${theme}
Target Audience: ${audience}
Challenge Type: ${type}`;

        if (details) {
            prompt += `\nAdditional Requirements: ${details}`;
        }

        prompt += `\n\nFor each challenge, provide:
1. A catchy title
2. Clear instructions for participants
3. Engagement elements (hashtags, call-to-action, etc.)
4. Tips for maximum participation

Format each challenge clearly and make them creative, engaging, and suitable for Instagram stories. Focus on challenges that will encourage user participation and sharing.`;

        return prompt;
    }

    // Get audience description
    function getAudienceDescription(audience) {
        const descriptions = {
            'teens': 'Teenagers (13-17 years old) - energetic, trend-focused, school-oriented',
            'young-adults': 'Young Adults (18-25 years old) - college students, early career, social media savvy',
            'adults': 'Adults (26-35 years old) - established professionals, family-oriented, lifestyle focused',
            'professionals': 'Professionals (35+ years old) - career-focused, business-oriented, time-conscious',
            'general': 'General audience - diverse age groups and interests'
        };
        return descriptions[audience] || 'General audience';
    }

    // Get challenge type description
    function getChallengeTypeDescription(type) {
        const descriptions = {
            'daily': 'Daily Challenge - something participants can do every day',
            'weekly': 'Weekly Challenge - a longer-term challenge spanning a week',
            'this-or-that': 'This or That - choice-based challenges with two options',
            'question-sticker': 'Question Sticker - challenges using Instagram question stickers',
            'poll': 'Poll Challenge - challenges using Instagram poll features',
            'creative': 'Creative Challenge - artistic or creative expression challenges'
        };
        return descriptions[type] || 'General challenge';
    }

    // Display results
    function displayResults(generatedText) {
        // Parse the generated text and create challenge items
        const challenges = parseGeneratedChallenges(generatedText);
        
        challengeResults.innerHTML = '';
        
        challenges.forEach((challenge, index) => {
            const challengeDiv = document.createElement('div');
            challengeDiv.className = 'challenge-item';
            challengeDiv.innerHTML = `
                <h4 class="challenge-title">Challenge ${index + 1}: ${challenge.title}</h4>
                <div class="challenge-description">${challenge.content}</div>
            `;
            challengeResults.appendChild(challengeDiv);
        });

        showResults();
    }

    // Parse generated challenges from AI response
    function parseGeneratedChallenges(text) {
        const challenges = [];
        
        // Split by common patterns that indicate new challenges
        const sections = text.split(/(?:\d+\.|Challenge \d+|##)/);
        
        sections.forEach((section, index) => {
            if (section.trim() && index > 0) {
                const lines = section.trim().split('\n');
                const title = lines[0].replace(/[:#*-]/g, '').trim();
                const content = lines.slice(1).join('\n').trim();
                
                if (title && content) {
                    challenges.push({
                        title: title,
                        content: content.replace(/\n/g, '<br>')
                    });
                }
            }
        });

        // If parsing fails, create a single challenge with all content
        if (challenges.length === 0) {
            challenges.push({
                title: 'Instagram Story Challenge Ideas',
                content: text.replace(/\n/g, '<br>')
            });
        }

        return challenges.slice(0, 4); // Limit to 4 challenges
    }

    // Copy all challenges to clipboard
    async function copyAllChallenges() {
        try {
            const challengeItems = document.querySelectorAll('.challenge-item');
            let textToCopy = 'Instagram Story Challenge Ideas:\n\n';
            
            challengeItems.forEach((item, index) => {
                const title = item.querySelector('.challenge-title').textContent;
                const content = item.querySelector('.challenge-description').innerHTML
                    .replace(/<br>/g, '\n')
                    .replace(/<[^>]*>/g, ''); // Remove HTML tags
                
                textToCopy += `${title}\n${content}\n\n`;
            });

            await navigator.clipboard.writeText(textToCopy);
            showSuccess('All challenges copied to clipboard!');
        } catch (error) {
            console.error('Failed to copy to clipboard:', error);
            showError('Failed to copy to clipboard. Please try selecting and copying manually.');
        }
    }

    // Utility functions
    function showLoader() {
        loader.classList.remove('d-none');
        generateBtn.disabled = true;
        generateBtn.textContent = 'Generating...';
    }

    function hideLoader() {
        loader.classList.add('d-none');
        generateBtn.disabled = false;
        generateBtn.textContent = 'Generate Challenge Ideas';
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
    challengeTheme.addEventListener('input', function() {
        if (this.value.trim()) {
            this.classList.remove('is-invalid');
        }
    });

    targetAudience.addEventListener('change', function() {
        if (this.value) {
            this.classList.remove('is-invalid');
        }
    });

    challengeType.addEventListener('change', function() {
        if (this.value) {
            this.classList.remove('is-invalid');
        }
    });
});
