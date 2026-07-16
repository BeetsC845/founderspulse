#!/usr/bin/env node

'use strict';

const { run } = require('../src/cli');

try {
  run(process.argv.slice(2));
} catch (err) {
  process.stderr.write(`\nfounderpulse error: ${err.message}\n`);
  process.exitCode = 1;
}
