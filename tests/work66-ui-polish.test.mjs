import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'ui-polish.css'), 'utf8');

test('UI polish stylesheet is loaded after existing document styles', () => {
  const documentStyles = html.indexOf('business-documents.css');
  const polishStyles = html.indexOf('ui-polish.css');
  assert.ok(documentStyles >= 0);
  assert.ok(polishStyles > documentStyles);
});

test('shared industrial-minimal design tokens are defined', () => {
  for (const token of [
    '--yj-background: #10151e',
    '--yj-surface: #192330',
    '--yj-border: #293747',
    '--yj-accent: #38bdf8',
    '--yj-text-primary: #f1f5f9',
    '--yj-success: #34d399',
    '--yj-warning: #fbbf24',
    '--yj-danger: #f87171',
  ]) {
    assert.match(css, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
  }
});

test('PC dashboard and mobile sales polish stay explicitly scoped', () => {
  assert.match(html, /id="pc-page-dashboard"[^>]*yj-dashboard-polish/);
  assert.match(html, /id="section-sales"[\s\S]*yj-mobile-order-card/);
  assert.match(css, /\.yj-dashboard-polish/);
  assert.match(css, /#section-sales \.yj-mobile-order-card/);
  assert.match(css, /@media \(min-width: 769px\) and \(max-width: 1439px\)/);
  assert.match(css, /@media \(max-width: 380px\)/);
});

test('mobile required inputs have visible labels and accessible required state', () => {
  for (const id of ['clientName', 'productName', 'dueDate', 'payDate']) {
    assert.match(html, new RegExp(`<label[^>]+for="${id}"`, 'i'));
    assert.match(html, new RegExp(`<input[^>]+id="${id}"[^>]+aria-required="true"`, 'i'));
  }
});

test('focus and reduced-motion safeguards are included', () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /outline: 2px solid var\(--yj-accent\)/);
});

test('business action handlers and DOM identifiers are preserved', () => {
  for (const invariant of [
    'onclick="handleReport()"',
    'onclick="handleReportPC()"',
    'id="btnSubmitOrder"',
    'id="btnSubmitOrderPC"',
    'id="pcKpiPending"',
    'id="pcHubRecentOrders"',
  ]) {
    assert.ok(html.includes(invariant), `missing invariant: ${invariant}`);
  }
});
