class StrudelAIExtension {
    constructor() {
        this.sidebar = null;
        this.toggleButton = null;
        this.isOpen = false;
        
        this.init();
    }
    
    init() {
        // Wait for page to load
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupExtension());
        } else {
            this.setupExtension();
        }
    }
    
    setupExtension() {
        this.createToggleButton();
        this.setupMessageListener();
        
        // Check if we're on the right page
        if (this.isStrudelPage()) {
            console.log('Strudel AI Extension loaded on', window.location.href);
        }
    }
    
    isStrudelPage() {
        return window.location.hostname.includes('strudel.cc') || 
               window.location.hostname.includes('strudel');
    }
    
    createToggleButton() {
        this.toggleButton = document.createElement('button');
        this.toggleButton.className = 'strudel-ai-toggle';
        this.toggleButton.innerHTML = '🎵';
        this.toggleButton.title = 'Toggle Strudel AI Assistant';
        this.toggleButton.addEventListener('click', () => this.toggleSidebar());
        
        document.body.appendChild(this.toggleButton);
    }
    
    async toggleSidebar() {
        console.log('[Content] Toggle sidebar clicked, current state:', this.isOpen);
        
        if (this.isOpen) {
            console.log('[Content] Closing sidebar');
            this.closeSidebar();
        } else {
            console.log('[Content] Opening sidebar');
            await this.openSidebar();
        }
    }
    
    async openSidebar() {
        console.log('[Content] Opening sidebar, current sidebar:', this.sidebar);
        
        if (this.sidebar) {
            console.log('[Content] Adding open class to existing sidebar');
            this.sidebar.classList.add('open');
        } else {
            console.log('[Content] Creating new sidebar');
            await this.createSidebar();
        }
        
        this.isOpen = true;
        this.toggleButton.classList.add('active');
        this.toggleButton.innerHTML = '✕';
        
        // Debug: Check if sidebar is actually in DOM and visible
        setTimeout(() => {
            if (this.sidebar) {
                const rect = this.sidebar.getBoundingClientRect();
                console.log('[Content] Sidebar rect:', rect);
                console.log('[Content] Sidebar classes:', this.sidebar.className);
                console.log('[Content] Sidebar style:', this.sidebar.style.cssText);
            }
        }, 100);
    }
    
    closeSidebar() {
        if (this.sidebar) {
            this.sidebar.classList.remove('open');
        }
        
        this.isOpen = false;
        this.toggleButton.classList.remove('active');
        this.toggleButton.innerHTML = '🎵';
    }
    
    async createSidebar() {
        console.log('[Content] Creating sidebar...');
        
        // Create sidebar container
        this.sidebar = document.createElement('div');
        this.sidebar.className = 'strudel-ai-sidebar';
        
        // Create the sidebar HTML structure directly
        this.createDirectSidebarHTML();
        
        document.body.appendChild(this.sidebar);
        console.log('[Content] Sidebar added to DOM, classes:', this.sidebar.className);
        
        // Initialize sidebar functionality
        this.initializeSidebar();
        
        // Add open class after a brief delay for animation
        setTimeout(() => {
            console.log('[Content] Adding open class to sidebar');
            this.sidebar.classList.add('open');
            console.log('[Content] Sidebar classes after open:', this.sidebar.className);
        }, 50);
    }
    
    createDirectSidebarHTML() {
        this.sidebar.innerHTML = `
            <div class="sidebar-container">
                <div class="sidebar-header">
                    <h3>🎵 Strudel AI Assistant</h3>
                    <button class="close-btn" id="closeSidebar">×</button>
                </div>
                
                <div class="chat-container">
                    <div class="chat-messages" id="chatMessages">
                        <div class="message assistant">
                            <div class="message-content">
                                Hi! I'm your Strudel AI assistant. Describe the music you want to create and I'll generate Strudel code for you!
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="input-container">
                    <div class="input-wrapper">
                        <textarea 
                            id="messageInput" 
                            placeholder="Describe the music you want to make..." 
                            rows="3"></textarea>
                        <button id="sendButton" disabled>
                            <span class="send-icon">→</span>
                        </button>
                    </div>
                </div>
                
                <div class="status-bar">
                    <div class="api-status" id="apiStatus">
                        <span class="status-indicator"></span>
                        <span class="status-text">Ready</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    initializeSidebar() {
        const messageInput = this.sidebar.querySelector('#messageInput');
        const sendButton = this.sidebar.querySelector('#sendButton');
        const chatMessages = this.sidebar.querySelector('#chatMessages');
        const closeButton = this.sidebar.querySelector('#closeSidebar');
        
        // Store references for later use
        this.messageInput = messageInput;
        this.sendButton = sendButton;
        this.chatMessages = chatMessages;
        this.chatHistory = [];
        
        // Set up event listeners
        messageInput.addEventListener('input', () => this.toggleSendButton());
        messageInput.addEventListener('keypress', (e) => this.handleKeyPress(e));
        sendButton.addEventListener('click', () => this.sendMessage());
        closeButton.addEventListener('click', () => this.closeSidebar());
        
        // Auto-resize textarea
        messageInput.addEventListener('input', () => this.autoResizeTextarea());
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
        
        console.log('[Content] Sending message:', message);
        
        // Add user message to history and UI
        this.chatHistory.push({ role: 'user', content: message });
        this.addMessage(message, 'user');
        this.messageInput.value = '';
        this.toggleSendButton();
        this.autoResizeTextarea();
        
        this.setStatus('loading', 'Generating music...');
        
        try {
            // Send to background script
            const response = await this.callGeminiAPI(message, this.chatHistory);
            
            // Add assistant response to history and UI
            this.chatHistory.push({ role: 'assistant', content: response });
            this.addMessage(response, 'assistant', true);
            this.setStatus('ready', 'Ready');
            
        } catch (error) {
            console.error('[Content] Error calling Gemini API:', error);
            const errorMsg = 'Sorry, I encountered an error generating your music. Please try again.';
            this.addMessage(errorMsg, 'assistant');
            this.setStatus('error', 'Error');
        }
    }
    
    async callGeminiAPI(message, chatHistory = []) {
        return new Promise((resolve, reject) => {
            const messageId = Date.now() + Math.random();
            console.log('[Content] Calling Gemini API directly from content script');
            
            chrome.runtime.sendMessage({
                type: 'GENERATE_MUSIC',
                message: message,
                chatHistory: chatHistory
            }, (response) => {
                if (chrome.runtime.lastError) {
                    console.error('[Content] Runtime error:', chrome.runtime.lastError);
                    reject(chrome.runtime.lastError);
                } else if (response.error) {
                    reject(new Error(response.error));
                } else {
                    resolve(response.result);
                }
            });
        });
    }
    
    addMessage(content, sender, isCode = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        if (isCode && sender === 'assistant') {
            const parts = content.split('```');
            if (parts.length > 1) {
                contentDiv.innerHTML = '';
                
                for (let i = 0; i < parts.length; i++) {
                    if (i % 2 === 0) {
                        if (parts[i].trim()) {
                            const textDiv = document.createElement('div');
                            textDiv.textContent = parts[i].trim();
                            contentDiv.appendChild(textDiv);
                        }
                    } else {
                        const codeContainer = document.createElement('div');
                        const codeBlock = document.createElement('div');
                        codeBlock.className = 'code-block';
                        
                        let codeContent = parts[i].replace(/^[a-z]*\n/, '').trim();
                        codeBlock.style.whiteSpace = 'pre-wrap';
                        codeBlock.textContent = codeContent;
                        
                        // Auto-apply the code immediately (no button needed)
                        console.log('[Content] Auto-applying generated code...');
                        setTimeout(() => {
                            this.applyCodeToStrudel(codeContent).then((success) => {
                                if (success) {
                                    console.log('[Content] Code auto-applied successfully');
                                } else {
                                    console.log('[Content] Code auto-applied but may need manual run');
                                }
                            });
                        }, 500); // Small delay to ensure message is displayed first
                        
                        codeContainer.appendChild(codeBlock);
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
        
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
    
    
    setStatus(type, text) {
        const indicator = this.sidebar.querySelector('.status-indicator');
        const statusText = this.sidebar.querySelector('.status-text');
        
        if (indicator && statusText) {
            indicator.className = `status-indicator ${type}`;
            statusText.textContent = text;
        }
    }
    
    setupMessageListener() {
        // This is no longer needed since we're not using iframe
        // All functionality is now handled directly in the content script
    }
    
    async applyCodeToStrudel(code) {
        console.log('[Content] Applying code to Strudel:', code.substring(0, 50) + '...');
        
        // Wait a moment for any loading to complete
        await this.waitForStrudelReady();
        
        // Find the Strudel editor/REPL
        const codeEditor = this.findStrudelEditor();
        
        if (codeEditor) {
            console.log('[Content] Found editor, setting content');
            const success = this.setEditorContent(codeEditor, code);
            
            if (success) {
                // Wait a moment for the code to be set
                await this.sleep(100);
                
                // Try to trigger evaluation
                const evalSuccess = await this.evaluateStrudelCode();
                
                if (evalSuccess) {
                    this.showNotification('✅ Code applied and running!', 'success');
                } else {
                    this.showNotification('⚠️ Code applied but may not be running. Try pressing Ctrl+Enter in the editor.', 'warning');
                }
            } else {
                this.showNotification('❌ Failed to apply code to editor.', 'error');
            }
        } else {
            console.warn('[Content] Could not find Strudel editor');
            this.showNotification('❌ Could not find Strudel editor. Make sure you\'re on the REPL page.', 'error');
        }
    }
    
    async waitForStrudelReady(maxAttempts = 10) {
        for (let i = 0; i < maxAttempts; i++) {
            if (this.findStrudelEditor()) {
                return true;
            }
            await this.sleep(200);
        }
        return false;
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    findStrudelEditor() {
        // Strudel-specific selectors first
        const strudelSelectors = [
            // Strudel REPL specific (most common)
            '#code .cm-editor',
            '#code .cm-content',
            '#code',
            '.cm-editor.cm-focused',
            '.cm-editor',
            '[data-testid="strudel-editor"]',
            '#strudel-editor',
            '.strudel-editor',
            // CodeMirror variations
            '.CodeMirror-focused',
            '.CodeMirror',
            // Generic editor selectors
            '.monaco-editor',
            '[contenteditable="true"]',
            'textarea[data-editor="true"]',
            '[role="textbox"]',
            '#editor',
            '.editor'
        ];
        
        // Also check for elements that contain code patterns
        const potentialEditors = [];
        
        for (const selector of strudelSelectors) {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                if (this.isLikelyStrudelEditor(element)) {
                    potentialEditors.push({ element, priority: strudelSelectors.indexOf(selector) });
                }
            });
        }
        
        if (potentialEditors.length > 0) {
            // Sort by priority (lower index = higher priority)
            potentialEditors.sort((a, b) => a.priority - b.priority);
            const editor = potentialEditors[0].element;
            console.log('[Content] Found Strudel editor:', editor.className, editor.tagName);
            return editor;
        }
        
        console.warn('[Content] No Strudel editor found');
        return null;
    }
    
    isLikelyStrudelEditor(element) {
        // Check if element looks like a Strudel code editor
        const rect = element.getBoundingClientRect();
        
        // Must be visible and reasonably sized
        if (rect.width < 100 || rect.height < 50) return false;
        
        // Check for CodeMirror classes or characteristics
        if (element.classList.contains('cm-editor') || 
            element.classList.contains('CodeMirror') ||
            element.querySelector('.cm-line') ||
            element.querySelector('.CodeMirror-line')) {
            return true;
        }
        
        // Check if it's an editable element in the main area
        if (element.contentEditable === 'true' || element.tagName === 'TEXTAREA') {
            // Should be in a prominent position (likely main editor)
            return rect.width > 200 && rect.height > 100;
        }
        
        return false;
    }
    
    setEditorContent(editor, code) {
        console.log('[Content] Attempting to set editor content, editor type:', editor.className);
        
        // Try CodeMirror 6 first (most common in Strudel)
        if (editor.classList.contains('cm-editor')) {
            return this.setCodeMirror6Content(editor, code);
        }
        
        // Try CodeMirror 5
        if (editor.classList.contains('CodeMirror') || editor.CodeMirror) {
            return this.setCodeMirror5Content(editor, code);
        }
        
        // Try Monaco Editor
        if (editor.classList.contains('monaco-editor')) {
            return this.setMonacoContent(editor, code);
        }
        
        // Try standard textarea/input
        if (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT') {
            return this.setTextAreaContent(editor, code);
        }
        
        // Try contentEditable
        if (editor.contentEditable === 'true') {
            return this.setContentEditableContent(editor, code);
        }
        
        console.warn('[Content] Could not set editor content - unknown editor type:', editor.tagName, editor.className);
        return false;
    }
    
    setCodeMirror6Content(editor, code) {
        try {
            console.log('[Content] Accessing CodeMirror 6 view...');

            // Method 1: Direct property access (most common)
            let view = editor.cmView || editor.codemirror || editor.cm;

            // For strudel.cc, check if we need to look in the parent #code element
            if (!view && editor.id === 'code') {
                const cmEditor = editor.querySelector('.cm-editor');
                if (cmEditor) {
                    view = cmEditor.cmView || cmEditor.codemirror || cmEditor.cm;
                    editor = cmEditor; // Update editor reference
                }
            }

            if (!view) {
                // Method 2: Check for hidden/internal properties
                const props = Object.getOwnPropertyNames(editor);
                console.log('[Content] Available properties:', props.filter(p => p.includes('cm') || p.includes('view') || p.includes('state')));

                for (const prop of props) {
                    const candidate = editor[prop];
                    if (candidate && typeof candidate === 'object' && candidate.state && candidate.dispatch) {
                        console.log('[Content] Found CodeMirror view via property:', prop);
                        view = candidate;
                        break;
                    }
                }
            }

            if (!view) {
                // Method 3: Try to access through DOM events or focus
                editor.focus();

                // Check if focusing revealed the view
                view = editor.cmView || editor.codemirror || editor.cm;

                if (!view) {
                    // Try triggering a click to activate editor
                    editor.click();
                    view = editor.cmView || editor.codemirror || editor.cm;
                }
            }
            
            // Apply the content using the correct CodeMirror 6 API
            if (view && view.state && view.dispatch) {
                console.log('[Content] Applying content with official CodeMirror 6 API');
                
                const transaction = view.state.update({
                    changes: {
                        from: 0,
                        to: view.state.doc.length,
                        insert: code
                    }
                });
                
                view.update([transaction]);
                view.focus();
                
                console.log('[Content] CodeMirror 6 content updated successfully');
                return true;
            }
            
            // Fallback: Direct DOM manipulation as last resort
            if (editor.querySelector('.cm-line')) {
                console.log('[Content] Using DOM fallback method');
                
                // Focus and select all content
                editor.focus();
                
                // Use modern approach with Selection API
                const selection = window.getSelection();
                const range = document.createRange();
                range.selectNodeContents(editor.querySelector('.cm-content') || editor);
                selection.removeAllRanges();
                selection.addRange(range);
                
                // Insert the new content
                document.execCommand('insertText', false, code);
                
                return true;
            }
            
            console.error('[Content] Unable to find CodeMirror 6 view or fallback method');
            return false;
            
        } catch (error) {
            console.error('[Content] Error in setCodeMirror6Content:', error);
            return false;
        }
    }
    
    setCodeMirror5Content(editor, code) {
        try {
            const cm = editor.CodeMirror || editor;
            if (cm && typeof cm.setValue === 'function') {
                console.log('[Content] Setting CodeMirror 5 content');
                cm.setValue(code);
                return true;
            }
        } catch (error) {
            console.error('[Content] Error setting CodeMirror 5 content:', error);
        }
        return false;
    }
    
    setMonacoContent(editor, code) {
        try {
            const model = editor.getModel && editor.getModel();
            if (model && typeof model.setValue === 'function') {
                console.log('[Content] Setting Monaco content');
                model.setValue(code);
                return true;
            }
        } catch (error) {
            console.error('[Content] Error setting Monaco content:', error);
        }
        return false;
    }
    
    setTextAreaContent(editor, code) {
        try {
            console.log('[Content] Setting textarea content');
            editor.value = code;
            editor.dispatchEvent(new Event('input', { bubbles: true }));
            editor.dispatchEvent(new Event('change', { bubbles: true }));
            editor.focus();
            return true;
        } catch (error) {
            console.error('[Content] Error setting textarea content:', error);
        }
        return false;
    }
    
    setContentEditableContent(editor, code) {
        try {
            console.log('[Content] Setting contentEditable content');
            editor.textContent = code;
            editor.dispatchEvent(new Event('input', { bubbles: true }));
            editor.focus();
            return true;
        } catch (error) {
            console.error('[Content] Error setting contentEditable content:', error);
        }
        return false;
    }
    
    async evaluateStrudelCode() {
        console.log('[Content] Attempting to evaluate Strudel code');

        // First try to find and click play/run buttons
        const evalButtons = this.findEvaluationButtons();

        for (const button of evalButtons) {
            try {
                console.log('[Content] Clicking evaluation button:', button.className, button.textContent);
                button.click();
                await this.sleep(100);
                return true;
            } catch (error) {
                console.warn('[Content] Failed to click button:', error);
            }
        }

        // Try keyboard shortcuts on the editor
        const editor = this.findStrudelEditor();
        if (editor) {
            console.log('[Content] Trying keyboard shortcuts on editor');

            // Focus the editor first
            editor.focus();
            await this.sleep(50);

            // For strudel.cc, try Ctrl+Enter specifically on the #code element
            if (document.getElementById('code')) {
                const codeElement = document.getElementById('code');
                codeElement.focus();

                // Dispatch Ctrl+Enter on the code element
                codeElement.dispatchEvent(new KeyboardEvent('keydown', {
                    key: 'Enter',
                    ctrlKey: true,
                    bubbles: true,
                    cancelable: true
                }));
                await this.sleep(100);
            }

            // Try various common evaluation shortcuts
            const shortcuts = [
                { key: 'Enter', ctrlKey: true },      // Ctrl+Enter
                { key: 'Enter', shiftKey: true },     // Shift+Enter
                { key: 'Enter', metaKey: true },      // Cmd+Enter (Mac)
                { key: 'r', ctrlKey: true },          // Ctrl+R
                { key: 'p', ctrlKey: true }           // Ctrl+P
            ];

            for (const shortcut of shortcuts) {
                try {
                    editor.dispatchEvent(new KeyboardEvent('keydown', {
                        ...shortcut,
                        bubbles: true,
                        cancelable: true
                    }));
                    await this.sleep(50);
                } catch (error) {
                    console.warn('[Content] Keyboard shortcut failed:', error);
                }
            }

            return true;
        }

        // Fallback: try global keyboard shortcuts
        console.log('[Content] Trying global keyboard shortcuts');
        document.dispatchEvent(new KeyboardEvent('keydown', {
            key: 'Enter',
            ctrlKey: true,
            bubbles: true
        }));

        return false;
    }
    
    findEvaluationButtons() {
        const evalSelectors = [
            // Strudel-specific selectors first
            '#play-button',
            '.play-button',
            '[data-action="play"]',
            '[data-testid*="play"]',
            '[data-testid*="run"]',
            '[data-testid*="eval"]',
            // Common play/run patterns
            'button[title*="play" i]',
            'button[title*="run" i]',
            'button[title*="eval" i]',
            'button[title*="execute" i]',
            // Class-based selectors
            '.run-button',
            '.eval-button',
            'button[class*="play"]',
            'button[class*="run"]',
            // Icon-based (play symbols)
            'button:has([data-icon*="play"])',
            'button:has(.icon-play)',
            // Aria labels
            'button[aria-label*="play" i]',
            'button[aria-label*="run" i]',
            // Look for buttons near the editor
            '#code + button',
            '#code ~ button',
            '.editor-controls button',
            // Generic buttons that might be play buttons
            'button'
        ];
        
        const buttons = [];
        
        for (const selector of evalSelectors) {
            try {
                const elements = document.querySelectorAll(selector);
                elements.forEach(element => {
                    if (this.isLikelyPlayButton(element)) {
                        buttons.push(element);
                    }
                });
            } catch (error) {
                // Some selectors might fail, continue
            }
        }
        
        // Sort by likelihood (play buttons usually have play icons or text)
        return buttons.sort((a, b) => {
            const scoreA = this.getPlayButtonScore(a);
            const scoreB = this.getPlayButtonScore(b);
            return scoreB - scoreA;
        });
    }
    
    isLikelyPlayButton(element) {
        if (element.tagName !== 'BUTTON') return false;
        
        const text = (element.textContent || '').toLowerCase();
        const title = (element.title || '').toLowerCase();
        const ariaLabel = (element.getAttribute('aria-label') || '').toLowerCase();
        const className = (element.className || '').toLowerCase();
        
        // Look for play/run/eval indicators
        const indicators = ['play', 'run', 'eval', 'execute', '▶', '►', '⏵'];
        const allText = `${text} ${title} ${ariaLabel} ${className}`;
        
        return indicators.some(indicator => allText.includes(indicator));
    }
    
    getPlayButtonScore(button) {
        let score = 0;
        const text = (button.textContent || '').toLowerCase();
        const title = (button.title || '').toLowerCase();
        const ariaLabel = (button.getAttribute('aria-label') || '').toLowerCase();
        
        // Higher scores for more specific indicators
        if (text.includes('play') || title.includes('play')) score += 10;
        if (text.includes('run') || title.includes('run')) score += 8;
        if (text.includes('eval') || title.includes('eval')) score += 8;
        if (text.includes('▶') || text.includes('►')) score += 15;
        if (ariaLabel.includes('play') || ariaLabel.includes('run')) score += 5;
        
        return score;
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        
        const colors = {
            success: { bg: '#28a745', border: '#20853c' },
            error: { bg: '#dc3545', border: '#c82333' },
            warning: { bg: '#ffc107', border: '#e0a800' },
            info: { bg: '#17a2b8', border: '#138496' }
        };
        
        const color = colors[type] || colors.info;
        
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: ${color.bg};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            z-index: 10001;
            font-family: 'Monaco', monospace;
            font-size: 14px;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            border-left: 4px solid ${color.border};
            max-width: 350px;
            line-height: 1.4;
            animation: slideIn 0.3s ease-out;
        `;
        
        // Add slide-in animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Auto-remove after delay
        const delay = type === 'error' ? 7000 : 4000;
        setTimeout(() => {
            notification.style.animation = 'slideIn 0.3s ease-out reverse';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
                if (style.parentNode) {
                    style.remove();
                }
            }, 300);
        }, delay);
    }
}

// Initialize the extension
new StrudelAIExtension();