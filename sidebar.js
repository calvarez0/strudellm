class StrudelSidebar {
    constructor() {
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.chatMessages = document.getElementById('chatMessages');
        this.apiStatus = document.getElementById('apiStatus');
        this.closeButton = document.getElementById('closeSidebar');
        this.chatHistory = []; // Store conversation history
        
        this.init();
    }
    
    init() {
        this.messageInput.addEventListener('input', () => this.toggleSendButton());
        this.messageInput.addEventListener('keypress', (e) => this.handleKeyPress(e));
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.closeButton.addEventListener('click', () => this.closeSidebar());
        
        // Auto-resize textarea
        this.messageInput.addEventListener('input', () => this.autoResizeTextarea());
    }
    
    toggleSendButton() {
        const hasText = this.messageInput.value.trim().length > 0;
        this.sendButton.disabled = !hasText;
    }
    
    handleKeyPress(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!this.sendButton.disabled) {
                this.sendMessage();
            }
        }
    }
    
    autoResizeTextarea() {
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 120) + 'px';
    }
    
    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message) return;
        
        // Add user message to history and UI
        this.chatHistory.push({ role: 'user', content: message });
        this.addMessage(message, 'user');
        this.messageInput.value = '';
        this.toggleSendButton();
        this.autoResizeTextarea();
        
        this.setStatus('loading', 'Generating music...');
        
        try {
            // Pass full chat history for context
            const response = await this.callGeminiAPI(message, this.chatHistory);
            
            // Add assistant response to history and UI
            this.chatHistory.push({ role: 'assistant', content: response });
            this.addMessage(response, 'assistant', true);
            this.setStatus('ready', 'Ready');
            
        } catch (error) {
            console.error('Error calling Gemini API:', error);
            const errorMsg = 'Sorry, I encountered an error generating your music. Please try again.';
            this.addMessage(errorMsg, 'assistant');
            this.setStatus('error', 'Error');
            
            // Don't add error messages to history to avoid contaminating context
        }
    }
    
    addMessage(content, sender, isCode = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        if (isCode && sender === 'assistant') {
            const parts = content.split('```');
            if (parts.length > 1) {
                // Handle code blocks
                contentDiv.innerHTML = '';
                
                for (let i = 0; i < parts.length; i++) {
                    if (i % 2 === 0) {
                        // Regular text
                        if (parts[i].trim()) {
                            const textDiv = document.createElement('div');
                            textDiv.textContent = parts[i].trim();
                            contentDiv.appendChild(textDiv);
                        }
                    } else {
                        // Code block
                        const codeContainer = document.createElement('div');
                        const codeBlock = document.createElement('div');
                        codeBlock.className = 'code-block';
                        
                        // Remove language identifier if present (e.g., "javascript")
                        let codeContent = parts[i].replace(/^[a-z]*\n/, '').trim();
                        
                        // Preserve line breaks and proper formatting
                        codeBlock.style.whiteSpace = 'pre-wrap';
                        codeBlock.textContent = codeContent;
                        
                        const applyButton = document.createElement('button');
                        applyButton.className = 'apply-code-btn';
                        applyButton.textContent = '▶️ Apply & Run';
                        applyButton.onclick = (event) => this.applyCode(codeContent, event);
                        
                        codeContainer.appendChild(codeBlock);
                        codeContainer.appendChild(applyButton);
                        contentDiv.appendChild(codeContainer);
                    }
                }
            } else {
                contentDiv.textContent = content;
            }
        } else {
            contentDiv.textContent = content;
        }
        
        messageDiv.appendChild(contentDiv);
        this.chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
    
    async callGeminiAPI(message, chatHistory = []) {
        return new Promise((resolve, reject) => {
            // Send message to parent window (content script) instead of background directly
            const messageId = Date.now() + Math.random();
            console.log('[Sidebar] Starting API call:', { messageId, messageLength: message.length, historyLength: chatHistory.length });
            
            const handleMessage = (event) => {
                if (event.data.type === 'GEMINI_RESPONSE' && event.data.messageId === messageId) {
                    console.log('[Sidebar] Received response:', { messageId, hasResult: !!event.data.result, hasError: !!event.data.error });
                    window.removeEventListener('message', handleMessage);
                    if (event.data.error) {
                        reject(new Error(event.data.error));
                    } else {
                        resolve(event.data.result);
                    }
                }
            };
            
            window.addEventListener('message', handleMessage);
            
            console.log('[Sidebar] Sending message to parent window');
            window.parent.postMessage({
                type: 'GENERATE_MUSIC',
                message: message,
                chatHistory: chatHistory,
                messageId: messageId
            }, '*');
            
            // Timeout after 30 seconds
            setTimeout(() => {
                console.log('[Sidebar] Request timed out:', messageId);
                window.removeEventListener('message', handleMessage);
                reject(new Error('Request timeout'));
            }, 30000);
        });
    }
    
    applyCode(code, event) {
        const clickedButton = event.target;
        
        // Show loading state
        this.showApplyLoading(clickedButton);
        
        // Send code to content script to apply to Strudel REPL
        window.parent.postMessage({
            type: 'APPLY_STRUDEL_CODE',
            code: code.trim()
        }, '*');
        
        // Show success feedback
        setTimeout(() => {
            this.showApplySuccess(clickedButton);
        }, 500);
    }
    
    showApplyLoading(button) {
        button.textContent = '⏳ Applying...';
        button.style.background = '#ffc107';
        button.disabled = true;
    }
    
    showApplySuccess(button) {
        button.textContent = '✅ Applied & Running!';
        button.style.background = '#28a745';
        button.disabled = false;
        
        setTimeout(() => {
            button.textContent = '▶️ Apply & Run';
            button.style.background = '';
        }, 2000);
        
        this.setStatus('ready', 'Code applied and running!');
        setTimeout(() => {
            this.setStatus('ready', 'Ready');
        }, 2000);
    }
    
    showApplyError(button, message) {
        button.textContent = '❌ Apply Failed';
        button.style.background = '#dc3545';
        button.disabled = false;
        
        setTimeout(() => {
            button.textContent = '▶️ Apply & Run';
            button.style.background = '';
        }, 2000);
        
        this.setStatus('error', message || 'Failed to apply code');
        setTimeout(() => {
            this.setStatus('ready', 'Ready');
        }, 3000);
    }
    
    setStatus(type, text) {
        const indicator = this.apiStatus.querySelector('.status-indicator');
        const statusText = this.apiStatus.querySelector('.status-text');
        
        indicator.className = `status-indicator ${type}`;
        statusText.textContent = text;
    }
    
    closeSidebar() {
        window.parent.postMessage({
            type: 'CLOSE_SIDEBAR'
        }, '*');
    }
}

// Initialize sidebar when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new StrudelSidebar());
} else {
    new StrudelSidebar();
}