// lib/gemini.js
const axios = require('axios');

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const MODEL = process.env.GOOGLE_GEMINI_MODEL || 'gemini-pro-1'; // change as needed
const PROJECT = process.env.GOOGLE_PROJECT || '';

if (!GOOGLE_API_KEY) {
  console.warn('NO GOOGLE_API_KEY set — Gemini calls will fail without an API key or proper auth.');
}

/**
 * generateReadme(prompt) => { text, rawResponse }
 */
async function generateReadme(prompt) {
  // Example REST endpoint pattern — adapt to your setup.
  // If using Google Cloud REST generative API, you'd use:
  // POST https://generativelanguage.googleapis.com/v1beta2/models/{model}:generateText?key={API_KEY}
  // Body: { prompt: { text: prompt }, ... }
  //
  // We'll implement a generic call. Adjust to your actual endpoint/client library.
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta2/models/${MODEL}:generateText?key=${GOOGLE_API_KEY}`;

    const body = {
      // you may want to adapt safetyParams, temperature, maxOutputTokens etc.
      prompt: {
        // single text prompt
        text: prompt
      },
      // optional: control sampling
      temperature: 0.2,
      maxOutputTokens: 1200
    };

    const resp = await axios.post(endpoint, body, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 20000
    });

    // the exact response shape depends on the API version; adapt as needed
    const raw = resp.data;
    // try to extract text — this varies by endpoint name
    let text = '';

    // Common pattern: resp.data.candidates[0].output or resp.data.output[0].content[0].text
    if (raw && raw.candidates && raw.candidates[0] && raw.candidates[0].output) {
      text = raw.candidates[0].output;
    } else if (raw && raw.output && raw.output[0] && raw.output[0].content) {
      // some boxes use output -> content array
      const content = raw.output[0].content;
      // content could be [{mime_type: 'text', text: '...'}]
      const textPart = content.find(x => x.text);
      text = textPart ? textPart.text : JSON.stringify(raw);
    } else if (raw && raw[ 'output' ]) {
      text = JSON.stringify(raw.output);
    } else {
      // fallback: stringify whole response
      text = JSON.stringify(raw);
    }

    return { text, raw };
  } catch (err) {
    // bubble up a clear error
    const msg = err.response ? `Gemini error: ${err.response.status} ${JSON.stringify(err.response.data)}` : err.message;
    throw new Error(msg);
  }
}

module.exports = { generateReadme };