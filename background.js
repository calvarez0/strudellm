// Background service worker for Strudel AI Extension

// Store API key
let geminiApiKey = null;

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
    console.log('Strudel AI Extension installed');
    
    // Try to get API key from storage
    chrome.storage.sync.get(['geminiApiKey'], (result) => {
        if (result.geminiApiKey) {
            geminiApiKey = result.geminiApiKey;
        }
    });
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'GENERATE_MUSIC') {
        handleMusicGeneration(request.message, sendResponse, request.chatHistory);
        return true; // Keep the message channel open for async response
    } else if (request.type === 'SET_API_KEY') {
        setApiKey(request.apiKey, sendResponse);
        return true;
    } else if (request.type === 'GET_API_KEY') {
        sendResponse({ apiKey: geminiApiKey });
        return false;
    }
});

async function handleMusicGeneration(userMessage, sendResponse, chatHistory = []) {
    console.log('[Background] Handling music generation:', { 
        hasApiKey: !!geminiApiKey, 
        messageLength: userMessage.length, 
        historyLength: chatHistory.length 
    });
    
    if (!geminiApiKey) {
        console.error('[Background] No API key available');
        sendResponse({ error: 'Please set your Gemini API key in the extension popup' });
        return;
    }
    
    try {
        console.log('[Background] Calling generateStrudelCode');
        const strudelCode = await generateStrudelCode(userMessage, chatHistory);
        console.log('[Background] Generated code successfully, length:', strudelCode.length);
        sendResponse({ result: strudelCode });
    } catch (error) {
        console.error('[Background] Error generating music:', error);
        sendResponse({ error: error.message || 'Failed to generate music' });
    }
}

async function generateStrudelCode(userMessage, chatHistory = []) {
    const prompt = createStrudelPrompt(userMessage, chatHistory);
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.8,
                maxOutputTokens: 1024,
            }
        })
    });
    
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }
    
    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error('No content generated');
    }
    
    return data.candidates[0].content.parts[0].text;
}

function createStrudelPrompt(userMessage, chatHistory = []) {
    let contextSection = '';
    
    // Add conversation context if available
    if (chatHistory.length > 0) {
        contextSection = `\n=== CONVERSATION CONTEXT ===\n`;
        
        // Include last 6 messages for context (3 exchanges)
        const recentHistory = chatHistory.slice(-6);
        
        recentHistory.forEach((msg) => {
            if (msg.role === 'user') {
                contextSection += `User: "${msg.content}"\n`;
            } else if (msg.role === 'assistant') {
                // Extract just the explanation, not the code
                const explanation = msg.content.split('```')[0].trim();
                contextSection += `Assistant: ${explanation}\n`;
            }
        });
        
        contextSection += `\nCurrent request: "${userMessage}"\n`;
        contextSection += `\nIMPORTANT: Learn from the conversation above. If the user said something was "too fast", "too complex", "trash", or gave other feedback, ADJUST accordingly. Make improvements based on their specific criticism.\n`;
    } else {
        contextSection = `\nUser request: "${userMessage}"`;
    }

    return `You are an expert Strudel live coding assistant. Strudel is a JavaScript port of TidalCycles for creating algorithmic music patterns in the browser.
${contextSection}

=== STRUDEL SYNTAX REFERENCE ===

CORE PATTERN FUNCTIONS:
- s("sample_name") - select sound/sample
- note("c d e f") - musical notes
- n("0 1 2 3") - sample numbers/variations
- sound("synth_name") - synthesizer sounds

MINI-NOTATION (use double quotes ""):
- Sequences: "c d e f" (space-separated)
- Rests: "c ~ e ~" (~ = silence)
- Groups: "c [d e] f" (subdivisions)
- Repetition: "c*2 d*3" (repeat notes)
- Alternation: "c|d e|f" (choose randomly)
- Elongation: "c@2 d" (stretch duration)
- Fast/slow patterns: "c d e f/2" or "c d e f*2"
- Sample selection: "bd:0 bd:1" (sample variations)

CHAINING FUNCTIONS (use dots):
- s("bd sd").lpf(1000).room(0.5)
- note("c d e f").sound("piano").delay(0.3)

DRUM SAMPLES:
- bd (bass drum/kick)
- sd (snare drum)
- hh (closed hi-hat)
- oh (open hi-hat)
- cp (clap)
- rim (rimshot)
- cr (crash)
- rd (ride)
- ht/mt/lt (high/mid/low tom)
- sh (shaker)
- cb (cowbell)
- perc (percussion)
- fx (effects)

SAMPLE BANKS:
- .bank("RolandTR808") - classic 808 sounds
- .bank("RolandTR909") - classic 909 sounds

SYNTHESIZER SOUNDS:
- "sawtooth", "sine", "square", "triangle"
- "piano", "pad", "brass", "strings"
- "bass", "lead", "pluck"

AUDIO EFFECTS (validated working functions):
- .lpf(freq) - low-pass filter (cutoff frequency)
- .hpf(freq) - high-pass filter  
- .bpf(freq) - band-pass filter
- .delay(amount) - delay/echo (0-1)
- .room(size) - reverb (0-1)
- .pan(position) - stereo panning (-1 to 1)
- .gain(volume) - volume control
- .distort(amount) - wave shaping distortion (0-10, can get loud!)
- .crush(depth) - bit crushing (1=drastic, 16=subtle)
- .coarse(factor) - sample rate reduction
- .vowel("a e i o") - formant filter for vowel sounds
- .speed(rate) - playback speed/pitch
- .attack(time) - attack envelope
- .decay(time) - decay envelope  
- .sustain(level) - sustain level
- .release(time) - release envelope

TIME MANIPULATION:
- .slow(factor) - slow down pattern
- .fast(factor) - speed up pattern
- .every(n, func) - apply function every n cycles
- .iter(n) - iterate pattern n times with shifts
- .ply(n) - repeat each event n times

PATTERN COMBINATION:
- stack("pattern1", "pattern2") - layer patterns
- cat("pattern1", "pattern2") - concatenate patterns
- seq("a", "b", "c") - sequence patterns

CONTROL FUNCTIONS:
- setcpm(tempo) - set tempo (beats per minute)
- silence() - create silence
- pure(value) - create static pattern

MUSICAL THEORY:
- Notes: c, d, e, f, g, a, b (with octave numbers: c3, d4)
- Sharps/flats: c#, db, f#, bb
- Chords: note("c e g") for C major triad
- Scales: note("c d e f g a b c5") for C major scale

EXAMPLE PATTERNS:

WORKING EXAMPLES:

Drum patterns:
\`\`\`javascript
s("bd sd hh sd").bank("RolandTR808")
s("bd*2 sd hh [~ sd]").room(0.3)
s("bd ~ sd ~, hh*8").gain(0.7)
\`\`\`

Melodies and synths:
\`\`\`javascript
note("c3 e3 g3 c4").sound("piano").lpf(2000)
note("c d e f g a g f").sound("sawtooth").delay(0.2)
note("c3 [e3 g3] c4").sound("pad").room(0.8)
\`\`\`

Distorted sounds:
\`\`\`javascript
note("c2 f2 g2").sound("sawtooth").distort(2).lpf(800)
s("bd sd hh cp").crush("<16 8 4 2>")
sound("hh*8").coarse("<1 4 8 16>").gain(0.5)
\`\`\`

Layered patterns:
\`\`\`javascript
stack(
  s("bd*2 sd"),
  s("hh*8").gain(0.3),
  note("c3 e3 g3").sound("piano")
)
\`\`\`

STRICT SYNTAX RULES:
- Use ONLY double quotes for patterns: "bd sd" not 'bd sd'
- NO JavaScript variables (const, let, var) - write patterns directly
- NO Math.random() - use alternation patterns like "<0 1 -1 2>" 
- NO x.cycle or complex lambda functions - use simple functions only
- NO semicolons - Strudel doesn't need them
- Use .every(n, x => x.functionName()) for simple modifications only
- Correct effect names: .distort() NOT .distortion()
- Use setcpm(120) as separate statement, not chained
- Use sound() when chaining after note(), not .sound()
- NEVER create variables - write one continuous pattern expression
- NEVER use complex JavaScript - this is Strudel mini-notation, not JS

VALID STRUDEL EXAMPLES (COPY THESE PATTERNS):
- Simple drums: s("bd sd hh sd").bank("RolandTR808")
- Complex rhythms: s("bd*2 [~ sd] hh oh cp").room(0.3).gain(0.8)  
- Layered patterns: stack(s("bd sd"), note("c e g").sound("piano"))
- Tempo change: setcpm(140) THEN your pattern on next line

INVALID PATTERNS (NEVER USE):
❌ const kick = s("bd") 
❌ Math.random() * 2 - 1
❌ x.cycle % 2 ? 0.8 : 0.5
❌ sound("bd").setcpm(120)

Generate syntactically correct Strudel code that:
1. Uses ONLY mini-notation with double quotes
2. NO JavaScript variables or Math functions  
3. ONE simple pattern or stack() expression
4. Uses ONLY the validated functions listed above
5. Is ready to run in the Strudel REPL immediately

IMPORTANT: Provide ONLY ONE complete, working code example. Do not include variations, alternatives, or multiple examples.

Response format:
1. Brief explanation (1-2 sentences max)
2. Single code block with complete Strudel code (NO variables, NO complex JS)
3. No additional variations or examples

Keep it concise and focused on one musical idea.`;
}

function setApiKey(apiKey, sendResponse) {
    geminiApiKey = apiKey;
    
    // Store in chrome.storage
    chrome.storage.sync.set({ geminiApiKey: apiKey }, () => {
        if (chrome.runtime.lastError) {
            sendResponse({ error: chrome.runtime.lastError.message });
        } else {
            sendResponse({ success: true });
        }
    });
}

// Load API key on startup
chrome.storage.sync.get(['geminiApiKey'], (result) => {
    if (result.geminiApiKey) {
        geminiApiKey = result.geminiApiKey;
    }
});