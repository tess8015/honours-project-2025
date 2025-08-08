document.addEventListener('DOMContentLoaded', function() {
    const thresholdSlider = document.getElementById('thresholdSlider');
    const thresholdValue = document.getElementById('thresholdValue');
    const saveButton = document.getElementById('saveButton');
    
    // Load the current threshold value
    chrome.storage.local.get(['blockThreshold'], function(result) {
        let threshold = 0.5; // Default to 50%
        
        if (result.blockThreshold !== undefined) {
            threshold = result.blockThreshold;
        }
        
        // Set the slider value (convert from 0-1 to 0-100)
        thresholdSlider.value = threshold * 100;
        
        // Update the display
        thresholdValue.textContent = Math.round(threshold * 100) + '%';
    });
    
    // Update the display when the slider changes
    thresholdSlider.addEventListener('input', function() {
        const sliderValue = parseInt(thresholdSlider.value);
        thresholdValue.textContent = sliderValue + '%';
    });
    
    // Save the threshold when the save button is clicked
    saveButton.addEventListener('click', function() {
        const newThreshold = parseInt(thresholdSlider.value) / 100; // Convert from 0-100 to 0-1
        
        // Save to storage
        chrome.storage.local.set({ blockThreshold: newThreshold }, function() {
            // Give visual feedback that settings were saved
            saveButton.textContent = 'Saved!';
            setTimeout(() => {
                saveButton.textContent = 'Save Settings';
            }, 1500);
        });
    });
}); 