//server.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('express').json;
const github = require('./lib/github');
const gemini = require('./lib/gemini');
const buildPrompt = require('./lib/prompt-builder');

const app = express();
app.use(bodyParser());

const PORT = process.env.PORT || 5500;

app.get('/', (req, res) => {
  res.send('README Generator API — POST /generate { repoUrl }');
});

app.post('/generate', async (req, res) => {
  try {
    const { repoUrl } = req.body;
    if (!repoUrl) return res.status(400).json({ error: 'repoUrl is required' });

    const parsed = github.parseRepoUrl(repoUrl);
    if (!parsed) return res.status(400).json({ error: 'Invalid GitHub repo URL' });
    const { owner, repo } = parsed;

    const repoMeta = await github.getRepoMetadata(owner, repo);
    const existingReadme = await github.getReadmeIfExists(owner, repo);

    const prompt = buildPrompt({ repoMeta, existingReadme });

    const modelResponse = await gemini.generateReadme(prompt);

    return res.json({
      readme: modelResponse.text,
      metadata: repoMeta,
      modelResponse
    });
  } catch (err) {
    console.error('Error in /generate:', err);
    return res.status(500).json({ error: 'Server error', details: err.message });
  }
});
app.listen(PORT, () => {
  console.log(`README generator listening at http://localhost:${PORT}`);
});




