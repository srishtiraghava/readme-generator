// lib/prompt-builder.js
function buildPrompt({ repoMeta, existingReadme }) {
  // We'll include repo metadata, list of topics, and any existing README content.
  const metaBlock = `
Repository: ${repoMeta.full_name}
URL: ${repoMeta.html_url}
Description: ${repoMeta.description || '<none>'}
Primary language: ${repoMeta.language || '<none>'}
Topics: ${repoMeta.topics && repoMeta.topics.length ? repoMeta.topics.join(', ') : '<none>'}
License: ${repoMeta.license || '<none>'}
Stars: ${repoMeta.stars}  Forks: ${repoMeta.forks}  Open issues: ${repoMeta.open_issues}
Default branch: ${repoMeta.default_branch}
Updated at: ${repoMeta.updated_at}
`;

  const existingBlock = existingReadme ? `Existing README contents:\n\n${existingReadme.content}\n\n` : '';

  const instructions = `
Task:
Generate a complete, professional README.md for the repository above. Include the following sections where applicable:
- Project Title
- Short description
- Badges (suggestions only)
- Table of Contents (if long)
- Installation
- Usage (with minimal examples)
- Features
- Configuration / Environment variables
- API (if repo looks like a library/service)
- Contributing
- Tests
- License
- Contact / Maintainers
- Optional: Demo / Screenshots section placeholder

Requirements:
1. Use the repository metadata to produce accurate content.
2. If existing README content exists, improve and incorporate its important parts.
3. Keep the README friendly to both technical and non-technical readers.
4. When guessing missing information (install commands, example code), mark them with NOTE and concise placeholders the maintainer can replace.
5. At the end, output also a brief JSON block (max 200 words) summarizing what you assumed and what the maintainer should verify.

Provide the README content in markdown format only. Do NOT include anything else besides the markdown README and then the small JSON summary block.
`;

  return `${metaBlock}\n${existingBlock}\n${instructions}`;
}

module.exports = buildPrompt;