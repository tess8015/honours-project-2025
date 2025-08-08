// Ensure chat button is initialized properly on page load
window.addEventListener('load', function() {
    // Force any hidden elements to be visible
    const chatButton = document.getElementById('chat-button');
    if (chatButton) {
        chatButton.style.opacity = '1';
        chatButton.style.visibility = 'visible';
        chatButton.style.pointerEvents = 'auto';
        
        // Add direct click handler
        chatButton.onclick = function() {
            console.log('Chat button clicked (direct handler)');
            const chatWindow = document.getElementById('chat-window');
            if (chatWindow) {
                chatButton.style.display = 'none';
                chatWindow.style.display = 'flex';
                
                // Add welcome message if chat is empty
                const chatMessages = document.getElementById('chat-messages');
                if (chatMessages && chatMessages.children.length === 0) {
                    const messageElement = document.createElement('div');
                    messageElement.classList.add('message', 'bot-message');
                    messageElement.textContent = "Hello! I can help explain how to identify phishing URLs and why this URL might have been flagged as suspicious. What would you like to know more?";
                    chatMessages.appendChild(messageElement);
                }
            }
        };
    }
}); 
