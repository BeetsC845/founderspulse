'use strict';

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function isGitRepo(repoPath) {
  return fs.existsSync(path.join(repoPath, '.git'));
}

// Returns an array of unique ISO date strings (local time) on which commits
// were made in the given repo, within the last `sinceDays` days.
function commitDatesForRepo(repoPath, sinceDays) {
  if (!isGitRepo(repoPath)) {
    throw new Error(`${repoPath} does not look like a git repository (no .git folder found).`);
  }

  const out = execFileSync(
    'git',
    ['log', `--since=${sinceDays}.days`, '--date=format:%Y-%m-%d', '--pretty=format:%ad', '--all'],
    { cwd: repoPath, encoding: 'utf8' }
  );

  const dates = out
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return Array.from(new Set(dates));
}

module.exports = { isGitRepo, commitDatesForRepo };
