// lib/github.js
const { Octokit } = require('@octokit/rest');
const atob = (s) => Buffer.from(s, 'base64').toString('utf8');

const token = process.env.GITHUB_TOKEN || undefined;
const octokit = new Octokit({ auth: token });

/**
 * parseRepoUrl("https://github.com/owner/repo") => {owner, repo} or null
 */
function parseRepoUrl(url) {
  try {
    const u = new URL(url);
    if (u.hostname !== 'github.com') return null;
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1] };
  } catch (e) {
    return null;
  }
}

async function getRepoMetadata(owner, repo) {
  const { data } = await octokit.repos.get({
    owner, repo
  });
  // pick useful fields
  return {
    name: data.name,
    full_name: data.full_name,
    description: data.description,
    html_url: data.html_url,
    topics: data.topics || [],
    language: data.language,
    license: data.license ? data.license.spdx_id : null,
    stars: data.stargazers_count,
    forks: data.forks_count,
    open_issues: data.open_issues_count,
    default_branch: data.default_branch,
    updated_at: data.updated_at,
    created_at: data.created_at
  };
}

async function getReadmeIfExists(owner, repo) {
  try {
    const { data } = await octokit.repos.getReadme({ owner, repo });
    // README is base64
    const text = atob(data.content);
    return { content: text, encoding: data.encoding, path: data.path };
  } catch (err) {
    // 404 if not found
    if (err.status === 404) return null;
    throw err;
  }
}

module.exports = {
  parseRepoUrl,
  getRepoMetadata,
  getReadmeIfExists
};