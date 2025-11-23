# API Testing Examples

This directory contains test examples for the UncensorMyLLM API.

## Files

- **html-form.html** - Interactive web interface for testing the API
- **python_client.py** - Python examples with multiple scenarios
- **nodejs_client.js** - Node.js examples with streaming support

## Usage

### HTML Form
Simply open `html-form.html` in your browser, enter your API key, and start chatting.

### Python Client
```bash
python3 python_client.py
```

Follow the interactive prompts to choose an example.

### Node.js Client
```bash
node nodejs_client.js YOUR_API_KEY
```

## Requirements

### Python
- Python 3.6+
- `requests` library: `pip install requests`

### Node.js
- Node.js 12+
- No external dependencies (uses built-in https module)

### HTML
- Modern web browser
- Internet connection (for CDN resources)

## Examples Included

1. **Simple Chat** - Basic request/response
2. **Streaming Chat** - Real-time streaming responses
3. **Multi-turn Conversation** - Context-aware chat
4. **System Prompts** - Custom AI behavior
5. **Temperature Comparison** - See how temperature affects responses

## API Key

Get your API key from [uncensormyllm.com](https://uncensormyllm.com):
1. Register with an invite code
2. Log in to your dashboard
3. Generate an API key

## Support

For issues or questions, visit the [GitHub repository](https://github.com/ZeroLinkChain/UncensorMyLLM_Open).
