document.addEventListener("DOMContentLoaded", function () {
    // Helper function to get query parameters
    function getQueryParam(param) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(param);
    }

    // Try to retrieve weights and URL from query parameters
    let weightsParam = getQueryParam('weights');
    let urlParam = getQueryParam('url');
    let weights, urlStr;

    // Add event listener for the proceed button
    const proceedButton = document.getElementById('proceedButton');
    proceedButton.addEventListener('click', async function() {
        if (urlParam) {
            const decodedUrl = decodeURIComponent(urlParam);
            try {
                // Send message to background script to add URL to whitelist
                await chrome.runtime.sendMessage({
                    action: 'addToWhitelist',
                    url: decodedUrl
                });
                // Navigate to the URL after whitelisting
                window.location.href = decodedUrl;
            } catch (error) {
                console.error('Error whitelisting URL:', error);
                // Navigate anyway as fallback
                window.location.href = decodedUrl;
            }
        }
    });

    // Add event listener for the view details link
    const viewDetailsLink = document.getElementById('view-details-link');
    if (viewDetailsLink && weightsParam && urlParam) {
        viewDetailsLink.addEventListener('click', function() {
            // Redirect to the URL table breakdown page with the same parameters
            window.open(`url_table_breakdown.html?weights=${weightsParam}&url=${urlParam}`, '_blank');
        });
    }

    // Set up tooltip functionality
    const tooltipTrigger = document.getElementById('tooltip-trigger');
    const tooltipContent = document.getElementById('tooltip-content');
    
    if (tooltipTrigger && tooltipContent) {
        tooltipTrigger.addEventListener('click', function(e) {
            e.stopPropagation(); // Prevent event from bubbling up
            tooltipContent.classList.toggle('active');
        });
        
        // Close tooltip when clicking anywhere else on the page
        document.addEventListener('click', function(e) {
            if (tooltipContent.classList.contains('active') && 
                !tooltipContent.contains(e.target) && 
                e.target !== tooltipTrigger) {
                tooltipContent.classList.remove('active');
            }
        });
        
        // Close tooltip when pressing Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && tooltipContent.classList.contains('active')) {
                tooltipContent.classList.remove('active');
            }
        });
    }

    if (weightsParam && urlParam) {
        try {
            weights = JSON.parse(decodeURIComponent(weightsParam));
            urlStr = decodeURIComponent(urlParam);
            
            // Set URL display
            const urlDiv = document.getElementById('url');
            if (urlDiv) {
                urlDiv.innerHTML = urlStr;
            }
            
            // Set URL for highlighting
            const urlHighlightDiv = document.getElementById('url-for-highlight');
            if (urlHighlightDiv) {
                // We'll populate this later after analyzing weights
            }
        } catch (error) {
            console.error('Error parsing weights or URL:', error);
        }
    }

    // Code for highlighting the suspicious parts of the URL
    if (weightsParam && urlParam && urlStr && weights) {
        // Split URL string into words
        const words = urlStr.split(/[-./]/);
        let wordWeights = [];
        let currentIndex = 0;

        // Aggregate weights for each word and track their positions
        words.forEach(word => {
            if (word.length === 0) {
                currentIndex++;
                return;
            }

            // Find the word in the URL
            const startIndex = urlStr.indexOf(word, currentIndex);
            const endIndex = startIndex + word.length;
            
            let wordWeight = 0;
            // Sum the weights for the letters in this word
            for (let i = startIndex; i < endIndex; i++) {
                wordWeight += weights[i] || 0;
            }
            
            // Save the total weight for this word
            wordWeights.push({
                word: word,
                weight: wordWeight,
                start: startIndex,
                end: endIndex
            });
            
            // Update the current index to start searching after this word
            currentIndex = endIndex + 1;
        });

        // Sort word weights to find the top 3
        const sortedWordWeights = [...wordWeights].sort((a, b) => b.weight - a.weight);
        const top3Words = sortedWordWeights.slice(0, 3);
        
        console.log('Top 3 suspicious elements:', top3Words);

        // Create a highlighted version of the URL
        const urlHighlightDiv = document.getElementById('url-for-highlight');
        
        if (urlHighlightDiv) {
            // Create a safe HTML string with highlights
            const segments = [];
            let lastIndex = 0;
            
            // Sort the top 3 words by their start index to process in order
            const orderedTop3 = [...top3Words].sort((a, b) => a.start - b.start);
            
            for (let i = 0; i < orderedTop3.length; i++) {
                const { word, start, end } = orderedTop3[i];
                
                // Add the text before this word
                if (start > lastIndex) {
                    segments.push(urlStr.substring(lastIndex, start));
                }
                
                // Add the highlighted word
                const highlightClass = i === 0 ? 'highlight-highest' : (i === 1 ? 'highlight-second' : 'highlight-third');
                segments.push(`<span class="${highlightClass}">${urlStr.substring(start, end)}</span>`);
                
                lastIndex = end;
            }
            
            // Add any remaining text
            if (lastIndex < urlStr.length) {
                segments.push(urlStr.substring(lastIndex));
            }
            
            // Set the highlighted HTML
            urlHighlightDiv.innerHTML = segments.join('');
        }
    }
    
    // Parallax setup
    const layer1 = document.getElementById('layer1');
    const layer2 = document.getElementById('layer2');
    const container1 = document.getElementById('container1');
    const container2 = document.getElementById('container2');
    const imageSrcFront = 'front_wave.svg';
    const imageSrcBack = 'back_wave.svg';

    const imageSettings = {
        "front_wave.svg": { top: "25%", overlapAmount: 69 },
        "back_wave.svg": { top: "25%", overlapAmount: 115 }
    };

    let imgWidthFront = 120, imgWidthBack = 120; // Default width
    let numCopiesFront = 0, numCopiesBack = 0;
    
    // Track animation positions
    let pos1 = 0;
    let pos2 = 0;
    const speed1 = 0.5; // Speed for back wave (slower)
    const speed2 = 1; // Speed for front wave (faster)

    function createSeamlessPattern(layer, container, imgSrc, imgWidth, numCopies) {
        if (!layer || !container) return;
        
        layer.innerHTML = ''; // Clear previous images
        container.style.top = imageSettings[imgSrc]?.top || "25%";

        const img = new Image();
        img.src = imgSrc;
        img.onload = () => {
            imgWidth = img.width;  // Update image width after loading
            // Add more copies for additional overlap
            numCopies = Math.ceil(window.innerWidth / imgWidth) + 12;
            
            // Get the specific overlap amount for this wave type
            const overlapAmount = imageSettings[imgSrc]?.overlapAmount || 60;
            
            // Create enough wave images to cover the screen plus some buffer
            for (let i = 0; i < numCopies; i++) {
                const imgClone = document.createElement('img');
                imgClone.src = imgSrc;
                imgClone.alt = "Wave Pattern";
                imgClone.style.position = "absolute";
                // Position with significant overlap to prevent gaps
                imgClone.style.left = `${i * (imgWidth - overlapAmount)}px`;
                layer.appendChild(imgClone);
            }
            
            // Store width info for animation
            layer.dataset.imgWidth = imgWidth - overlapAmount;
            layer.dataset.totalWidth = numCopies * (imgWidth - overlapAmount);
        };
    }

    function animateParallax() {
        if (layer1 && layer2) {
            // Get stored dimensions
            const imgWidth1 = parseFloat(layer1.dataset.imgWidth || 0);
            const imgWidth2 = parseFloat(layer2.dataset.imgWidth || 0);
            
            if (imgWidth1 && imgWidth2) {
                // Update positions
                pos1 -= speed1;
                pos2 -= speed2;
                
                // Check if any images need to be repositioned
                const images1 = layer1.querySelectorAll('img');
                const images2 = layer2.querySelectorAll('img');
                
                // Reposition back wave images if needed
                images1.forEach(img => {
                    const left = parseFloat(img.style.left);
                    const screenPos = left + pos1;
                    
                    // If image has moved completely off screen to the left
                    if (screenPos < -imgWidth1) {
                        // Find the rightmost image's position
                        let rightmost = -Infinity;
                        images1.forEach(otherImg => {
                            const otherLeft = parseFloat(otherImg.style.left);
                            rightmost = Math.max(rightmost, otherLeft);
                        });
                        // Move this image to the right end
                        img.style.left = `${rightmost + imgWidth1}px`;
                    }
                });
                
                // Reposition front wave images if needed
                images2.forEach(img => {
                    const left = parseFloat(img.style.left);
                    const screenPos = left + pos2;
                    
                    // If image has moved completely off screen to the left
                    if (screenPos < -imgWidth2) {
                        // Find the rightmost image's position
                        let rightmost = -Infinity;
                        images2.forEach(otherImg => {
                            const otherLeft = parseFloat(otherImg.style.left);
                            rightmost = Math.max(rightmost, otherLeft);
                        });
                        // Move this image to the right end
                        img.style.left = `${rightmost + imgWidth2}px`;
                    }
                });
                
                // Apply transforms
                layer1.style.transform = `translateX(${pos1}px)`;
                layer2.style.transform = `translateX(${pos2}px)`;
            }
            
            requestAnimationFrame(animateParallax);
        }
    }

    // Initial pattern setup
    if (layer1 && layer2 && container1 && container2) {
        createSeamlessPattern(layer1, container1, imageSrcBack, imgWidthBack, numCopiesBack);
        createSeamlessPattern(layer2, container2, imageSrcFront, imgWidthFront, numCopiesFront);
        animateParallax();
    }

    let lastWindowWidth = window.innerWidth;

    window.addEventListener('resize', () => {
        const currentWidth = window.innerWidth;

        // Only update if the width has changed enough
        if (Math.abs(currentWidth - lastWindowWidth) > 100) {
            createSeamlessPattern(layer1, container1, imageSrcBack, imgWidthBack, numCopiesBack);
            createSeamlessPattern(layer2, container2, imageSrcFront, imgWidthFront, numCopiesFront);
            lastWindowWidth = currentWidth;
        }
    });

    // Function to scroll to the second page
    function scrollToSecondPage() {
        window.scrollTo({
            top: window.innerHeight,
            behavior: 'smooth'
        });
    }

    // Add click event listener to scroll button
    const scrollButton = document.getElementById('scrollButton');
    if (scrollButton) {
        scrollButton.addEventListener('click', function() {
            scrollToSecondPage();
        });

        // Add scroll event listener to fade out button when scrolled down
        window.addEventListener('scroll', function() {
            const scrollPosition = window.scrollY;
            const windowHeight = window.innerHeight;
            const fadeThreshold = windowHeight * 0.2; // Fade out after scrolling 20% of the viewport height
            
            if (scrollPosition > fadeThreshold) {
                scrollButton.classList.add('fade-out');
                const textContainer = document.querySelector('.text-container');
                if (textContainer) {
                    textContainer.classList.add('fade-out');
                }
                // Move parallax layers up
                const parallaxContainers = document.querySelectorAll('.parallax-container');
                parallaxContainers.forEach(container => {
                    container.classList.add('scroll-up');
                });
                // Move hook layers up
                const hookLayers = document.querySelectorAll('.hook-layer');
                hookLayers.forEach(layer => {
                    layer.classList.add('scroll-up');
                });
                // Make background taller
                document.body.classList.add('scrolled');
            } else {
                scrollButton.classList.remove('fade-out');
                const textContainer = document.querySelector('.text-container');
                if (textContainer) {
                    textContainer.classList.remove('fade-out');
                }
                // Move parallax layers back down
                const parallaxContainers = document.querySelectorAll('.parallax-container');
                parallaxContainers.forEach(container => {
                    container.classList.remove('scroll-up');
                });
                // Move hook layers back down
                const hookLayers = document.querySelectorAll('.hook-layer');
                hookLayers.forEach(layer => {
                    layer.classList.remove('scroll-up');
                });
                // Return background to original height
                document.body.classList.remove('scrolled');
            }
        });
    }
});
