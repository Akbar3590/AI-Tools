// Script for Image Generator Tool functionality
// Tool built for https://freeaitoolsonline.com/

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('image-form');
    const loader = document.getElementById('loader');
    const result = document.getElementById('result');
    const generatedImage = document.getElementById('generated-image');

    // API key placeholder (not hard-coded)
    const apiKey = '{{SECRET:GOOGLE_GEMINI_KEY}}';

    // Model that supports image generation
    const model = 'gemini-2.5-flash'; // Using a model that supports text-to-image

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const prompt = document.getElementById('prompt').value.trim();

        if (!prompt) {
            alert('Please enter a text prompt.');
            return;
        }

        // Show loader
        loader.classList.remove('d-none');
        result.classList.add('d-none');

        try {
            // API endpoint for Gemini generateContent
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

            // Request body for text-to-image
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    // Safety settings to avoid harmful content (optional, but recommended)
                    safetySettings: [{
                        category: 'HARM_CATEGORY_HATE_SPEECH',
                        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                    }, {
                        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
                        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                    }, {
                        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
                        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                    }, {
                        category: 'HARM_CATEGORY_HARASSMENT',
                        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                    }]
                })
            });

            if (!response.ok) {
                throw new Error('API request failed');
            }

            const data = await response.json();

            // Extract the generated image (assuming inline_data with base64)
            const imagePart = data.candidates[0].content.parts.find(part => part.inlineData && part.inlineData.mimeType.startsWith('image/'));
            if (!imagePart) {
                throw new Error('No image generated');
            }

            const base64Image = imagePart.inlineData.data;
            const mimeType = imagePart.inlineData.mimeType;

            // Display the image
            generatedImage.src = `data:${mimeType};base64,${base64Image}`;
            result.classList.remove('d-none');

        } catch (error) {
            console.error('Error generating image:', error);
            alert('Failed to generate image. Please try again.');
        } finally {
            // Hide loader
            loader.classList.add('d-none');
        }
    });
});

// Tool built for https://freeaitoolsonline.com/