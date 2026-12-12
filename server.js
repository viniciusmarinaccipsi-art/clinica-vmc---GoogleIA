const express = require('express');
const path = require('path');

const ROOT_DIR = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const PUBLIC_HTML_FILES = new Set([
  '/index.html',
  '/index-dev.html',
  '/admin.html',
  '/privacidade.html',
  '/conectar.html',
]);

function createApp() {
  const app = express();

  app.disable('x-powered-by');

  app.get('/', (req, res) => {
    res.sendFile(path.join(ROOT_DIR, 'index.html'));
  });

  app.use('/marca', express.static(path.join(ROOT_DIR, 'marca')));
  app.use('/docs/design', express.static(path.join(ROOT_DIR, 'docs', 'design')));

  app.get(/^\/[^/]+\.html$/, (req, res, next) => {
    if (PUBLIC_HTML_FILES.has(req.path)) {
      return res.sendFile(path.join(ROOT_DIR, req.path.slice(1)));
    }
    return next();
  });

  app.use((req, res) => {
    res.status(404).type('text/plain').send('Not found');
  });

  return app;
}

if (require.main === module) {
  const app = createApp();
  app.listen(PORT, HOST, () => {
    console.log(`COGNIATIVO server listening on http://${HOST}:${PORT}`);
  });
}

module.exports = { createApp };
