const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const port = Number(process.env.YJ_PREVIEW_PORT || 8765);
const baseline = execFileSync('git', ['show', 'a8e3e50:index.html'], { cwd: root, encoding: 'utf8' });
const workspaceBaseline = execFileSync('git', ['show', '673c73a:index.html'], { cwd: root, encoding: 'utf8' });
const workspaceBaselineCss = execFileSync('git', ['show', '673c73a:ui-polish.css'], { cwd: root, encoding: 'utf8' });
const workspaceTitles = new Map([
  ['accounting', '회계'], ['receivables', '미수금'], ['factory', '생산'],
  ['inventory', '재고'], ['approval', '결재 처리'],
]);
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

function showWorkspace(html, screen) {
  const title = workspaceTitles.get(screen);
  const markup = html
    .replace(/(id="pc-page-dashboard" class="pc-page) block/, '$1 hidden')
    .replace(`id="pc-page-${screen}" class="pc-page hidden`, `id="pc-page-${screen}" class="pc-page block`)
    .replace(/(<h1 class="text-lg font-black text-white tracking-wide">)업무 홈/, `$1${title}`);
  if (screen !== 'approval') return markup;
  // Inert fixture matching the inbox renderer's visual classes.
  return markup.replace(/(<section id="yjUnifiedApprovalInbox"[^>]*>)/,
    '$1<div class="yb-inbox-header"><div><p class="yb-eyebrow">표준 문서 결재</p><h3>통합 결재함</h3><p>표준 문서의 검토·승인 대상을 한곳에서 처리합니다.</p></div><button type="button">전체 결재함 열기</button></div><div class="yb-inbox-list"><button type="button" class="yb-row"><strong>샘플 구매 요청</strong><span>샘플 문서 · 구매 요청 · 테스트 사용자</span><span>결재 대기</span></button></div>');
}

http.createServer((request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  const asset = url.pathname.slice(1);
  response.setHeader('Cache-Control', 'no-store');
  if (url.pathname === '/') {
    const screen = url.searchParams.get('screen');
    const before = url.searchParams.get('version') === 'before';
    const workspace = workspaceTitles.has(screen);
    const source = before ? (workspace ? workspaceBaseline : baseline) : fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const html = render(source, screen === 'mobile');
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': policy });
    response.end(workspace ? showWorkspace(before ? html.replace(/ui-polish\.css\?[^"]+/, 'ui-polish-before.css') : html, screen) : html);
  } else if (asset === 'ui-polish-before.css') {
    response.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
    response.end(workspaceBaselineCss);
  } else if (styles.has(asset)) {
    response.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
    response.end(fs.readFileSync(path.join(root, asset)));
  } else {
    response.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`YJ Flow UI preview: http://127.0.0.1:${port}/?screen=mobile`);
});
