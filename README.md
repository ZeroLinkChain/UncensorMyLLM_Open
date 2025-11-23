# UncensorMyLLM API - Open Source Client Examples

Official examples and documentation for using the UncensorMyLLM API at `uncensormyllm.com`.

## 🚀 Quick Start

### Get Your API Key
1. Visit [uncensormyllm.com](https://uncensormyllm.com)
2. Register with an invite code
3. Generate your API key from the dashboard

### Base URL
```
https://uncensormyllm.com/api/proxy
```

## 📚 API Endpoints

### Chat Completion

**Endpoint:** `POST /api/proxy/chat/completions`

**Authentication:** Bearer Token (your API key)

**Request Body:**
```json
{
  "model": "free-v1",
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ],
  "stream": false,
  "temperature": 0.7,
  "max_tokens": 2048
}
```

**Available Models:**
- `free-v1` - Fast, lightweight (3B parameters)
- `basic-v1` - Balanced performance (20B parameters)
- `pro-v1` - High quality (20B parameters, better quantization)
- `enterprise-v1` - Best quality (70B parameters)

## 💻 Code Examples

### cURL
```bash
curl -X POST https://uncensormyllm.com/api/proxy/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "free-v1",
    "messages": [{"role": "user", "content": "Hello!"}],
    "stream": false
  }'
```

### Python
```python
import requests
import json

API_KEY = "YOUR_API_KEY"
API_URL = "https://uncensormyllm.com/api/proxy/chat/completions"

def chat(message, model="free-v1", stream=False):
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {API_KEY}"
    }
    
    data = {
        "model": model,
        "messages": [{"role": "user", "content": message}],
        "stream": stream,
        "temperature": 0.7,
        "max_tokens": 2048
    }
    
    response = requests.post(API_URL, headers=headers, json=data)
    return response.json()

# Example usage
result = chat("Tell me a joke")
print(result['choices'][0]['message']['content'])
```

### Python (Streaming)
```python
import requests
import json

API_KEY = "YOUR_API_KEY"
API_URL = "https://uncensormyllm.com/api/proxy/chat/completions"

def chat_stream(message, model="free-v1"):
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {API_KEY}"
    }
    
    data = {
        "model": model,
        "messages": [{"role": "user", "content": message}],
        "stream": True
    }
    
    response = requests.post(API_URL, headers=headers, json=data, stream=True)
    
    for line in response.iter_lines():
        if line:
            line = line.decode('utf-8')
            if line.startswith('data: '):
                data_str = line[6:]
                if data_str == '[DONE]':
                    break
                try:
                    chunk = json.loads(data_str)
                    if 'choices' in chunk and len(chunk['choices']) > 0:
                        delta = chunk['choices'][0].get('delta', {})
                        if 'content' in delta:
                            print(delta['content'], end='', flush=True)
                except:
                    pass

# Example usage
chat_stream("Write a short story")
```

### JavaScript (Node.js)
```javascript
const axios = require('axios');

const API_KEY = 'YOUR_API_KEY';
const API_URL = 'https://uncensormyllm.com/api/proxy/chat/completions';

async function chat(message, model = 'free-v1') {
  const response = await axios.post(API_URL, {
    model: model,
    messages: [{ role: 'user', content: message }],
    stream: false,
    temperature: 0.7,
    max_tokens: 2048
  }, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    }
  });
  
  return response.data.choices[0].message.content;
}

// Example usage
chat('Hello, how are you?').then(response => {
  console.log(response);
});
```

### JavaScript (Browser - Fetch API)
```javascript
const API_KEY = 'YOUR_API_KEY';
const API_URL = 'https://uncensormyllm.com/api/proxy/chat/completions';

async function chat(message, model = 'free-v1') {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: model,
      messages: [{ role: 'user', content: message }],
      stream: false
    })
  });
  
  const data = await response.json();
  return data.choices[0].message.content;
}

// Example usage
chat('Tell me a fun fact').then(response => {
  console.log(response);
});
```

### PHP
```php
<?php
$apiKey = 'YOUR_API_KEY';
$apiUrl = 'https://uncensormyllm.com/api/proxy/chat/completions';

function chat($message, $model = 'free-v1') {
    global $apiKey, $apiUrl;
    
    $data = [
        'model' => $model,
        'messages' => [
            ['role' => 'user', 'content' => $message]
        ],
        'stream' => false,
        'temperature' => 0.7,
        'max_tokens' => 2048
    ];
    
    $ch = curl_init($apiUrl);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey
    ]);
    
    $response = curl_exec($ch);
    curl_close($ch);
    
    $result = json_decode($response, true);
    return $result['choices'][0]['message']['content'];
}

// Example usage
echo chat('What is the meaning of life?');
?>
```

### Go
```go
package main

import (
    "bytes"
    "encoding/json"
    "fmt"
    "io/ioutil"
    "net/http"
)

const (
    APIKey = "YOUR_API_KEY"
    APIURL = "https://uncensormyllm.com/api/proxy/chat/completions"
)

type Message struct {
    Role    string `json:"role"`
    Content string `json:"content"`
}

type ChatRequest struct {
    Model       string    `json:"model"`
    Messages    []Message `json:"messages"`
    Stream      bool      `json:"stream"`
    Temperature float64   `json:"temperature"`
    MaxTokens   int       `json:"max_tokens"`
}

type ChatResponse struct {
    Choices []struct {
        Message Message `json:"message"`
    } `json:"choices"`
}

func chat(message, model string) (string, error) {
    reqBody := ChatRequest{
        Model: model,
        Messages: []Message{
            {Role: "user", Content: message},
        },
        Stream:      false,
        Temperature: 0.7,
        MaxTokens:   2048,
    }

    jsonData, _ := json.Marshal(reqBody)
    req, _ := http.NewRequest("POST", APIURL, bytes.NewBuffer(jsonData))
    req.Header.Set("Content-Type", "application/json")
    req.Header.Set("Authorization", "Bearer "+APIKey)

    client := &http.Client{}
    resp, err := client.Do(req)
    if err != nil {
        return "", err
    }
    defer resp.Body.Close()

    body, _ := ioutil.ReadAll(resp.Body)
    var chatResp ChatResponse
    json.Unmarshal(body, &chatResp)

    return chatResp.Choices[0].Message.Content, nil
}

func main() {
    response, _ := chat("Hello!", "free-v1")
    fmt.Println(response)
}
```

### Ruby
```ruby
require 'net/http'
require 'json'
require 'uri'

API_KEY = 'YOUR_API_KEY'
API_URL = 'https://uncensormyllm.com/api/proxy/chat/completions'

def chat(message, model = 'free-v1')
  uri = URI(API_URL)
  
  request = Net::HTTP::Post.new(uri)
  request['Content-Type'] = 'application/json'
  request['Authorization'] = "Bearer #{API_KEY}"
  
  request.body = {
    model: model,
    messages: [{ role: 'user', content: message }],
    stream: false,
    temperature: 0.7,
    max_tokens: 2048
  }.to_json
  
  response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: true) do |http|
    http.request(request)
  end
  
  result = JSON.parse(response.body)
  result['choices'][0]['message']['content']
end

# Example usage
puts chat('Hello, world!')
```

## 🌐 HTML Form Example

See `examples/html-form.html` for a simple web interface.

## 📊 Rate Limits

Default rate limits per API key:
- **Free Tier:** 1000 requests/hour
- **Paid Tiers:** Contact admin for increased limits

## 🔒 Best Practices

1. **Never expose your API key** in client-side code or public repositories
2. **Use environment variables** to store your API key
3. **Implement error handling** for network issues and rate limits
4. **Cache responses** when appropriate to reduce API calls
5. **Use streaming** for better user experience with long responses

## 📖 Response Format

### Non-Streaming Response
```json
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "free-v1",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Hello! How can I help you?"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 20,
    "total_tokens": 30
  }
}
```

### Streaming Response (SSE)
```
data: {"choices":[{"delta":{"content":"Hello"}}]}

data: {"choices":[{"delta":{"content":"!"}}]}

data: [DONE]
```

## ❗ Error Handling

### Common Error Codes
- `400` - Invalid request format
- `401` - Invalid or missing API key
- `429` - Rate limit exceeded
- `500` - Server error

### Error Response Format
```json
{
  "error": {
    "message": "Invalid API key",
    "type": "authentication_error",
    "code": 401
  }
}
```

## 🆘 Support

- **Documentation:** [uncensormyllm.com/docs.php](https://uncensormyllm.com/docs.php)
- **Issues:** [GitHub Issues](https://github.com/ZeroLinkChain/UncensorMyLLM_Open/issues)
- **Contact:** Contact admin through the dashboard

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request with:
- Additional language examples
- Bug fixes
- Documentation improvements
- New features

---

**Made with ❤️ by UncensorMyLLM Team**
