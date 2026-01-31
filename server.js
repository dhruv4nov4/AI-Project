// server-improved.js - Enhanced version with better code formatting instructions
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = 3001;

// IMPORTANT: Replace this with your actual Groq API key
const GROQ_API_KEY = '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';

// Which model to use
const MODEL = 'llama-3.3-70b-versatile';

// Enable CORS for frontend
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Server is running with Groq (Improved)',
    model: MODEL 
  });
});

// Proxy endpoint for Groq API
app.post('/api/generate', async (req, res) => {
  console.log('Received request to generate...');
  console.log('Using model:', MODEL);
  
  try {
    const userMessage = req.body.messages[0].content;
    
    // Call Groq API
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are an expert full-stack developer. When generating code, ALWAYS use this EXACT format for each file:\n\nFILE: filename.ext\n```language\ncode here\n```\n\nFor example:\nFILE: package.json\n```json\n{\n  "name": "my-app"\n}\n```\n\nUse this format for EVERY single file you generate.'
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        max_tokens: req.body.max_tokens || 8000,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      return res.status(response.status).json({ 
        error: 'API request failed', 
        details: errorText 
      });
    }

    const data = await response.json();
    
    // Convert Groq response format to Anthropic format for compatibility
    const convertedResponse = {
      content: [
        {
          type: 'text',
          text: data.choices[0].message.content
        }
      ],
      model: data.model,
      usage: data.usage
    };
    
    console.log('✅ Successfully generated response');
    console.log('Tokens used:', data.usage?.total_tokens || 'unknown');
    res.json(convertedResponse);
    
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ 
      error: 'Server error', 
      message: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`\n✅ Backend server running on http://localhost:${PORT}`);
  console.log(`⚡ Using Groq API with model: ${MODEL}`);
  console.log(`🚀 Improved version with better file parsing!`);
  console.log(`📝 Make sure to set your GROQ_API_KEY in server-improved.js`);
  console.log(`🌐 Open ai-app-builder-improved.html in your browser\n`);
});
