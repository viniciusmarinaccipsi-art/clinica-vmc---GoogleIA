const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('./server');

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

test('serves public HTML pages and static assets', async () => {
  const paths = [
    '/',
    '/index.html',
    '/index-dev.html',
    '/admin.html',
    '/privacidade.html',
    '/conectar.html',
    '/marca/favicon.svg',
    '/docs/design/tokens.css',
  ];

  for (const p of paths) {
    const res = await fetch(`${baseUrl}${p}`);
    assert.equal(res.status, 200, `Expected 200 for ${p}`);
  }
});

test('supports byte Range requests on index-dev.html for version check', async () => {
  const res = await fetch(`${baseUrl}/index-dev.html`, {
    headers: { Range: 'bytes=0-600' },
  });
  assert.equal(res.status, 206);
  const text = await res.text();
  assert.match(text, /<!DOCTYPE html>/i);
});

test('blocks internal repository files from public access', async () => {
  const blockedPaths = [
    '/server.js',
    '/package.json',
    '/Código.js',
    '/CLAUDE.md',
    '/.gitignore',
  ];

  for (const p of blockedPaths) {
    const res = await fetch(`${baseUrl}${encodeURI(p)}`);
    assert.equal(res.status, 404, `Expected 404 for ${p}`);
  }
});
