// Tool built for https://freeaitoolsonline.com/

document.addEventListener('DOMContentLoaded', function() {
    const schemaTypeSelect = document.getElementById('schemaType');
    const schemaForm = document.getElementById('schemaForm');
    const generateBtn = document.getElementById('generateBtn');
    const loader = document.getElementById('loader');
    const resultsSection = document.getElementById('resultsSection');
    const schemaOutput = document.getElementById('schemaOutput');
    const copyBtn = document.getElementById('copyBtn');

    // Schema field definitions for different types
    const schemaFields = {
        Article: [
            { name: 'headline', label: 'Headline', type: 'text', required: true },
            { name: 'description', label: 'Description', type: 'textarea', required: true },
            { name: 'author', label: 'Author Name', type: 'text', required: true },
            { name: 'datePublished', label: 'Date Published', type: 'date', required: true },
            { name: 'dateModified', label: 'Date Modified', type: 'date', required: false },
            { name: 'url', label: 'Article URL', type: 'url', required: true },
            { name: 'image', label: 'Image URL', type: 'url', required: false },
            { name: 'publisher', label: 'Publisher Name', type: 'text', required: true },
            { name: 'publisherLogo', label: 'Publisher Logo URL', type: 'url', required: false }
        ],
        Product: [
            { name: 'name', label: 'Product Name', type: 'text', required: true },
            { name: 'description', label: 'Product Description', type: 'textarea', required: true },
            { name: 'image', label: 'Product Image URL', type: 'url', required: false },
            { name: 'brand', label: 'Brand Name', type: 'text', required: false },
            { name: 'sku', label: 'SKU', type: 'text', required: false },
            { name: 'price', label: 'Price', type: 'number', required: true },
            { name: 'priceCurrency', label: 'Currency Code', type: 'text', required: true, placeholder: 'USD' },
            { name: 'availability', label: 'Availability', type: 'select', required: true, options: ['InStock', 'OutOfStock', 'PreOrder'] },
            { name: 'ratingValue', label: 'Rating Value (1-5)', type: 'number', required: false, min: 1, max: 5 },
            { name: 'reviewCount', label: 'Review Count', type: 'number', required: false }
        ],
        LocalBusiness: [
            { name: 'name', label: 'Business Name', type: 'text', required: true },
            { name: 'description', label: 'Business Description', type: 'textarea', required: true },
            { name: 'address', label: 'Street Address', type: 'text', required: true },
            { name: 'city', label: 'City', type: 'text', required: true },
            { name: 'state', label: 'State/Province', type: 'text', required: true },
            { name: 'postalCode', label: 'Postal Code', type: 'text', required: true },
            { name: 'country', label: 'Country', type: 'text', required: true },
            { name: 'telephone', label: 'Phone Number', type: 'tel', required: false },
            { name: 'url', label: 'Website URL', type: 'url', required: false },
            { name: 'image', label: 'Business Image URL', type: 'url', required: false },
            { name: 'priceRange', label: 'Price Range', type: 'text', required: false, placeholder: '$-$$$$' }
        ],
        Organization: [
            { name: 'name', label: 'Organization Name', type: 'text', required: true },
            { name: 'description', label: 'Description', type: 'textarea', required: true },
            { name: 'url', label: 'Website URL', type: 'url', required: true },
            { name: 'logo', label: 'Logo URL', type: 'url', required: false },
            { name: 'telephone', label: 'Phone Number', type: 'tel', required: false },
            { name: 'email', label: 'Email Address', type: 'email', required: false },
            { name: 'address', label: 'Street Address', type: 'text', required: false },
            { name: 'city', label: 'City', type: 'text', required: false },
            { name: 'state', label: 'State/Province', type: 'text', required: false },
            { name: 'postalCode', label: 'Postal Code', type: 'text', required: false },
            { name: 'country', label: 'Country', type: 'text', required: false }
        ],
        Person: [
            { name: 'name', label: 'Full Name', type: 'text', required: true },
            { name: 'jobTitle', label: 'Job Title', type: 'text', required: false },
            { name: 'description', label: 'Description/Bio', type: 'textarea', required: false },
            { name: 'url', label: 'Website URL', type: 'url', required: false },
            { name: 'image', label: 'Photo URL', type: 'url', required: false },
            { name: 'email', label: 'Email Address', type: 'email', required: false },
            { name: 'telephone', label: 'Phone Number', type: 'tel', required: false },
            { name: 'worksFor', label: 'Works For (Organization)', type: 'text', required: false }
        ],
        Event: [
            { name: 'name', label: 'Event Name', type: 'text', required: true },
            { name: 'description', label: 'Event Description', type: 'textarea', required: true },
            { name: 'startDate', label: 'Start Date', type: 'datetime-local', required: true },
            { name: 'endDate', label: 'End Date', type: 'datetime-local', required: false },
            { name: 'location', label: 'Location Name', type: 'text', required: true },
            { name: 'address', label: 'Street Address', type: 'text', required: false },
            { name: 'city', label: 'City', type: 'text', required: false },
            { name: 'state', label: 'State/Province', type: 'text', required: false },
            { name: 'postalCode', label: 'Postal Code', type: 'text', required: false },
            { name: 'country', label: 'Country', type: 'text', required: false },
            { name: 'url', label: 'Event URL', type: 'url', required: false },
            { name: 'image', label: 'Event Image URL', type: 'url', required: false }
        ],
        Recipe: [
            { name: 'name', label: 'Recipe Name', type: 'text', required: true },
            { name: 'description', label: 'Recipe Description', type: 'textarea', required: true },
            { name: 'author', label: 'Author Name', type: 'text', required: true },
            { name: 'prepTime', label: 'Prep Time (minutes)', type: 'number', required: false },
            { name: 'cookTime', label: 'Cook Time (minutes)', type: 'number', required: false },
            { name: 'totalTime', label: 'Total Time (minutes)', type: 'number', required: false },
            { name: 'recipeYield', label: 'Servings', type: 'number', required: false },
            { name: 'image', label: 'Recipe Image URL', type: 'url', required: false },
            { name: 'ingredients', label: 'Ingredients (one per line)', type: 'textarea', required: true },
            { name: 'instructions', label: 'Instructions (one step per line)', type: 'textarea', required: true }
        ],
        FAQ: [
            { name: 'name', label: 'FAQ Page Title', type: 'text', required: true },
            { name: 'description', label: 'FAQ Page Description', type: 'textarea', required: false },
            { name: 'questions', label: 'Questions and Answers (Format: Q: Question? A: Answer)', type: 'textarea', required: true, rows: 10 }
        ]
    };

    // Initialize form with default schema type
    generateForm();

    // Event listeners
    schemaTypeSelect.addEventListener('change', generateForm);
    generateBtn.addEventListener('click', generateSchema);
    copyBtn.addEventListener('click', copyToClipboard);

    function generateForm() {
        const selectedType = schemaTypeSelect.value;
        const fields = schemaFields[selectedType];
        
        let formHTML = '<div class="row g-3">';
        
        fields.forEach(field => {
            const colClass = field.type === 'textarea' ? 'col-12' : 'col-md-6';
            const requiredClass = field.required ? 'required' : '';
            const requiredAttr = field.required ? 'required' : '';
            
            formHTML += `<div class="${colClass}">`;
            formHTML += `<label for="${field.name}" class="form-label ${requiredClass}">${field.label}</label>`;
            
            if (field.type === 'textarea') {
                const rows = field.rows || 3;
                formHTML += `<textarea class="form-control" id="${field.name}" name="${field.name}" rows="${rows}" ${requiredAttr} placeholder="${field.placeholder || ''}"></textarea>`;
            } else if (field.type === 'select') {
                formHTML += `<select class="form-select" id="${field.name}" name="${field.name}" ${requiredAttr}>`;
                formHTML += `<option value="">Select ${field.label}</option>`;
                field.options.forEach(option => {
                    formHTML += `<option value="${option}">${option}</option>`;
                });
                formHTML += `</select>`;
            } else {
                const min = field.min ? `min="${field.min}"` : '';
                const max = field.max ? `max="${field.max}"` : '';
                const step = field.type === 'number' ? 'step="0.01"' : '';
                formHTML += `<input type="${field.type}" class="form-control" id="${field.name}" name="${field.name}" ${requiredAttr} placeholder="${field.placeholder || ''}" ${min} ${max} ${step}>`;
            }
            
            formHTML += '</div>';
        });
        
        formHTML += '</div>';
        schemaForm.innerHTML = formHTML;
    }

    function generateSchema() {
        const selectedType = schemaTypeSelect.value;
        const fields = schemaFields[selectedType];
        
        // Show loader
        loader.classList.remove('d-none');
        resultsSection.classList.add('d-none');
        
        // Simulate processing time
        setTimeout(() => {
            const formData = {};
            let hasRequiredFields = true;
            
            // Collect form data
            fields.forEach(field => {
                const element = document.getElementById(field.name);
                const value = element.value.trim();
                
                if (field.required && !value) {
                    hasRequiredFields = false;
                    element.classList.add('is-invalid');
                } else {
                    element.classList.remove('is-invalid');
                    if (value) {
                        formData[field.name] = value;
                    }
                }
            });
            
            if (!hasRequiredFields) {
                loader.classList.add('d-none');
                alert('Please fill in all required fields.');
                return;
            }
            
            // Generate schema markup
            const schema = generateSchemaMarkup(selectedType, formData);
            
            // Display results
            schemaOutput.value = JSON.stringify(schema, null, 2);
            loader.classList.add('d-none');
            resultsSection.classList.remove('d-none');
            
            // Scroll to results
            resultsSection.scrollIntoView({ behavior: 'smooth' });
        }, 1000);
    }

    function generateSchemaMarkup(type, data) {
        const baseSchema = {
            "@context": "https://schema.org",
            "@type": type
        };

        switch (type) {
            case 'Article':
                return {
                    ...baseSchema,
                    headline: data.headline,
                    description: data.description,
                    author: {
                        "@type": "Person",
                        name: data.author
                    },
                    datePublished: data.datePublished,
                    dateModified: data.dateModified || data.datePublished,
                    url: data.url,
                    image: data.image ? [data.image] : undefined,
                    publisher: {
                        "@type": "Organization",
                        name: data.publisher,
                        logo: data.publisherLogo ? {
                            "@type": "ImageObject",
                            url: data.publisherLogo
                        } : undefined
                    }
                };

            case 'Product':
                const productSchema = {
                    ...baseSchema,
                    name: data.name,
                    description: data.description,
                    image: data.image ? [data.image] : undefined,
                    brand: data.brand ? {
                        "@type": "Brand",
                        name: data.brand
                    } : undefined,
                    sku: data.sku,
                    offers: {
                        "@type": "Offer",
                        price: data.price,
                        priceCurrency: data.priceCurrency,
                        availability: `https://schema.org/${data.availability}`
                    }
                };
                
                if (data.ratingValue) {
                    productSchema.aggregateRating = {
                        "@type": "AggregateRating",
                        ratingValue: data.ratingValue,
                        reviewCount: data.reviewCount || 1
                    };
                }
                
                return productSchema;

            case 'LocalBusiness':
                return {
                    ...baseSchema,
                    name: data.name,
                    description: data.description,
                    address: {
                        "@type": "PostalAddress",
                        streetAddress: data.address,
                        addressLocality: data.city,
                        addressRegion: data.state,
                        postalCode: data.postalCode,
                        addressCountry: data.country
                    },
                    telephone: data.telephone,
                    url: data.url,
                    image: data.image,
                    priceRange: data.priceRange
                };

            case 'Organization':
                return {
                    ...baseSchema,
                    name: data.name,
                    description: data.description,
                    url: data.url,
                    logo: data.logo,
                    telephone: data.telephone,
                    email: data.email,
                    address: data.address ? {
                        "@type": "PostalAddress",
                        streetAddress: data.address,
                        addressLocality: data.city,
                        addressRegion: data.state,
                        postalCode: data.postalCode,
                        addressCountry: data.country
                    } : undefined
                };

            case 'Person':
                return {
                    ...baseSchema,
                    name: data.name,
                    jobTitle: data.jobTitle,
                    description: data.description,
                    url: data.url,
                    image: data.image,
                    email: data.email,
                    telephone: data.telephone,
                    worksFor: data.worksFor ? {
                        "@type": "Organization",
                        name: data.worksFor
                    } : undefined
                };

            case 'Event':
                return {
                    ...baseSchema,
                    name: data.name,
                    description: data.description,
                    startDate: data.startDate,
                    endDate: data.endDate,
                    location: {
                        "@type": "Place",
                        name: data.location,
                        address: data.address ? {
                            "@type": "PostalAddress",
                            streetAddress: data.address,
                            addressLocality: data.city,
                            addressRegion: data.state,
                            postalCode: data.postalCode,
                            addressCountry: data.country
                        } : undefined
                    },
                    url: data.url,
                    image: data.image
                };

            case 'Recipe':
                return {
                    ...baseSchema,
                    name: data.name,
                    description: data.description,
                    author: {
                        "@type": "Person",
                        name: data.author
                    },
                    prepTime: data.prepTime ? `PT${data.prepTime}M` : undefined,
                    cookTime: data.cookTime ? `PT${data.cookTime}M` : undefined,
                    totalTime: data.totalTime ? `PT${data.totalTime}M` : undefined,
                    recipeYield: data.recipeYield,
                    image: data.image,
                    recipeIngredient: data.ingredients.split('\n').filter(item => item.trim()),
                    recipeInstructions: data.instructions.split('\n').filter(item => item.trim()).map(instruction => ({
                        "@type": "HowToStep",
                        text: instruction.trim()
                    }))
                };

            case 'FAQ':
                const questions = data.questions.split('\n').filter(line => line.trim());
                const faqItems = [];
                
                for (let i = 0; i < questions.length; i++) {
                    const line = questions[i].trim();
                    if (line.startsWith('Q:')) {
                        const question = line.substring(2).trim();
                        const nextLine = questions[i + 1];
                        if (nextLine && nextLine.trim().startsWith('A:')) {
                            const answer = nextLine.substring(2).trim();
                            faqItems.push({
                                "@type": "Question",
                                name: question,
                                acceptedAnswer: {
                                    "@type": "Answer",
                                    text: answer
                                }
                            });
                            i++; // Skip the answer line
                        }
                    }
                }
                
                return {
                    ...baseSchema,
                    "@type": "FAQPage",
                    name: data.name,
                    description: data.description,
                    mainEntity: faqItems
                };

            default:
                return baseSchema;
        }
    }

    function copyToClipboard() {
        schemaOutput.select();
        schemaOutput.setSelectionRange(0, 99999); // For mobile devices
        
        try {
            document.execCommand('copy');
            
            // Show success feedback
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            copyBtn.classList.remove('btn-success');
            copyBtn.classList.add('btn-info');
            
            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.classList.remove('btn-info');
                copyBtn.classList.add('btn-success');
            }, 2000);
        } catch (err) {
            alert('Failed to copy to clipboard. Please select and copy manually.');
        }
    }

    // Remove invalid class on input
    document.addEventListener('input', function(e) {
        if (e.target.classList.contains('is-invalid')) {
            e.target.classList.remove('is-invalid');
        }
    });
});

