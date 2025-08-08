const baseApiUrl = 'https://honours-fastapi.tail05de9.ts.net/'
// const baseApiUrl = 'http://localhost:8000/'
const DEFAULT_THRESHOLD = 0.85; // Default threshold if not set

// Initialize default threshold if not set
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.get(['blockThreshold'], function(result) {
        if (result.blockThreshold === undefined) {
            chrome.storage.local.set({ blockThreshold: DEFAULT_THRESHOLD });
            console.log('Default threshold set to:', DEFAULT_THRESHOLD);
        }
    });
    // Clear verified URLs when extension is installed or updated
    verifiedUrls.clear();
});

// Track URLs being processed
const urlsBeingProcessed = new Set();
// Track URLs that have been verified
const verifiedUrls = new Set();

// Clear verified URLs when browser is closed
chrome.runtime.onSuspend.addListener(() => {
    verifiedUrls.clear();
});

// Clear verified URLs when block threshold changes
chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes.blockThreshold) {
        console.log('Block threshold changed, clearing verified URLs');
        verifiedUrls.clear();
    }
});

// Add listener for tab updates to detect when navigation starts
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    // Only handle main frame navigation starts
    if (changeInfo.status !== 'loading' || !tab.url || tab.url === 'about:blank') {
        return;
    }

    // Skip chrome:// URLs and extension pages
    if (tab.url.startsWith('chrome://') || 
        tab.url.startsWith('chrome-extension://') ||
        tab.url.includes('blocked.html')) {
        return;
    }

    // Check if we've already verified this URL
    if (verifiedUrls.has(tab.url)) {
        console.log(`URL already verified: ${tab.url}`);
        return;
    }

    // Check if we're already processing this URL
    if (urlsBeingProcessed.has(tab.url)) {
        return;
    }

    console.log('URL navigation detected:', tab.url);
    
    // Mark this URL as being processed
    urlsBeingProcessed.add(tab.url);
    
    try {
        // Show a blank page immediately
        await chrome.tabs.update(tabId, {
            url: 'about:blank'
        });
        
        // Check if URL is whitelisted
        const whitelisted = await isUrlWhitelisted(tab.url);
        if (whitelisted) {
            console.log(`✅ Whitelisted: ${tab.url}`);
            // Mark as verified and redirect back to the original URL
            verifiedUrls.add(tab.url);
            await chrome.tabs.update(tabId, { url: tab.url });
            return;
        }

        // Get the current threshold setting
        const thresholdSetting = await new Promise((resolveThreshold) => {
            chrome.storage.local.get(['blockThreshold'], function(result) {
                resolveThreshold(result.blockThreshold !== undefined ? result.blockThreshold : DEFAULT_THRESHOLD);
            });
        });
        
        console.log(`Using threshold: ${thresholdSetting}`);
        
        // Check the URL against the API
        const result = await checkUrlAgainstAPI(tab.url, thresholdSetting);
        console.log('API Response:', result);

        // Print the prediction if available
        if (result.prediction) {
            console.log(`Prediction for ${tab.url}: ${result.prediction}`);
        }

        // Block the site if categorized as malicious
        if (result.blocked) {
            console.log(`🚫 Blocking: ${tab.url} because: ${result.reason}`);
            
            // Redirect to blocked page
            await chrome.tabs.update(tabId, {
                url: chrome.runtime.getURL(`blocked.html?url=${encodeURIComponent(tab.url)}&weights=${encodeURIComponent(JSON.stringify(result.weights))}`)
            });
        } else {
            console.log(`✅ Allowed: ${tab.url}`);
            // Mark as verified and redirect back to the original URL
            verifiedUrls.add(tab.url);
            await chrome.tabs.update(tabId, { url: tab.url });
        }
    } catch (error) {
        console.error('Error checking URL:', error);
        // If there's an error, allow the navigation and mark as verified
        verifiedUrls.add(tab.url);
        await chrome.tabs.update(tabId, { url: tab.url });
    } finally {
        // Remove URL from being processed
        urlsBeingProcessed.delete(tab.url);
    }
});

// Keep the existing onBeforeNavigate listener for compatibility, but simplify it
chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
    // Only handle main frame navigation (not iframes, etc)
    if (details.frameId !== 0) return;

    // Skip chrome:// URLs and extension pages
    if (details.url.startsWith('chrome://') || 
        details.url.startsWith('chrome-extension://') ||
        details.url.includes('blocked.html') ||
        details.url === 'about:blank') {
        return;
    }

    console.log('Navigation starting:', details);
});

async function checkUrlAgainstAPI(url, threshold) {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        // POST the URL to your FastAPI endpoint
        const response = await fetch(baseApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({url: url}),
            signal: controller.signal,
            // Add mode to handle CORS issues
            mode: 'cors',
            credentials: 'include'
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        // Assume prediction is an array: [benignProbability, maliciousProbability]
        const maliciousProbability = data.prediction[1];
        return {
            blocked: maliciousProbability > threshold,
            prediction: data.prediction,
            reason: maliciousProbability > threshold
                ? 'Malicious URL based on prediction'
                : 'URL appears safe',
            weights: data.weights
        };
    } catch (error) {
        if (error.name === 'AbortError') {
            console.error('API request timed out');
        } else {
            console.error('API call failed:', error);
        }
        // Return a default response when API fails
        return {
            blocked: false,
            prediction: [1, 0],
            reason: 'API call failed, allowing navigation',
            weights: []
        };
    }
}

async function isUrlWhitelisted(url) {
    try {
        // Check backend whitelist
        const encodedUrl = encodeURIComponent(url);
        const response = await fetch(baseApiUrl + `whitelist/check?url=${encodedUrl}`, {
            mode: 'cors',
            credentials: 'include'
        });
        if (response.ok) {
            const result = await response.json();
            return result.whitelisted;
        }
        return false;
    } catch (error) {
        console.error('Error checking backend whitelist:', error);
        return false;
    }
}

// Listen for messages from the blocked page
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'addToWhitelist') {
        addToWhitelist(request.url).then(() => {
            sendResponse({success: true});
        });
        return true; // Required for async response
    }
});

async function addToWhitelist(url) {
    try {
        // Add to backend whitelist
        const response = await fetch(baseApiUrl + 'whitelist', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ url: url }),
            mode: 'cors',
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('Backend whitelist response:', result);
        return result;
    } catch (error) {
        console.error('Error adding to backend whitelist:', error);
        throw error; // Propagate the error since we have no fallback
    }
}
