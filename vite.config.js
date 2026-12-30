import { resolve, relative } from 'path';
import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'fs';
import { defineConfig } from 'vite';

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = resolve(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

export default defineConfig({
  server: {
    port: 5175,
    host: true,
  },
  plugins: [
    {
      name: 'admin-route-rewrite',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === '/admin' || req.url === '/admin/' || req.url?.startsWith('/admin?')) {
            req.url = '/admin.html';
          } else if (req.url === '/about' || req.url === '/about/' || req.url?.startsWith('/about?')) {
            req.url = '/about.html';
          }
          next();
        });
      },
    },
    {
      name: 'pwa-offline-precache-manifest',
      closeBundle() {
        const distDir = resolve(__dirname, 'dist');
        if (!existsSync(distDir)) return;
        const files = walkFiles(distDir)
          .map((f) => '/' + relative(distDir, f).replace(/\\/g, '/'))
          .filter(
            (u) =>
              u !== '/sw.js' &&
              u !== '/sw-precache.json' &&
              u !== '/og-cover.jpg' &&
              u !== '/robots.txt' &&
              u !== '/sitemap.xml' &&
              u !== '/llms.txt' &&
              !u.startsWith('/admin') &&
              !u.startsWith('/about') &&
              !u.includes('/assets/admin-')
          );
        writeFileSync(resolve(distDir, 'sw-precache.json'), JSON.stringify(files, null, 2));

        const swPath = resolve(distDir, 'sw.js');
        if (existsSync(swPath)) {
          const hash = Date.now().toString(36);
          const src = readFileSync(swPath, 'utf8').replace('__BUILD_HASH__', hash);
          writeFileSync(swPath, src);
        }
      },
    },
  ],
  build: {
    target: 'es2020',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
});
