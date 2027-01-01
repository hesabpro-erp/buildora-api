'use strict';
const fs = require('fs');
const p = require('path').join(__dirname, '..', '.env');
if (!process.env.DATABASE_URL && fs.existsSync(p)) {
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
