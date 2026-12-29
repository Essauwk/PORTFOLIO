import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Local dev-server plugin so /admin can write public/site-content.json & upload media to public/uploads/ */
function portfolioCmsPlugin(): Plugin {
  return {
    name: 'portfolio-local-cms',
    configureServer(server) {
      server.middlewares.use('/api/cms/save', (req, res, next) => {
        if (req.method !== 'POST') return next();
        const chunks: Buffer[] = [];
        req.on('data', (c) => chunks.push(Buffer.from(c)));
        req.on('end', () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8');
            JSON.parse(raw); // validate JSON
            const outPath = path.resolve(process.cwd(), 'public', 'site-content.json');
            fs.mkdirSync(path.dirname(outPath), { recursive: true });
            fs.writeFileSync(outPath, raw, 'utf8');
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, path: '/site-content.json' }));
          } catch (err) {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: String(err) }));
          }
        });
      });

      server.middlewares.use('/api/cms/upload', (req, res, next) => {
        if (req.method !== 'POST') return next();
        const urlObj = new URL(req.url || '', 'http://localhost');
        const origName = urlObj.searchParams.get('name') || `asset-${Date.now()}.png`;
        const safeName = origName.replace(/[^a-zA-Z0-9._-]/g, '_');
        const finalName = `${Date.now()}-${safeName}`;
        const chunks: Buffer[] = [];
        req.on('data', (c) => chunks.push(Buffer.from(c)));
        req.on('end', () => {
          try {
            const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
            fs.mkdirSync(uploadsDir, { recursive: true });
            fs.writeFileSync(path.join(uploadsDir, finalName), Buffer.concat(chunks));
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, url: `/uploads/${finalName}` }));
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: String(err) }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), portfolioCmsPlugin()],
  build: { chunkSizeWarningLimit: 1500 },
});
