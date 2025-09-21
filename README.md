# Strudel AI Assistant Chrome Extension

A Chrome extension that adds an AI-powered music generation sidebar to [Strudel.cc](https://strudel.cc), allowing you to create algorithmic music patterns using natural language descriptions powered by Google's Gemini API.

## Features

- 🎵 **AI Music Generation**: Describe the music you want and get Strudel code
- 🎯 **Direct Integration**: Automatically applies generated code to the Strudel REPL
- 💬 **Chat Interface**: Intuitive sidebar chatbox for easy interaction
- 🔧 **Smart Code Injection**: Automatically finds and interacts with the Strudel editor
- 🎨 **Beautiful UI**: Dark theme that matches Strudel's aesthetic

## Installation

1. **Get a Gemini API Key**
   - Visit [Google AI Studio](https://ai.google.dev/)
   - Create an API key

2. **Install the Extension**
   - Clone or download this repository
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (top right toggle)
   - Click "Load unpacked" and select the extension folder
   - The extension icon should appear in your toolbar

3. **Configure API Key**
   - Click the extension icon in the toolbar
   - Enter your Gemini API key
   - Click "Save API Key"

## Usage

1. **Navigate to Strudel**
   - Go to [strudel.cc](https://strudel.cc)
   - Open the REPL or any pattern page

2. **Open AI Assistant**
   - Click the 🎵 button in the top-right corner
   - The AI assistant sidebar will slide in from the right

3. **Generate Music**
   - Type a description of the music you want to create
   - Examples:
     - "Create a funky drum pattern with bass drum and snare"
     - "Make a melodic sequence using piano sounds"
     - "Generate ambient pads with filter automation"
   - Press Enter or click the send button

4. **Apply Code**
   - Review the generated Strudel code in the chat
   - Click "Apply to Strudel" to insert it into the editor
   - The code will run automatically in most cases

## Example Interactions

**User**: "Create a simple drum pattern"
**AI**: "Here's a basic drum pattern with kick, snare, and hi-hats:
```javascript
s("bd sd hh sd").bank("RolandTR808")
```

**User**: "Make a melody in C major"
**AI**: "Here's a melodic sequence in C major:
```javascript
note("c4 d4 e4 f4 g4 a4 g4 f4").sound("sawtooth").lpf(800)
```

## Development

### File Structure
```
strudellm/
├── manifest.json          # Extension manifest
├── background.js          # Service worker for API calls
├── content.js            # Content script for Strudel integration
├── popup.html/css/js     # Extension popup interface
├── sidebar.html/css/js   # AI assistant sidebar
└── README.md            # Documentation
```

### Key Components

- **Content Script** (`content.js`): Injects the sidebar and handles Strudel REPL interaction
- **Background Script** (`background.js`): Manages Gemini API calls and data storage
- **Sidebar** (`sidebar.html/css/js`): The main chat interface
- **Popup** (`popup.html/css/js`): Extension configuration interface

## Supported Strudel Patterns

The AI assistant is trained to generate code using Strudel's pattern syntax:

- **Basic patterns**: `note("c d e f")`, `s("bd sd hh")`
- **Mini-notation**: `"c [d e] f*2"`, `"bd*2 sd"`
- **Sound sources**: `.sound("piano")`, `.s("808")`
- **Effects**: `.lpf(1000)`, `.delay(0.5)`, `.reverb(0.3)`
- **Timing**: `.slow(2)`, `.fast(1.5)`, `.iter(4)`

## Troubleshooting

### Extension Not Working
- Make sure you're on `strudel.cc`
- Check that the extension is enabled in `chrome://extensions/`
- Refresh the Strudel page after installing

### API Errors
- Verify your Gemini API key is correct
- Check your internet connection
- Make sure your API key has sufficient quota

### Code Not Applying
- Make sure you're on a Strudel REPL page
- Try clicking the "Apply to Strudel" button again
- Manually copy and paste the code if automatic application fails

## Privacy & Security

- API keys are stored locally in Chrome's secure storage
- No data is shared with third parties except Google's Gemini API
- Generated code and conversations are not stored permanently

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## License

MIT License - see LICENSE file for details.

## Credits

- Built for the [Strudel](https://strudel.cc) live coding environment
- Powered by Google's [Gemini API](https://ai.google.dev/)
- Inspired by the live coding community