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

    if (weightsParam && urlParam) {
        try {
            weights = JSON.parse(decodeURIComponent(weightsParam));
            urlStr = decodeURIComponent(urlParam);
            
            // Set URL display - remove protocol and trailing slash
            const urlDiv = document.getElementById('url');
            if (urlDiv) {
                const displayUrl = formatUrlForDisplay(urlStr);
                urlDiv.innerHTML = displayUrl;
            }
            
            // Log for debugging
            console.log("URL:", urlStr);
            console.log("Weights:", weights);
        } catch (error) {
            console.error('Error parsing weights or URL:', error);
            // Show error message in URL display
            const urlDiv = document.getElementById('url');
            if (urlDiv) {
                urlDiv.innerHTML = "Error: Could not parse URL parameters";
            }
            return;
        }
    } else {
        // Handle missing parameters
        const urlDiv = document.getElementById('url');
        if (urlDiv) {
            urlDiv.innerHTML = "Error: Missing URL or weights parameters";
        }
        return;
    }

    // Get the table body element
    const tableBody = document.getElementById('weightsTableBody');
    if (!tableBody) {
        console.error('Table body not found!');
        return;
    }

    // Function to remove protocol and trailing slash for display
    function formatUrlForDisplay(url) {
        // Remove protocol (http://, https://, etc.)
        let formattedUrl = url.replace(/^(https?:\/\/)/, '');
        // Remove trailing slash if present
        formattedUrl = formattedUrl.replace(/\/$/, '');
        return formattedUrl;
    }

    // Split URL into words and calculate weights
    function analyzeUrl(url, weights) {
        // Clean URL for analysis (remove protocol and trailing slash)
        const cleanUrl = formatUrlForDisplay(url);
        
        // Split by common delimiters to get words
        const urlParts = cleanUrl.split(/[\/\.\-\_\?\&\=\#]/);
        
        // Map to store words and their positions in the original URL
        const wordMap = [];
        
        // Find each word in the original URL to get its exact position
        let currentIndex = 0;
        
        urlParts.forEach(word => {
            // Skip empty words
            if (!word.trim()) return;
            
            // Find the word's position in the URL starting from current index
            const startIndex = url.indexOf(word, currentIndex);
            if (startIndex >= 0) {
                const endIndex = startIndex + word.length;
                
                // Calculate weight for this word
                let wordWeight = 0;
                for (let i = startIndex; i < endIndex; i++) {
                    wordWeight += weights[i] || 0;
                }
                
                // Add to our map
                wordMap.push({
                    word: word,
                    weight: wordWeight,
                    start: startIndex,
                    end: endIndex
                });
                
                // Update current index to search after this word next time
                currentIndex = endIndex;
            }
        });
        
        // Sort words by their order in the URL
        return wordMap.sort((a, b) => a.start - b.start);
    }

    // Get words and their weights
    const wordWeights = analyzeUrl(urlStr, weights);
    console.log("Word weights:", wordWeights);
    
    // Get sorted weights for reference (but not for highlighting)
    const sortedByWeight = [...wordWeights].sort((a, b) => b.weight - a.weight);
    
    // Create table rows
    wordWeights.forEach(entry => {
        // Create a new table row
        const row = document.createElement('tr');
        
        // Create and append word cell
        const wordCell = document.createElement('td');
        wordCell.textContent = entry.word;
        row.appendChild(wordCell);
        
        // Create and append weight cell (rounded to 3 decimal places)
        const weightCell = document.createElement('td');
        weightCell.textContent = entry.weight.toFixed(3);
        
        // No highlighting based on rank - removed as requested
        
        row.appendChild(weightCell);
        
        // Add the row to the table
        tableBody.appendChild(row);
    });
}); 