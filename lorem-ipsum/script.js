// Tool built for https://freeaitoolsonline.com/

document.addEventListener('DOMContentLoaded', function() {
    const textTypeSelect = document.getElementById('textType');
    const textAmountInput = document.getElementById('textAmount');
    const startWithLoremSelect = document.getElementById('startWithLorem');
    const includeHTMLCheckbox = document.getElementById('includeHTML');
    const addLineBreaksCheckbox = document.getElementById('addLineBreaks');
    const generateBtn = document.getElementById('generateBtn');
    const clearBtn = document.getElementById('clearBtn');
    const loader = document.getElementById('loader');
    const resultsSection = document.getElementById('resultsSection');
    const loremOutput = document.getElementById('loremOutput');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const wordCount = document.getElementById('wordCount');
    const charCount = document.getElementById('charCount');

    // Lorem Ipsum word bank
    const loremWords = [
        'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
        'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
        'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
        'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
        'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
        'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
        'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
        'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'at', 'vero', 'eos',
        'accusamus', 'accusantium', 'doloremque', 'laudantium', 'totam', 'rem',
        'aperiam', 'eaque', 'ipsa', 'quae', 'ab', 'illo', 'inventore', 'veritatis',
        'et', 'quasi', 'architecto', 'beatae', 'vitae', 'dicta', 'sunt', 'explicabo',
        'nemo', 'ipsam', 'voluptatem', 'quia', 'voluptas', 'aspernatur', 'aut',
        'odit', 'fugit', 'sed', 'quia', 'consequuntur', 'magni', 'dolores', 'ratione',
        'sequi', 'nesciunt', 'neque', 'porro', 'quisquam', 'dolorem', 'adipisci',
        'numquam', 'eius', 'modi', 'tempora', 'incidunt', 'magnam', 'quaerat',
        'voluptatem', 'ut', 'enim', 'minima', 'veniam', 'nostrum', 'exercitationem',
        'ullam', 'corporis', 'suscipit', 'laboriosam', 'aliquid', 'commodi',
        'consequatur', 'quis', 'autem', 'vel', 'eum', 'iure', 'qui', 'dolorem',
        'eum', 'fugiat', 'quo', 'voluptas', 'nulla', 'pariatur'
    ];

    // Classic Lorem Ipsum start
    const classicStart = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

    // Event listeners
    generateBtn.addEventListener('click', generateLoremIpsum);
    clearBtn.addEventListener('click', clearResults);
    copyBtn.addEventListener('click', copyToClipboard);
    downloadBtn.addEventListener('click', downloadText);

    // Update amount input limits based on text type
    textTypeSelect.addEventListener('change', function() {
        const type = textTypeSelect.value;
        switch(type) {
            case 'paragraphs':
                textAmountInput.max = 100;
                textAmountInput.value = Math.min(textAmountInput.value, 100);
                break;
            case 'words':
                textAmountInput.max = 1000;
                textAmountInput.value = Math.min(textAmountInput.value, 1000);
                break;
            case 'sentences':
                textAmountInput.max = 500;
                textAmountInput.value = Math.min(textAmountInput.value, 500);
                break;
            case 'lists':
                textAmountInput.max = 50;
                textAmountInput.value = Math.min(textAmountInput.value, 50);
                break;
        }
    });

    function generateLoremIpsum() {
        const textType = textTypeSelect.value;
        const amount = parseInt(textAmountInput.value);
        const startWithLorem = startWithLoremSelect.value === 'true';
        const includeHTML = includeHTMLCheckbox.checked;
        const addLineBreaks = addLineBreaksCheckbox.checked;

        // Validate input
        if (!amount || amount < 1) {
            alert('Please enter a valid amount.');
            return;
        }

        // Show loader
        loader.classList.remove('d-none');
        resultsSection.classList.add('d-none');

        // Simulate processing time
        setTimeout(() => {
            let generatedText = '';

            switch(textType) {
                case 'paragraphs':
                    generatedText = generateParagraphs(amount, startWithLorem, includeHTML, addLineBreaks);
                    break;
                case 'words':
                    generatedText = generateWords(amount, startWithLorem);
                    break;
                case 'sentences':
                    generatedText = generateSentences(amount, startWithLorem);
                    break;
                case 'lists':
                    generatedText = generateLists(amount, includeHTML);
                    break;
            }

            // Display results
            loremOutput.value = generatedText;
            updateCounts(generatedText);
            loader.classList.add('d-none');
            resultsSection.classList.remove('d-none');

            // Scroll to results
            resultsSection.scrollIntoView({ behavior: 'smooth' });
        }, 800);
    }

    function generateParagraphs(count, startWithLorem, includeHTML, addLineBreaks) {
        let paragraphs = [];
        
        for (let i = 0; i < count; i++) {
            let paragraph = '';
            
            if (i === 0 && startWithLorem) {
                paragraph = classicStart;
                // Add more sentences to complete the paragraph
                const additionalSentences = Math.floor(Math.random() * 3) + 2;
                for (let j = 0; j < additionalSentences; j++) {
                    paragraph += ' ' + generateSentence();
                }
            } else {
                // Generate 3-6 sentences per paragraph
                const sentenceCount = Math.floor(Math.random() * 4) + 3;
                const sentences = [];
                for (let j = 0; j < sentenceCount; j++) {
                    sentences.push(generateSentence());
                }
                paragraph = sentences.join(' ');
            }

            if (includeHTML) {
                // Add some random HTML formatting
                paragraph = addRandomHTMLTags(paragraph);
                paragraph = `<p>${paragraph}</p>`;
            }

            paragraphs.push(paragraph);
        }

        return paragraphs.join(addLineBreaks ? '\n\n' : (includeHTML ? '\n' : ' '));
    }

    function generateWords(count, startWithLorem) {
        let words = [];
        
        if (startWithLorem) {
            const classicWords = classicStart.replace(/[.,]/g, '').split(' ');
            words = words.concat(classicWords.slice(0, Math.min(count, classicWords.length)));
        }

        while (words.length < count) {
            const randomWord = loremWords[Math.floor(Math.random() * loremWords.length)];
            words.push(randomWord);
        }

        return words.slice(0, count).join(' ');
    }

    function generateSentences(count, startWithLorem) {
        let sentences = [];
        
        if (startWithLorem && count > 0) {
            sentences.push(classicStart);
            count--;
        }

        for (let i = 0; i < count; i++) {
            sentences.push(generateSentence());
        }

        return sentences.join(' ');
    }

    function generateLists(count, includeHTML) {
        let lists = [];
        
        for (let i = 0; i < count; i++) {
            const itemCount = Math.floor(Math.random() * 5) + 3; // 3-7 items per list
            let listItems = [];
            
            for (let j = 0; j < itemCount; j++) {
                const item = generateSentence().replace('.', '');
                if (includeHTML) {
                    listItems.push(`<li>${item}</li>`);
                } else {
                    listItems.push(`• ${item}`);
                }
            }
            
            if (includeHTML) {
                lists.push(`<ul>\n${listItems.join('\n')}\n</ul>`);
            } else {
                lists.push(listItems.join('\n'));
            }
        }

        return lists.join('\n\n');
    }

    function generateSentence() {
        const length = Math.floor(Math.random() * 15) + 5; // 5-19 words per sentence
        let words = [];
        
        for (let i = 0; i < length; i++) {
            const randomWord = loremWords[Math.floor(Math.random() * loremWords.length)];
            words.push(randomWord);
        }
        
        // Capitalize first word
        words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
        
        return words.join(' ') + '.';
    }

    function addRandomHTMLTags(text) {
        const words = text.split(' ');
        const taggedWords = words.map(word => {
            const rand = Math.random();
            if (rand < 0.05) { // 5% chance for strong
                return `<strong>${word}</strong>`;
            } else if (rand < 0.08) { // 3% chance for em
                return `<em>${word}</em>`;
            }
            return word;
        });
        
        return taggedWords.join(' ');
    }

    function updateCounts(text) {
        // Remove HTML tags for accurate counting
        const plainText = text.replace(/<[^>]*>/g, '');
        
        const words = plainText.trim().split(/\s+/).filter(word => word.length > 0);
        const characters = plainText.length;
        
        wordCount.textContent = `${words.length} words`;
        charCount.textContent = `${characters} characters`;
    }

    function clearResults() {
        loremOutput.value = '';
        resultsSection.classList.add('d-none');
        wordCount.textContent = '0 words';
        charCount.textContent = '0 characters';
    }

    function copyToClipboard() {
        loremOutput.select();
        loremOutput.setSelectionRange(0, 99999); // For mobile devices
        
        try {
            document.execCommand('copy');
            
            // Show success feedback
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="bi bi-check-circle me-2"></i>Copied!';
            copyBtn.classList.add('copied');
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.classList.remove('copied');
            }, 2000);
        } catch (err) {
            alert('Failed to copy to clipboard. Please select and copy manually.');
        }
    }

    function downloadText() {
        const text = loremOutput.value;
        if (!text) {
            alert('No text to download. Please generate some Lorem Ipsum first.');
            return;
        }

        const blob = new Blob([text], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'lorem-ipsum.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        // Show download feedback
        const originalText = downloadBtn.innerHTML;
        downloadBtn.innerHTML = '<i class="bi bi-check-circle me-2"></i>Downloaded!';
        
        setTimeout(() => {
            downloadBtn.innerHTML = originalText;
        }, 2000);
    }

    // Initialize with default generation
    generateLoremIpsum();
});

