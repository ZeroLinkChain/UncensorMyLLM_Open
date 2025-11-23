/**
 * UncensorMyLLM API - Node.js Client Example
 * Complete example with error handling and streaming support
 */

const https = require('https');

class UncensorMyLLM {
    constructor(apiKey, baseUrl = 'https://uncensormyllm.com/api/proxy') {
        this.apiKey = apiKey;
        this.baseUrl = baseUrl;
    }

    /**
     * Send a chat completion request
     * @param {Object} options - Request options
     * @param {Array} options.messages - Array of message objects
     * @param {string} options.model - Model to use
     * @param {boolean} options.stream - Whether to stream response
     * @param {number} options.temperature - Sampling temperature
     * @param {number} options.maxTokens - Maximum tokens
     * @returns {Promise|Stream}
     */
    async chat(options = {}) {
        const {
            messages,
            model = 'free-v1',
            stream = false,
            temperature = 0.7,
            maxTokens = 2048
        } = options;

        const payload = {
            model,
            messages,
            stream,
            temperature,
            max_tokens: maxTokens
        };

        if (stream) {
            return this._streamResponse(payload);
        } else {
            return this._normalResponse(payload);
        }
    }

    _normalResponse(payload) {
        return new Promise((resolve, reject) => {
            const url = new URL('/chat/completions', this.baseUrl);
            const data = JSON.stringify(payload);

            const options = {
                hostname: url.hostname,
                port: 443,
                path: url.pathname,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Length': data.length
                }
            };

            const req = https.request(options, (res) => {
                let body = '';

                res.on('data', (chunk) => {
                    body += chunk;
                });

                res.on('end', () => {
                    try {
                        const response = JSON.parse(body);
                        resolve(response);
                    } catch (e) {
                        reject(new Error('Invalid JSON response'));
                    }
                });
            });

            req.on('error', reject);
            req.write(data);
            req.end();
        });
    }

    _streamResponse(payload) {
        return new Promise((resolve, reject) => {
            const url = new URL('/chat/completions', this.baseUrl);
            const data = JSON.stringify(payload);

            const options = {
                hostname: url.hostname,
                port: 443,
                path: url.pathname,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Length': data.length
                }
            };

            const req = https.request(options, (res) => {
                let buffer = '';

                res.on('data', (chunk) => {
                    buffer += chunk.toString();
                    const lines = buffer.split('\n');
                    buffer = lines.pop(); // Keep incomplete line in buffer

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const data = line.slice(6).trim();
                            if (data === '[DONE]') continue;

                            try {
                                const json = JSON.parse(data);
                                if (json.choices && json.choices[0].delta && json.choices[0].delta.content) {
                                    process.stdout.write(json.choices[0].delta.content);
                                }
                            } catch (e) {
                                // Ignore parse errors
                            }
                        }
                    }
                });

                res.on('end', () => {
                    console.log(); // New line
                    resolve();
                });
            });

            req.on('error', reject);
            req.write(data);
            req.end();
        });
    }
}

// Example 1: Simple Chat
async function exampleSimpleChat(apiKey) {
    console.log('=== Simple Chat Example ===\n');

    const client = new UncensorMyLLM(apiKey);

    const response = await client.chat({
        messages: [{ role: 'user', content: 'Hello! Tell me a joke.' }],
        model: 'free-v1'
    });

    if (response.error) {
        console.log(`Error: ${response.error.message}`);
    } else {
        const content = response.choices[0].message.content;
        console.log(`Assistant: ${content}\n`);
    }
}

// Example 2: Streaming Chat
async function exampleStreamingChat(apiKey) {
    console.log('=== Streaming Chat Example ===\n');

    const client = new UncensorMyLLM(apiKey);

    process.stdout.write('Assistant: ');

    await client.chat({
        messages: [{ role: 'user', content: 'Write a short story about a robot.' }],
        model: 'free-v1',
        stream: true
    });

    console.log();
}

// Example 3: Conversation
async function exampleConversation(apiKey) {
    console.log('=== Conversation Example ===\n');

    const client = new UncensorMyLLM(apiKey);
    const readline = require('readline');

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    const conversation = [];

    console.log("Type 'quit' to exit\n");

    const askQuestion = () => {
        rl.question('You: ', async (input) => {
            if (input.toLowerCase() === 'quit') {
                rl.close();
                return;
            }

            conversation.push({ role: 'user', content: input });

            const response = await client.chat({
                messages: conversation,
                model: 'free-v1'
            });

            if (response.error) {
                console.log(`Error: ${response.error.message}`);
            } else {
                const content = response.choices[0].message.content;
                console.log(`Assistant: ${content}\n`);
                conversation.push({ role: 'assistant', content });
            }

            askQuestion();
        });
    };

    askQuestion();
}

// Example 4: With System Prompt
async function exampleSystemPrompt(apiKey) {
    console.log('=== System Prompt Example ===\n');

    const client = new UncensorMyLLM(apiKey);

    const messages = [
        { role: 'system', content: 'You are a helpful coding assistant. Provide concise answers.' },
        { role: 'user', content: 'How do I reverse a list in JavaScript?' }
    ];

    const response = await client.chat({ messages, model: 'free-v1' });

    if (response.error) {
        console.log(`Error: ${response.error.message}`);
    } else {
        const content = response.choices[0].message.content;
        console.log(`Assistant: ${content}\n`);
    }
}

// Main
if (require.main === module) {
    const apiKey = process.argv[2];

    if (!apiKey) {
        console.log('Usage: node nodejs_client.js YOUR_API_KEY');
        console.log('\nOr set API_KEY environment variable');
        process.exit(1);
    }

    console.log('UncensorMyLLM API - Node.js Examples\n');
    console.log('Choose an example:');
    console.log('1. Simple chat');
    console.log('2. Streaming chat');
    console.log('3. Multi-turn conversation');
    console.log('4. System prompt');

    const readline = require('readline');
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    rl.question('\nEnter choice (1-4): ', async (choice) => {
        console.log();

        const examples = {
            '1': exampleSimpleChat,
            '2': exampleStreamingChat,
            '3': exampleConversation,
            '4': exampleSystemPrompt
        };

        const exampleFunc = examples[choice];
        if (exampleFunc) {
            if (choice === '3') {
                // Conversation handles its own readline
                await exampleFunc(apiKey);
            } else {
                await exampleFunc(apiKey);
                rl.close();
            }
        } else {
            console.log('Invalid choice');
            rl.close();
        }
    });
}

module.exports = UncensorMyLLM;
