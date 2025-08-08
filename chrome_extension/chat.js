// Chat functionality
document.addEventListener('DOMContentLoaded', function() {
  // Try to get the chat elements, with a fallback for delayed loading
  function initChat() {
    const chatButton = document.getElementById('chat-button');
    const chatWindow = document.getElementById('chat-window');
    const closeChat = document.getElementById('close-chat');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const sendButton = document.getElementById('send-button');
    const typingIndicator = document.getElementById('typing-indicator');
    
    // If elements aren't found, try again in a moment (might be loading async)
    if (!chatButton || !chatWindow) {
      console.log("Chat elements not found, retrying...");
      setTimeout(initChat, 100);
      return;
    }
    
    console.log("Chat elements initialized");
    
    // API endpoint for chat
    const API_ENDPOINT = 'https://honours-fastapi.tail05de9.ts.net/chat';
    // const API_ENDPOINT = 'http://localhost:8000/chat';

    // Get the current URL from the page
    function getCurrentURL() {
      // Try to get the URL from the page - it might be in different elements
      const urlElement = document.getElementById('url-for-highlight');
      if (urlElement && urlElement.textContent) {
        return urlElement.textContent;
      }
      
      // If we can't find it on the page, check if it's in storage
      return new Promise((resolve) => {
        chrome.storage.local.get(['blockedURL'], function(result) {
          resolve(result.blockedURL || '');
        });
      });
    }
    
    // Open chat window
    chatButton.addEventListener('click', function() {
      console.log("Chat button clicked");
      chatButton.style.display = 'none';
      chatWindow.style.display = 'flex';
      
      // Add welcome message if chat is empty
      if (chatMessages.children.length === 0) {
        addBotMessage("Hello! I can help explain how to identify phishing URLs and why this URL might have been flagged as suspicious. What would you like to know more?");
      }
    });
    
    // Close chat window
    closeChat.addEventListener('click', function() {
      chatWindow.style.display = 'none';
      chatButton.style.display = 'block';
    });
    
    // Send message on button click
    sendButton.addEventListener('click', sendMessage);
    
    // Send message on Enter key
    chatInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        sendMessage();
      }
    });
    
    async function sendMessage() {
      const message = chatInput.value.trim();
      if (message) {
        // Add user message
        addUserMessage(message);
        chatInput.value = '';
        
        // Show typing indicator
        typingIndicator.style.display = 'block';
        
        try {
          // Get the current URL
          const url = await getCurrentURL();
          
          // Call the API with the message and URL
          const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              message: message,
              url: url
            })
          });
          
          // Hide typing indicator
          typingIndicator.style.display = 'none';
          
          if (response.ok) {
            const data = await response.json();
            addBotMessage(data.response);
          } else {
            addBotMessage("I'm sorry, I encountered an error. Please try again later.");
            console.error("API Error:", response.status);
          }
        } catch (error) {
          // Hide typing indicator and show error message
          typingIndicator.style.display = 'none';
          addBotMessage("I'm sorry, I couldn't connect to our AI assistant. Please try again later.");
          console.error("Chat API Error:", error);
        }
        
        // Scroll to the bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }
    }
    
    function addUserMessage(text) {
      const messageElement = document.createElement('div');
      messageElement.classList.add('message', 'user-message');
      messageElement.textContent = text;
      chatMessages.appendChild(messageElement);
      
      // Scroll to the bottom
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    function addBotMessage(text) {
      const messageElement = document.createElement('div');
      messageElement.classList.add('message', 'bot-message');
      
      // Convert Markdown-style formatting to HTML
      // 1. Convert bold text: **text** to <strong>text</strong>
      let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      
      // 2. Convert bullet points: * item to <li>item</li>
      if (formattedText.includes('* ')) {
        // Split by new lines to find bullet points
        const lines = formattedText.split('\n');
        const processedLines = lines.map(line => {
          if (line.trim().startsWith('* ')) {
            // This is a bullet point
            return '<li>' + line.trim().substring(2) + '</li>';
          }
          return '<p>' + line + '</p>';
        });
        
        // Replace consecutive bullet points with <ul> lists
        let inList = false;
        let finalHtml = '';
        
        for (let i = 0; i < processedLines.length; i++) {
          const line = processedLines[i];
          
          if (line.startsWith('<li>')) {
            if (!inList) {
              finalHtml += '<ul>';
              inList = true;
            }
            finalHtml += line;
          } else {
            if (inList) {
              finalHtml += '</ul>';
              inList = false;
            }
            finalHtml += line;
          }
        }
        
        // Close any open list
        if (inList) {
          finalHtml += '</ul>';
        }
        
        // Set the formatted HTML
        formattedText = finalHtml;
      } else {
        // If no bullet points, wrap text in paragraphs
        formattedText = '<p>' + formattedText + '</p>';
      }
      
      // Set the formatted HTML
      messageElement.innerHTML = formattedText;
      
      // Add CSS to fix list styling in messages
      const style = document.createElement('style');
      if (!document.getElementById('chat-message-styles')) {
        style.id = 'chat-message-styles';
        style.textContent = `
          .bot-message ul {
            margin: 0;
            padding-left: 20px;
          }
          .bot-message li {
            margin-bottom: 5px;
          }
          .bot-message p {
            margin: 0 0 10px 0;
          }
          .bot-message p:last-child {
            margin-bottom: 0;
          }
        `;
        document.head.appendChild(style);
      }
      
      chatMessages.appendChild(messageElement);
      
      // Scroll to the bottom
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  }
  
  // Start the initialization process
  initChat();
}); 
