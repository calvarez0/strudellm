class PopupController {
    constructor() {
        this.apiKeyInput = document.getElementById('apiKey');
        this.toggleApiKeyBtn = document.getElementById('toggleApiKey');
        this.saveApiKeyBtn = document.getElementById('saveApiKey');
        this.statusDot = document.getElementById('statusDot');
        this.statusText = document.getElementById('statusText');
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadApiKey();
        this.checkStatus();
    }
    
    setupEventListeners() {
        this.toggleApiKeyBtn.addEventListener('click', () => this.toggleApiKeyVisibility());
        this.saveApiKeyBtn.addEventListener('click', () => this.saveApiKey());
        
        this.apiKeyInput.addEventListener('input', () => {
            this.resetSaveButton();
        });
        
        this.apiKeyInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveApiKey();
            }
        });
    }
    
    toggleApiKeyVisibility() {
        const isPassword = this.apiKeyInput.type === 'password';
        this.apiKeyInput.type = isPassword ? 'text' : 'password';
        this.toggleApiKeyBtn.textContent = isPassword ? '🙈' : '👁';
    }
    
    async loadApiKey() {
        try {
            const response = await this.sendMessage({ type: 'GET_API_KEY' });
            if (response.apiKey) {
                this.apiKeyInput.value = response.apiKey;
                this.updateStatus('ready', 'API key configured');
            } else {
                this.updateStatus('error', 'No API key configured');
            }
        } catch (error) {
            console.error('Error loading API key:', error);
            this.updateStatus('error', 'Error loading configuration');
        }
    }
    
    async saveApiKey() {
        const apiKey = this.apiKeyInput.value.trim();
        
        if (!apiKey) {
            this.showSaveButtonState('error', 'API key required');
            return;
        }
        
        if (!this.isValidApiKey(apiKey)) {
            this.showSaveButtonState('error', 'Invalid API key format');
            return;
        }
        
        this.showSaveButtonState('loading', 'Saving...');
        
        try {
            const response = await this.sendMessage({
                type: 'SET_API_KEY',
                apiKey: apiKey
            });
            
            if (response.success) {
                this.showSaveButtonState('success', 'Saved!');
                this.updateStatus('ready', 'API key configured');
                
                setTimeout(() => {
                    this.resetSaveButton();
                }, 2000);
            } else {
                this.showSaveButtonState('error', response.error || 'Failed to save');
            }
        } catch (error) {
            console.error('Error saving API key:', error);
            this.showSaveButtonState('error', 'Save failed');
        }
    }
    
    isValidApiKey(apiKey) {
        // Basic validation for Gemini API key format
        return apiKey.length > 20 && apiKey.startsWith('AI');
    }
    
    showSaveButtonState(state, text) {
        this.saveApiKeyBtn.className = `save-btn ${state}`;
        this.saveApiKeyBtn.textContent = text;
    }
    
    resetSaveButton() {
        this.saveApiKeyBtn.className = 'save-btn';
        this.saveApiKeyBtn.textContent = 'Save API Key';
    }
    
    updateStatus(type, message) {
        this.statusDot.className = `status-dot ${type}`;
        this.statusText.textContent = message;
    }
    
    async checkStatus() {
        try {
            const response = await this.sendMessage({ type: 'GET_API_KEY' });
            if (response.apiKey) {
                this.updateStatus('ready', 'Ready to generate music');
            } else {
                this.updateStatus('error', 'Configure your API key to get started');
            }
        } catch (error) {
            this.updateStatus('error', 'Extension error');
        }
    }
    
    sendMessage(message) {
        return new Promise((resolve, reject) => {
            chrome.runtime.sendMessage(message, (response) => {
                if (chrome.runtime.lastError) {
                    reject(chrome.runtime.lastError);
                } else {
                    resolve(response);
                }
            });
        });
    }
}

// Initialize popup when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new PopupController());
} else {
    new PopupController();
}