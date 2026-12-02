// Petit serveur statique pour les tests (sert le dossier dist/).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.wasm': 'application/wasm' };

export function demarrer(racine = 'dist', port = 4399) {
  const serveur = createServer(async (req, res) => {
    let chemin = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    let fichier = join(racine, chemin);
    try {
      if ((await stat(fichier)).isDirectory()) fichier = join(fichier, 'index.html');
      res.writeHead(200, { 'content-type': types[extname(fichier)] ?? 'application/octet-stream' });
      res.end(await readFile(fichier));
    } catch {
      res.writeHead(404, { 'content-type': 'text/html' });
      res.end(await readFile(join(racine, '404.html')).catch(() => 'Introuvable'));
    }
  });
  return new Promise((ok) => serveur.listen(port, () => ok({ url: `http://localhost:${port}`, fermer: () => serveur.close() })));
}
