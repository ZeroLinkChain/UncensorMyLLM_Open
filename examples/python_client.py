#!/usr/bin/env python3
"""
UncensorMyLLM API - Python Client Example
Complete example with error handling and streaming support
"""

import requests
import json
import sys
from typing import Optional, Dict, List, Generator

class UncensorMyLLM:
    """Python client for UncensorMyLLM API"""
    
    def __init__(self, api_key: str, base_url: str = "https://uncensormyllm.com/api/proxy"):
        self.api_key = api_key
        self.base_url = base_url
        self.headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}"
        }
    
    def chat(
        self,
        messages: List[Dict[str, str]],
        model: str = "free-v1",
        stream: bool = False,
        temperature: float = 0.7,
        max_tokens: int = 2048
    ) -> Dict:
        """
        Send a chat completion request
        
        Args:
            messages: List of message dicts with 'role' and 'content'
            model: Model to use (free-v1, basic-v1, pro-v1, enterprise-v1)
            stream: Whether to stream the response
            temperature: Sampling temperature (0-2)
            max_tokens: Maximum tokens to generate
            
        Returns:
            Response dict or generator if streaming
        """
        endpoint = f"{self.base_url}/chat/completions"
        
        payload = {
            "model": model,
            "messages": messages,
            "stream": stream,
            "temperature": temperature,
            "max_tokens": max_tokens
        }
        
        if stream:
            return self._stream_response(endpoint, payload)
        else:
            return self._normal_response(endpoint, payload)
    
    def _normal_response(self, endpoint: str, payload: Dict) -> Dict:
        """Handle non-streaming response"""
        try:
            response = requests.post(
                endpoint,
                headers=self.headers,
                json=payload,
                timeout=60
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            return {"error": str(e)}
    
    def _stream_response(self, endpoint: str, payload: Dict) -> Generator:
        """Handle streaming response"""
        try:
            response = requests.post(
                endpoint,
                headers=self.headers,
                json=payload,
                stream=True,
                timeout=60
            )
            response.raise_for_status()
            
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
                                    yield delta['content']
                        except json.JSONDecodeError:
                            continue
        except requests.exceptions.RequestException as e:
            yield f"Error: {e}"


def example_simple_chat():
    """Simple chat example"""
    print("=== Simple Chat Example ===\n")
    
    api_key = input("Enter your API key: ").strip()
    client = UncensorMyLLM(api_key)
    
    response = client.chat(
        messages=[{"role": "user", "content": "Hello! Tell me a joke."}],
        model="free-v1"
    )
    
    if "error" in response:
        print(f"Error: {response['error']}")
    else:
        content = response['choices'][0]['message']['content']
        print(f"Assistant: {content}\n")


def example_streaming_chat():
    """Streaming chat example"""
    print("=== Streaming Chat Example ===\n")
    
    api_key = input("Enter your API key: ").strip()
    client = UncensorMyLLM(api_key)
    
    print("Assistant: ", end='', flush=True)
    
    for chunk in client.chat(
        messages=[{"role": "user", "content": "Write a short story about a robot."}],
        model="free-v1",
        stream=True
    ):
        print(chunk, end='', flush=True)
    
    print("\n")


def example_conversation():
    """Multi-turn conversation example"""
    print("=== Conversation Example ===\n")
    
    api_key = input("Enter your API key: ").strip()
    client = UncensorMyLLM(api_key)
    
    conversation = []
    
    print("Type 'quit' to exit\n")
    
    while True:
        user_input = input("You: ").strip()
        
        if user_input.lower() in ['quit', 'exit']:
            break
        
        conversation.append({"role": "user", "content": user_input})
        
        print("Assistant: ", end='', flush=True)
        
        full_response = ""
        for chunk in client.chat(
            messages=conversation,
            model="free-v1",
            stream=True
        ):
            print(chunk, end='', flush=True)
            full_response += chunk
        
        print("\n")
        conversation.append({"role": "assistant", "content": full_response})


def example_with_system_prompt():
    """Example with system prompt"""
    print("=== System Prompt Example ===\n")
    
    api_key = input("Enter your API key: ").strip()
    client = UncensorMyLLM(api_key)
    
    messages = [
        {"role": "system", "content": "You are a helpful coding assistant. Provide concise answers."},
        {"role": "user", "content": "How do I reverse a list in Python?"}
    ]
    
    response = client.chat(messages=messages, model="free-v1")
    
    if "error" in response:
        print(f"Error: {response['error']}")
    else:
        content = response['choices'][0]['message']['content']
        print(f"Assistant: {content}\n")


def example_temperature_comparison():
    """Compare different temperature settings"""
    print("=== Temperature Comparison ===\n")
    
    api_key = input("Enter your API key: ").strip()
    client = UncensorMyLLM(api_key)
    
    prompt = "Complete this sentence: The future of AI is"
    
    for temp in [0.1, 0.7, 1.5]:
        print(f"\nTemperature {temp}:")
        response = client.chat(
            messages=[{"role": "user", "content": prompt}],
            model="free-v1",
            temperature=temp,
            max_tokens=50
        )
        
        if "error" not in response:
            content = response['choices'][0]['message']['content']
            print(f"  {content}")


if __name__ == "__main__":
    print("UncensorMyLLM API - Python Examples\n")
    print("Choose an example:")
    print("1. Simple chat")
    print("2. Streaming chat")
    print("3. Multi-turn conversation")
    print("4. System prompt")
    print("5. Temperature comparison")
    
    choice = input("\nEnter choice (1-5): ").strip()
    print()
    
    examples = {
        "1": example_simple_chat,
        "2": example_streaming_chat,
        "3": example_conversation,
        "4": example_with_system_prompt,
        "5": example_temperature_comparison
    }
    
    example_func = examples.get(choice)
    if example_func:
        example_func()
    else:
        print("Invalid choice")
