const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const port = 8765;
const baseline = execFileSync('git', ['show', 'a8e3e50:index.html'], { cwd: root, encoding: 'utf8' });
const styles = new Set(['approval-dashboard.css', 'business-documents.css', 'ui-polish.css']);
const policy = [
  "default-src 'none'",
  'script-src https://cdn.tailwindcss.com',
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data:",
  "form-action 'none'",
  "connect-src 'none'",
].join('; ');

function render(source, mobile) {
  return source
    .replace(/<script\b([^>]*)>[\s\S]*?<\/script\s*>/gi, (script, attributes) =>
      attributes.trim() === 'src="https://cdn.tailwindcss.com"' ? script : '')
    .replace(/\son[a-z]+="[^"]*"/gi, '')
    .replace('</head>', '<style>#loginMobile,#loginPC{display:none!important}</style></head>')
    .replace(/id="appPC" class="pc-ui hidden /, mobile ? '$&' : 'id="appPC" class="pc-ui flex ')
    .replace(/id="appMobile" class="mobile-ui hidden /, mobile ? 'id="appMobile" class="mobile-ui flex ' : '$&')
    .replace(/id="section-sales" class="hidden /, mobile ? 'id="section-sales" class="' : '$&')
    .replace(/id="pcAdminOperationsHub" class="hidden /, 'id="pcAdminOperationsHub" class="')
    .replace(/(<span id="displayUser"[^>]*>)/, '$1영업팀')
    .replace(/(<div id="roleTabsWrap"[^>]*>)/, '$1<button class="active-role p-2 rounded">영업</button>');
}

http.createServer((request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  const asset = url.pathname.slice(1);
  response.setHeader('Cache-Control', 'no-store');
  if (url.pathname === '/') {
    const source = url.searchParams.get('version') === 'before' ? baseline : fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': policy });
    response.end(render(source, url.searchParams.get('screen') === 'mobile'));
  } else if (styles.has(asset)) {
    response.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
    response.end(fs.readFileSync(path.join(root, asset)));
  } else {
    response.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`YJ Flow UI preview: http://127.0.0.1:${port}/?screen=mobile`);
});
