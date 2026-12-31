// Local-only mock: proxies a running preview of the site and adds the survey files to every page.
// Usage: UP=<preview port> PORT=<port to open> node proxy.mjs   (defaults 34811 and 34812)
import {createServer, request} from 'node:http';
import {readFileSync} from 'node:fs';
import {join, extname} from 'node:path';

import {fileURLToPath} from 'node:url';
const UP = Number(process.env.UP || 34811), PORT = Number(process.env.PORT || 34812), DIR = fileURLToPath(new URL('.', import.meta.url));
const TYPES = {'.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.html':'text/html; charset=utf-8'};
const TAG = '<link rel="stylesheet" href="/__card/card.css"><script src="/__card/questions.js" defer></script><script src="/__card/card.js" defer></script>';

createServer((req, res) => {
  if (req.url.startsWith('/__card/')) {
    const name = req.url.slice(8).split('?')[0];
    if (!/^[a-z0-9-]+\.(js|css|html)$/.test(name)) { res.writeHead(404); return res.end(); }
    try {
      const body = readFileSync(join(DIR, name));
      res.writeHead(200, {'content-type': TYPES[extname(name)], 'cache-control': 'no-store'});
      return res.end(body);
    } catch { res.writeHead(404); return res.end(); }
  }
  const headers = {...req.headers, host: '127.0.0.1:' + UP};
  delete headers['accept-encoding'];
  for (const k of ['origin', 'referer']) if (headers[k]) headers[k] = headers[k].replace('127.0.0.1:' + PORT, '127.0.0.1:' + UP);
  const up = request({host: '127.0.0.1', port: UP, path: req.url, method: req.method, headers}, r => {
    const h = {...r.headers};
    if (h.location) h.location = h.location.replace('127.0.0.1:' + UP, '127.0.0.1:' + PORT);
    if (!/text\/html/.test(h['content-type'] || '')) { res.writeHead(r.statusCode, h); return r.pipe(res); }
    const chunks = [];
    r.on('data', c => chunks.push(c));
    r.on('end', () => {
      let s = Buffer.concat(chunks).toString('utf8');
      const v = Date.now();
      s = s.includes('</head>') ? s.replace('</head>', TAG.replace(/\.(css|js)"/g, `.$1?v=${v}"`) + '</head>') : s;
      delete h['content-length']; delete h['content-encoding']; delete h['etag'];
      h['cache-control'] = 'no-store';
      res.writeHead(r.statusCode, h); res.end(s);
    });
  });
  up.on('error', () => { res.writeHead(502); res.end('preview not running'); });
  req.pipe(up);
}).listen(PORT, '127.0.0.1', () => console.log('http://127.0.0.1:' + PORT));
