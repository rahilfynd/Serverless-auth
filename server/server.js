// server/server.js
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Adjust this to your actual build folder
const frontendDir = path.join(__dirname, '../client/dist'); // or '../client/build'

// Serve static assets
app.use(express.static(frontendDir, {
  index: 'index.html',
  // optional: helps when people request `/about/` and there's an `about.html`
  extensions: ['html']
}));

// Your API routes go ABOVE the SPA fallback, e.g.:
// app.use('/api', apiRouter);

// SPA fallback for client-side routing (Express 5 compatible)
// Use a catch-all middleware instead of app.get('*', ...)
app.use((req, res, next) => {
  if (req.method !== 'GET') return next();          // don’t hijack non-GET requests
  // If the request looks like a file (has a dot), let 404 happen
  if (path.extname(req.path)) return next();
  res.sendFile(path.join(frontendDir, 'index.html'));
});

// Optional 404 for anything else (APIs, missing assets, etc.)
app.use((req, res) => {
  res.status(404).send('Not found');
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});